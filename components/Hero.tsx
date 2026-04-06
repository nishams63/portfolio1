'use client';

import { useEffect, useRef, useState, Suspense } from 'react';
import dynamic from 'next/dynamic';

const FloatingShape = dynamic(() => import('./three/FloatingShape'), {
  ssr: false,
  loading: () => null,
});

/* ─────────────── Cursor glow ─────────────── */
function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const move = (e: MouseEvent) => {
      if (!ref.current) return;
      ref.current.style.left = `${e.clientX}px`;
      ref.current.style.top  = `${e.clientY}px`;
    };
    window.addEventListener('mousemove', move);
    return () => window.removeEventListener('mousemove', move);
  }, []);
  return (
    <div
      ref={ref}
      className="fixed pointer-events-none -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ease-out"
      style={{
        zIndex: 9998,
        width: 380,
        height: 380,
        background: 'radial-gradient(circle, rgba(201,168,76,0.08) 0%, transparent 65%)',
        borderRadius: '50%',
      }}
    />
  );
}

/* ─────────────── Animated counter ─────────────── */
function Counter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [val, setVal] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      observer.disconnect();
      let start = 0;
      const step = target / 60;
      const timer = setInterval(() => {
        start += step;
        if (start >= target) { setVal(target); clearInterval(timer); }
        else setVal(Math.floor(start));
      }, 22);
    }, { threshold: 0.3 });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [target]);
  return <span ref={ref}>{val}{suffix}</span>;
}

/* ─────────────── Marquee ─────────────── */
const ITEMS = [
  'AI AUTOMATION','◆','CONTENT STRATEGY','◆',
  'BRAND GROWTH','◆','VIDEO PRODUCTION','◆',
  'AI AUTOMATION','◆','CONTENT STRATEGY','◆',
  'BRAND GROWTH','◆','VIDEO PRODUCTION','◆',
];
function Marquee({ reverse = false }) {
  return (
    <div className="overflow-hidden">
      <div
        className="flex gap-8 whitespace-nowrap py-2.5"
        style={{
          width: 'max-content',
          animation: `${reverse ? 'marqueeRev' : 'marqueeFwd'} 28s linear infinite`,
        }}
      >
        {[...ITEMS, ...ITEMS].map((t, i) => (
          <span key={i} className={
            t === '◆'
              ? 'text-gold text-[0.5rem]'
              : 'font-mono text-[0.58rem] tracking-[0.28em] text-ivory/30 uppercase'
          }>{t}</span>
        ))}
      </div>
    </div>
  );
}

/* ─────────────── Main ─────────────── */
export default function Hero() {
  const [mounted, setMounted] = useState(false);
  const [glitch, setGlitch] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Random glitch trigger
    const glitchLoop = () => {
      const delay = 3000 + Math.random() * 5000;
      setTimeout(() => {
        setGlitch(true);
        setTimeout(() => { setGlitch(false); glitchLoop(); }, 200);
      }, delay);
    };
    glitchLoop();
  }, []);

  return (
    <>
      {/* ── All keyframes ── */}
      <style>{`
        @keyframes marqueeFwd { from{transform:translateX(0)} to{transform:translateX(-50%)} }
        @keyframes marqueeRev { from{transform:translateX(-50%)} to{transform:translateX(0)} }

        @keyframes heroReveal {
          from { opacity:0; transform:translateY(50px) skewY(2deg); }
          to   { opacity:1; transform:translateY(0) skewY(0); }
        }
        @keyframes fadeSlideRight {
          from { opacity:0; transform:translateX(-24px); }
          to   { opacity:1; transform:translateX(0); }
        }
        @keyframes scaleIn {
          from { opacity:0; transform:scale(0.85); }
          to   { opacity:1; transform:scale(1); }
        }
        @keyframes glowPulse {
          0%,100% { opacity:0.07; transform:scale(1); }
          50%      { opacity:0.15; transform:scale(1.1); }
        }
        @keyframes spinSlow {
          from { transform:rotate(0deg); }
          to   { transform:rotate(360deg); }
        }
        @keyframes borderGlow {
          0%,100% { box-shadow: 0 0 0px rgba(201,168,76,0); }
          50%      { box-shadow: 0 0 30px rgba(201,168,76,0.25); }
        }
        @keyframes glitchA {
          0%,100% { clip-path:inset(0 0 100% 0); transform:translate(0); }
          10%      { clip-path:inset(10% 0 60% 0); transform:translate(-4px,2px); }
          20%      { clip-path:inset(50% 0 20% 0); transform:translate(4px,-2px); }
          30%      { clip-path:inset(80% 0 5% 0);  transform:translate(-3px,1px); }
          40%      { clip-path:inset(0 0 100% 0);  transform:translate(0); }
        }
        @keyframes glitchB {
          0%,100% { clip-path:inset(0 0 100% 0); transform:translate(0); }
          10%      { clip-path:inset(60% 0 10% 0); transform:translate(4px,-2px); }
          20%      { clip-path:inset(20% 0 50% 0); transform:translate(-4px,2px); }
          30%      { clip-path:inset(5% 0 80% 0);  transform:translate(3px,-1px); }
          40%      { clip-path:inset(0 0 100% 0);  transform:translate(0); }
        }
        .glitch-wrap { position:relative; display:inline-block; }
        .glitch-wrap::before,
        .glitch-wrap::after {
          content: attr(data-text);
          position:absolute; inset:0;
          font-family:inherit; font-size:inherit; font-weight:inherit;
          line-height:inherit; letter-spacing:inherit;
          pointer-events:none;
        }
        .glitch-wrap.active::before {
          color:#FFD97A;
          animation: glitchA 0.2s steps(1) both;
        }
        .glitch-wrap.active::after {
          color:#ff6b6b;
          animation: glitchB 0.2s steps(1) 0.05s both;
        }

        .tag-badge {
          display:inline-flex; align-items:center; gap:6px;
          padding:6px 14px;
          border:1px solid rgba(201,168,76,0.25);
          background:rgba(201,168,76,0.06);
          font-family:var(--font-mono);
          font-size:0.6rem; letter-spacing:0.22em;
          text-transform:uppercase; color:#C9A84C;
        }
        .stat-box {
          padding:20px 24px;
          border:1px solid rgba(255,255,255,0.06);
          background:rgba(255,255,255,0.02);
          transition: border-color 0.3s, background 0.3s;
        }
        .stat-box:hover {
          border-color:rgba(201,168,76,0.3);
          background:rgba(201,168,76,0.04);
        }
      `}</style>

      {mounted && <CursorGlow />}

      <section
        id="hero"
        className="relative min-h-screen flex flex-col overflow-hidden bg-obsidian"
      >
        {/* ══ BACKGROUND LAYERS ══ */}

        {/* Deep radial glow — top right */}
        <div className="absolute inset-0 pointer-events-none" style={{ zIndex: 0 }}>
          <div className="absolute w-[1000px] h-[1000px] rounded-full"
            style={{
              top:'-10%', right:'-20%',
              background:'radial-gradient(circle, rgba(201,168,76,0.1) 0%, transparent 60%)',
              animation:'glowPulse 7s ease-in-out infinite',
            }}
          />
          <div className="absolute w-[600px] h-[600px] rounded-full"
            style={{
              bottom:'5%', left:'-10%',
              background:'radial-gradient(circle, rgba(201,168,76,0.06) 0%, transparent 65%)',
              animation:'glowPulse 9s ease-in-out infinite 3s',
            }}
          />
        </div>

        {/* Subtle dot-grid bg */}
        <div className="absolute inset-0 pointer-events-none" style={{
          zIndex:0,
          backgroundImage:'radial-gradient(rgba(201,168,76,0.07) 1px, transparent 1px)',
          backgroundSize:'48px 48px',
          maskImage:'radial-gradient(ellipse 80% 80% at 50% 50%, black, transparent)',
          WebkitMaskImage:'radial-gradient(ellipse 80% 80% at 50% 50%, black, transparent)',
        }} />

        {/* ══ 3D SCENE ══ */}
        <div className="absolute inset-0 md:left-[38%]" style={{ zIndex: 2 }}>
          {mounted && (
            <Suspense fallback={null}>
              <FloatingShape />
            </Suspense>
          )}
        </div>

        {/* Left edge vertical line */}
        <div className="absolute left-[38%] top-0 bottom-0 w-[1px] hidden lg:block pointer-events-none"
          style={{ zIndex:3, background:'linear-gradient(to bottom, transparent 0%, rgba(201,168,76,0.15) 30%, rgba(201,168,76,0.15) 70%, transparent 100%)' }}
        />

        {/* Spinning decorative circle — top left corner */}
        <div className="absolute top-24 left-8 w-16 h-16 hidden xl:block pointer-events-none" style={{ zIndex:4 }}>
          <svg viewBox="0 0 64 64" className="w-full h-full" style={{ animation:'spinSlow 20s linear infinite' }}>
            <circle cx="32" cy="32" r="28" fill="none" stroke="rgba(201,168,76,0.2)" strokeWidth="0.5" strokeDasharray="4 6" />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-1.5 h-1.5 rounded-full bg-gold/50" />
          </div>
        </div>

        {/* Top rule */}
        <div className="absolute top-0 inset-x-0 h-[1px]"
          style={{ zIndex:5, background:'linear-gradient(90deg,transparent,rgba(201,168,76,0.3) 50%,transparent)' }}
        />

        {/* ══ CONTENT ══ */}
        <div className="relative flex flex-col justify-center min-h-screen max-w-7xl mx-auto px-6 lg:px-14 w-full py-28" style={{ zIndex:6 }}>

          {/* ── Ghost "NISHAM" background text ── */}
          <div
            className="absolute select-none pointer-events-none"
            style={{
              top: '50%', left: '-2%',
              transform: 'translateY(-50%)',
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(8rem, 22vw, 20rem)',
              fontWeight: 300,
              letterSpacing: '-0.04em',
              lineHeight: 1,
              color: 'transparent',
              WebkitTextStroke: '1px rgba(201,168,76,0.06)',
              whiteSpace: 'nowrap',
              zIndex: -1,
            }}
          >
            NISHAM
          </div>

          {/* ── Left content column ── */}
          <div className="max-w-[580px]">

            {/* Row: label + live dot */}
            <div className="flex items-center gap-4 mb-8"
              style={{ animation:'fadeSlideRight 0.5s ease 0.1s both' }}>
              <span className="tag-badge">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-400" />
                </span>
                AI Automation Specialist
              </span>
            </div>

            {/* ── GIANT NAME with glitch ── */}
            <div className="mb-3 overflow-hidden"
              style={{ animation:'heroReveal 0.7s cubic-bezier(0.16,1,0.3,1) 0.2s both' }}>
              <div
                className={`glitch-wrap ${glitch ? 'active' : ''}`}
                data-text="NISHAM"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(5.5rem,13vw,11rem)',
                  fontWeight: 300,
                  lineHeight: 0.88,
                  letterSpacing: '-0.03em',
                  color: '#F5F0E8',
                }}
              >
                <span style={{ color:'#C9A84C', textShadow:'0 0 60px rgba(201,168,76,0.5), 0 0 120px rgba(201,168,76,0.2)' }}>N</span>
                <span>ISHAM</span>
              </div>
            </div>

            {/* Subtitle role */}
            <div className="mb-8 overflow-hidden"
              style={{ animation:'heroReveal 0.7s cubic-bezier(0.16,1,0.3,1) 0.35s both' }}>
              <p className="font-mono text-[0.7rem] tracking-[0.35em] text-gold/60 uppercase">
                Content · Strategy · AI Systems
              </p>
            </div>

            {/* ── Tagline ── */}
            <div className="mb-10 relative pl-5"
              style={{ animation:'heroReveal 0.7s cubic-bezier(0.16,1,0.3,1) 0.5s both' }}>
              <div className="absolute left-0 top-0 bottom-0 w-[3px] rounded-full"
                style={{ background:'linear-gradient(to bottom, #C9A84C, rgba(201,168,76,0.15))' }} />
              <p className="font-body font-light text-[clamp(1rem,2.2vw,1.35rem)] text-ivory/75 leading-relaxed">
                I help brands grow using{' '}
                <span
                  className="font-semibold text-ivory"
                  style={{
                    background: 'linear-gradient(100deg, #C9A84C 0%, #F5D98B 45%, #E8C97A 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  AI automation
                </span>{' '}
                and content.
              </p>
              <p className="font-body font-light text-[0.9rem] text-ivory/40 mt-2 leading-relaxed">
                Helping e-commerce brands scale faster with systems that generate revenue on autopilot.
              </p>
            </div>

            {/* ── Stat cards ── */}
            <div
              className="grid grid-cols-3 gap-2 mb-10"
              style={{ animation:'heroReveal 0.7s ease 0.65s both' }}
            >
              {[
                { n: 50, suf: '+', label: 'Brands Grown' },
                { n: 3,  suf: 'M+', label: 'Content Reach' },
                { n: 5,  suf: ' Yrs', label: 'Experience' },
              ].map((s) => (
                <div key={s.label} className="stat-box text-center">
                  <div className="font-display text-[2rem] font-light text-gold leading-none">
                    <Counter target={s.n} suffix={s.suf} />
                  </div>
                  <div className="font-mono text-[0.52rem] tracking-widest text-ivory-dim uppercase mt-1.5 leading-tight">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>

            {/* ── CTA buttons ── */}
            <div
              className="flex flex-wrap gap-3"
              style={{ animation:'heroReveal 0.7s ease 0.8s both' }}
            >
              {/* Primary gold */}
              <a
                href="#contact"
                className="group relative overflow-hidden flex items-center gap-3 px-7 py-4 bg-gold text-obsidian font-body font-semibold text-sm tracking-[0.12em] uppercase transition-all duration-300 hover:shadow-[0_8px_40px_rgba(201,168,76,0.55)] hover:-translate-y-[2px]"
                style={{ animation:'borderGlow 3s ease-in-out infinite 2s' }}
              >
                <span className="relative z-10">Book a Call</span>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="relative z-10 transition-transform duration-300 group-hover:translate-x-1">
                  <path d="M1 7h12M7 1l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                {/* Shine */}
                <div className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-600 bg-gradient-to-r from-transparent via-white/25 to-transparent skew-x-12" />
              </a>

              {/* Ghost */}
              <a
                href="#projects"
                className="group flex items-center gap-3 px-7 py-4 border border-white/12 text-ivory font-body font-light text-sm tracking-[0.12em] uppercase hover:border-gold/60 hover:text-gold transition-all duration-300 hover:-translate-y-[2px]"
              >
                See Work
                <svg width="13" height="13" viewBox="0 0 13 13" fill="none" className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
                  <path d="M1 12L12 1M12 1H4M12 1v8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </a>

              {/* Instagram icon */}
              <a
                href="https://www.instagram.com/nianzaimedia"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center w-[52px] h-[52px] border border-white/10 text-ivory-dim hover:border-gold/50 hover:text-gold transition-all duration-300 hover:-translate-y-[2px]"
                aria-label="Instagram"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* ══ BOTTOM MARQUEE STRIP ══ */}
        <div className="absolute bottom-0 inset-x-0" style={{ zIndex:8 }}>
          {/* Double marquee rows */}
          <div className="border-t border-gold/8 bg-obsidian/80 backdrop-blur-sm">
            <Marquee />
          </div>
          <div className="border-t border-gold/5 bg-obsidian/60 backdrop-blur-sm">
            <Marquee reverse />
          </div>
        </div>

        {/* Right side vertical label */}
        <div
          className="absolute right-6 top-1/2 -translate-y-1/2 hidden xl:flex flex-col items-center gap-4"
          style={{ zIndex:7 }}
        >
          <div className="w-[1px] h-16 bg-gradient-to-b from-transparent to-gold/30" />
          <p
            className="font-mono text-[0.55rem] tracking-[0.3em] text-ivory/25 uppercase"
            style={{ writingMode:'vertical-rl' }}
          >
            nianzaimedia@gmail.com
          </p>
          <div className="w-[1px] h-16 bg-gradient-to-t from-transparent to-gold/30" />
        </div>

      </section>
    </>
  );
}
