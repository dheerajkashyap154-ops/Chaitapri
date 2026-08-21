/** 
 * @license 
 * SPDX-License-Identifier: Apache-2.0 
 */ 
 
import React, { useState, useEffect, useCallback, useRef } from 'react'; 
import { ShopConfig, PlayerStatus, RadioTrack } from './types'; 
import { loadConfig, YOUTUBE_PLAYLIST_ID } from './config/shopConfig'; 
import { ambientEngine } from './audio/ambientEngine'; 
import { SteamCanvas } from './components/SteamCanvas'; 
import { ShopSign } from './components/ShopSign'; 
import { AmbienceControl } from './components/AmbienceControl'; 
import { ShareButton } from './components/ShareButton'; 
import { RadioPlayer } from './components/RadioPlayer'; 
import { YouTubePlayer } from './components/YouTubePlayer'; 
import { InteractionToast } from './components/InteractionToast'; 
 
const NEXT_PHRASES = [ 
  'Ye Wala Lo Bhaiya Ji ☕', 
  'Agla Gaana Pesh Hai 🎶', 
  'Chalo Bhai, Agla Sunte Hain...', 
  'Ye Lo, Agli Chuski 🎵', 
  'Agla Gaana Lagate Hain ☕', 
  'Chai Ke Saath Ye Bhi Suno...', 
  'Aage Wala Baja Dein? 😄', 
  'Lo Bhai, Naya Gaana...', 
]; 
 
const PREV_PHRASES = [ 
  'Arey, Pichhla Wala Phir Se ☕', 
  'Wapas Chalte Hain Bhai...', 
  'Ek Baar Aur Sun Lo 🎶', 
  'Pichhli Chuski Dobara ☕', 
  'Arre Ruko, Pichhla Wala...', 
  'Ye Gaana Phir Se Sahi 😄', 
  'Thoda Peeche Chalte Hain...', 
  'Pichhla Gaana Baja Dein 🎵', 
]; 
 
const getRandomPhrase = (phrases: string[]) => { 
  return phrases[Math.floor(Math.random() * phrases.length)]; 
}; 
 
export default function App() { 
  // 1. Central Configuration 
  const [config] = useState<ShopConfig>(() => loadConfig()); 
 
  // 2. Player & Radio State 
  const [playerStatus, setPlayerStatus] = useState<PlayerStatus>('UNSTARTED'); 
  const [isPlaying, setIsPlaying] = useState<boolean>(false); 
  const [currentTrack, setCurrentTrack] = useState<RadioTrack | null>(null); 
  const [radioVolume, setRadioVolume] = useState<number>(() => config.radioVolume ?? 0.7); 
  const [isMuted, setIsMuted] = useState<boolean>(false); 
  const [errorMessage, setErrorMessage] = useState<string | null>(null); 
  const [playerCommand, setPlayerCommand] = useState<{ action: string; timestamp: number } | null>(null); 
 
  // Player Time 
  const [currentTime, setCurrentTime] = useState<number>(0); 
  const [duration, setDuration] = useState<number>(0); 
  const [seekTo, setSeekTo] = useState<number | null>(null); 
 
  // 3. Ambience State 
  const [ambientEnabled, setAmbientEnabled] = useState<boolean>(() => config.ambientEnabled ?? true); 
  const [ambientVolume, setAmbientVolume] = useState<number>( 
  () => config.ambientVolume ?? 0.45 
); 
  const audioUnlockedRef = useRef<boolean>(false); 
 
  // 4. Toast Notification 
  const [toastMessage, setToastMessage] = useState<string | null>(null); 
  const toastTimeoutRef = useRef<number | null>(null); 
 
  const showToast = useCallback((msg: string) => { 
    if (toastTimeoutRef.current) { 
      window.clearTimeout(toastTimeoutRef.current); 
    } 
    setToastMessage(msg); 
    toastTimeoutRef.current = window.setTimeout(() => { 
      setToastMessage(null); 
    }, 1500); 
  }, []); 
 
  // Unlock Web Audio API on first user interaction 
  const unlockAudio = useCallback(() => { 
    if (!audioUnlockedRef.current) { 
      audioUnlockedRef.current = true; 
      if (ambientEnabled) { 
        ambientEngine.start(ambientVolume, 'night_tapri'); 
      } 
    } 
  }, [ambientEnabled, ambientVolume]); 
 
  // Ambient sound lifecycle 
  useEffect(() => { 
    if (ambientEnabled && audioUnlockedRef.current) { 
      ambientEngine.start(ambientVolume, 'night_tapri'); 
    } else if (!ambientEnabled) { 
      ambientEngine.stop(); 
    } 
  }, [ambientEnabled, ambientVolume]); 
 
  // Controls Handlers 
  const handleTogglePlay = useCallback(() => { 
    unlockAudio(); 
    ambientEngine.playRadioTuningStatic(); 
    setIsPlaying((prev) => { 
      const next = !prev; 
      showToast(next ? 'RADIO ON' : 'RADIO PAUSED'); 
      return next; 
    }); 
  }, [unlockAudio, showToast]); 
 
  const handleToggleMute = useCallback(() => {
  setIsMuted((prev) => !prev);
  }, []);

  const handleNextTrack = useCallback(() => { 
  unlockAudio(); 
  ambientEngine.playRadioTuningStatic(); 
  setPlayerCommand({ action: 'NEXT', timestamp: Date.now() }); 
  showToast(getRandomPhrase(NEXT_PHRASES)); 
}, [unlockAudio, showToast]); 
 
  const handlePrevTrack = useCallback(() => { 
    unlockAudio(); 
    ambientEngine.playRadioTuningStatic(); 
    setPlayerCommand({ action: 'PREV', timestamp: Date.now() }); 
    showToast(getRandomPhrase(PREV_PHRASES));; 
  }, [unlockAudio, showToast]); 
 
  const handleVolumeChange = useCallback((vol: number) => { 
    setRadioVolume(vol); 
    if (vol > 0 && isMuted) { 
      setIsMuted(false); 
    } 
  }, [isMuted]); 
 
  const handleAmbientVolumeChange = useCallback((vol: number) => { 
  const newVolume = Math.max(0, Math.min(1, vol)); 
 
  setAmbientVolume(newVolume); 
  ambientEngine.setVolume(newVolume); 
}, []); 
 
  const handleProgressChange = useCallback( 
  (current: number, total: number) => { 
    setCurrentTime(current); 
    setDuration(total); 
  }, 
  []); 
 
const handleSeek = useCallback( 
  (time: number) => { 
    const safeTime = Math.max( 
      0, 
      Math.min( 
        duration || 0, 
        time 
      ) 
    ); 
 
    setCurrentTime(safeTime); 
    setSeekTo(safeTime); 
  }, 
  [duration]); 
 
  const handleToggleAmbience = useCallback(() => { 
    unlockAudio(); 
    setAmbientEnabled((prev) => { 
      const next = !prev; 
      showToast(next ? 'AMBIENCE ON' : 'AMBIENCE OFF'); 
      return next; 
    }); 
  }, [unlockAudio, showToast]); 
 
  const handleStatusChange = useCallback((status: PlayerStatus) => { 
    setPlayerStatus(status); 
    if (status === 'PLAYING') { 
      setIsPlaying(true); 
    } else if (status === 'PAUSED' || status === 'ENDED') { 
      setIsPlaying(false); 
    } 
  }, []); 
 
  const handleTrackChange = useCallback((track: RadioTrack) => { 
    setCurrentTrack(track); 
  }, []); 
 
  const handleErrorChange = useCallback((err: string | null) => { 
    setErrorMessage(err); 
  }, []); 
 
  return ( 
    <div className="scene"> 
      {/* 1. Main Background Image */} 
      <img 
        className="scene-image" 
        alt={config.shopName || 'Kashyap Tea Stall'} 
        src="/chaiTapri.png" 
      /> 
 
      {/* 2. Real-Time Kettle Steam Canvas */} 
      <SteamCanvas /> 
 
      {/* 3. Atmospheric Vignette & Grain */} 
      <div className="vignette" aria-hidden="true" /> 
      <div className="grain" aria-hidden="true" /> 
 
      {/* 4. Top-Left Shop Brand Signboard */} 
      <ShopSign config={config} /> 
 
      {/* 5. Top-Right Ambient Audio & Share Controls */} 
      <div className="top-right"> 
       <AmbienceControl 
  enabled={ambientEnabled} 
  volume={ambientVolume} 
  onVolumeChange={handleAmbientVolumeChange} 
  onToggle={handleToggleAmbience} 
/> 
        <ShareButton onNotify={showToast} /> 
      </div> 
 
      {/* 6. Floating Bottom Radio Player with Full Interactive Controls */} 
      <RadioPlayer 
        status={playerStatus} 
        currentTrack={currentTrack} 
        volume={radioVolume} 
        isMuted={isMuted} 
        onTogglePlay={handleTogglePlay} 
        onToggleMute={handleToggleMute}
        onNext={handleNextTrack} 
        onPrev={handlePrevTrack} 
        onVolumeChange={handleVolumeChange} 
        currentTime={currentTime}
        duration={duration}
        onSeek={handleSeek}
        
      /> 
 
      {/* 7. Bottom Chai Note */} 
      <div className="bottom-note" aria-hidden="true"> 
        BAITHO... CHAI PEEO... AARAM SE... ☕ 
      </div> 
 
      {/* 8. Toast Feedback Message */} 
      <InteractionToast message={toastMessage} /> 
 
      {/* 9. Background Official YouTube IFrame Player */} 
      <YouTubePlayer 
        playlistId={config.youtubePlaylistId || YOUTUBE_PLAYLIST_ID} 
        volume={radioVolume} 
        isMuted={isMuted} 
        isPlaying={isPlaying} 
        onStatusChange={handleStatusChange} 
        onTrackChange={handleTrackChange} 
        onErrorChange={handleErrorChange} 
        command={playerCommand} 
        onProgressChange={handleProgressChange}
        seekTo={seekTo}
      /> 
    </div> 
  ); 
} 
 
 