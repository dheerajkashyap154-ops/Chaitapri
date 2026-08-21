import React, { useEffect, useRef } from 'react';

export const SteamCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    /*
     * ORIGINAL IMAGE SIZE
     * Nighttime Chai Stall Under the Stars
     */
    const IMG_W = 941;
    const IMG_H = 1672;

    /*
     * STEAM SOURCES
     *
     * Coordinates are based on the original 941 x 1672 image.
     *
     * x = left/right
     * y = top/bottom
     *
     * If any steam needs adjustment later,
     * only change these coordinates.
     */

    const emitters = [
  // Shop counter kettles
  {
    name: 'kettle-left',
    x: 300,
    y: 855,
    spread: 18,
    rise: 115,
    size: 13,
    density: 14,
  },

  {
    name: 'kettle-middle',
    x: 383,
    y: 855,
    spread: 18,
    rise: 120,
    size: 13,
    density: 14,
  },

  {
    name: 'kettle-right',
    x: 465,
    y: 858,
    spread: 16,
    rise: 130,
    size: 24,
    density: 45,
  },

  // Large foreground kettle
  {
    name: 'front-kettle',
    x: 177,
    y: 1040,
    spread: 17,
    rise: 100,
    size: 1,
    density: 2,
  },

  // Left customer glass — steam from the TOP/RIM of glass
{
  name: 'customer-glass-left',
  x: 687,
  y: 1100,
  spread: 9,
  rise: 60,
  size: 11,
  density: 25,
},

// Right customer glass — steam from the TOP/RIM of glass
{
  name: 'customer-glass-right',
  x: 791,
  y: 1118,
  spread: 10,
  rise: 60,
  size: 9,
  density: 25,
},
];
    interface SteamParticle {
      t: number;
      life: number;
      size: number;
      drift: number;
      seed: number;
      alpha: number;
    }

    interface EmitterParticles {
      emitter: typeof emitters[number];
      particles: SteamParticle[];
    }

    let animationId = 0;
    let last = performance.now();

    let scaleX = 1;
    let scaleY = 1;

    /*
     * IMPORTANT:
     * This uses separate X/Y scaling.
     *
     * That matches object-fit: fill / stretched SVG.
     * Therefore steam stays attached to the correct
     * position even when the screen ratio changes.
     */
    function resize() {
      const width = window.innerWidth;
      const height = window.innerHeight;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);

      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      scaleX = width / IMG_W;
      scaleY = height / IMG_H;
    }

    function makeParticle(
      emitter: typeof emitters[number],
      delay: number
    ): SteamParticle {
      return {
        t: -delay,

        life:
          2.8 +
          Math.random() * 2.0,

        size:
          emitter.size *
          (0.75 + Math.random() * 0.9),

        drift:
          Math.random() * Math.PI * 3,

        seed:
          Math.random() * 100,

        alpha:
          0.20 +
          Math.random() * 0.22,
      };
    }

    /*
     * Create particles for every steam source.
     */
    const systems: EmitterParticles[] = emitters.map((emitter) => ({
      emitter,

      particles: Array.from(
        { length: emitter.density },
        () =>
          makeParticle(
            emitter,
            Math.random() * 3
          )
      ),
    }));

    function resetParticle(
      p: SteamParticle,
      emitter: typeof emitters[number]
    ) {
      p.t = 0;

      p.life =
        2.8 +
        Math.random() * 2.0;

      p.size =
        emitter.size *
        (0.75 + Math.random() * 0.6);

      p.drift =
        Math.random() * Math.PI * 2;

      p.seed =
        Math.random() * 100;

      p.alpha =
        0.12 +
        Math.random() * 0.16;
    }

    function drawSteamParticle(
      p: SteamParticle,
      emitter: typeof emitters[number]
    ) {
      const q = p.t / p.life;

      /*
       * Steam rises upward.
       */
      const rise =
        q *
        emitter.rise;

      /*
       * Natural side-to-side movement.
       */
      const sway =
        Math.sin(
          p.seed + q * 5.5
        ) *
        emitter.spread *
        (0.25 + q)
        +
        Math.sin(
          p.seed * 1.7 + q * 9
        ) *
        emitter.spread *
        0.35;

      const x =
        emitter.x +
        sway;

      const y =
        emitter.y -
        rise;

      /*
       * Fade in / fade out.
       */
      const fadeIn =
        Math.min(q / 0.12, 1);

      const fadeOut =
        Math.max(
          0,
          1 - q / 0.82
        );

      const alpha =
        p.alpha *
        fadeIn *
        fadeOut;

      if (alpha <= 0) return;

      /*
       * Convert image coordinates
       * to actual screen coordinates.
       */
      const screenX =
        x * scaleX;

      const screenY =
        y * scaleY;

      const particleWidth =
        p.size *
        (0.7 + q * 0.8) *
        scaleX;

      const particleHeight =
        p.size *
        (1.2 + q * 1.0) *
        scaleY;

      ctx.save();

      ctx.globalAlpha = alpha;

      /*
       * Soft realistic steam.
       */
      try {
        ctx.filter =
          `blur(${Math.max(
            1,
            2.5 * Math.min(scaleX, scaleY)
          )}px)`;
      } catch {
        // Ignore if filter unsupported.
      }

      const radius =
        p.size *
        Math.min(scaleX, scaleY) *
        2.5;

      const gradient =
        ctx.createRadialGradient(
          screenX,
          screenY,
          0,
          screenX,
          screenY,
          Math.max(2, radius)
        );

      gradient.addColorStop(
        0,
        'rgba(245,238,220,0.60)'
      );

      gradient.addColorStop(
        0.42,
        'rgba(238,230,211,0.25)'
      );

      gradient.addColorStop(
        1,
        'rgba(238,230,211,0)'
      );

      ctx.fillStyle = gradient;

      ctx.beginPath();

      ctx.ellipse(
        screenX,
        screenY,
        Math.max(1, particleWidth),
        Math.max(1, particleHeight),
        Math.sin(
          p.seed + q * 3
        ),
        0,
        Math.PI * 2
      );

      ctx.fill();

      ctx.restore();
    }

    /*
     * Thin wisps.
     *
     * Kettles get stronger wisps.
     * Glasses get much thinner wisps.
     */
    function drawWisp(
      emitter: typeof emitters[number],
      now: number,
      index: number
    ) {
      const isGlass =
        emitter.name.includes('glass');

      const phase =
        now / 1300 +
        index * 2.1;

      const points = 20;

      ctx.save();

      ctx.globalCompositeOperation =
        'screen';

      ctx.beginPath();

      for (
        let i = 0;
        i <= points;
        i++
      ) {
        const q =
          i / points;

        const x =
          emitter.x +
          Math.sin(
            phase +
            q * 5.2 +
            index
          ) *
          emitter.spread *
          0.65 *
          q;

        const y =
          emitter.y -
          q *
          emitter.rise *
          (isGlass ? 0.9 : 0.72);

        const screenX =
          x * scaleX;

        const screenY =
          y * scaleY;

        if (i === 0) {
          ctx.moveTo(
            screenX,
            screenY
          );
        } else {
          ctx.lineTo(
            screenX,
            screenY
          );
        }
      }

      ctx.strokeStyle =
        isGlass
          ? 'rgba(238,231,214,0.07)'
          : 'rgba(238,231,214,0.11)';

      ctx.lineWidth =
        Math.max(
          0.5,
          (isGlass ? 1.1 : 2.0) *
            Math.min(scaleX, scaleY)
        );

      try {
        ctx.filter =
          `blur(${isGlass ? 1.2 : 2}px)`;
      } catch {
        // Ignore.
      }

      ctx.stroke();

      ctx.restore();
    }

    function draw(now: number) {
      const dt =
        Math.min(
          (now - last) / 1000,
          0.05
        );

      last = now;

      ctx.clearRect(
        0,
        0,
        window.innerWidth,
        window.innerHeight
      );

      /*
       * Draw every steam source.
       */
      systems.forEach(
        ({ emitter, particles }) => {
          particles.forEach((p) => {
            p.t += dt*1.5;

            if (p.t < 0) return;

            if (p.t > p.life) {
              resetParticle(
                p,
                emitter
              );
              return;
            }

            drawSteamParticle(
              p,
              emitter
            );
          });
        }
      );

      /*
       * Add wisps to every source.
       */
      emitters.forEach(
        (emitter, index) => {
          drawWisp(
            emitter,
            now,
            index
          );
        }
      );

      animationId =
        requestAnimationFrame(draw);
    }

    resize();

    window.addEventListener(
      'resize',
      resize,
      { passive: true }
    );

    animationId =
      requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(
        animationId
      );

      window.removeEventListener(
        'resize',
        resize
      );
    };
  }, []);

  return (
    <canvas
      id="steamCanvas"
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 3,
        pointerEvents: 'none',
      }}
    />
  );
};