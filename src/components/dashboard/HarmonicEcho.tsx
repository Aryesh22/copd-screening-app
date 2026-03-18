'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AlertCircle, Music, Mic } from 'lucide-react';

// ─── Constants ───────────────────────────────────────────
const GAME_DURATION = 60; // seconds
const CANVAS_HEIGHT = 384; // h-96 = 24rem = 384px
const CANVAS_WIDTH_ESTIMATE = 700;
const CHARACTER_X = 120;
const CHARACTER_SIZE = 32;
const CHAR_MIN_Y = 20;
const CHAR_MAX_Y = CANVAS_HEIGHT - CHARACTER_SIZE - 20;
const CHAR_MID_Y = (CHAR_MIN_Y + CHAR_MAX_Y) / 2;

// Sound detection
const SOUND_THRESHOLD = 15;
const SMOOTHING_WINDOW = 5;
const CALIBRATION_FRAMES = 30;

// Movement
const RISE_SPEED = 180; // px/s when blowing
const FALL_SPEED = 120; // px/s gravity (no sound)
const MAX_DELTA = 0.05; // clamp per-frame delta to ~50ms

// Obstacles
const OBSTACLE_WIDTH = 36;
const GAP_SIZE = 100;
const OBSTACLE_SPEED = 160; // px/s
const OBSTACLE_INTERVAL = 2500; // ms between spawns

// Scoring
const POINTS_PER_OBSTACLE = 15;
const POINTS_PER_SECOND_STABLE = 2;

// ─── Types ───────────────────────────────────────────────
interface Obstacle {
    id: number;
    x: number;
    gapTop: number;
    passed: boolean;
    hit: boolean;
}

// ─── Component ───────────────────────────────────────────
export const HarmonicEcho: React.FC = () => {
    const [permissionStatus, setPermissionStatus] = useState<'pending' | 'granted' | 'denied'>('pending');
    const [phase, setPhase] = useState<'idle' | 'playing' | 'done'>('idle');
    const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
    const [score, setScore] = useState(0);
    const [characterY, setCharacterY] = useState(CHAR_MID_Y);
    const [obstacles, setObstacles] = useState<Obstacle[]>([]);
    const [soundActive, setSoundActive] = useState(false);
    const [stability, setStability] = useState(100);
    const [avgStability, setAvgStability] = useState(0);
    const [soundLevel, setSoundLevel] = useState(0);

    const audioCtxRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const freqDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const phaseRef = useRef<'idle' | 'playing' | 'done'>('idle');
    const charYRef = useRef(CHAR_MID_Y);
    const scoreRef = useRef(0);
    const timeRef = useRef(GAME_DURATION);
    const obstaclesRef = useRef<Obstacle[]>([]);
    const obstacleIdRef = useRef(0);

    const rafRef = useRef<number | null>(null);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const lastFrameRef = useRef(0);
    const lastObstacleRef = useRef(0);

    const noiseFloorRef = useRef(0);
    const calibrationSamplesRef = useRef<number[]>([]);
    const soundHistoryRef = useRef<boolean[]>([]);
    const stabilityHistoryRef = useRef<number[]>([]);

    // ─── Permission check ─────────────────────────────────
    useEffect(() => {
        (async () => {
            try {
                if (!navigator.mediaDevices) { setPermissionStatus('denied'); return; }
                const stream = await navigator.mediaDevices.getUserMedia({
                    audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true },
                });
                stream.getTracks().forEach(t => t.stop());
                setPermissionStatus('granted');
            } catch {
                setPermissionStatus('denied');
            }
        })();
    }, []);

    // ─── Audio init ───────────────────────────────────────
    const initAudio = useCallback(async (): Promise<boolean> => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true, channelCount: 1 },
            });
            streamRef.current = stream;

            const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
            if (ctx.state === 'suspended') await ctx.resume();

            const analyser = ctx.createAnalyser();
            analyser.fftSize = 256;
            analyser.smoothingTimeConstant = 0.6;

            const source = ctx.createMediaStreamSource(stream);
            source.connect(analyser);

            audioCtxRef.current = ctx;
            analyserRef.current = analyser;
            freqDataRef.current = new Uint8Array(analyser.frequencyBinCount);

            calibrationSamplesRef.current = [];
            noiseFloorRef.current = 0;

            return true;
        } catch (err) {
            console.error('[AUDIO] Init failed:', err);
            return false;
        }
    }, []);

    // ─── Sound detection ──────────────────────────────────
    const detectSound = useCallback((): { present: boolean; level: number } => {
        const analyser = analyserRef.current;
        const freqData = freqDataRef.current;
        if (!analyser || !freqData) return { present: false, level: 0 };

        analyser.getByteFrequencyData(freqData);

        let sum = 0;
        for (let i = 0; i < freqData.length; i++) sum += freqData[i];
        const avg = sum / freqData.length;

        if (calibrationSamplesRef.current.length < CALIBRATION_FRAMES) {
            calibrationSamplesRef.current.push(avg);
            if (calibrationSamplesRef.current.length === CALIBRATION_FRAMES) {
                noiseFloorRef.current = calibrationSamplesRef.current.reduce((a, b) => a + b) / CALIBRATION_FRAMES;
            }
            return { present: false, level: 0 };
        }

        const adjusted = Math.max(0, avg - noiseFloorRef.current);
        const threshold = Math.max(SOUND_THRESHOLD, noiseFloorRef.current * 0.6);
        const isLoud = adjusted > threshold;

        soundHistoryRef.current.push(isLoud);
        if (soundHistoryRef.current.length > SMOOTHING_WINDOW) soundHistoryRef.current.shift();
        const positiveCount = soundHistoryRef.current.filter(Boolean).length;
        const present = positiveCount >= Math.ceil(SMOOTHING_WINDOW / 2);

        return { present, level: Math.min(100, (adjusted / (threshold * 3)) * 100) };
    }, []);

    // ─── Stability calculation ────────────────────────────
    const updateStability = useCallback((soundPresent: boolean): number => {
        stabilityHistoryRef.current.push(soundPresent ? 1 : 0);
        if (stabilityHistoryRef.current.length > 30) stabilityHistoryRef.current.shift();
        if (stabilityHistoryRef.current.length < 5) return 50;
        const mean = stabilityHistoryRef.current.reduce((a, b) => a + b) / stabilityHistoryRef.current.length;
        return Math.round(Math.max(mean, 1 - mean) * 100);
    }, []);

    // ─── Game loop ────────────────────────────────────────
    const gameLoop = useCallback((timestamp: number) => {
        if (phaseRef.current !== 'playing') return;

        const dt = Math.min((timestamp - lastFrameRef.current) / 1000, MAX_DELTA);
        lastFrameRef.current = timestamp;

        const { present, level } = detectSound();
        setSoundActive(present);
        setSoundLevel(level);

        const stab = updateStability(present);
        setStability(stab);

        const velocity = present ? -RISE_SPEED : FALL_SPEED;
        let newY = charYRef.current + velocity * dt;
        newY = Math.max(CHAR_MIN_Y, Math.min(CHAR_MAX_Y, newY));
        charYRef.current = newY;
        setCharacterY(newY);

        const now = performance.now();
        const obs = obstaclesRef.current;

        if (now - lastObstacleRef.current > OBSTACLE_INTERVAL) {
            const gapTop = Math.random() * (CANVAS_HEIGHT - GAP_SIZE - 40) + 20;
            obs.push({ id: obstacleIdRef.current++, x: CANVAS_WIDTH_ESTIMATE + 50, gapTop, passed: false, hit: false });
            lastObstacleRef.current = now;
        }

        const charLeft = CHARACTER_X;
        const charRight = CHARACTER_X + CHARACTER_SIZE;
        const charTop = newY;
        const charBottom = newY + CHARACTER_SIZE;

        for (let i = obs.length - 1; i >= 0; i--) {
            obs[i].x -= OBSTACLE_SPEED * dt;

            if (obs[i].x + OBSTACLE_WIDTH < -10) { obs.splice(i, 1); continue; }

            const o = obs[i];
            const oLeft = o.x;
            const oRight = o.x + OBSTACLE_WIDTH;

            if (!o.passed && oRight < charLeft) {
                o.passed = true;
                if (!o.hit) {
                    scoreRef.current += POINTS_PER_OBSTACLE;
                }
            }

            if (charRight > oLeft && charLeft < oRight) {
                const inGap = charTop >= o.gapTop && charBottom <= o.gapTop + GAP_SIZE;
                if (!inGap) o.hit = true;
            }
        }

        if (present) scoreRef.current += POINTS_PER_SECOND_STABLE * dt;

        obstaclesRef.current = obs;
        setObstacles([...obs]);
        setScore(Math.floor(scoreRef.current));

        rafRef.current = requestAnimationFrame(gameLoop);
    }, [detectSound, updateStability]);

    // ─── Start ────────────────────────────────────────────
    const startGame = useCallback(async () => {
        if (permissionStatus !== 'granted') return;

        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        if (timerRef.current) clearInterval(timerRef.current);

        const ok = await initAudio();
        if (!ok) { alert('Could not access microphone.'); return; }

        charYRef.current = CHAR_MID_Y;
        scoreRef.current = 0;
        timeRef.current = GAME_DURATION;
        obstaclesRef.current = [];
        obstacleIdRef.current = 0;
        soundHistoryRef.current = [];
        stabilityHistoryRef.current = [];
        lastObstacleRef.current = performance.now();
        lastFrameRef.current = performance.now();
        phaseRef.current = 'playing';

        setPhase('playing');
        setTimeLeft(GAME_DURATION);
        setScore(0);
        setCharacterY(CHAR_MID_Y);
        setObstacles([]);
        setStability(100);
        setSoundActive(false);
        setSoundLevel(0);

        timerRef.current = setInterval(() => {
            timeRef.current -= 1;
            setTimeLeft(timeRef.current);
            if (timeRef.current <= 0) stopGame();
        }, 1000);

        rafRef.current = requestAnimationFrame(gameLoop);
    }, [permissionStatus, initAudio, gameLoop]);

    // ─── Stop ─────────────────────────────────────────────
    const stopGame = useCallback(() => {
        phaseRef.current = 'done';
        setPhase('done');

        if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
        if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }

        const hist = stabilityHistoryRef.current;
        if (hist.length > 0) {
            const mean = hist.reduce((a, b) => a + b) / hist.length;
            setAvgStability(Math.round(Math.max(mean, 1 - mean) * 100));
        }

        if (streamRef.current) { streamRef.current.getTracks().forEach(t => t.stop()); streamRef.current = null; }
        if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
            audioCtxRef.current.close().catch(() => { });
            audioCtxRef.current = null;
        }
        analyserRef.current = null;
        freqDataRef.current = null;
    }, []);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
            if (timerRef.current) clearInterval(timerRef.current);
            if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop());
            if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') audioCtxRef.current.close().catch(() => { });
        };
    }, []);

    const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

    return (
        <div style={{ padding: '1.5rem', background: 'white', borderRadius: 16, boxShadow: '0 1px 6px rgba(0,0,0,0.06)', border: '1px solid #f3f4f6' }}>
            {/* Header */}
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#1e293b', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Music size={24} color="#7c3aed" />
                Harmonic Echo — Breathing Exercise
            </h2>
            <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1.25rem' }}>
                Hum, whistle, or blow steadily to control the orb. Keep it inside the green gaps!
            </p>

            {/* Permission Error */}
            {permissionStatus === 'denied' && (
                <div style={{ padding: '1rem', marginBottom: '1rem', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    <AlertCircle size={20} color="#dc2626" style={{ flexShrink: 0, marginTop: 2 }} />
                    <div style={{ fontSize: '0.85rem', color: '#b91c1c' }}>
                        <p style={{ fontWeight: 700, marginBottom: 4 }}>Microphone permission required</p>
                        <p>Enable microphone access in your browser settings and reload.</p>
                    </div>
                </div>
            )}

            {/* Start Button */}
            {phase === 'idle' && (
                <button
                    onClick={startGame}
                    disabled={permissionStatus !== 'granted'}
                    style={{
                        width: '100%', fontWeight: 700, padding: '0.75rem', borderRadius: 10,
                        border: 'none', cursor: permissionStatus === 'granted' ? 'pointer' : 'not-allowed',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                        marginBottom: '1.25rem', fontSize: '0.95rem',
                        background: permissionStatus === 'granted' ? 'linear-gradient(135deg, #7c3aed, #5b21b6)' : '#e5e7eb',
                        color: permissionStatus === 'granted' ? 'white' : '#9ca3af',
                        boxShadow: permissionStatus === 'granted' ? '0 4px 12px rgba(124,58,237,0.35)' : 'none',
                        transition: 'opacity 0.2s',
                    }}
                    onMouseEnter={e => { if (permissionStatus === 'granted') e.currentTarget.style.opacity = '0.88'; }}
                    onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}
                >
                    <Music size={20} />
                    Start Breathing Exercise
                </button>
            )}

            {/* HUD */}
            {phase === 'playing' && (
                <div style={{ marginBottom: '1rem', padding: '1rem', background: 'linear-gradient(135deg, #f5f3ff, #eef2ff)', borderRadius: 10, border: '1px solid #ddd6fe' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, textAlign: 'center' }}>
                        <div>
                            <p style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b', marginBottom: 2 }}>Time</p>
                            <p style={{ fontSize: '1.25rem', fontWeight: 800, color: timeLeft <= 10 ? '#ef4444' : '#7c3aed' }}>{formatTime(timeLeft)}</p>
                        </div>
                        <div>
                            <p style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b', marginBottom: 2 }}>Score</p>
                            <p style={{ fontSize: '1.25rem', fontWeight: 800, color: '#059669' }}>{score}</p>
                        </div>
                        <div>
                            <p style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b', marginBottom: 2 }}>Stability</p>
                            <p style={{ fontSize: '1.25rem', fontWeight: 800, color: stability > 70 ? '#16a34a' : stability > 40 ? '#d97706' : '#dc2626' }}>
                                {stability}%
                            </p>
                        </div>
                        <div>
                            <p style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b', marginBottom: 2 }}>Input</p>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 4 }}>
                                <Mic size={14} color={soundActive ? '#16a34a' : '#cbd5e1'} />
                                <div style={{ width: 56, height: 8, background: '#e2e8f0', borderRadius: 4, overflow: 'hidden' }}>
                                    <div style={{ height: '100%', borderRadius: 4, background: soundActive ? '#16a34a' : '#cbd5e1', width: `${soundLevel}%`, transition: 'width 0.1s' }} />
                                </div>
                            </div>
                        </div>
                    </div>
                    <p style={{ textAlign: 'center', fontSize: '0.78rem', color: '#64748b', marginTop: 8 }}>
                        {soundActive ? '🎵 Sound detected — rising!' : '🔇 No sound — falling…'}
                    </p>
                </div>
            )}

            {/* Game Canvas */}
            <div style={{ position: 'relative', width: '100%', background: 'linear-gradient(180deg, #0f172a 0%, #1e1b4b 50%, #1e293b 100%)', borderRadius: 10, overflow: 'hidden', border: '2px solid #334155', marginBottom: '1.25rem', height: CANVAS_HEIGHT }}>
                {/* Grid overlay */}
                <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
                    {[...Array(8)].map((_, i) => (
                        <div key={i} style={{ position: 'absolute', left: 0, right: 0, height: 1, background: 'rgba(167,139,250,0.08)', top: `${(i + 1) * (CANVAS_HEIGHT / 9)}px` }} />
                    ))}
                </div>

                {/* Obstacles */}
                {obstacles.map((obs) => (
                    <React.Fragment key={obs.id}>
                        {/* Top wall */}
                        <div style={{ position: 'absolute', left: obs.x, top: 0, width: OBSTACLE_WIDTH, height: obs.gapTop, background: obs.hit ? 'rgba(239,68,68,0.8)' : 'rgba(99,102,241,0.6)', borderRadius: '0 4px 4px 0', transition: 'background 0.2s' }} />
                        {/* Gap indicator */}
                        <div style={{ position: 'absolute', left: obs.x, top: obs.gapTop, width: OBSTACLE_WIDTH, height: GAP_SIZE, background: 'rgba(74,222,128,0.15)', borderTop: '1px solid rgba(74,222,128,0.3)', borderBottom: '1px solid rgba(74,222,128,0.3)' }} />
                        {/* Bottom wall */}
                        <div style={{ position: 'absolute', left: obs.x, top: obs.gapTop + GAP_SIZE, width: OBSTACLE_WIDTH, height: CANVAS_HEIGHT - obs.gapTop - GAP_SIZE, background: obs.hit ? 'rgba(239,68,68,0.8)' : 'rgba(99,102,241,0.6)', borderRadius: '0 4px 4px 0', transition: 'background 0.2s' }} />
                    </React.Fragment>
                ))}

                {/* Character (orb) */}
                <div style={{
                    position: 'absolute', zIndex: 20, borderRadius: '50%',
                    left: CHARACTER_X, top: characterY,
                    width: CHARACTER_SIZE, height: CHARACTER_SIZE,
                    background: soundActive
                        ? 'radial-gradient(circle, #a78bfa 0%, #7c3aed 60%, #4c1d95 100%)'
                        : 'radial-gradient(circle, #94a3b8 0%, #64748b 60%, #334155 100%)',
                    boxShadow: soundActive
                        ? '0 0 18px 6px rgba(167,139,250,0.6), 0 0 40px 10px rgba(124,58,237,0.3)'
                        : '0 0 8px 2px rgba(100,116,139,0.4)',
                    transition: 'box-shadow 0.15s, background 0.15s',
                }} />

                {/* Idle overlay */}
                {phase === 'idle' && (
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.5)', zIndex: 30 }}>
                        <Music size={52} color="#a78bfa" style={{ marginBottom: 12, opacity: 0.7 }} />
                        <p style={{ color: '#c4b5fd', fontWeight: 700, fontSize: '1.05rem' }}>Breathing Exercise: {GAME_DURATION}s</p>
                        <p style={{ color: 'rgba(196,181,253,0.65)', fontSize: '0.83rem', marginTop: 6 }}>Make sound → orb rises &nbsp;|&nbsp; Silence → orb falls</p>
                    </div>
                )}
            </div>

            {/* Game Over */}
            {phase === 'done' && (
                <div style={{ padding: '1.5rem', background: 'linear-gradient(135deg, #f5f3ff, #eef2ff)', borderRadius: 12, border: '2px solid #ddd6fe' }}>
                    <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#6d28d9', marginBottom: '1rem' }}>✓ Exercise Complete!</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: '1.25rem' }}>
                        <div style={{ background: 'white', padding: '0.75rem', borderRadius: 10, textAlign: 'center', border: '1px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                            <p style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b', marginBottom: 4 }}>Duration</p>
                            <p style={{ fontSize: '1.5rem', fontWeight: 800, color: '#059669' }}>{GAME_DURATION}s</p>
                        </div>
                        <div style={{ background: 'white', padding: '0.75rem', borderRadius: 10, textAlign: 'center', border: '1px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                            <p style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b', marginBottom: 4 }}>Avg Stability</p>
                            <p style={{ fontSize: '1.5rem', fontWeight: 800, color: '#7c3aed' }}>{avgStability}%</p>
                        </div>
                        <div style={{ background: 'white', padding: '0.75rem', borderRadius: 10, textAlign: 'center', border: '1px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                            <p style={{ fontSize: '0.65rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b', marginBottom: 4 }}>Score</p>
                            <p style={{ fontSize: '1.5rem', fontWeight: 800, color: '#2563eb' }}>{score}</p>
                        </div>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: '#475569', marginBottom: '1rem', lineHeight: 1.6 }}>
                        {avgStability >= 70
                            ? 'Excellent breathing control! Consistent practice strengthens your respiratory system and helps manage COPD symptoms.'
                            : avgStability >= 40
                                ? 'Good effort! Try to maintain a steady, continuous hum for higher stability. Practice regularly to improve lung capacity.'
                                : 'Keep practicing! Focus on making a steady, consistent sound. Even short daily sessions can improve your breathing control.'}
                    </p>
                    <button
                        onClick={startGame}
                        style={{ width: '100%', background: 'linear-gradient(135deg, #7c3aed, #5b21b6)', color: 'white', border: 'none', borderRadius: 10, padding: '0.7rem', fontWeight: 700, fontSize: '0.9rem', cursor: 'pointer', boxShadow: '0 4px 12px rgba(124,58,237,0.35)', transition: 'opacity 0.2s' }}
                        onMouseEnter={e => { e.currentTarget.style.opacity = '0.88'; }}
                        onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}
                    >
                        Practice Again
                    </button>
                </div>
            )}
        </div>
    );
};

export default HarmonicEcho;
