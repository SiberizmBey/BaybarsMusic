import React, { useState, useEffect, useRef, useMemo } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet, Text, View, ScrollView, Image, TouchableOpacity,
  Dimensions, ImageBackground, Animated, FlatList
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { Asset } from 'expo-asset';
import * as FileSystem from 'expo-file-system/legacy';
import Slider from '@react-native-community/slider';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Play, Pause, SkipForward, SkipBack,
  Bookmark, Compass, ChevronLeft, MoreHorizontal
} from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

// --- ŞARKI KÜTÜPHANESİ (Aynı bıraktım) ---
const MY_LIBRARY = [
  {
    id: '1',
    title: "0r0spu",
    artist: "Baybars",
    cover: require('./assets/images/sa.jpg'),
    audio: require('./assets/music/0r0spu.mp3'),
    lyricsFile: require('./assets/lyrics/0r0spu.lrc'),
  },
  {
    id: '2',
    title: "Alacağım Var",
    artist: "Baybars",
    cover: require('./assets/images/sa.jpg'),
    audio: require('./assets/music/alacagimvar.mp3'),
    lyricsFile: require('./assets/lyrics/alacagimvar.lrc'),
  },
  {
    id: '3',
    title: "Anlamazsın",
    artist: "Baybars",
    cover: require('./assets/images/sa.jpg'),
    audio: require('./assets/music/anlamazsin.mp3'),
    lyricsFile: require('./assets/lyrics/anlamazsin.lrc'),
  },
  {
    id: '4',
    title: "Anlatamam Yanlışı",
    artist: "Baybars",
    cover: require('./assets/images/sa.jpg'),
    audio: require('./assets/music/anlatamamyanlisi.mp3'),
    lyricsFile: require('./assets/lyrics/anlatamamyanlisi.lrc'),
  },
  {
    id: '5',
    title: "Antidepresan",
    artist: "Baybars",
    cover: require('./assets/images/sa.jpg'),
    audio: require('./assets/music/antidepresan.mp3'),
    lyricsFile: require('./assets/lyrics/antidepresan.lrc'),
  },
  {
    id: '6',
    title: "Belli Değil",
    artist: "Baybars",
    cover: require('./assets/images/sa.jpg'),
    audio: require('./assets/music/bellidegil.mp3'),
    lyricsFile: require('./assets/lyrics/bellidegil.lrc'),
  },
  {
    id: '7',
    title: "Cover Yüzüstü",
    artist: "Baybars",
    cover: require('./assets/images/sa.jpg'),
    audio: require('./assets/music/coveryuzustu.mp3'),
    lyricsFile: require('./assets/lyrics/coveryuzustu.lrc'),
  },
  {
    id: '8',
    title: "Değersizsin",
    artist: "Baybars",
    cover: require('./assets/images/sa.jpg'),
    audio: require('./assets/music/degesizsin.mp3'),
    lyricsFile: require('./assets/lyrics/degesizsin.lrc'),
  },
  {
    id: '9',
    title: "Düşünüyorum",
    artist: "Baybars",
    cover: require('./assets/images/sa.jpg'),
    audio: require('./assets/music/dusunuyorum.mp3'),
    lyricsFile: require('./assets/lyrics/dusunuyorum.lrc'),
  },
  {
    id: '10',
    title: "İsimsiz Mezarlar",
    artist: "Baybars",
    cover: require('./assets/images/sa.jpg'),
    audio: require('./assets/music/flexeisimsizmezarlar.mp3'),
    lyricsFile: require('./assets/lyrics/flexeisimsizmezarlar.lrc'),
  },
  {
    id: '11',
    title: "Gel Hayalim",
    artist: "Baybars",
    cover: require('./assets/images/sa.jpg'),
    audio: require('./assets/music/gelhayalim.mp3'),
    lyricsFile: require('./assets/lyrics/gelhayalim.lrc'),
  },
  {
    id: '12',
    title: "Grab Sayko Flow",
    artist: "Baybars",
    cover: require('./assets/images/sa.jpg'),
    audio: require('./assets/music/grabsaykoflow.mp3'),
    lyricsFile: require('./assets/lyrics/grabsaykoflow.lrc'),
  },
  {
    id: '13',
    title: "Gülüm",
    artist: "Baybars",
    cover: require('./assets/images/sa.jpg'),
    audio: require('./assets/music/gulum.mp3'),
    lyricsFile: require('./assets/lyrics/gulum.lrc'),
  },
  {
    id: '14',
    title: "Hala Unutamadım",
    artist: "Baybars",
    cover: require('./assets/images/sa.jpg'),
    audio: require('./assets/music/halaunutamadim.mp3'),
    lyricsFile: require('./assets/lyrics/halaunutamadim.lrc'),
  },
  {
    id: '15',
    title: "Hayaller İptal",
    artist: "Baybars",
    cover: require('./assets/images/sa.jpg'),
    audio: require('./assets/music/hayalleriptal.mp3'),
    lyricsFile: require('./assets/lyrics/hayalleriptal.lrc'),
  },
  {
    id: '16',
    title: "Huzur",
    artist: "Baybars",
    cover: require('./assets/images/sa.jpg'),
    audio: require('./assets/music/huzur.mp3'),
    lyricsFile: require('./assets/lyrics/huzur.lrc'),
  },
  {
    id: '17',
    title: "Kabus",
    artist: "Baybars",
    cover: require('./assets/images/sa.jpg'),
    audio: require('./assets/music/kabus.mp3'),
    lyricsFile: require('./assets/lyrics/kabus.lrc'),
  },
  {
    id: '18',
    title: "Kötü Adam",
    artist: "Baybars",
    cover: require('./assets/images/sa.jpg'),
    audio: require('./assets/music/kotuadam.mp3'),
    lyricsFile: require('./assets/lyrics/kotuadam.lrc'),
  },
  {
    id: '19',
    title: "Sanma ki Eg...",
    artist: "Baybars",
    cover: require('./assets/images/sa.jpg'),
    audio: require('./assets/music/sanmakieg.mp3'),
    lyricsFile: require('./assets/lyrics/sanmakieg.lrc'),
  },
  {
    id: '20',
    title: "Seni Düşünürken",
    artist: "Baybars",
    cover: require('./assets/images/sa.jpg'),
    audio: require('./assets/music/senidusunurken.mp3'),
    lyricsFile: require('./assets/lyrics/senidusunurken.lrc'),
  },
  {
    id: '21',
    title: "Sessiz İstila",
    artist: "Baybars",
    cover: require('./assets/images/sa.jpg'),
    audio: require('./assets/music/sessizistilaftsaeva.mp3'),
    lyricsFile: require('./assets/lyrics/sessizistilaftsaeva.lrc'),
  },
  {
    id: '22',
    title: "Sürgün Edildim",
    artist: "Baybars",
    cover: require('./assets/images/sa.jpg'),
    audio: require('./assets/music/surgunedildim.mp3'),
    lyricsFile: require('./assets/lyrics/surgunedildim.lrc'),
  },
  {
    id: '23',
    title: "Umrumda Değil",
    artist: "Baybars",
    cover: require('./assets/images/sa.jpg'),
    audio: require('./assets/music/umrumdadegil.mp3'),
    lyricsFile: require('./assets/lyrics/umrumdadegil.lrc'),
  },
  {
    id: '24',
    title: "Yolumuz Hapis",
    artist: "Baybars",
    cover: require('./assets/images/sa.jpg'),
    audio: require('./assets/music/yolumuzhapis.mp3'),
    lyricsFile: require('./assets/lyrics/yolumuzhapis.lrc'),
  }
];

export default function App() {
  const [view, setView] = useState('home');
  const [currentSong, setCurrentSong] = useState(MY_LIBRARY[0]);
  const [parsedLyrics, setParsedLyrics] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const player = useAudioPlayer(currentSong.audio);
  const status = useAudioPlayerStatus(player);
  const flatListRef = useRef(null);
  const scrollY = useRef(new Animated.Value(0)).current;
  const ROW_HEIGHT = 80; // Her satırın yüksekliği (sabit olmalı)

  // --- LRC PARSER ---
  const parseLRC = (lrcText) => {
    const lines = lrcText.split('\n');
    const result = [];
    lines.forEach(line => {
      const match = line.match(/\[(\d+):(\d+\.\d+)\](.*)/);
      if (match) {
        const time = parseInt(match[1]) * 60 + parseFloat(match[2]);
        const text = match[3].trim();
        if (text) result.push({ time, text });
      }
    });
    return result.sort((a, b) => a.time - b.time);
  };

  // --- SÖZLERİ YÜKLE ---
  useEffect(() => {
    async function loadLyrics() {
      try {
        const asset = Asset.fromModule(currentSong.lyricsFile);
        if (!asset.downloaded) await asset.downloadAsync();
        const content = await FileSystem.readAsStringAsync(asset.localUri || asset.uri);
        setParsedLyrics(parseLRC(content));
        setActiveIndex(0);
      } catch (e) {
        setParsedLyrics([]);
      }
    }
    loadLyrics();
  }, [currentSong]);

  // --- SPOTIFY TARZI TAKİP VE KAYDIRMA ---
  useEffect(() => {
    if (parsedLyrics.length > 0) {
      const index = parsedLyrics.findLastIndex(line => status.currentTime >= line.time);

      if (index !== -1 && index !== activeIndex) {
        setActiveIndex(index);
        // Listeyi ortalayarak kaydır
        flatListRef.current?.scrollToIndex({
          index: index,
          animated: true,
          viewPosition: 0.5 // Satırı ekranın tam ortasına getirir
        });
      }
    }
  }, [status.currentTime]);

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds) || seconds <= 0) return "00:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleSelect = (song) => {
    setCurrentSong(song);
    player.replace(song.audio);
    player.play();
  };

  // --- SÖZ SATIRI BİLEŞENİ ---
  const LyricLine = ({ item, index }) => {
    const isActive = index === activeIndex;
    return (
      <View style={styles.lyricLineWrapper}>
        <Text style={[
          styles.lyricText,
          {
            opacity: isActive ? 1 : 0.3,
            transform: [{ scale: isActive ? 1.1 : 1 }],
            color: isActive ? '#fff' : '#ccc'
          }
        ]}>
          {item.text}
        </Text>
      </View>
    );
  };

  const renderHome = () => (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.helloText}>Kütüphane 👋, <Text style={{ color: 'white', fontWeight: 'bold' }}>Crusader</Text></Text>
        <View style={{ flexDirection: 'row' }}><Compass color="white" size={24} /><Bookmark color="white" size={24} style={{ marginLeft: 15 }} /></View>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 150 }}>
        <Text style={styles.sectionTitle}>Sana Özel</Text>
        {MY_LIBRARY.map((item) => (
          <TouchableOpacity key={item.id} style={styles.card} onPress={() => handleSelect(item)}>
            <Image source={typeof item.cover === 'string' ? { uri: item.cover } : item.cover} style={styles.cardImg} />
            <LinearGradient colors={['transparent', 'rgba(0,0,0,0.8)']} style={styles.cardOverlay}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardArtist}>{item.artist}</Text>
            </LinearGradient>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* MINI PLAYER BAR */}
      <TouchableOpacity activeOpacity={0.9} onPress={() => setView('player')} style={styles.miniPlayerContainer}>
        <ImageBackground source={typeof currentSong.cover === 'string' ? { uri: currentSong.cover } : currentSong.cover} style={styles.miniPlayerBlur} blurRadius={20}>
          <View style={styles.miniPlayerContent}>
            <Image source={typeof currentSong.cover === 'string' ? { uri: currentSong.cover } : currentSong.cover} style={styles.miniCover} />
            <View style={styles.miniInfo}>
              <Text style={styles.miniTitle} numberOfLines={1}>{currentSong.title}</Text>
              <Text style={styles.miniArtist} numberOfLines={1}>{currentSong.artist}</Text>
            </View>
            <TouchableOpacity onPress={() => status.playing ? player.pause() : player.play()}>
              {status.playing ? <Pause color="white" size={28} fill="white" /> : <Play color="white" size={28} fill="white" />}
            </TouchableOpacity>
          </View>
        </ImageBackground>
      </TouchableOpacity>
    </SafeAreaView>
  );

  const renderPlayer = () => {
    // Sadece o anki, bir önceki ve bir sonraki sözü al
    const displayLyrics = parsedLyrics.slice(
      Math.max(0, activeIndex - 1),
      Math.min(parsedLyrics.length, activeIndex + 2)
    );

    return (
      <View style={styles.playerWrapper}>
        <ImageBackground source={typeof currentSong.cover === 'string' ? { uri: currentSong.cover } : currentSong.cover} style={StyleSheet.absoluteFill} blurRadius={60}>
          <LinearGradient colors={['rgba(0,0,0,0.7)', 'rgba(0,0,0,0.95)']} style={StyleSheet.absoluteFill} />

          <SafeAreaView style={{ flex: 1 }}>
            <View style={styles.playerHeader}>
              <TouchableOpacity onPress={() => setView('home')}><ChevronLeft color="white" size={32} /></TouchableOpacity>
              <View style={{ alignItems: 'center' }}>
                <Text style={styles.npText}>ÇALIYOR</Text>
                <Text style={styles.npTitle}>{currentSong.title}</Text>
              </View>
              <MoreHorizontal color="white" size={24} />
            </View>

            {/* INSTAGRAM TARZI 3 SATIR ALANI */}
            <View style={styles.instaLyricsContainer}>
              {displayLyrics.map((line) => {
                // Listenin içindeki gerçek indeksini bulmak için
                const realIndex = parsedLyrics.findIndex(l => l.time === line.time);
                const isActive = realIndex === activeIndex;
                const isPast = realIndex < activeIndex;

                return (
                  <Animated.View
                    key={line.time}
                    style={[
                      styles.instaLyricWrapper,
                      { opacity: isActive ? 1 : 0.3 }
                    ]}
                  >
                    <Text style={[
                      styles.instaLyricText,
                      isActive && styles.instaActiveText,
                      isPast && { fontSize: 22 } // Geçmiş sözler biraz daha küçülür
                    ]}>
                      {line.text}
                    </Text>
                  </Animated.View>
                );
              })}
            </View>

            {/* Kontroller (Slider vs. aynı kalabilir) */}
            <View style={styles.playerBottom}>
              <Slider
                style={{ width: '100%', height: 40 }}
                minimumValue={0}
                maximumValue={status.duration || 1}
                value={status.currentTime}
                minimumTrackTintColor="#FFF"
                maximumTrackTintColor="rgba(255,255,255,0.2)"
                thumbTintColor="#FFF"
                onSlidingComplete={(v) => player.seekTo(v)}
              />
              <View style={styles.timeRow}>
                <Text style={styles.timeLabel}>{formatTime(status.currentTime)}</Text>
                <Text style={styles.timeLabel}>{formatTime(status.duration)}</Text>
              </View>

              <View style={styles.controls}>
                <TouchableOpacity><SkipBack color="white" size={35} fill="white" /></TouchableOpacity>
                <TouchableOpacity style={styles.playBtn} onPress={() => status.playing ? player.pause() : player.play()}>
                  {status.playing ? <Pause color="black" size={32} fill="black" /> : <Play color="black" size={32} fill="black" />}
                </TouchableOpacity>
                <TouchableOpacity><SkipForward color="white" size={35} fill="white" /></TouchableOpacity>
              </View>
            </View>
          </SafeAreaView>
        </ImageBackground>
      </View>
    );
  };

  // NOT: renderHome fonksiyonunu ve return kısmını olduğu gibi bırakabilirsiniz.
  return (
    <SafeAreaProvider>
      <StatusBar style="light" backgroundColor="transparent" translucent />
      {view === 'home' ? renderHome() : renderPlayer()}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  // ... eski stilleriniz ...
  playerWrapper: { flex: 1 },
  playerHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, alignItems: 'center' },
  npText: { color: '#aaa', fontSize: 10, letterSpacing: 2 },
  npTitle: { color: 'white', fontWeight: 'bold' },

  // SÖZLER İÇİN YENİ STİLLER
  lyricsListContent: {
    paddingVertical: height / 2.5, // Sözlerin ortadan başlaması için
    paddingHorizontal: 30,
  },
  lyricLineWrapper: {
    height: 80, // getItemLayout ile uyumlu olmalı
    justifyContent: 'center',
  },
  lyricText: {
    color: 'white',
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'left',
  },

  playerBottom: { padding: 30, paddingBottom: 40, backgroundColor: 'transparent' },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -8 },
  timeLabel: { color: 'white', fontSize: 14, fontWeight: '600' },
  controls: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 15 },
  playBtn: { backgroundColor: 'white', width: 70, height: 70, borderRadius: 35, justifyContent: 'center', alignItems: 'center' },

  // Home stilleri (kodun devamında aynı kalabilir)
  container: { flex: 1, backgroundColor: '#000' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 25 },
  helloText: { color: '#888', fontSize: 18 },
  sectionTitle: { color: 'white', fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  card: { width: '100%', height: 450, borderRadius: 45, overflow: 'hidden', marginBottom: 25 },
  cardImg: { ...StyleSheet.absoluteFillObject },
  cardOverlay: { flex: 1, justifyContent: 'flex-end', padding: 25 },
  cardTitle: { color: 'white', fontSize: 24, fontWeight: 'bold' },
  cardArtist: { color: '#aaa', fontSize: 18, marginTop: 4 },
  miniPlayerContainer: { position: 'absolute', bottom: 30, left: 15, right: 15, height: 75, borderRadius: 20, overflow: 'hidden' },
  miniPlayerBlur: { flex: 1, justifyContent: 'center' },
  miniPlayerContent: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, flex: 1 },
  miniCover: { width: 50, height: 50, borderRadius: 10 },
  miniInfo: { flex: 1, marginLeft: 15 },
  miniTitle: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  miniArtist: { color: '#bbb', fontSize: 13 },
  instaLyricsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingHorizontal: 30,
  },
  instaLyricWrapper: {
    marginVertical: 15,
    width: '100%',
  },
  instaLyricText: {
    color: 'white',
    fontSize: 26,
    fontWeight: '700',
    textAlign: 'left',
  },
  instaActiveText: {
    fontSize: 32,
    color: '#fff',
    // Spotify/Instagram tarzı hafif bir parlama istersen:
    textShadowColor: 'rgba(255, 255, 255, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
});