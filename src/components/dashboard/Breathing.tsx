'use client';
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { HarmonicEcho } from './HarmonicEcho';

/* ─── Exercise definitions ─── */
type Phase = { label: string; duration: number; color: string; maxR: number };
interface Exercise {
    name: string; level: string; levelColor: string;
    desc: string; duration: number; benefits: string;
    phases: Phase[];
}

const EXERCISES: Exercise[] = [
    {
        name: 'Pursed Lip Breathing', level: 'Beginner', levelColor: '#10b981',
        desc: 'Breathe in through nose, exhale slowly through pursed lips',
        duration: 5, benefits: 'Reduces shortness of breath, improves ventilation',
        phases: [
            { label: 'Breathe In', duration: 2, color: '#38bdf8', maxR: 120 },
            { label: 'Breathe Out', duration: 4, color: '#00d4c8', maxR: 50 },
        ],
    },
    {
        name: 'Diaphragmatic Breathing', level: 'Intermediate', levelColor: '#f59e0b',
        desc: 'Deep breathing using your diaphragm, not chest',
        duration: 10, benefits: 'Strengthens diaphragm, reduces work of breathing',
        phases: [
            { label: 'Breathe In', duration: 4, color: '#38bdf8', maxR: 130 },
            { label: 'Breathe Out', duration: 6, color: '#00d4c8', maxR: 45 },
        ],
    },
    {
        name: 'Box Breathing', level: 'Beginner', levelColor: '#10b981',
        desc: 'Inhale-hold-exhale-hold, 4 counts each',
        duration: 8, benefits: 'Reduces stress, improves focus and lung control',
        phases: [
            { label: 'Breathe In', duration: 4, color: '#38bdf8', maxR: 130 },
            { label: 'Hold', duration: 4, color: '#a78bfa', maxR: 130 },
            { label: 'Breathe Out', duration: 4, color: '#00d4c8', maxR: 45 },
            { label: 'Hold', duration: 4, color: '#a78bfa', maxR: 45 },
        ],
    },
    {
        name: 'Coordinated Breathing', level: 'Advanced', levelColor: '#ef4444',
        desc: 'Exhale during difficult activities, inhale during rest',
        duration: 7, benefits: 'Improves activity tolerance and oxygen efficiency',
        phases: [
            { label: 'Breathe In', duration: 3, color: '#38bdf8', maxR: 115 },
            { label: 'Breathe Out', duration: 3, color: '#00d4c8', maxR: 50 },
        ],
    },
    {
        name: 'Segmental Breathing', level: 'Intermediate', levelColor: '#f59e0b',
        desc: 'Targeted breathing to expand specific lung segments',
        duration: 12, benefits: 'Clears mucus, prevents atelectasis',
        phases: [
            { label: 'Breathe In', duration: 5, color: '#38bdf8', maxR: 135 },
            { label: 'Hold', duration: 2, color: '#a78bfa', maxR: 135 },
            { label: 'Breathe Out', duration: 5, color: '#00d4c8', maxR: 45 },
        ],
    },
    {
        name: 'Humming Breath', level: 'Beginner', levelColor: '#10b981',
        desc: 'Exhale with a humming sound to vibrate and clear airways',
        duration: 5, benefits: 'Increases nitric oxide, opens nasal passages',
        phases: [
            { label: 'Breathe In', duration: 3, color: '#38bdf8', maxR: 120 },
            { label: 'Hum Out', duration: 5, color: '#34d399', maxR: 45 },
        ],
    },
];

/* ─── Pre-compute stable particle positions ─── */
const N_BALLS = 18;
const BALL_ANGLES = Array.from({ length: N_BALLS }, (_, i) => (i / N_BALLS) * 2 * Math.PI);
const BALL_SIZES = [10, 8, 12, 9, 11, 8, 10, 13, 9, 11, 8, 12, 10, 9, 11, 8, 10, 12];
const BALL_COLORS_IN = ['#38bdf8', '#60c8ff', '#7dd3f8', '#93c5fd', '#38bdf8', '#bfdbfe', '#38bdf8', '#e0f2fe', '#38bdf8', '#93c5fd', '#38bdf8', '#60c8ff', '#38bdf8', '#7dd3f8', '#38bdf8', '#60c8ff', '#38bdf8', '#93c5fd'];
const BALL_COLORS_OUT = ['#00d4c8', '#34d399', '#00b4a2', '#4ade80', '#00d4c8', '#86efac', '#00d4c8', '#a7f3d0', '#00d4c8', '#34d399', '#00d4c8', '#6ee7b7', '#00d4c8', '#34d399', '#00d4c8', '#6ee7b7', '#00d4c8', '#34d399'];

/* ─── Breathing Animation Modal ─── */
function BreathingModal({ ex, onClose, onComplete }: {
    ex: Exercise; onClose: () => void; onComplete: () => void;
}) {
    const [phaseIdx, setPhaseIdx] = useState(0);
    const [phaseTime, setPhaseTime] = useState(0);
    const [elapsed, setElapsed] = useState(0);
    const totalSecs = ex.duration * 60;
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const phase = ex.phases[phaseIdx];
    const isInhale = phase.label === 'Breathe In';
    const isHold = phase.label === 'Hold';
    const isExhale = !isInhale && !isHold;

    useEffect(() => {
        timerRef.current = setInterval(() => {
            setElapsed(e => {
                if (e + 1 >= totalSecs) { clearInterval(timerRef.current!); setTimeout(onComplete, 800); return totalSecs; }
                return e + 1;
            });
            setPhaseTime(pt => {
                const next = pt + 1;
                if (next >= phase.duration) { setPhaseIdx(pi => (pi + 1) % ex.phases.length); return 0; }
                return next;
            });
        }, 1000);
        return () => clearInterval(timerRef.current!);
    }, [phaseIdx, phase.duration, totalSecs, onComplete]);

    const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    const prog = elapsed / totalSecs;
    const c = phase.color;
    const dur = phase.duration;

    // Each ball: for inhale animate from center outward, for exhale inward
    // The key trick: use key={phaseIdx} on the container — React remounts all
    // children, restarting CSS animations from scratch.

    const phaseLabel = isInhale ? 'Breathe In' : isHold ? 'Hold' : (phase.label === 'Hum Out' ? 'Hum Out' : 'Breathe Out');

    return (
        <div style={{
            position: 'fixed', inset: 0, zIndex: 500,
            background: 'radial-gradient(ellipse at 50% 55%, #0d1f35 0%, #030c18 100%)',
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            justifyContent: 'center', fontFamily: 'Inter, Arial, sans-serif', userSelect: 'none',
        }}>
            <style>{`
        @keyframes ballOut {
          0%   { transform: translate(var(--tx0), var(--ty0)) scale(0.4); opacity: 0.4; }
          20%  { opacity: 1; }
          100% { transform: translate(var(--tx1), var(--ty1)) scale(1);   opacity: 0.85; }
        }
        @keyframes ballIn {
          0%   { transform: translate(var(--tx1), var(--ty1)) scale(1);   opacity: 0.85; }
          80%  { opacity: 1; }
          100% { transform: translate(var(--tx0), var(--ty0)) scale(0.3); opacity: 0.2; }
        }
        @keyframes ballHold {
          0%, 100% { transform: translate(var(--tx1), var(--ty1)) scale(1); opacity: 0.85; }
          50%       { transform: translate(var(--tx1), var(--ty1)) scale(1.06); opacity: 1; }
        }
        @keyframes ballHoldIn {
          0%, 100% { transform: translate(var(--tx0), var(--ty0)) scale(0.3); opacity: 0.2; }
          50%       { transform: translate(var(--tx0), var(--ty0)) scale(0.35); opacity: 0.25; }
        }
        @keyframes corePulse {
          0%, 100% { transform: scale(1);    opacity: 1; }
          50%       { transform: scale(1.08); opacity: 0.9; }
        }
        @keyframes labelPop {
          from { opacity: 0; transform: translateY(12px) scale(0.96); }
          to   { opacity: 1; transform: translateY(0)    scale(1); }
        }
        @keyframes ringExpand {
          0%   { transform: scale(0.5); opacity: 0.5; }
          100% { transform: scale(2.6); opacity: 0; }
        }
      `}</style>

            {/* Close */}
            <button onClick={onClose} style={{ position: 'absolute', top: 22, right: 22, background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.55)', borderRadius: '50%', width: 40, height: 40, cursor: 'pointer', fontSize: '0.95rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>

            {/* Exercise name */}
            <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: '2rem' }}>{ex.name}</p>

            {/* Phase label — remounts on phase change to retrigger animation */}
            <div key={`lbl-${phaseIdx}`} style={{ textAlign: 'center', marginBottom: '1.8rem', animation: 'labelPop 0.45s cubic-bezier(0.34,1.56,0.64,1) forwards' }}>
                <p style={{ color: c, fontWeight: 800, fontSize: '1.8rem', textShadow: `0 0 36px ${c}cc`, margin: 0 }}>
                    {phaseLabel}
                </p>
                <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.85rem', marginTop: 4 }}>
                    {dur - phaseTime}s
                </p>
            </div>

            {/* ── Ball cluster ── */}
            {/* key={phaseIdx} causes full remount so CSS animations restart */}
            <div key={`arena-${phaseIdx}`} style={{ position: 'relative', width: 340, height: 340, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>

                {/* Session progress ring */}
                <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} viewBox="0 0 340 340">
                    <circle cx="170" cy="170" r="162" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="2" />
                    <circle cx="170" cy="170" r="162" fill="none" stroke={c} strokeWidth="2" strokeOpacity="0.35"
                        strokeDasharray={`${2 * Math.PI * 162}`}
                        strokeDashoffset={`${2 * Math.PI * 162 * (1 - prog)}`}
                        strokeLinecap="round"
                        style={{ transform: 'rotate(-90deg)', transformOrigin: 'center', transition: 'stroke-dashoffset 1s linear, stroke 0.6s' }} />
                </svg>

                {/* Expanding rings on inhale */}
                {isInhale && [0.3, 0.6, 0.9].map((delay, ri) => (
                    <div key={ri} style={{
                        position: 'absolute', width: 60, height: 60, borderRadius: '50%',
                        border: `2px solid ${c}`,
                        animation: `ringExpand ${dur}s ease-out ${delay * dur}s infinite`,
                        pointerEvents: 'none', opacity: 0,
                    }} />
                ))}

                {/* Individual balls */}
                {BALL_ANGLES.map((angle, i) => {
                    const r1 = phase.maxR; // final orbit radius
                    const r0 = 8;          // start near centre
                    const tx1 = Math.cos(angle) * r1;
                    const ty1 = Math.sin(angle) * r1;
                    const tx0 = Math.cos(angle) * r0;
                    const ty0 = Math.sin(angle) * r0;
                    const ballColor = isExhale ? BALL_COLORS_OUT[i] : BALL_COLORS_IN[i];
                    let anim: string;
                    if (isInhale) anim = `ballOut ${dur}s cubic-bezier(0.25,0.46,0.45,0.94) forwards`;
                    else if (isHold && phaseIdx < 2) anim = `ballHold ${dur}s ease-in-out infinite`;   // hold at full
                    else if (isHold) anim = `ballHoldIn ${dur}s ease-in-out infinite`; // hold at small
                    else anim = `ballIn ${dur}s cubic-bezier(0.55,0.055,0.675,0.19) forwards`;

                    return (
                        <div key={i} style={{
                            position: 'absolute',
                            width: BALL_SIZES[i], height: BALL_SIZES[i], borderRadius: '50%',
                            background: `radial-gradient(circle at 35% 30%, white, ${ballColor})`,
                            boxShadow: `0 0 ${BALL_SIZES[i] + 4}px ${ballColor}aa`,
                            // Custom props for keyframe start/end positions
                            ['--tx0' as string]: `${tx0}px`,
                            ['--ty0' as string]: `${ty0}px`,
                            ['--tx1' as string]: `${tx1}px`,
                            ['--ty1' as string]: `${ty1}px`,
                            animation: anim,
                            animationDelay: isInhale ? `${i * (dur * 0.02)}s` : isExhale ? `${(N_BALLS - 1 - i) * (dur * 0.02)}s` : '0s',
                        } as React.CSSProperties} />
                    );
                })}

                {/* Central core orb */}
                <div style={{
                    width: isHold ? (phaseIdx < 2 ? 64 : 32) : (isInhale ? 28 : 60),
                    height: isHold ? (phaseIdx < 2 ? 64 : 32) : (isInhale ? 28 : 60),
                    borderRadius: '50%',
                    background: `radial-gradient(circle at 35% 30%, white, ${c})`,
                    boxShadow: `0 0 30px ${c}88, 0 0 60px ${c}44`,
                    animation: 'corePulse 2s ease-in-out infinite',
                    transition: `width ${dur}s cubic-bezier(0.37,0,0.63,1), height ${dur}s cubic-bezier(0.37,0,0.63,1)`,
                }} />
            </div>

            {/* Session timer */}
            <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: '0.76rem', marginBottom: '0.8rem' }}>
                {fmt(elapsed)} / {ex.duration}:00
            </p>

            {/* Progress bar */}
            <div style={{ width: 200, height: 3, background: 'rgba(255,255,255,0.07)', borderRadius: 2, overflow: 'hidden', marginBottom: '1.4rem' }}>
                <div style={{ height: '100%', width: `${prog * 100}%`, background: c, borderRadius: 2, transition: 'width 1s linear, background 0.6s' }} />
            </div>

            {/* Phase dots */}
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                {ex.phases.map((p, i) => (
                    <div key={i} style={{
                        width: i === phaseIdx ? 28 : 8, height: 8, borderRadius: 4,
                        background: i === phaseIdx ? p.color : 'rgba(255,255,255,0.1)',
                        boxShadow: i === phaseIdx ? `0 0 10px ${p.color}` : 'none',
                        transition: 'all 0.4s cubic-bezier(0.34,1.56,0.64,1)',
                    }} />
                ))}
            </div>
        </div>
    );
}

/* ─── Completion ─── */
function CompletionBanner({ name, onClose }: { name: string; onClose: () => void }) {
    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 600, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(6px)' }}>
            <div style={{ background: 'white', borderRadius: 20, padding: '2.5rem', textAlign: 'center', maxWidth: 360, width: '90%', boxShadow: '0 24px 60px rgba(0,0,0,0.35)' }}>
                <div style={{ fontSize: '3rem', marginBottom: '0.9rem' }}>🎉</div>
                <h2 style={{ fontWeight: 800, fontSize: '1.4rem', color: '#111827', marginBottom: '0.5rem' }}>Session Complete!</h2>
                <p style={{ color: '#6b7280', fontSize: '0.88rem', marginBottom: '1.5rem' }}>
                    You completed <strong>{name}</strong>.<br />Great work on your breathing today!
                </p>
                <button onClick={onClose} style={{ background: 'linear-gradient(135deg,#00a9a5,#005f6b)', color: 'white', border: 'none', borderRadius: 12, padding: '0.65rem 2rem', fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,169,165,0.4)' }}>
                    Done ✓
                </button>
            </div>
        </div>
    );
}

/* ─── Main ─── */
export default function Breathing() {
    const [active, setActive] = useState<Exercise | null>(null);
    const [completed, setCompleted] = useState<Set<string>>(new Set());
    const [showComplete, setShowComplete] = useState<string | null>(null);
    const [tab, setTab] = useState<'guided' | 'harmonic'>('guided');

    const handleComplete = useCallback(() => {
        if (!active) return;
        setCompleted(c => new Set(c).add(active.name));
        setShowComplete(active.name);
        setActive(null);
    }, [active]);

    const stats = [
        { label: 'Current Streak', value: `${completed.size + 7} days`, sub: 'Personal Best', icon: '🏆', badge: 'Personal Best', bc: '#fef3c7', bt: '#92400e' },
        { label: 'Sessions Completed', value: `${completed.size + 12}`, sub: 'Last 7 days', icon: '🌬️', badge: 'Excellent', bc: '#d1fae5', bt: '#065f46' },
        { label: 'This Week', value: `${45 + completed.size * 7} mins`, sub: 'Total practice time', icon: '⏱️', progress: Math.min(63 + completed.size * 5, 100) },
    ];

    return (
        <div>
            {active && <BreathingModal ex={active} onClose={() => setActive(null)} onComplete={handleComplete} />}
            {showComplete && <CompletionBanner name={showComplete} onClose={() => setShowComplete(null)} />}

            <h1 style={{ fontWeight: 800, fontSize: '1.7rem', color: '#111827', marginBottom: 4 }}>Breathing Exercises</h1>
            <p style={{ color: '#6b7280', fontSize: '0.88rem', marginBottom: '1.25rem' }}>Strengthen your lungs with guided techniques</p>

            {/* Tab switcher */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', background: '#f1f5f9', borderRadius: 12, padding: '0.3rem', width: 'fit-content' }}>
                <button
                    onClick={() => setTab('guided')}
                    style={{
                        padding: '0.5rem 1.25rem', borderRadius: 9, border: 'none', cursor: 'pointer',
                        fontWeight: 700, fontSize: '0.85rem', transition: 'all 0.2s',
                        background: tab === 'guided' ? 'white' : 'transparent',
                        color: tab === 'guided' ? '#111827' : '#6b7280',
                        boxShadow: tab === 'guided' ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
                    }}
                >🫁 Guided Exercises</button>
                <button
                    onClick={() => setTab('harmonic')}
                    style={{
                        padding: '0.5rem 1.25rem', borderRadius: 9, border: 'none', cursor: 'pointer',
                        fontWeight: 700, fontSize: '0.85rem', transition: 'all 0.2s',
                        background: tab === 'harmonic' ? 'white' : 'transparent',
                        color: tab === 'harmonic' ? '#7c3aed' : '#6b7280',
                        boxShadow: tab === 'harmonic' ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
                    }}
                >🎵 Harmonic Echo</button>
            </div>

            {tab === 'harmonic' && <HarmonicEcho />}

            {tab === 'guided' && <>
                {/* Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem', marginBottom: '1.75rem' }}>
                    {stats.map((s, i) => (
                        <div key={i} style={{ background: 'white', border: '1px solid #f3f4f6', borderRadius: 14, padding: '1.1rem', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                <p style={{ fontSize: '0.78rem', color: '#6b7280', fontWeight: 600 }}>{s.label}</p>
                                <span>{s.icon}</span>
                            </div>
                            <p style={{ fontWeight: 800, fontSize: '1.5rem', color: '#111827' }}>{s.value}</p>
                            <p style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.4rem' }}>{s.sub}</p>
                            {s.progress !== undefined && (
                                <div style={{ height: 6, background: '#f3f4f6', borderRadius: 3, overflow: 'hidden' }}>
                                    <div style={{ height: '100%', width: `${s.progress}%`, background: '#00a9a5', borderRadius: 3 }} />
                                </div>
                            )}
                            {(s as any).badge && <span style={{ fontSize: '0.72rem', fontWeight: 700, color: s.bt, background: s.bc, padding: '2px 8px', borderRadius: 999, marginTop: 4, display: 'inline-block' }}>{(s as any).badge}</span>}
                        </div>
                    ))}
                </div>

                {/* Exercise cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: '1rem' }}>
                    {EXERCISES.map((ex, i) => {
                        const done = completed.has(ex.name);
                        return (
                            <div key={i} style={{ background: 'white', border: done ? '1.5px solid #10b981' : '1px solid #f3f4f6', borderRadius: 16, padding: '1.25rem', boxShadow: '0 1px 6px rgba(0,0,0,0.06)', position: 'relative' }}>
                                {done && <div style={{ position: 'absolute', top: 12, right: 12, background: '#d1fae5', borderRadius: '50%', width: 26, height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✅</div>}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                                    <p style={{ fontWeight: 800, fontSize: '1.05rem', color: '#111827', paddingRight: done ? '2rem' : 0 }}>{ex.name}</p>
                                    <span style={{ fontSize: '0.7rem', fontWeight: 700, color: ex.levelColor, background: `${ex.levelColor}18`, padding: '3px 9px', borderRadius: 999, flexShrink: 0 }}>{ex.level}</span>
                                </div>
                                <p style={{ fontSize: '0.82rem', color: '#6b7280', marginBottom: '0.55rem', lineHeight: 1.5 }}>{ex.desc}</p>
                                <p style={{ fontSize: '0.78rem', color: '#9ca3af', marginBottom: '0.75rem' }}>⏱ {ex.duration} minutes</p>

                                <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginBottom: '0.9rem' }}>
                                    {ex.phases.map((p, pi) => (
                                        <span key={pi} style={{ fontSize: '0.68rem', fontWeight: 700, color: p.color, background: `${p.color}15`, padding: '2px 8px', borderRadius: 6 }}>
                                            {p.label} {p.duration}s
                                        </span>
                                    ))}
                                </div>

                                <div style={{ background: '#f0f9ff', borderRadius: 10, padding: '0.65rem', marginBottom: '1rem' }}>
                                    <p style={{ fontSize: '0.72rem', fontWeight: 700, color: '#0369a1', marginBottom: '0.15rem' }}>Benefits:</p>
                                    <p style={{ fontSize: '0.78rem', color: '#0369a1', lineHeight: 1.4 }}>{ex.benefits}</p>
                                </div>

                                <button onClick={() => setActive(ex)}
                                    style={{ width: '100%', background: done ? 'linear-gradient(135deg,#10b981,#047857)' : 'linear-gradient(135deg,#0f172a,#1e293b)', color: 'white', border: 'none', borderRadius: 10, padding: '0.7rem', fontWeight: 700, fontSize: '0.88rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', boxShadow: done ? '0 2px 8px rgba(16,185,129,0.4)' : '0 2px 8px rgba(0,0,0,0.3)' }}
                                    onMouseEnter={e => (e.currentTarget.style.opacity = '0.85')}
                                    onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
                                >
                                    ▶ {done ? 'Practice Again' : 'Start Exercise'}
                                </button>
                            </div>
                        );
                    })}
                </div>
            </>}
        </div>
    );
}
