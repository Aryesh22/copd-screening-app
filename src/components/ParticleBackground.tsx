'use client';

import React, { useEffect, useRef } from 'react';

/* ─────────────────────────────────────────────
   Types
───────────────────────────────────────────── */
interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    radius: number;
    baseRadius: number;
    opacity: number;
    phase: number;        // breathing pulse offset
    speed: number;        // pulse speed
    tier: 0 | 1 | 2;     // depth layer (0 = micro, 1 = mid, 2 = macro)
    color: string;
    baseVx: number;       // drift speed preserved for damping
    baseVy: number;
}

interface DataPulse {
    a: number;            // index of particle A
    b: number;            // index of particle B
    t: number;            // travel progress [0, 1]
    speed: number;
    color: string;
}

/* ─────────────────────────────────────────────
   Constants
───────────────────────────────────────────── */
// Neural-network brand colors
const TIER_COLORS: Record<number, string[]> = {
    0: ['rgba(45,212,191,',   'rgba(94,234,212,'],   // teal micro
    1: ['rgba(124,58,237,',   'rgba(167,139,250,'],  // purple mid
    2: ['rgba(56,189,248,',   'rgba(99,102,241,'],   // sky / indigo macro
};

const MAX_CONNECT_DIST = 140;   // px – when to draw a connection line
const PULSE_SPAWN_CHANCE = 0.002; // per-frame probability per eligible edge

export default function ParticleBackground() {
    const canvasRef  = useRef<HTMLCanvasElement>(null);
    const mouseRef   = useRef({ x: -9999, y: -9999, active: false });
    const animRef    = useRef<number>(0);
    const pulses     = useRef<DataPulse[]>([]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let W = 0, H = 0;

        /* ── Resize ─────────────────────────────── */
        const resize = () => {
            W = canvas.offsetWidth;
            H = canvas.offsetHeight;
            canvas.width  = W * (window.devicePixelRatio || 1);
            canvas.height = H * (window.devicePixelRatio || 1);
            ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);
        };
        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(canvas);

        /* ── Spawn particles ─────────────────────── */
        const density = Math.min(Math.floor((W * H) / 7500), 110);
        const particles: Particle[] = Array.from({ length: density }, (_, idx) => {
            const tier = (idx % 3) as 0 | 1 | 2;
            const r = tier === 0 ? 1.2 + Math.random() * 1.2
                    : tier === 1 ? 2   + Math.random() * 1.6
                    :              3.2 + Math.random() * 2;
            const colors = TIER_COLORS[tier];
            const drift  = tier === 0 ? 0.22 : tier === 1 ? 0.18 : 0.12;
            return {
                x: Math.random() * W,
                y: Math.random() * H,
                vx: (Math.random() - 0.5) * drift,
                vy: (Math.random() - 0.5) * drift,
                baseVx: (Math.random() - 0.5) * drift,
                baseVy: (Math.random() - 0.5) * drift,
                radius: r,
                baseRadius: r,
                opacity: tier === 0 ? 0.3 + Math.random() * 0.4
                       : tier === 1 ? 0.4 + Math.random() * 0.45
                       :              0.5 + Math.random() * 0.4,
                phase: Math.random() * Math.PI * 2,
                speed: 0.006 + Math.random() * 0.008,
                tier,
                color: colors[Math.floor(Math.random() * colors.length)],
            };
        });

        /* ── Spatial hash for O(n) neighbour lookup ─ */
        const CELL = MAX_CONNECT_DIST;
        function getKey(x: number, y: number) {
            return `${Math.floor(x / CELL)},${Math.floor(y / CELL)}`;
        }
        function buildGrid() {
            const grid = new Map<string, number[]>();
            particles.forEach((p, i) => {
                const k = getKey(p.x, p.y);
                if (!grid.has(k)) grid.set(k, []);
                grid.get(k)!.push(i);
            });
            return grid;
        }
        function* neighbours(grid: Map<string, number[]>, p: Particle) {
            const cx = Math.floor(p.x / CELL);
            const cy = Math.floor(p.y / CELL);
            for (let dx = -1; dx <= 1; dx++) {
                for (let dy = -1; dy <= 1; dy++) {
                    const list = grid.get(`${cx + dx},${cy + dy}`);
                    if (list) yield* list;
                }
            }
        }

        /* ── Ripple rings on click ───────────────── */
        interface Ripple { x: number; y: number; r: number; alpha: number; }
        const ripples: Ripple[] = [];
        const handleClick = (e: MouseEvent) => {
            const rect = canvas.getBoundingClientRect();
            ripples.push({ x: e.clientX - rect.left, y: e.clientY - rect.top, r: 0, alpha: 0.7 });
        };

        /* ── Draw loop ───────────────────────────── */
        const draw = () => {
            ctx.clearRect(0, 0, W, H);

            const mx = mouseRef.current.x;
            const my = mouseRef.current.y;

            /* — Update particles — */
            particles.forEach(p => {
                // Breathing pulse
                p.phase += p.speed;
                p.radius = p.baseRadius + Math.sin(p.phase) * (p.baseRadius * 0.45);

                // Cursor interaction
                const dx = p.x - mx;
                const dy = p.y - my;
                const d2 = dx * dx + dy * dy;
                if (d2 < 160 * 160 && d2 > 0) {
                    const d = Math.sqrt(d2);
                    // Attraction towards cursor (soft pull)
                    const pull = (1 - d / 160) * 0.35;
                    p.vx -= (dx / d) * pull;
                    p.vy -= (dy / d) * pull;
                }

                // Dampen + gentle restore to base drift
                p.vx = p.vx * 0.96 + p.baseVx * 0.01;
                p.vy = p.vy * 0.96 + p.baseVy * 0.01;

                // Speed cap by tier
                const maxSpd = p.tier === 0 ? 1.4 : p.tier === 1 ? 1.0 : 0.7;
                const spd = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
                if (spd > maxSpd) { p.vx = p.vx / spd * maxSpd; p.vy = p.vy / spd * maxSpd; }

                p.x += p.vx;
                p.y += p.vy;

                // Soft bounce at edges
                if (p.x < 0) { p.x = 0; p.vx = Math.abs(p.vx) * 0.6; p.baseVx = Math.abs(p.baseVx); }
                if (p.x > W) { p.x = W; p.vx = -Math.abs(p.vx) * 0.6; p.baseVx = -Math.abs(p.baseVx); }
                if (p.y < 0) { p.y = 0; p.vy = Math.abs(p.vy) * 0.6; p.baseVy = Math.abs(p.baseVy); }
                if (p.y > H) { p.y = H; p.vy = -Math.abs(p.vy) * 0.6; p.baseVy = -Math.abs(p.baseVy); }
            });

            /* — Build spatial grid — */
            const grid = buildGrid();

            /* — Connection lines + data-flow pulses — */
            const drawn = new Set<string>();
            particles.forEach((a, i) => {
                for (const j of neighbours(grid, a)) {
                    if (j <= i) continue;
                    const edgeKey = `${i}-${j}`;
                    if (drawn.has(edgeKey)) continue;
                    drawn.add(edgeKey);

                    const b = particles[j];
                    const edx = a.x - b.x;
                    const edy = a.y - b.y;
                    const dist = Math.sqrt(edx * edx + edy * edy);
                    if (dist > MAX_CONNECT_DIST) continue;

                    const alpha = (1 - dist / MAX_CONNECT_DIST) * 0.2;

                    // Gradient line
                    const grd = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
                    grd.addColorStop(0, `${a.color}${alpha.toFixed(3)})`);
                    grd.addColorStop(1, `${b.color}${alpha.toFixed(3)})`);
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.strokeStyle = grd;
                    ctx.lineWidth   = 0.8;
                    ctx.stroke();

                    // Randomly spawn a data-flow pulse on this edge
                    if (Math.random() < PULSE_SPAWN_CHANCE) {
                        pulses.current.push({
                            a: i, b: j,
                            t: 0,
                            speed: 0.008 + Math.random() * 0.012,
                            color: a.color,
                        });
                    }
                }
            });

            /* — Draw data-flow pulses (traveling dots) — */
            pulses.current = pulses.current.filter(pulse => {
                pulse.t += pulse.speed;
                if (pulse.t > 1) return false;

                const pa = particles[pulse.a];
                const pb = particles[pulse.b];
                if (!pa || !pb) return false;

                const px = pa.x + (pb.x - pa.x) * pulse.t;
                const py = pa.y + (pb.y - pa.y) * pulse.t;
                const gpAlpha = Math.sin(pulse.t * Math.PI) * 0.85;

                const gp = ctx.createRadialGradient(px, py, 0, px, py, 5);
                gp.addColorStop(0, `${pulse.color}${gpAlpha.toFixed(3)})`);
                gp.addColorStop(1, `${pulse.color}0)`);
                ctx.beginPath();
                ctx.arc(px, py, 5, 0, Math.PI * 2);
                ctx.fillStyle = gp;
                ctx.fill();

                // Core dot
                ctx.beginPath();
                ctx.arc(px, py, 1.8, 0, Math.PI * 2);
                ctx.fillStyle = `${pulse.color}${(gpAlpha * 0.9).toFixed(3)})`;
                ctx.fill();
                return true;
            });

            /* — Draw particles (back-to-front by tier) — */
            for (let tier = 0; tier <= 2; tier++) {
                particles.forEach(p => {
                    if (p.tier !== tier) return;

                    // Outer glow
                    const glowR = p.radius * (tier === 2 ? 5 : 4);
                    const glowAlpha = p.opacity * (tier === 2 ? 0.55 : 0.4);
                    const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowR);
                    grd.addColorStop(0, `${p.color}${glowAlpha.toFixed(3)})`);
                    grd.addColorStop(1, `${p.color}0)`);
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, glowR, 0, Math.PI * 2);
                    ctx.fillStyle = grd;
                    ctx.fill();

                    // Core dot
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
                    ctx.fillStyle = `${p.color}${p.opacity.toFixed(3)})`;
                    ctx.fill();
                });
            }

            /* — Mouse cursor glow field — */
            if (mx > 0 && my > 0) {
                const glow = ctx.createRadialGradient(mx, my, 0, mx, my, 200);
                glow.addColorStop(0,   'rgba(45,212,191,0.08)');
                glow.addColorStop(0.4, 'rgba(124,58,237,0.05)');
                glow.addColorStop(1,   'rgba(0,0,0,0)');
                ctx.beginPath();
                ctx.arc(mx, my, 200, 0, Math.PI * 2);
                ctx.fillStyle = glow;
                ctx.fill();
            }

            /* — Ripple rings — */
            for (let i = ripples.length - 1; i >= 0; i--) {
                const rpl = ripples[i];
                rpl.r     += 4;
                rpl.alpha -= 0.018;
                if (rpl.alpha <= 0) { ripples.splice(i, 1); continue; }
                ctx.beginPath();
                ctx.arc(rpl.x, rpl.y, rpl.r, 0, Math.PI * 2);
                ctx.strokeStyle = `rgba(45,212,191,${rpl.alpha.toFixed(3)})`;
                ctx.lineWidth   = 1.5;
                ctx.stroke();
            }

            animRef.current = requestAnimationFrame(draw);
        };

        animRef.current = requestAnimationFrame(draw);

        /* ── Event listeners ─────────────────────── */
        const handleMove = (e: MouseEvent) => {
            const rect = canvas.getBoundingClientRect();
            mouseRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top, active: true };
        };
        const handleLeave = () => { mouseRef.current = { x: -9999, y: -9999, active: false }; };

        canvas.addEventListener('mousemove',  handleMove);
        canvas.addEventListener('mouseleave', handleLeave);
        canvas.addEventListener('click',      handleClick);

        return () => {
            cancelAnimationFrame(animRef.current);
            ro.disconnect();
            canvas.removeEventListener('mousemove',  handleMove);
            canvas.removeEventListener('mouseleave', handleLeave);
            canvas.removeEventListener('click',      handleClick);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            style={{
                position:      'absolute',
                inset:         0,
                width:         '100%',
                height:        '100%',
                pointerEvents: 'auto',
                zIndex:        1,
                borderRadius:  'inherit',
            }}
        />
    );
}
