import React from 'react';
import { PlayerStatus, RadioTrack } from '../types';

interface RadioPlayerProps {
  status: PlayerStatus;
  currentTrack: RadioTrack | null;
  volume: number;
  isMuted: boolean;

  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onVolumeChange: (volume: number) => void;

    // NEW
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
}

const formatTime = (seconds: number) => {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '0:00';
  }

  const totalSeconds = Math.floor(seconds);

  const minutes = Math.floor(
    totalSeconds / 60
  );

  const remainingSeconds =
    totalSeconds % 60;

  return `${minutes}:${remainingSeconds
    .toString()
    .padStart(2, '0')}`;
};

export const RadioPlayer: React.FC<
  RadioPlayerProps
> = ({
  status,
  currentTrack,
  volume,
  isMuted,
  onTogglePlay,
  onNext,
  onPrev,
  onVolumeChange,
  currentTime,
  duration,
  onSeek,
}) => {
  const isPlaying =
    status === 'PLAYING';

  const title =
    currentTrack?.title ||
    'RADIO CHAI TAPRI';

  const artist =
    currentTrack?.author ||
    'Kashyap Tea Stall';

  const thumbnail =
    currentTrack?.id
      ? `https://i.ytimg.com/vi/${currentTrack.id}/hqdefault.jpg`
      : '/chaiTapri.svg';

  const progress =
    duration > 0
      ? Math.min(
          100,
          Math.max(
            0,
            (currentTime / duration) * 100
          )
        )
      : 0;

  const handleProgressClick = (
    e: React.MouseEvent<HTMLDivElement>
  ) => {
    if (duration <= 0) return;

    const rect =
      e.currentTarget.getBoundingClientRect();

    const clickPosition =
      Math.min(
        Math.max(
          e.clientX - rect.left,
          0
        ),
        rect.width
      );

    const percentage =
      clickPosition / rect.width;

    const newTime =
      percentage * duration;

    onSeek(newTime);
  };

  return (
    <div
      className="
        fixed
        left-1/2
        bottom-4
        -translate-x-1/2
        z-50

        w-[calc(100%-30px)]
        max-w-[500px]
        h-[78px]

        rounded-[13px]
        border
        border-[#8d6948]/40

        bg-[#170b04]/92
        backdrop-blur-xl

        shadow-[0_8px_35px_rgba(0,0,0,0.65)]
        overflow-hidden
      "
    >
      {/* TOP GLOW */}
      <div
        className="
          absolute
          inset-x-0
          top-0
          h-px
          bg-gradient-to-r
          from-transparent
          via-[#d5a66f]/60
          to-transparent
        "
      />

      <div className="flex h-full items-center gap-3 px-3">

        {/* =========================
            THUMBNAIL
        ========================== */}

        <div className="relative shrink-0">

          <div
            className={`
              h-[52px]
              w-[52px]

              overflow-hidden
              rounded-full

              border
              border-[#b48a61]/50

              bg-[#2a160b]

              shadow-[0_3px_12px_rgba(0,0,0,0.5)]

              ${
                isPlaying
                  ? 'animate-[spin_18s_linear_infinite]'
                  : ''
              }
            `}
          >
            <img
              src={thumbnail}
              alt={title}
              className="
                h-full
                w-full
                object-cover
              "
              onError={(e) => {
                e.currentTarget.src =
                  '/chaiTapri.svg';
              }}
            />

            {/* VINYL CENTER */}
            <div
              className="
                absolute
                left-1/2
                top-1/2

                h-2
                w-2

                -translate-x-1/2
                -translate-y-1/2

                rounded-full
                border
                border-white/30
                bg-[#1b0d06]
              "
            />
          </div>

          {/* PLAYING DOT */}
          {isPlaying && (
            <div
              className="
                absolute
                -bottom-[2px]
                -right-[2px]

                flex
                h-3.5
                w-3.5

                items-center
                justify-center

                rounded-full
                border
                border-[#170b04]
                bg-[#d7bd91]
              "
            >
              <span
                className="
                  h-1
                  w-1
                  rounded-full
                  bg-[#170b04]
                  animate-pulse
                "
              />
            </div>
          )}
        </div>

        {/* =========================
            SONG INFORMATION
        ========================== */}

        <div className="min-w-0 flex-1">

          <div
            className="
              mb-[1px]
              flex
              items-center
              gap-1.5
            "
          >
            <span
              className="
                text-[7px]
                font-semibold
                tracking-[1.5px]
                text-[#b99b78]/70
              "
            >
              RADIO CHAI TAPRI
            </span>

            {isPlaying && (
              <span
                className="
                  rounded-full
                  border
                  border-[#a87a4e]/30
                  bg-[#8b5e34]/15

                  px-1.5
                  py-[1px]

                  text-[6px]
                  tracking-wider
                  text-[#d8bc92]
                "
              >
                LIVE
              </span>
            )}
          </div>

          <div
            className="
              truncate
              text-[14px]
              font-bold
              tracking-tight
              text-[#f1e6d4]
            "
            title={title}
          >
            {title}
          </div>

          <div
            className="
              truncate
              text-[8px]
              text-[#aa9279]
            "
            title={artist}
          >
            {artist}
          </div>

          {/* =========================
              REAL PROGRESS BAR
          ========================== */}

          <div
            className="
              mt-[4px]
              flex
              items-center
              gap-1.5
            "
          >

            <span
              className="
                min-w-[22px]
                text-[6px]
                text-[#89715a]
              "
            >
              {formatTime(currentTime)}
            </span>

            <div
              className="
                relative
                h-[3px]
                flex-1

                cursor-pointer

                overflow-hidden
                rounded-full

                bg-[#5a4635]/60
              "
              onClick={handleProgressClick}
              role="slider"
              aria-label="Song progress"
              aria-valuemin={0}
              aria-valuemax={duration || 0}
              aria-valuenow={currentTime}
              tabIndex={0}
              onKeyDown={(e) => {
                if (duration <= 0) return;

                if (
                  e.key === 'ArrowRight'
                ) {
                  onSeek(
                    Math.min(
                      duration,
                      currentTime + 5
                    )
                  );
                }

                if (
                  e.key === 'ArrowLeft'
                ) {
                  onSeek(
                    Math.max(
                      0,
                      currentTime - 5
                    )
                  );
                }
              }}
            >
              <div
                className="
                  h-full
                  rounded-full

                  transition-[width]
                  duration-150

                  bg-gradient-to-r
                  from-[#9b7047]
                  to-[#dfc69b]
                "
                style={{
                  width: `${progress}%`,
                }}
              />

              {/* PROGRESS KNOB */}
              {duration > 0 && (
                <div
                  className="
                    absolute
                    top-1/2

                    h-[7px]
                    w-[7px]

                    -translate-y-1/2
                    -translate-x-1/2

                    rounded-full

                    bg-[#eadcc2]

                    shadow-[0_0_5px_rgba(234,220,194,0.8)]
                  "
                  style={{
                    left: `${progress}%`,
                  }}
                />
              )}
            </div>

            <span
              className="
                min-w-[22px]
                text-right
                text-[6px]
                text-[#89715a]
              "
            >
              {formatTime(duration)}
            </span>
          </div>
        </div>

        {/* =========================
            CONTROLS
        ========================== */}

        <div
          className="
            flex
            shrink-0
            items-center
            gap-1
          "
        >

          {/* PREVIOUS */}

          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous song"
            title="Pichhla Gaana"
            className="
              flex
              h-7
              w-7

              items-center
              justify-center

              rounded-full

              text-[#c9b49a]

              transition-all
              hover:bg-white/5
              hover:text-white

              active:scale-90
            "
          >
            <span
              className="
                relative
                text-[12px]
              "
            >
              <span
                className="
                  absolute
                  -left-[3px]
                  top-[3px]

                  h-2
                  w-[2px]

                  rounded
                  bg-current
                "
              />

              ◀
            </span>
          </button>

          {/* PLAY / PAUSE */}

          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={
              isPlaying
                ? 'Pause'
                : 'Play'
            }
            title={
              isPlaying
                ? 'Radio Pause'
                : 'Radio Play'
            }
            className="
              flex
              h-[52px]
              w-[52px]

              items-center
              justify-center

              rounded-full

              bg-[#eadcc2]
              text-[#1b0d06]

              shadow-[0_4px_14px_rgba(0,0,0,0.4)]

              transition-all
              hover:scale-105
              hover:bg-[#f4e8d0]

              active:scale-95
            "
          >
            {isPlaying ? (
              <span
                className="
                  flex
                  gap-[3px]
                "
              >
                <span
                  className="
                    h-4
                    w-[2px]
                    rounded-full
                    bg-current
                  "
                />

                <span
                  className="
                    h-4
                    w-[2px]
                    rounded-full
                    bg-current
                  "
                />
              </span>
            ) : (
              <span
                className="
                  ml-[2px]
                  text-[14px]
                "
              >
                ▶
              </span>
            )}
          </button>

          {/* NEXT */}

          <button
            type="button"
            onClick={onNext}
            aria-label="Next song"
            title="Agla Gaana"
            className="
              flex
              h-7
              w-7

              items-center
              justify-center

              rounded-full

              text-[#c9b49a]

              transition-all
              hover:bg-white/5
              hover:text-white

              active:scale-90
            "
          >
            <span
              className="
                relative
                text-[12px]
              "
            >
              ▶

              <span
                className="
                  absolute
                  -right-[3px]
                  top-[3px]

                  h-2
                  w-[2px]

                  rounded
                  bg-current
                "
              />
            </span>
          </button>
        </div>

        {/* =========================
            VOLUME
        ========================== */}

        <div
          className="
            flex
            items-center
            gap-1
          "
        >
          <button
            type="button"
            onClick={() =>
              onVolumeChange(
                isMuted ? 0.7 : 0
              )
            }
            title={
              isMuted
                ? 'Unmute'
                : 'Mute'
            }
            className="
              text-[11px]
              text-[#c9b49a]

              transition-colors

              hover:text-white
            "
          >
            {isMuted || volume === 0
              ? '🔇'
              : '🔊'}
          </button>

          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={
              isMuted
                ? 0
                : volume
            }
            onChange={(e) =>
              onVolumeChange(
                Number(e.target.value)
              )
            }
            aria-label="Volume"
            className="
              hidden
              h-[3px]
              w-[65px]

              cursor-pointer

              appearance-none
              rounded-full

              bg-[#5b4634]

              accent-[#d7bd91]

              sm:block
            "
          />
        </div>
      </div>

      {/* BOTTOM LINE */}

      <div
        className="
          absolute
          bottom-0
          left-0

          h-[1px]
          w-full

          bg-gradient-to-r
          from-transparent
          via-[#8d6948]/30
          to-transparent
        "
      />
    </div>
  );
};