import React, { useState, useEffect, useRef } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet, Text, View, ScrollView, Image, TouchableOpacity,
  Dimensions, ImageBackground, Animated
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { Asset } from 'expo-asset';
import * as FileSystem from 'expo-file-system/legacy';
import Slider from '@react-native-community/slider';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Play, Pause, SkipForward, SkipBack,
  Bookmark, Compass, ChevronLeft, MoreHorizontal, Home, Settings, Heart, ChevronRight
} from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

// --- ŞARKI KÜTÜPHANESİ ---
const MY_LIBRARY = [
  { id: '1', title: "0r0spu", artist: "Baybars", cover: require('./assets/images/0r0spu.jpg'), audio: require('./assets/music/0r0spu.mp3'), lyricsFile: require('./assets/lyrics/0r0spu.lrc') },
  { id: '2', title: "Alacağım Var", artist: "Baybars", cover: require('./assets/images/alacagimvar.jpg'), audio: require('./assets/music/alacagimvar.mp3'), lyricsFile: require('./assets/lyrics/alacagimvar.lrc') },
  { id: '3', title: "Anlamazsın", artist: "Baybars", cover: require('./assets/images/anlamazsiniz.jpg'), audio: require('./assets/music/anlamazsin.mp3'), lyricsFile: require('./assets/lyrics/anlamazsin.lrc') },
  { id: '4', title: "Anlatamam Yanlışı", artist: "Baybars", cover: require('./assets/images/anlatamam.jpg'), audio: require('./assets/music/anlatamamyanlisi.mp3'), lyricsFile: require('./assets/lyrics/anlatamamyanlisi.lrc') },
  { id: '7', title: "Değersizsin", artist: "Baybars", cover: require('./assets/images/degersizsin.jpg'), audio: require('./assets/music/degesizsin.mp3'), lyricsFile: require('./assets/lyrics/degesizsin.lrc') },
  { id: '11', title: "Hala Unutamadım", artist: "Baybars", cover: require('./assets/images/halaunutamadim.png'), audio: require('./assets/music/halaunutamadim.mp3'), lyricsFile: require('./assets/lyrics/halaunutamadim.lrc') },
  { id: '12', title: "Hayaller İptal Kaptan", artist: "Baybars", cover: require('./assets/images/hayalleriptal.jpg'), audio: require('./assets/music/hayalleriptal.mp3'), lyricsFile: require('./assets/lyrics/hayalleriptal.lrc') },
  { id: '13', title: "Huzur Bulayım Artık", artist: "Baybars", cover: require('./assets/images/huzur.jpg'), audio: require('./assets/music/huzur.mp3'), lyricsFile: require('./assets/lyrics/huzur.lrc') },
  { id: '16', title: "Seni Düşünürken", artist: "Baybars", cover: require('./assets/images/senidusunurken.jpg'), audio: require('./assets/music/senidusunurken.mp3'), lyricsFile: require('./assets/lyrics/senidusunurken.lrc') },
  { id: '17', title: "Sürgün Edildim", artist: "Baybars", cover: require('./assets/images/surgun.jpg'), audio: require('./assets/music/surgunedildim.mp3'), lyricsFile: require('./assets/lyrics/surgunedildim.lrc') },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('home'); 
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);
  const [currentSong, setCurrentSong] = useState(MY_LIBRARY[0]);
  const [parsedLyrics, setParsedLyrics] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const player = useAudioPlayer(currentSong.audio);
  const status = useAudioPlayerStatus(player);
  
  // --- SENİN EFSANE ANİMASYON REFLERİN ---
  const lyricOpacities = useRef({}).current;
  const getOrCreateOpacity = (time) => {
    if (!lyricOpacities[time]) {
      lyricOpacities[time] = new Animated.Value(0.3);
    }
    return lyricOpacities[time];
  };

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

  useEffect(() => {
    async function loadLyrics() {
      try {
        const asset = Asset.fromModule(currentSong.lyricsFile);
        if (!asset.downloaded) await asset.downloadAsync();
        const content = await FileSystem.readAsStringAsync(asset.localUri || asset.uri);
        setParsedLyrics(parseLRC(content));
        setActiveIndex(0);
      } catch (e) { setParsedLyrics([]); }
    }
    loadLyrics();
  }, [currentSong]);

  // --- SENİN O GÖTÜNÜ YIRTTIĞIN FADE MEKANİZMASI (GERİ GELDİ) ---
  useEffect(() => {
    if (parsedLyrics.length > 0) {
      const index = parsedLyrics.findLastIndex(line => status.currentTime >= line.time);

      if (index !== -1 && index !== activeIndex) {
        // Eski satırları söndür
        for (let i = Math.max(0, activeIndex - 1); i <= Math.min(parsedLyrics.length - 1, activeIndex + 1); i++) {
          Animated.timing(getOrCreateOpacity(parsedLyrics[i].time), {
            toValue: 0,
            duration: 200,
            useNativeDriver: true,
          }).start();
        }

        setTimeout(() => {
          setActiveIndex(index);
          // Yeni satırları parlat
          setTimeout(() => {
            if (index - 1 >= 0) {
              Animated.timing(getOrCreateOpacity(parsedLyrics[index - 1].time), {
                toValue: 0.5, duration: 300, useNativeDriver: true,
              }).start();
            }
            Animated.timing(getOrCreateOpacity(parsedLyrics[index].time), {
              toValue: 1, duration: 300, useNativeDriver: true,
            }).start();
            if (index + 1 < parsedLyrics.length) {
              Animated.timing(getOrCreateOpacity(parsedLyrics[index + 1].time), {
                toValue: 0.5, duration: 300, useNativeDriver: true,
              }).start();
            }
          }, 50);
        }, 200);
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

  // --- EKRAN RENDERLARI ---
  const renderHome = () => (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <View style={styles.header}>
        <Text style={styles.helloText}>Merhaba 👋, <Text style={{ color: 'white', fontWeight: 'bold' }}>Baybars</Text></Text>
       
      </View>
      <Text style={styles.sectionTitle}>Sana Özel</Text>
      {MY_LIBRARY.map((item) => (
        <TouchableOpacity key={item.id} style={styles.card} onPress={() => handleSelect(item)}>
          <Image source={item.cover} style={styles.cardImg} />
          <LinearGradient colors={['transparent', 'rgba(0,0,0,0.8)']} style={styles.cardOverlay}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardArtist}>{item.artist}</Text>
          </LinearGradient>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  const renderBirthday = () => (
    <View style={styles.centerPage}>
      <Heart color="#1DB954" size={60} fill="#1DB954" />
      <Text style={styles.pageTitle}>Doğum Günün Kutlu Olsun!</Text>
      <Text style={styles.pageDesc}>Senin için hazırlanan senin şarkılarınla donatılmış bu özel uygulama 26. yaş gününde sana bir ömrü mutluluklar getirir umarız</Text>
    </View>
  );

  const renderSettings = () => (
    <SafeAreaView style={styles.mainContainer}>
      <View style={styles.settingsHeader}><Text style={styles.pageTitle}>Ayarlar</Text></View>
      <ScrollView style={{ width: '100%' }}>
        {/* <View style={styles.settingsSection}>
          <Text style={styles.settingsCategory}>Uygulama</Text>
          <TouchableOpacity style={styles.settingsItem}><Text style={styles.settingsItemText}>Hesap Bilgileri</Text><ChevronRight color="#444" size={20} /></TouchableOpacity>
          <TouchableOpacity style={styles.settingsItem}><Text style={styles.settingsItemText}>Ses Kalitesi</Text><ChevronRight color="#444" size={20} /></TouchableOpacity>
        </View> */}
        <View style={styles.settingsSection}>
          <Text style={styles.settingsCategory}>Hakkında</Text>
          <View style={styles.settingsItem}><Text style={styles.settingsItemText}>Sürüm</Text><Text style={styles.versionValue}>1.0.4-beta</Text></View>
          <View style={styles.settingsItem}><Text style={styles.settingsItemText}>Geliştirici</Text><Text style={styles.versionValue}>NexaBAG Studios</Text></View>
          <TouchableOpacity style={styles.settingsItem}><Text style={styles.settingsItemText}>Gizlilik Politikası</Text><ChevronRight color="#444" size={20} /></TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );

  const renderPlayer = () => (
    <View style={styles.playerWrapper}>
      <ImageBackground source={currentSong.cover} style={StyleSheet.absoluteFill} blurRadius={60}>
        <LinearGradient colors={['rgba(0,0,0,0.7)', 'rgba(0,0,0,0.95)']} style={StyleSheet.absoluteFill} />
        <SafeAreaView style={{ flex: 1 }}>
          <View style={styles.playerHeader}>
            <TouchableOpacity onPress={() => setIsPlayerOpen(false)}><ChevronLeft color="white" size={32} /></TouchableOpacity>
            <View style={{ alignItems: 'center' }}>
              <Text style={styles.npText}>ÇALIYOR</Text>
              <Text style={styles.npTitle}>{currentSong.title}</Text>
            </View>
            <MoreHorizontal color="white" size={24} />
          </View>
          
          <View style={styles.instaLyricsContainer}>
            {parsedLyrics.slice(Math.max(0, activeIndex - 1), Math.min(parsedLyrics.length, activeIndex + 2)).map((line) => {
              const isActive = parsedLyrics.findIndex(l => l.time === line.time) === activeIndex;
              const opacity = getOrCreateOpacity(line.time);
              return (
                <Animated.View key={line.time} style={[styles.instaLyricWrapper, { opacity }]}>
                  <Text style={[styles.instaLyricText, isActive && styles.instaActiveText]}>{line.text}</Text>
                </Animated.View>
              );
            })}
          </View>

          <View style={styles.playerBottom}>
            <Slider style={{ width: '100%', height: 40 }} minimumValue={0} maximumValue={status.duration || 1} value={status.currentTime} minimumTrackTintColor="#FFF" maximumTrackTintColor="rgba(255,255,255,0.2)" thumbTintColor="#FFF" onSlidingComplete={(v) => player.seekTo(v)} />
            <View style={styles.timeRow}><Text style={styles.timeLabel}>{formatTime(status.currentTime)}</Text><Text style={styles.timeLabel}>{formatTime(status.duration)}</Text></View>
            <View style={styles.controls}>
              <TouchableOpacity><SkipBack color="white" size={35} fill="white" /></TouchableOpacity>
              <TouchableOpacity style={styles.playBtn} onPress={() => status.playing ? player.pause() : player.play()}>{status.playing ? <Pause color="black" size={32} fill="black" /> : <Play color="black" size={32} fill="black" />}</TouchableOpacity>
              <TouchableOpacity><SkipForward color="white" size={35} fill="white" /></TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
      </ImageBackground>
    </View>
  );

  return (
    <SafeAreaProvider>
      <View style={styles.mainContainer}>
        <StatusBar style="light" translucent />
        <View style={{ flex: 1 }}>
          {activeTab === 'home' && renderHome()}
          {activeTab === 'birthday' && renderBirthday()}
          {activeTab === 'settings' && renderSettings()}
        </View>

        {!isPlayerOpen && (
          <>
            <TouchableOpacity activeOpacity={0.9} onPress={() => setIsPlayerOpen(true)} style={styles.miniPlayerContainer}>
              <ImageBackground source={currentSong.cover} style={styles.miniPlayerBlur} blurRadius={20}>
                <View style={styles.miniPlayerContent}>
                  <Image source={currentSong.cover} style={styles.miniCover} />
                  <View style={styles.miniInfo}><Text style={styles.miniTitle} numberOfLines={1}>{currentSong.title}</Text><Text style={styles.miniArtist} numberOfLines={1}>{currentSong.artist}</Text></View>
                  <TouchableOpacity onPress={() => status.playing ? player.pause() : player.play()}>{status.playing ? <Pause color="white" size={28} fill="white" /> : <Play color="white" size={28} fill="white" />}</TouchableOpacity>
                </View>
              </ImageBackground>
            </TouchableOpacity>

            <View style={styles.navBar}>
              <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('home')}><Home color={activeTab === 'home' ? 'white' : '#666'} size={24} /><Text style={[styles.navText, activeTab === 'home' && { color: 'white' }]}>Anasayfa</Text></TouchableOpacity>
              <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('birthday')}><Heart color={activeTab === 'birthday' ? '#1DB954' : '#666'} size={24} fill={activeTab === 'birthday' ? '#1DB954' : 'transparent'} /><Text style={[styles.navText, activeTab === 'birthday' && { color: 'white' }]}>Mesaj</Text></TouchableOpacity>
              <TouchableOpacity style={styles.navItem} onPress={() => setActiveTab('settings')}><Settings color={activeTab === 'settings' ? 'white' : '#666'} size={24} /><Text style={[styles.navText, activeTab === 'settings' && { color: 'white' }]}>Ayarlar</Text></TouchableOpacity>
            </View>
          </>
        )}
        {isPlayerOpen && renderPlayer()}
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: '#000' },
  scrollContent: { paddingBottom: 220, paddingTop: 60 },
  header: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 25, marginBottom: 20 },
  helloText: { color: '#888', fontSize: 18 },
  sectionTitle: { color: 'white', fontSize: 24, fontWeight: 'bold', marginBottom: 20, paddingHorizontal: 25 },
  card: { width: width * 0.9, height: 450, borderRadius: 45, overflow: 'hidden', marginBottom: 25, alignSelf: 'center' },
  cardImg: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  cardOverlay: { flex: 1, justifyContent: 'flex-end', padding: 25 },
  cardTitle: { color: 'white', fontSize: 24, fontWeight: 'bold' },
  cardArtist: { color: '#aaa', fontSize: 18, marginTop: 4 },
  navBar: { flexDirection: 'row', height: 75, backgroundColor: 'rgba(30, 30, 30, 0.95)', borderRadius: 40, position: 'absolute', bottom: 35, left: 25, right: 25, justifyContent: 'space-around', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.08)', elevation: 10 },
  navItem: { alignItems: 'center', justifyContent: 'center' },
  navText: { color: '#666', fontSize: 10, marginTop: 4, fontWeight: '600' },
  centerPage: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000', paddingHorizontal: 30 },
  pageTitle: { color: 'white', fontSize: 28, fontWeight: 'bold', marginTop: 10 },
  pageDesc: { color: '#888', fontSize: 16, marginTop: 15, textAlign: 'center' },
  settingsHeader: { paddingHorizontal: 25, paddingVertical: 20 },
  settingsSection: { marginBottom: 35, paddingHorizontal: 25 },
  settingsCategory: { color: '#1DB954', fontSize: 13, fontWeight: 'bold', marginBottom: 15 },
  settingsItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 18, borderBottomWidth: 0.5, borderBottomColor: '#222' },
  settingsItemText: { color: 'white', fontSize: 16, fontWeight: '500' },
  versionValue: { color: '#666', fontSize: 14 },
  miniPlayerContainer: { position: 'absolute', bottom: 125, left: 25, right: 25, height: 65, borderRadius: 20, overflow: 'hidden', zIndex: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  miniPlayerBlur: { flex: 1, justifyContent: 'center' },
  miniPlayerContent: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15 },
  miniCover: { width: 45, height: 45, borderRadius: 10 },
  miniInfo: { flex: 1, marginLeft: 12 },
  miniTitle: { color: 'white', fontWeight: 'bold', fontSize: 14 },
  miniArtist: { color: '#bbb', fontSize: 12 },
  playerWrapper: { ...StyleSheet.absoluteFillObject, zIndex: 1000 },
  playerHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 25, alignItems: 'center', marginTop: 40 },
  npText: { color: '#aaa', fontSize: 10, letterSpacing: 2 },
  npTitle: { color: 'white', fontWeight: 'bold' },
  instaLyricsContainer: { flex: 1, justifyContent: 'center', paddingHorizontal: 40 },
  instaLyricWrapper: { marginVertical: 12 },
  instaLyricText: { color: 'white', fontSize: 26, fontWeight: '700' },
  instaActiveText: { fontSize: 34, color: '#fff', textShadowRadius: 15, textShadowColor: 'rgba(255,255,255,0.6)' },
  playerBottom: { padding: 35, paddingBottom: 60 },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between' },
  timeLabel: { color: '#888', fontSize: 12 },
  controls: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', marginTop: 25 },
  playBtn: { backgroundColor: 'white', width: 75, height: 75, borderRadius: 40, justifyContent: 'center', alignItems: 'center' },
});