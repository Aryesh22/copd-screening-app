'use client';
import React, { useState, useEffect, useRef } from 'react';

/* ─── stethoscope falling animation ─── */
function StethoscopeAnimation({ onDone }: { onDone: () => void }) {
    useEffect(() => {
        const t = setTimeout(onDone, 1800);
        return () => clearTimeout(t);
    }, [onDone]);

    return (
        <div style={{ position: 'fixed', inset: 0, zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
            <style>{`
        @keyframes stethoFall {
          0%   { transform: translateY(-120px) rotate(-20deg) scale(0.5); opacity: 0; }
          40%  { transform: translateY(20px)  rotate(10deg)  scale(1.15); opacity: 1; }
          60%  { transform: translateY(-10px) rotate(-5deg)  scale(1); }
          80%  { transform: translateY(8px)   rotate(3deg)   scale(1); }
          100% { transform: translateY(0)     rotate(0deg)   scale(1); opacity: 0; }
        }
        .stetho-fall { animation: stethoFall 1.8s cubic-bezier(.36,.07,.19,.97) forwards; }
      `}</style>
            <div className="stetho-fall" style={{ fontSize: '5rem', filter: 'drop-shadow(0 8px 20px rgba(0,169,165,0.4))' }}>🩺</div>
        </div>
    );
}

/* ─── animated SVG chart ─── */
const weekDates = ['Feb 24', 'Feb 25', 'Feb 26', 'Feb 27', 'Feb 28', 'Mar 1', 'Mar 2'];
const peakFlowData = [320, 328, 324, 340, 344, 348, 355];
const monthDates = ['W1', 'W2', 'W3', 'W4'];
const monthData = [310, 330, 342, 355];

function LineChart({ data, labels }: { data: number[]; labels: string[] }) {
    const [progress, setProgress] = useState(0);
    const rafRef = useRef<number>(0);

    useEffect(() => {
        setProgress(0);
        let start: number | null = null;
        const dur = 1200;
        const go = (ts: number) => {
            if (!start) start = ts;
            const p = Math.min((ts - start) / dur, 1);
            setProgress(p);
            if (p < 1) rafRef.current = requestAnimationFrame(go);
        };
        rafRef.current = requestAnimationFrame(go);
        return () => cancelAnimationFrame(rafRef.current);
    }, [data]);

    const W = 520, H = 200, padL = 44, padR = 16, padT = 10, padB = 28;
    const minV = Math.min(...data) - 15, maxV = Math.max(...data) + 15;
    const toX = (i: number) => padL + (i / (data.length - 1)) * (W - padL - padR);
    const toY = (v: number) => padT + (1 - (v - minV) / (maxV - minV)) * (H - padT - padB);
    const pts = data.map((v, i) => ({ x: toX(i), y: toY(v) }));
    const path = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const totalLen = 700;
    const dashOff = totalLen * (1 - progress);
    const yTicks = [minV + 10, minV + 20, minV + 30, maxV - 5].map(v => Math.round(v / 5) * 5);

    return (
        <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ overflow: 'visible' }}>
            <defs>
                <linearGradient id="lg2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00a9a5" stopOpacity="0.18" />
                    <stop offset="100%" stopColor="#00a9a5" stopOpacity="0" />
                </linearGradient>
            </defs>
            {yTicks.map(v => (
                <g key={v}>
                    <line x1={padL} x2={W - padR} y1={toY(v)} y2={toY(v)} stroke="#e5e7eb" strokeWidth="1" strokeDasharray="4 3" />
                    <text x={padL - 5} y={toY(v) + 4} textAnchor="end" fontSize="9" fill="#9ca3af">{v}</text>
                </g>
            ))}
            {labels.map((d, i) => (
                <text key={d} x={toX(i)} y={H - 2} textAnchor="middle" fontSize="9" fill="#9ca3af">{d}</text>
            ))}
            <path d={`${path} L${pts[pts.length - 1].x},${H - padB} L${pts[0].x},${H - padB} Z`} fill="url(#lg2)" opacity={progress} />
            <path d={path} fill="none" stroke="#00a9a5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                strokeDasharray={totalLen} strokeDashoffset={dashOff} />
            {pts.map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r={4} fill="white" stroke="#00a9a5" strokeWidth="2"
                    style={{ opacity: progress > i / (data.length) ? 1 : 0, transition: 'opacity 0.3s' }} />
            ))}
        </svg>
    );
}

/* ─── form state ─── */
type LogEntry = { peakFlow: string; bloodOx: string; weight: string; bp: string; };

export default function HealthLog() {
    const [showAnim, setShowAnim] = useState(true);
    const [view, setView] = useState<'weekly' | 'monthly'>('weekly');
    const [form, setForm] = useState<LogEntry>({ peakFlow: '', bloodOx: '', weight: '', bp: '' });
    const [saved, setSaved] = useState(false);

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        setSaved(true);
        setTimeout(() => setSaved(false), 2500);
        setForm({ peakFlow: '', bloodOx: '', weight: '', bp: '' });
    };

    const vitals = [
        { label: 'Peak Flow', value: '355 L/min', sub: '+11% from last week', icon: '📈', badge: 'Improving', bc: '#d1fae5', bt: '#065f46' },
        { label: 'Blood Oxygen', value: '98%', sub: 'Normal range', icon: '💓', badge: 'Healthy', bc: '#d1fae5', bt: '#065f46' },
        { label: 'Daily Steps', value: '6,500', sub: "Today's count", icon: '👟', badge: 'Active', bc: '#ede9fe', bt: '#6d28d9' },
        { label: 'Symptom Days', value: '0', sub: 'Last 3 days', icon: '📋', badge: 'Great!', bc: '#d1fae5', bt: '#065f46' },
    ];

    return (
        <div>
            {showAnim && <StethoscopeAnimation onDone={() => setShowAnim(false)} />}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                <div>
                    <h1 style={{ fontWeight: 800, fontSize: '1.7rem', color: '#111827', marginBottom: 4 }}>Health Log</h1>
                    <p style={{ color: '#6b7280', fontSize: '0.88rem' }}>Track your vital signs and progress</p>
                </div>
                <button style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: 'white', border: '1px solid #d1d5db', borderRadius: 10, padding: '0.5rem 1rem', fontWeight: 600, fontSize: '0.82rem', color: '#374151', cursor: 'pointer' }}>
                    ↓ Export Data
                </button>
            </div>

            {/* Vital stat cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                {vitals.map((v, i) => (
                    <div key={i} style={{ background: 'white', border: '1px solid #f3f4f6', borderRadius: 14, padding: '1rem', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                            <p style={{ fontSize: '0.76rem', color: '#6b7280', fontWeight: 600 }}>{v.label}</p>
                            <span style={{ fontSize: '0.9rem' }}>{v.icon}</span>
                        </div>
                        <p style={{ fontWeight: 800, fontSize: '1.3rem', color: '#111827', marginBottom: 2 }}>{v.value}</p>
                        <p style={{ fontSize: '0.72rem', color: '#9ca3af', marginBottom: '0.4rem' }}>{v.sub}</p>
                        <span style={{ fontSize: '0.7rem', fontWeight: 700, color: v.bt, background: v.bc, padding: '2px 8px', borderRadius: 999 }}>{v.badge}</span>
                    </div>
                ))}
            </div>

            {/* Chart + Form */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 260px', gap: '1.25rem' }}>
                {/* Chart panel */}
                <div style={{ background: 'white', border: '1px solid #f3f4f6', borderRadius: 14, padding: '1.25rem', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                    {/* Toggle */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                        <div>
                            <p style={{ fontWeight: 700, fontSize: '1rem', color: '#111827' }}>Peak Flow Readings</p>
                            <p style={{ fontSize: '0.75rem', color: '#9ca3af' }}>{view === 'weekly' ? 'Last 7 days (L/min)' : 'Monthly trends (L/min)'}</p>
                        </div>
                        <div style={{ display: 'flex', background: '#f3f4f6', borderRadius: 10, padding: 3 }}>
                            {(['weekly', 'monthly'] as const).map(v => (
                                <button key={v} onClick={() => setView(v)} style={{ padding: '0.35rem 0.9rem', borderRadius: 8, background: view === v ? 'white' : 'transparent', border: 'none', fontWeight: 600, fontSize: '0.78rem', color: view === v ? '#111827' : '#9ca3af', cursor: 'pointer', boxShadow: view === v ? '0 1px 3px rgba(0,0,0,0.1)' : 'none', transition: 'all 0.15s' }}>
                                    {v === 'weekly' ? 'Weekly View' : 'Monthly Trends'}
                                </button>
                            ))}
                        </div>
                    </div>
                    <LineChart data={view === 'weekly' ? peakFlowData : monthData} labels={view === 'weekly' ? weekDates : monthDates} />
                </div>

                {/* Log entry form */}
                <div style={{ background: 'white', border: '1px solid #f3f4f6', borderRadius: 14, padding: '1.25rem', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                    <p style={{ fontWeight: 700, fontSize: '1rem', color: '#111827', marginBottom: 2 }}>Log New Entry</p>
                    <p style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: '1rem' }}>Record today's measurements</p>

                    {saved && (
                        <div style={{ background: '#d1fae5', borderRadius: 8, padding: '0.5rem 0.75rem', marginBottom: '0.75rem', fontSize: '0.8rem', color: '#065f46', fontWeight: 600 }}>
                            ✅ Entry saved!
                        </div>
                    )}

                    <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        {[
                            { label: 'Peak Flow (L/min)', key: 'peakFlow', placeholder: 'e.g., 350' },
                            { label: 'Blood Oxygen (%)', key: 'bloodOx', placeholder: 'e.g., 98' },
                            { label: 'Weight (lbs)', key: 'weight', placeholder: 'e.g., 165' },
                            { label: 'Blood Pressure', key: 'bp', placeholder: 'e.g., 120/80' },
                        ].map(f => (
                            <div key={f.key}>
                                <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#374151', display: 'block', marginBottom: 4 }}>{f.label}</label>
                                <input
                                    type="text"
                                    placeholder={f.placeholder}
                                    value={form[f.key as keyof LogEntry]}
                                    onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                                    style={{ width: '100%', padding: '0.55rem 0.75rem', background: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: '0.85rem', color: '#111827', outline: 'none', boxSizing: 'border-box', fontFamily: 'Inter, Arial, sans-serif', transition: 'border-color 0.15s' }}
                                    onFocus={e => (e.target.style.borderColor = '#00a9a5')}
                                    onBlur={e => (e.target.style.borderColor = '#e5e7eb')}
                                />
                            </div>
                        ))}
                        <button type="submit" style={{ background: '#111827', color: 'white', border: 'none', borderRadius: 10, padding: '0.65rem', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.4rem', marginTop: '0.25rem', transition: 'background 0.15s' }}
                            onMouseEnter={e => (e.currentTarget.style.background = '#00a9a5')}
                            onMouseLeave={e => (e.currentTarget.style.background = '#111827')}>
                            📅 Save Entry
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
