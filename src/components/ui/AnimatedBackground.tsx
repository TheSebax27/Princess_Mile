import { useEffect, useRef } from 'react';

const IS_MOBILE = typeof window !== 'undefined' && window.innerWidth < 768;

export function AnimatedBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let stars: { x: number; y: number; r: number; baseAlpha: number; speed: number; phase: number }[] = [];
    let raf = 0;
    let t = 0;
    let lastFrame = 0;
    const targetInterval = IS_MOBILE ? 50 : 16; // ~20fps mobile, ~60fps desktop

    function resize() {
      w = canvas!.width = window.innerWidth;
      h = canvas!.height = window.innerHeight;
      initStars();
    }

    function initStars() {
      const divisor = IS_MOBILE ? 25000 : 9000;
      const count = Math.min(Math.floor((w * h) / divisor), IS_MOBILE ? 40 : 200);
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.3 + 0.2,
        baseAlpha: Math.random() * 0.6 + 0.2,
        speed: Math.random() * 0.6 + 0.2,
        phase: Math.random() * Math.PI * 2,
      }));
    }

    function animate(now: number) {
      raf = requestAnimationFrame(animate);
      if (now - lastFrame < targetInterval) return;
      lastFrame = now;

      t += targetInterval / 1000;
      ctx!.clearRect(0, 0, w, h);
      for (const s of stars) {
        const flicker = Math.sin(t * s.speed + s.phase) * 0.35 + 0.65;
        const alpha = s.baseAlpha * flicker;
        ctx!.beginPath();
        ctx!.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx!.fillStyle = `rgba(255,${210 + Math.floor(20 * flicker)},215,${alpha})`;
        ctx!.fill();
      }
    }

    resize();
    raf = requestAnimationFrame(animate);
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="animated-bg" aria-hidden="true">
      <canvas ref={canvasRef} className="animated-bg-canvas" />
      <div className="glow-orb orb-a" />
      {!IS_MOBILE && <div className="glow-orb orb-b" />}
      {!IS_MOBILE && (
        <>
          <div className="ribbon ribbon-left">
            <svg viewBox="0 0 800 600" preserveAspectRatio="none">
              <defs>
                <linearGradient id="ribbonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#ff3b48" stopOpacity="0.9" />
                  <stop offset="50%" stopColor="#ff1e2d" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#7a0d15" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path className="ribbon-path" d="M -50 480 C 150 520, 250 380, 380 300 S 620 120, 850 60" />
            </svg>
          </div>
          <div className="ribbon ribbon-right">
            <svg viewBox="0 0 800 600" preserveAspectRatio="none">
              <path className="ribbon-path" d="M -50 40 C 150 20, 300 200, 420 300 S 650 500, 850 560" stroke="url(#ribbonGrad)" />
            </svg>
          </div>
        </>
      )}
    </div>
  );
}
