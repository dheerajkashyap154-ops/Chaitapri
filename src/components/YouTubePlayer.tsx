import React, { useEffect, useRef, useState, useCallback } from 'react';
import { PlayerStatus, RadioTrack } from '../types';

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

interface YouTubePlayerProps {
  playlistId: string;
  volume: number;
  isMuted: boolean;
  isPlaying: boolean;
  onStatusChange: (status: PlayerStatus) => void;
  onTrackChange: (track: RadioTrack) => void;
  onPlaylistLoaded?: (tracks: RadioTrack[]) => void;
  onErrorChange: (error: string | null) => void;
  command: { action: string; timestamp: number } | null;

  // NEW
  onProgressChange?: (currentTime: number, duration: number) => void;
  seekTo?: number | null;
}

export const YouTubePlayer: React.FC<YouTubePlayerProps> = ({
  playlistId,
  volume,
  isMuted,
  isPlaying,
  onStatusChange,
  onTrackChange,
  onPlaylistLoaded,
  onErrorChange,
  command,
  onProgressChange,
  seekTo,
}) => {
  const playerRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [isApiReady, setIsApiReady] = useState<boolean>(false);
  const [isPlayerReady, setIsPlayerReady] = useState<boolean>(false);

  const lastPlaylistIdRef = useRef<string>('');
  const lastCommandTimeRef = useRef<number>(0);
  const lastSeekTimeRef = useRef<number | null>(null);

  // =========================================
  // 1. LOAD YOUTUBE IFRAME API
  // =========================================

  useEffect(() => {
    if (window.YT && window.YT.Player) {
      setIsApiReady(true);
      return;
    }

    const prevCallback = window.onYouTubeIframeAPIReady;

    window.onYouTubeIframeAPIReady = () => {
      if (prevCallback) prevCallback();
      setIsApiReady(true);
    };

    if (!document.getElementById('youtube-iframe-api-script')) {
      const tag = document.createElement('script');

      tag.id = 'youtube-iframe-api-script';
      tag.src = 'https://www.youtube.com/iframe_api';

      const firstScriptTag =
        document.getElementsByTagName('script')[0];

      firstScriptTag.parentNode?.insertBefore(
        tag,
        firstScriptTag
      );
    }
  }, []);

  // =========================================
  // 2. UPDATE TRACK INFORMATION
  // =========================================

  const updateTrackInfo = useCallback(() => {
    if (
      !playerRef.current ||
      typeof playerRef.current.getVideoData !== 'function'
    ) {
      return;
    }

    try {
      const data = playerRef.current.getVideoData();

      const playlist =
        playerRef.current.getPlaylist?.() || [];

      const currentIndex =
        playerRef.current.getPlaylistIndex?.() || 0;

      const track: RadioTrack = {
        id: data?.video_id || '',
        title:
          data?.title ||
          'Purana Gaana (Retro Classic)',
        author:
          data?.author ||
          'Radio Chai Tapri',
        index: currentIndex,
      };

      onTrackChange(track);
      onErrorChange(null);

      if (playlist.length > 0 && onPlaylistLoaded) {
        const loadedTracks: RadioTrack[] =
          playlist.map((id: string, idx: number) => ({
            id,
            title:
              idx === currentIndex && data?.title
                ? data.title
                : `Track #${idx + 1}`,
            author:
              idx === currentIndex && data?.author
                ? data.author
                : 'Chai Radio',
            index: idx,
          }));

        onPlaylistLoaded(loadedTracks);
      }
    } catch {
      // Ignore
    }
  }, [
    onTrackChange,
    onErrorChange,
    onPlaylistLoaded,
  ]);

  // =========================================
  // 3. INITIALIZE PLAYER
  // =========================================

  useEffect(() => {
    if (!isApiReady || !containerRef.current) {
      return;
    }

    if (playerRef.current) {
      try {
        playerRef.current.destroy();
      } catch {
        // Ignore
      }
    }

    const cleanPlaylistId = playlistId.trim();

    lastPlaylistIdRef.current = cleanPlaylistId;

    try {
      playerRef.current = new window.YT.Player(
        containerRef.current,
        {
          height: '180',
          width: '320',

          playerVars: {
            listType: 'playlist',
            list: cleanPlaylistId,
            autoplay: 0,
            controls: 0,
            modestbranding: 1,
            rel: 0,
            playsinline: 1,
            enablejsapi: 1,
            origin: window.location.origin,
          },

          events: {
            onReady: (event: any) => {
              setIsPlayerReady(true);

              try {
                event.target.setVolume(
                  Math.round(volume * 100)
                );

                if (isMuted) {
                  event.target.mute();
                } else {
                  event.target.unMute();
                }
              } catch {
                // Ignore
              }

              onStatusChange('UNSTARTED');

              updateTrackInfo();
            },

            onStateChange: (event: any) => {
              const state = event.data;

              if (state === 1) {
                // PLAYING
                onStatusChange('PLAYING');
                updateTrackInfo();
              } else if (state === 2) {
                // PAUSED
                onStatusChange('PAUSED');
              } else if (state === 3) {
                // BUFFERING
                onStatusChange('BUFFERING');
              } else if (state === 0) {
                // ENDED
                onStatusChange('ENDED');

                // Make sure progress reaches 100%
                try {
                  const duration =
                    playerRef.current?.getDuration?.() || 0;

                  onProgressChange?.(
                    duration,
                    duration
                  );
                } catch {
                  // Ignore
                }
              } else if (state === 5) {
                // CUED
                onStatusChange('UNSTARTED');
                updateTrackInfo();
              }
            },

            onError: (event: any) => {
              console.warn(
                'YouTube Player Error code:',
                event.data
              );

              const errCode = event.data;

              let msg =
                'Radio ki playlist nahi mil rahi.';

              if (
                errCode === 100 ||
                errCode === 101 ||
                errCode === 150
              ) {
                msg =
                  'Gaana nahi mil raha... agla lagate hain.';
              } else if (errCode === 2) {
                msg =
                  'Playlist ID galat lag rahi hai. Settings se nayi playlist daalein.';
              }

              onErrorChange(msg);
              onStatusChange('ERROR');

              setTimeout(() => {
                try {
                  if (
                    playerRef.current &&
                    typeof playerRef.current.nextVideo ===
                      'function'
                  ) {
                    playerRef.current.nextVideo();
                  }
                } catch {
                  // Ignore
                }
              }, 1800);
            },
          },
        }
      );
    } catch (err) {
      console.error(
        'Error creating YouTube player:',
        err
      );

      onErrorChange('Radio connection error.');
      onStatusChange('ERROR');
    }

    return () => {
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // Ignore
        }
      }
    };
  }, [isApiReady, playlistId]);

  // =========================================
  // 4. LIVE PROGRESS TRACKING
  // =========================================

  useEffect(() => {
    if (!isPlayerReady || !playerRef.current) {
      return;
    }

    const updateProgress = () => {
      try {
        if (
          !playerRef.current ||
          typeof playerRef.current.getCurrentTime !==
            'function'
        ) {
          return;
        }

        const currentTime =
          Number(
            playerRef.current.getCurrentTime()
          ) || 0;

        const duration =
          Number(
            playerRef.current.getDuration()
          ) || 0;

        onProgressChange?.(
          currentTime,
          duration
        );
      } catch {
        // Ignore
      }
    };

    // Update immediately
    updateProgress();

    // Update 4 times per second
    const interval = window.setInterval(
      updateProgress,
      250
    );

    return () => {
      window.clearInterval(interval);
    };
  }, [
    isPlayerReady,
    isPlaying,
    onProgressChange,
  ]);

  // =========================================
  // 5. PLAYLIST CHANGE
  // =========================================

  useEffect(() => {
    if (
      !isPlayerReady ||
      !playerRef.current
    ) {
      return;
    }

    const cleanId = playlistId.trim();

    if (
      cleanId &&
      cleanId !== lastPlaylistIdRef.current
    ) {
      lastPlaylistIdRef.current = cleanId;

      try {
        if (
          typeof playerRef.current.cuePlaylist ===
          'function'
        ) {
          onStatusChange('TUNING');

          playerRef.current.cuePlaylist({
            listType: 'playlist',
            list: cleanId,
          });
        }
      } catch (err) {
        console.warn(
          'Error loading new playlist in player:',
          err
        );
      }
    }
  }, [
    playlistId,
    isPlayerReady,
    onStatusChange,
  ]);

  // =========================================
  // 6. VOLUME + MUTE
  // =========================================

  useEffect(() => {
    if (
      !isPlayerReady ||
      !playerRef.current
    ) {
      return;
    }

    try {
      if (
        typeof playerRef.current.setVolume ===
        'function'
      ) {
        playerRef.current.setVolume(
          Math.round(volume * 100)
        );
      }

      if (isMuted) {
        playerRef.current.mute?.();
      } else {
        playerRef.current.unMute?.();
      }
    } catch {
      // Ignore
    }
  }, [
    volume,
    isMuted,
    isPlayerReady,
  ]);

  // =========================================
  // 7. PLAY / PAUSE
  // =========================================

  useEffect(() => {
    if (
      !isPlayerReady ||
      !playerRef.current
    ) {
      return;
    }

    try {
      const state =
        playerRef.current.getPlayerState?.();

      if (
        isPlaying &&
        state !== 1 &&
        state !== 3
      ) {
        playerRef.current.playVideo?.();
      } else if (
        !isPlaying &&
        state === 1
      ) {
        playerRef.current.pauseVideo?.();
      }
    } catch {
      // Ignore
    }
  }, [
    isPlaying,
    isPlayerReady,
  ]);

  // =========================================
  // 8. SEEK
  // =========================================

  useEffect(() => {
    if (
      seekTo === null ||
      seekTo === undefined ||
      !isPlayerReady ||
      !playerRef.current
    ) {
      return;
    }

    if (lastSeekTimeRef.current === seekTo) {
      return;
    }

    lastSeekTimeRef.current = seekTo;

    try {
      if (
        typeof playerRef.current.seekTo ===
        'function'
      ) {
        playerRef.current.seekTo(
          Math.max(0, seekTo),
          true
        );
      }
    } catch {
      // Ignore
    }
  }, [
    seekTo,
    isPlayerReady,
  ]);

  // =========================================
  // 9. COMMANDS
  // =========================================

  useEffect(() => {
    if (
      !command ||
      !isPlayerReady ||
      !playerRef.current
    ) {
      return;
    }

    if (
      command.timestamp ===
      lastCommandTimeRef.current
    ) {
      return;
    }

    lastCommandTimeRef.current =
      command.timestamp;

    try {
      if (command.action === 'NEXT') {
        playerRef.current.nextVideo?.();
        onStatusChange('TUNING');
      } else if (
        command.action === 'PREV'
      ) {
        playerRef.current.previousVideo?.();
        onStatusChange('TUNING');
      } else if (
        command.action.startsWith('PLAY_INDEX_')
      ) {
        const idx = parseInt(
          command.action.replace(
            'PLAY_INDEX_',
            ''
          ),
          10
        );

        if (!isNaN(idx)) {
          playerRef.current.playVideoAt?.(idx);
          onStatusChange('TUNING');
        }
      }
    } catch {
      // Ignore
    }
  }, [
    command,
    isPlayerReady,
    onStatusChange,
  ]);

  return (
    <div
      className="
        absolute
        -left-[9999px]
        -top-[9999px]
        h-1
        w-1
        overflow-hidden
        pointer-events-none
        opacity-0
      "
      aria-hidden="true"
    >
      <div
        ref={containerRef}
        id="yt-tapri-radio-player"
      />
    </div>
  );
};