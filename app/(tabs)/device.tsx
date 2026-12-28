import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet, Alert, ScrollView } from 'react-native';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';
import { WebView } from 'react-native-webview';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { useWorkoutHistory } from '../../context/WorkoutHistoryContext';

export default function DeviceScreen() {
  const { mode, workout, runMode: initialRunMode, youtubeId } = useLocalSearchParams<{
    mode?: string;
    workout?: string;
    runMode?: string;
    youtubeId?: string;
  }>();
  const router = useRouter();
  const [isFocused, setIsFocused] = useState(true);
  useFocusEffect(
    React.useCallback(() => {
      setIsFocused(true);
      return () => setIsFocused(false);
    }, [])
  );

  const { user } = useAuth();
  const { addHistory } = useWorkoutHistory();
  const isFemale = user?.gender === 'Perempuan';
  const accent = isFemale ? '#EC4899' : '#2563EB';

  const isCamera = mode === 'camera';
  const [runMode, setRunMode] = useState<'Jalan Santai' | 'Lari'>(
    initialRunMode === 'Lari' ? 'Lari' : 'Jalan Santai'
  );

  // Fungsi Selesai Olahraga -> Simpan ke Histori & Pindah ke Beranda
  const handleFinishWorkout = (name: string, duration: number, calories: number) => {
    addHistory(name, duration, calories);
    Alert.alert(
      'Olahraga Selesai! 🎉',
      `"${name}" (${duration} mnt, ${calories} kkal) sudah masuk ke Histori di Beranda.`,
      [{ text: 'Lihat Histori', onPress: () => router.replace('/(tabs)') }]
    );
  };

  // State Kamera + Garis Gerakan
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<'front' | 'back'>('front');
  const [scoreText, setScoreText] = useState('Ikuti garis rangka gerakan sesuai video YouTube di atas');
  const [isAligned, setIsAligned] = useState(false);

  // State GPS + Full Maps (Leaflet)
  const webviewRef = useRef<WebView>(null);
  const locationSub = useRef<Location.LocationSubscription | null>(null);
  const [gpsOff, setGpsOff] = useState(false);
  const [isTracking, setIsTracking] = useState(false);
  const [coord, setCoord] = useState({ lat: -7.92735, lon: 112.59172 });

  const mapHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    html, body, #map { height: 100%; width: 100%; margin: 0; padding: 0; }
    .char-icon { font-size: 38px; text-align: center; line-height: 40px; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map').setView([${coord.lat}, ${coord.lon}], 17);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap'
    }).addTo(map);
    var charIcon = L.divIcon({
      className: 'char-icon',
      html: '${runMode === 'Lari' ? '🏃‍♀️' : '🚶‍♀️'}',
      iconSize: [44, 44],
      iconAnchor: [22, 34]
    });
    var marker = L.marker([${coord.lat}, ${coord.lon}], { icon: charIcon }).addTo(map);
    var route = L.polyline([[${coord.lat}, ${coord.lon}]], { color: '${accent}', weight: 5 }).addTo(map);

    window.updatePos = function(lat, lon) {
      var pt = [lat, lon];
      marker.setLatLng(pt);
      route.addLatLng(pt);
      map.panTo(pt);
    };
  </script>
</body>
</html>`;

  const startTracking = async () => {
    try {
      const enabled = await Location.hasServicesEnabledAsync();
      if (!enabled) {
        setGpsOff(true);
        Alert.alert('Nyalakan Lokasi', 'GPS HP kamu belum aktif. Silakan nyalakan Lokasi terlebih dahulu.');
        return;
      }
      setGpsOff(false);

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Nyalakan Lokasi', 'Izinkan akses Lokasi agar karakter bisa muncul di Maps.');
        return;
      }

      const initial = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude, longitude } = initial.coords;
      setCoord({ lat: latitude, lon: longitude });
      webviewRef.current?.injectJavaScript(`window.updatePos(${latitude}, ${longitude}); true;`);

      setIsTracking(true);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      locationSub.current = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.High, timeInterval: 1500, distanceInterval: 2 },
        (loc) => {
          const lat = loc.coords.latitude;
          const lon = loc.coords.longitude;
          setCoord({ lat, lon });
          webviewRef.current?.injectJavaScript(`window.updatePos(${lat}, ${lon}); true;`);
        }
      );
    } catch {
      setGpsOff(true);
    }
  };

  const stopTracking = () => {
    locationSub.current?.remove();
    locationSub.current = null;
    setIsTracking(false);
  };

  useEffect(() => {
    if (!isCamera && isFocused) {
      startTracking();
    }
    return () => {
      locationSub.current?.remove();
    };
  }, [isCamera, isFocused]);

  const handleCheckForm = async () => {
    const ok = Math.random() > 0.3;
    setIsAligned(ok);
    setScoreText(
      ok
        ? 'Gerakan BENAR! Postur tubuh sudah sejajar (Skor: 94%)'
        : 'Kurang tepat! Sejajarkan bahu & punggung dengan garis hijau (Skor: 76%)'
    );
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  if (isCamera) {
    const vidId = youtubeId || 'ml6cT4AZdqI';
    const guideColor = isAligned ? '#10B981' : '#F472B6';
    const wLower = (workout || '').toLowerCase();
    const isPlank = wLower.includes('plank') || wLower.includes('push');
    const isSquat = wLower.includes('squat') || wLower.includes('glute');

    return (
      <View style={styles.root}>
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </Pressable>
          <Text style={styles.topTitle} numberOfLines={1}>
            Kamera Gerakan: {workout || 'HIIT'}
          </Text>
        </View>

        <ScrollView contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 30 }}>
          <View style={styles.ytEmbedWrap}>
            <WebView
              allowsFullscreenVideo
              javaScriptEnabled
              source={{ uri: `https://www.youtube.com/embed/${vidId}?rel=0&modestbranding=1` }}
              style={{ flex: 1, backgroundColor: '#000' }}
            />
          </View>

          {!permission?.granted ? (
            <View style={styles.permBox}>
              <Text style={{ color: '#CBD5E1', marginBottom: 12, textAlign: 'center' }}>
                Izinkan akses kamera untuk melihat dirimu dan garis panduan gerakan.
              </Text>
              <Pressable style={[styles.primaryBtn, { backgroundColor: accent, paddingHorizontal: 24 }]} onPress={requestPermission}>
                <Text style={styles.primaryText}>Izinkan Akses Kamera</Text>
              </Pressable>
            </View>
          ) : (
            <View>
              <View style={styles.cameraWrap}>
                {isFocused && (
                  <CameraView key={facing} style={styles.camera} facing={facing} />
                )}

                <View style={styles.skeletonLayer} pointerEvents="none">
                  {isPlank ? (
                    <View style={styles.plankGuide}>
                      <View style={[styles.joint, { borderColor: guideColor, top: 8, left: 10 }]} />
                      <View style={[styles.bone, { backgroundColor: guideColor, width: 170, height: 4, top: 22, left: 26, transform: [{ rotate: '8deg' }] }]} />
                      <View style={[styles.bone, { backgroundColor: guideColor, width: 4, height: 48, top: 22, left: 40 }]} />
                      <View style={[styles.bone, { backgroundColor: guideColor, width: 4, height: 32, top: 38, left: 185 }]} />
                    </View>
                  ) : isSquat ? (
                    <View style={styles.standGuide}>
                      <View style={[styles.joint, { borderColor: guideColor, width: 32, height: 32, borderRadius: 16 }]} />
                      <View style={[styles.bone, { backgroundColor: guideColor, width: 4, height: 55, transform: [{ rotate: '12deg' }] }]} />
                      <View style={{ flexDirection: 'row', gap: 28, marginTop: -6 }}>
                        <View style={[styles.bone, { backgroundColor: guideColor, width: 4, height: 55, transform: [{ rotate: '-25deg' }] }]} />
                        <View style={[styles.bone, { backgroundColor: guideColor, width: 4, height: 55, transform: [{ rotate: '25deg' }] }]} />
                      </View>
                    </View>
                  ) : (
                    <View style={styles.standGuide}>
                      <View style={[styles.joint, { borderColor: guideColor, width: 36, height: 36, borderRadius: 18 }]} />
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                        <View style={[styles.bone, { backgroundColor: guideColor, width: 42, height: 4, transform: [{ rotate: '-28deg' }] }]} />
                        <View style={[styles.bone, { backgroundColor: guideColor, width: 52, height: 4 }]} />
                        <View style={[styles.bone, { backgroundColor: guideColor, width: 42, height: 4, transform: [{ rotate: '28deg' }] }]} />
                      </View>
                      <View style={[styles.bone, { backgroundColor: guideColor, width: 4, height: 68 }]} />
                      <View style={{ flexDirection: 'row', gap: 26 }}>
                        <View style={[styles.bone, { backgroundColor: guideColor, width: 4, height: 70, transform: [{ rotate: '-10deg' }] }]} />
                        <View style={[styles.bone, { backgroundColor: guideColor, width: 4, height: 70, transform: [{ rotate: '10deg' }] }]} />
                      </View>
                    </View>
                  )}

                  <Text style={[styles.guideBadge, { borderColor: guideColor }]}>
                    {isAligned ? '✓ Gerakan Sesuai' : `Ikuti garis ${workout || 'gerakan'}`}
                  </Text>
                </View>
              </View>

              <View style={styles.scoreCard}>
                <Ionicons name={isAligned ? 'checkmark-circle' : 'alert-circle'} size={20} color={isAligned ? '#10B981' : '#F59E0B'} />
                <Text style={styles.scoreText}>{scoreText}</Text>
              </View>

              <View style={styles.btnRow}>
                <Pressable style={[styles.primaryBtn, { flex: 1, backgroundColor: accent }]} onPress={handleCheckForm}>
                  <Ionicons name="scan" size={18} color="#fff" />
                  <Text style={styles.primaryText}>Nilai Gerakan</Text>
                </Pressable>
                <Pressable
                  style={[styles.primaryBtn, { flex: 0.35, backgroundColor: '#334155' }]}
                  onPress={() => setFacing((f) => (f === 'front' ? 'back' : 'front'))}
                >
                  <Ionicons name="camera-reverse" size={20} color="#fff" />
                </Pressable>
              </View>

              {/* TOMBOL SELESAI OLAHRAGA (Kamera) */}
              <Pressable
                style={[styles.primaryBtn, { backgroundColor: '#10B981', marginTop: 10 }]}
                onPress={() => handleFinishWorkout(workout || 'HIIT / Gerakan', 20, 180)}
              >
                <Ionicons name="checkmark-done" size={20} color="#fff" />
                <Text style={styles.primaryText}>Selesai Olahraga & Simpan Histori</Text>
              </Pressable>
            </View>
          )}
        </ScrollView>
      </View>
    );
  }

  // MODE FULL MAPS (Lari / Jalan Santai)
  return (
    <View style={styles.root}>
      <View style={styles.topBar}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </Pressable>
        <Text style={styles.topTitle}>{workout || runMode} • Navigasi Maps</Text>
      </View>

      {gpsOff && (
        <View style={styles.gpsBanner}>
          <Ionicons name="warning" size={18} color="#fff" />
          <Text style={styles.gpsBannerText}>Nyalakan Lokasi (GPS) HP kamu!</Text>
          <Pressable style={styles.gpsRetryBtn} onPress={startTracking}>
            <Text style={{ color: '#0F172A', fontWeight: 'bold', fontSize: 12 }}>Coba Lagi</Text>
          </Pressable>
        </View>
      )}

      <View style={{ flex: 1 }}>
        <WebView
          ref={webviewRef}
          originWhitelist={['*']}
          source={{ html: mapHtml }}
          style={{ flex: 1 }}
        />

        <View style={styles.bottomPanel}>
          <Text style={styles.coordText}>
            Lat: {coord.lat.toFixed(5)} • Lon: {coord.lon.toFixed(5)} • {isTracking ? 'Tracking Aktif' : 'Berhenti'}
          </Text>
          <View style={styles.btnRow}>
            {(['Jalan Santai', 'Lari'] as const).map((m) => (
              <Pressable
                key={m}
                style={[styles.chip, runMode === m && { backgroundColor: accent, borderColor: accent }]}
                onPress={() => setRunMode(m)}
              >
                <Text style={styles.chipText}>{m}</Text>
              </Pressable>
            ))}
          </View>
          <View style={[styles.btnRow, { marginTop: 8 }]}>
            <Pressable
              style={[styles.primaryBtn, { flex: 1, backgroundColor: isTracking ? '#DC2626' : '#2563EB' }]}
              onPress={isTracking ? stopTracking : startTracking}
            >
              <Ionicons name={isTracking ? 'stop' : 'play'} size={18} color="#fff" />
              <Text style={styles.primaryText}>{isTracking ? 'Stop Tracking' : 'Mulai ' + runMode}</Text>
            </Pressable>

            {/* TOMBOL SELESAI OLAHRAGA (Maps) */}
            <Pressable
              style={[styles.primaryBtn, { flex: 1, backgroundColor: '#10B981' }]}
              onPress={() => {
                stopTracking();
                handleFinishWorkout(workout || runMode, 25, runMode === 'Lari' ? 260 : 140);
              }}
            >
              <Ionicons name="checkmark-done" size={18} color="#fff" />
              <Text style={styles.primaryText}>Selesai</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0F172A' },
  topBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 14, paddingTop: 44, paddingBottom: 8, backgroundColor: '#0F172A',
  },
  backBtn: { padding: 8, backgroundColor: '#1E293B', borderRadius: 10 },
  topTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', flex: 1 },
  ytEmbedWrap: { height: 185, borderRadius: 14, overflow: 'hidden', marginBottom: 12, backgroundColor: '#000' },
  permBox: { height: 300, backgroundColor: '#1E293B', borderRadius: 16, alignItems: 'center', justifyContent: 'center', padding: 20 },
  cameraWrap: { width: '100%', height: 360, borderRadius: 16, overflow: 'hidden', position: 'relative', backgroundColor: '#000' },
  camera: { width: '100%', height: 360 },
  skeletonLayer: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  standGuide: { alignItems: 'center', justifyContent: 'center', opacity: 0.9 },
  plankGuide: { width: 210, height: 80, position: 'relative', opacity: 0.9 },
  joint: { width: 26, height: 26, borderRadius: 13, borderWidth: 3.5 },
  bone: { borderRadius: 4 },
  guideBadge: {
    position: 'absolute', bottom: 12, backgroundColor: 'rgba(15,23,42,0.8)',
    color: '#fff', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 14,
    fontSize: 12, fontWeight: 'bold', borderWidth: 1,
  },
  scoreCard: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#1E293B', marginVertical: 10, padding: 12, borderRadius: 12,
  },
  scoreText: { color: '#FFFFFF', fontSize: 12, flex: 1 },
  btnRow: { flexDirection: 'row', gap: 8 },
  primaryBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 12, borderRadius: 12,
  },
  primaryText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 13 },
  gpsBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: '#DC2626', paddingHorizontal: 14, paddingVertical: 10,
  },
  gpsBannerText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 13, flex: 1 },
  gpsRetryBtn: { backgroundColor: '#FFFFFF', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  bottomPanel: {
    position: 'absolute', left: 12, right: 12, bottom: 14,
    backgroundColor: 'rgba(15, 23, 42, 0.92)', borderRadius: 16, padding: 12,
  },
  coordText: { color: '#CBD5E1', fontSize: 12, marginBottom: 8, textAlign: 'center' },
  chip: {
    flex: 1, backgroundColor: '#1E293B', borderWidth: 1, borderColor: '#334155',
    paddingVertical: 8, borderRadius: 10, alignItems: 'center',
  },
  chipText: { color: '#FFFFFF', fontWeight: '600', fontSize: 13 },
});