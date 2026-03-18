'use client';
import React, { useEffect, useRef, useState } from 'react';

const weekData = [75, 78, 76, 82, 80, 86, 90];
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function AnimatedLineChart() {
    const [progress, setProgress] = useState(0);
    const rafRef = useRef<number>(0);

    useEffect(() => {
        let start: number | null = null;
        const duration = 1400;
        const animate = (ts: number) => {
            if (!start) start = ts;
            const p = Math.min((ts - start) / duration, 1);
            setProgress(p);
            if (p < 1) rafRef.current = requestAnimationFrame(animate);
        };
        rafRef.current = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(rafRef.current);
    }, []);

    const W = 540, H = 200, padL = 40, padR = 20, padT = 10, padB = 30;
    const minV = 60, maxV = 100;
    const toX = (i: number) => padL + (i / (weekData.length - 1)) * (W - padL - padR);
    const toY = (v: number) => padT + (1 - (v - minV) / (maxV - minV)) * (H - padT - padB);

    const points = weekData.map((v, i) => ({ x: toX(i), y: toY(v) }));
    const fullPath = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
    const totalLen = 600; // approximate
    const dashOffset = totalLen * (1 - progress);

    return (
        <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ overflow: 'visible' }}>
            {/* Grid lines */}
            {[100, 75, 50, 25].map(v => (
                <g key={v}>
                    <line x1={padL} x2={W - padR} y1={toY(v)} y2={toY(v)} stroke="#e5e7eb" strokeWidth="1" strokeDasharray="4 4" />
                    <text x={padL - 6} y={toY(v) + 4} textAnchor="end" fontSize="10" fill="#9ca3af">{v}</text>
                </g>
            ))}
            {/* Day labels */}
            {days.map((d, i) => (
                <text key={d} x={toX(i)} y={H - 4} textAnchor="middle" fontSize="10" fill="#9ca3af">{d}</text>
            ))}
            {/* Area fill */}
            <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00a9a5" stopOpacity="0.15" />
                    <stop offset="100%" stopColor="#00a9a5" stopOpacity="0" />
                </linearGradient>
            </defs>
            <path d={`${fullPath} L${points[points.length - 1].x},${H - padB} L${points[0].x},${H - padB} Z`} fill="url(#areaGrad)" opacity={progress} />
            {/* Animated line */}
            <path d={fullPath} fill="none" stroke="#00a9a5" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                strokeDasharray={totalLen} strokeDashoffset={dashOffset} style={{ transition: 'none' }} />
            {/* Dots */}
            {points.map((p, i) => (
                <circle key={i} cx={p.x} cy={p.y} r={4} fill="white" stroke="#00a9a5" strokeWidth="2"
                    style={{ opacity: progress > i / weekData.length ? 1 : 0, transition: 'opacity 0.3s' }} />
            ))}
        </svg>
    );
}

const schedule = [
    { label: 'Morning Inhaler', time: 'Completed at 8:30 AM', done: true },
    { label: 'Breathing Exercises', time: 'Completed at 10:00 AM', done: true },
    { label: 'Afternoon Inhaler', time: 'Due at 2:00 PM', done: false },
    { label: 'Evening Medication', time: 'Due at 8:00 PM', done: false },
];

const statCards = [
    { label: 'Breathing Capacity', value: '90%', sub: '+5% from last week', icon: '🌬️', color: '#0ea5e9', progress: 0.9 },
    { label: 'Medications', value: '2 of 3', sub: 'Taken today', icon: '💊', color: '#8b5cf6', badge: '1 remaining', badgeColor: '#ede9fe', badgeText: '#7c3aed' },
    { label: 'Weekly Trend', value: 'Improving', sub: '7-day average', icon: '📈', color: '#10b981', badge: '+12%', badgeColor: '#d1fae5', badgeText: '#047857' },
];

export default function DashboardHome() {
    return (
        <div>
            <h1 style={{ fontWeight: 800, fontSize: '1.7rem', color: '#f0f6ff', marginBottom: 4 }}>Welcome back, John</h1>
            <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Here&apos;s your health overview for today</p>

            {/* Progress banner */}
            <div style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 12, padding: '0.9rem 1.1rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <span style={{ fontSize: '1.1rem' }}>✅</span>
                <div>
                    <p style={{ fontWeight: 700, color: '#34d399', fontSize: '0.9rem' }}>Great Progress!</p>
                    <p style={{ color: '#6ee7b7', fontSize: '0.82rem' }}>You&apos;ve completed all your breathing exercises for 3 days in a row. Keep it up!</p>
                </div>
            </div>

            {/* Stat cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
                {statCards.map((s, i) => (
                    <div key={i} style={{ background: '#0d1525', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: '1rem', boxShadow: '0 4px 16px rgba(0,0,0,0.3)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.4rem' }}>
                            <p style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>{s.label}</p>
                            <span style={{ fontSize: '1rem' }}>{s.icon}</span>
                        </div>
                        <p style={{ fontWeight: 800, fontSize: '1.4rem', color: '#f0f6ff', marginBottom: '0.2rem' }}>{s.value}</p>
                        <p style={{ fontSize: '0.75rem', color: '#475569', marginBottom: '0.5rem' }}>{s.sub}</p>
                        {s.progress !== undefined && (
                            <div style={{ height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: 3, overflow: 'hidden' }}>
                                <div style={{ height: '100%', width: `${s.progress * 100}%`, background: s.color, borderRadius: 3, transition: 'width 1s ease', boxShadow: `0 0 8px ${s.color}66` }} />
                            </div>
                        )}
                        {s.badge && (
                            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: s.badgeText, background: `${s.badgeColor}22`, padding: '2px 8px', borderRadius: 999, border: `1px solid ${s.badgeColor}44` }}>{s.badge}</span>
                        )}
                    </div>
                ))}
            </div>

            {/* Chart + Schedule */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: '1rem' }}>
                {/* Chart */}
                <div style={{ background: '#0d1525', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: '1.25rem', boxShadow: '0 4px 16px rgba(0,0,0,0.3)' }}>
                    <p style={{ fontWeight: 700, fontSize: '1rem', color: '#f0f6ff', marginBottom: 2 }}>Weekly Progress</p>
                    <p style={{ fontSize: '0.78rem', color: '#475569', marginBottom: '1rem' }}>Your breathing capacity over the past week</p>
                    <AnimatedLineChart />
                </div>
                {/* Schedule */}
                <div style={{ background: '#0d1525', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: '1.25rem', boxShadow: '0 4px 16px rgba(0,0,0,0.3)' }}>
                    <p style={{ fontWeight: 700, fontSize: '1rem', color: '#f0f6ff', marginBottom: 2 }}>Today&apos;s Schedule</p>
                    <p style={{ fontSize: '0.78rem', color: '#475569', marginBottom: '1rem' }}>Upcoming activities</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                        {schedule.map((s, i) => (
                            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem' }}>
                                <div style={{ width: 10, height: 10, borderRadius: '50%', background: s.done ? '#10b981' : '#334155', marginTop: 3, flexShrink: 0, boxShadow: s.done ? '0 0 8px rgba(16,185,129,0.5)' : undefined }} />
                                <div>
                                    <p style={{ fontSize: '0.84rem', fontWeight: 600, color: '#e2e8f0' }}>{s.label}</p>
                                    <p style={{ fontSize: '0.75rem', color: '#475569' }}>{s.time}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
