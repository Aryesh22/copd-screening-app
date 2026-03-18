'use client';
import React, { useState } from 'react';

/* ── types ── */
interface MedEntry {
    name: string; dose: string; type: string;
    times: string[]; instructions: string; endDate: string;
    color: string; supply: number; taken: Record<number, boolean>;
}

const BASE_MEDS: MedEntry[] = [
    {
        name: 'Albuterol Inhaler', type: 'Rescue Inhaler', dose: '2 puffs',
        color: '#0ea5e9', supply: 75, endDate: 'March 20, 2026',
        times: ['8:00 AM', '2:00 PM', '8:00 PM'],
        instructions: 'With water',
        taken: { 0: true },
    },
    {
        name: 'Tiotropium', type: 'Long-acting Bronchodilator', dose: '18 mcg',
        color: '#8b5cf6', supply: 85, endDate: 'March 25, 2026',
        times: ['8:00 AM'],
        instructions: 'After breakfast',
        taken: { 0: true },
    },
];

const COLORS = ['#0ea5e9', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];
const INSTRUCTION_OPTIONS = [
    'Before meals', 'After meals', 'With meals',
    'With water', 'On empty stomach', 'Before bed', 'As needed',
];

function ProgressBar({ value, color = '#111827' }: { value: number; color?: string }) {
    return (
        <div style={{ height: 6, background: '#f3f4f6', borderRadius: 3, overflow: 'hidden', marginTop: 4 }}>
            <div style={{ height: '100%', width: `${value}%`, background: color, borderRadius: 3, transition: 'width 1s ease' }} />
        </div>
    );
}

function inputStyle(focused: boolean) {
    return {
        width: '100%', padding: '0.55rem 0.75rem', background: '#f9fafb',
        border: `1.5px solid ${focused ? '#00a9a5' : '#e5e7eb'}`, borderRadius: 8,
        fontSize: '0.85rem', color: '#111827', outline: 'none',
        boxSizing: 'border-box' as const, fontFamily: 'Inter, Arial, sans-serif',
        transition: 'border-color 0.15s',
    };
}

export default function Medications() {
    const [meds, setMeds] = useState<MedEntry[]>(BASE_MEDS);
    const [open, setOpen] = useState(false);
    const [focus, setFocus] = useState('');
    const [submitted, setSubmitted] = useState(false);
    const [confirmIdx, setConfirmIdx] = useState<number | null>(null);

    /* form state */
    const [form, setForm] = useState({
        name: '', dose: '', type: '', instructions: '', endDate: '',
        times: ['', '', ''],
    });

    const setField = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));
    const setTime = (i: number, v: string) => setForm(p => {
        const t = [...p.times]; t[i] = v; return { ...p, times: t };
    });

    const handleAdd = (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name || !form.dose) return;
        const times = form.times.filter(Boolean);
        const newMed: MedEntry = {
            name: form.name, dose: form.dose,
            type: form.type || 'Custom Medication',
            instructions: form.instructions || 'As prescribed',
            endDate: form.endDate || 'Ongoing',
            times: times.length ? times : ['8:00 AM'],
            color: COLORS[meds.length % COLORS.length],
            supply: 100, taken: {},
        };
        setMeds(p => [...p, newMed]);
        setForm({ name: '', dose: '', type: '', instructions: '', endDate: '', times: ['', '', ''] });
        setSubmitted(true);
        setTimeout(() => { setSubmitted(false); setOpen(false); }, 1800);
    };

    const markTaken = (mi: number, si: number) =>
        setMeds(prev => prev.map((m, i) => i !== mi ? m : { ...m, taken: { ...m.taken, [si]: true } }));

    const removeMed = (mi: number) => setConfirmIdx(mi);
    const confirmRemove = () => {
        if (confirmIdx !== null) setMeds(prev => prev.filter((_, i) => i !== confirmIdx));
        setConfirmIdx(null);
    };

    return (
        <div style={{ position: 'relative' }}>

            {/* ── Confirm Remove Dialog ── */}
            {confirmIdx !== null && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    onClick={() => setConfirmIdx(null)}>
                    <div style={{ background: 'white', borderRadius: 16, padding: '1.75rem 2rem', maxWidth: 380, width: '90%', boxShadow: '0 20px 60px rgba(0,0,0,0.25)', textAlign: 'center', animation: 'slideUp 0.2s ease' }}
                        onClick={e => e.stopPropagation()}>
                        <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#fee2e2', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', fontSize: '1.4rem' }}>🗑️</div>
                        <p style={{ fontWeight: 800, fontSize: '1.05rem', color: '#111827', marginBottom: '0.4rem' }}>Remove Medication?</p>
                        <p style={{ fontSize: '0.85rem', color: '#6b7280', marginBottom: '1.5rem' }}>
                            Are you sure you want to remove <strong style={{ color: '#111827' }}>{meds[confirmIdx]?.name}</strong> from your medication list?
                        </p>
                        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
                            <button onClick={() => setConfirmIdx(null)}
                                style={{ padding: '0.55rem 1.25rem', background: '#f3f4f6', border: 'none', borderRadius: 10, fontWeight: 600, fontSize: '0.88rem', color: '#374151', cursor: 'pointer' }}>
                                Cancel
                            </button>
                            <button onClick={confirmRemove}
                                style={{ padding: '0.55rem 1.25rem', background: '#ef4444', border: 'none', borderRadius: 10, fontWeight: 700, fontSize: '0.88rem', color: 'white', cursor: 'pointer', boxShadow: '0 2px 8px rgba(239,68,68,0.35)' }}>
                                Yes, Remove
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                <div>
                    <h1 style={{ fontWeight: 800, fontSize: '1.7rem', color: '#111827', marginBottom: 4 }}>Medication Management</h1>
                    <p style={{ color: '#6b7280', fontSize: '0.88rem' }}>Track and manage your medication schedule</p>
                </div>
                <button
                    onClick={() => setOpen(p => !p)}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: open ? '#f3f4f6' : '#00a9a5', color: open ? '#374151' : 'white', border: 'none', borderRadius: 10, padding: '0.55rem 1.1rem', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer', transition: 'all 0.2s', boxShadow: open ? 'none' : '0 2px 8px rgba(0,169,165,0.35)', marginTop: 4 }}
                >
                    {open ? '✕ Cancel' : '+ Add Medication'}
                </button>
            </div>

            {/* ── Add Medication Form ── */}
            <div style={{
                maxHeight: open ? 600 : 0, overflow: 'hidden',
                transition: 'max-height 0.35s cubic-bezier(0.4,0,0.2,1)',
                marginBottom: open ? '1.5rem' : 0,
            }}>
                <form onSubmit={handleAdd} style={{ background: 'white', border: '1.5px solid #a7f3d0', borderRadius: 16, padding: '1.5rem', boxShadow: '0 4px 20px rgba(0,169,165,0.12)', marginTop: '1rem' }}>
                    <p style={{ fontWeight: 700, fontSize: '1rem', color: '#111827', marginBottom: '1rem' }}>💊 Add New Medication</p>

                    {submitted && (
                        <div style={{ background: '#d1fae5', border: '1px solid #6ee7b7', borderRadius: 8, padding: '0.6rem 0.9rem', marginBottom: '1rem', fontSize: '0.85rem', color: '#065f46', fontWeight: 600 }}>
                            ✅ Medication added successfully!
                        </div>
                    )}

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem', marginBottom: '0.85rem' }}>
                        {/* Medication name */}
                        <div>
                            <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#374151', display: 'block', marginBottom: 4 }}>Medication Name *</label>
                            <input required value={form.name} onChange={e => setField('name', e.target.value)} placeholder="e.g., Fluticasone" style={inputStyle(focus === 'name')} onFocus={() => setFocus('name')} onBlur={() => setFocus('')} />
                        </div>
                        {/* Dose */}
                        <div>
                            <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#374151', display: 'block', marginBottom: 4 }}>Dose / Strength *</label>
                            <input required value={form.dose} onChange={e => setField('dose', e.target.value)} placeholder="e.g., 250 mcg, 2 puffs" style={inputStyle(focus === 'dose')} onFocus={() => setFocus('dose')} onBlur={() => setFocus('')} />
                        </div>
                        {/* Type */}
                        <div>
                            <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#374151', display: 'block', marginBottom: 4 }}>Type / Category</label>
                            <input value={form.type} onChange={e => setField('type', e.target.value)} placeholder="e.g., Inhaler, Tablet" style={inputStyle(focus === 'type')} onFocus={() => setFocus('type')} onBlur={() => setFocus('')} />
                        </div>
                        {/* When to take */}
                        <div>
                            <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#374151', display: 'block', marginBottom: 4 }}>When to Take</label>
                            <select value={form.instructions} onChange={e => setField('instructions', e.target.value)}
                                style={{ ...inputStyle(focus === 'instr'), appearance: 'none' as const }}
                                onFocus={() => setFocus('instr')} onBlur={() => setFocus('')}>
                                <option value="">Select instruction…</option>
                                {INSTRUCTION_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                            </select>
                        </div>
                    </div>

                    {/* Time slots */}
                    <div style={{ marginBottom: '0.85rem' }}>
                        <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#374151', display: 'block', marginBottom: 6 }}>Time(s) to Take</label>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '0.65rem' }}>
                            {['Dose 1', 'Dose 2 (optional)', 'Dose 3 (optional)'].map((label, i) => (
                                <div key={i}>
                                    <p style={{ fontSize: '0.7rem', color: '#9ca3af', marginBottom: 3 }}>{label}</p>
                                    <input type="time" value={form.times[i]} onChange={e => setTime(i, e.target.value)}
                                        required={i === 0}
                                        style={{ ...inputStyle(focus === `t${i}`), fontSize: '0.82rem' }}
                                        onFocus={() => setFocus(`t${i}`)} onBlur={() => setFocus('')} />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* End date */}
                    <div style={{ marginBottom: '1.1rem' }}>
                        <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#374151', display: 'block', marginBottom: 4 }}>
                            Take Until (End Date)
                        </label>
                        <input type="date" value={form.endDate} onChange={e => setField('endDate', e.target.value)}
                            min={new Date().toISOString().split('T')[0]}
                            style={{ ...inputStyle(focus === 'end'), maxWidth: 220 }}
                            onFocus={() => setFocus('end')} onBlur={() => setFocus('')} />
                        <p style={{ fontSize: '0.72rem', color: '#9ca3af', marginTop: 3 }}>Leave empty if ongoing / as needed</p>
                    </div>

                    <button type="submit" style={{ background: 'linear-gradient(135deg,#00a9a5,#005f6b)', color: 'white', border: 'none', borderRadius: 10, padding: '0.65rem 1.5rem', fontWeight: 700, fontSize: '0.88rem', cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,169,165,0.3)', transition: 'opacity 0.15s' }}
                        onMouseEnter={e => (e.currentTarget.style.opacity = '0.9')}
                        onMouseLeave={e => (e.currentTarget.style.opacity = '1')}>
                        Save Medication
                    </button>
                </form>
            </div>

            {/* ── Summary cards ── */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem', marginBottom: '1.75rem' }}>
                {[
                    { label: 'Adherence Rate', value: '87%', sub: 'Last 30 days', icon: '🔗', progress: 87 },
                    { label: "Today's Progress", value: `${meds.reduce((a, m) => a + Object.keys(m.taken).length, 0)} of ${meds.reduce((a, m) => a + m.times.length, 0)}`, sub: 'Doses taken', icon: '✅', progress: 50 },
                    { label: 'Total Medications', value: `${meds.length}`, sub: 'Active prescriptions', icon: '💊' },
                ].map((c, i) => (
                    <div key={i} style={{ background: 'white', border: '1px solid #f3f4f6', borderRadius: 14, padding: '1.1rem', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                            <p style={{ fontSize: '0.78rem', color: '#6b7280', fontWeight: 600 }}>{c.label}</p>
                            <span>{c.icon}</span>
                        </div>
                        <p style={{ fontWeight: 800, fontSize: '1.5rem', color: '#111827' }}>{c.value}</p>
                        <p style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.4rem' }}>{c.sub}</p>
                        {c.progress !== undefined && <ProgressBar value={c.progress} color="#00a9a5" />}
                    </div>
                ))}
            </div>

            {/* ── Medication cards ── */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: '1rem' }}>
                {meds.map((med, mi) => (
                    <div key={mi} style={{ background: 'white', border: `1px solid ${med.color}22`, borderRadius: 16, padding: '1.25rem', boxShadow: '0 1px 6px rgba(0,0,0,0.06)', position: 'relative' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.4rem' }}>
                            <div>
                                <p style={{ fontWeight: 800, fontSize: '1.1rem', color: '#111827' }}>{med.name}</p>
                                <p style={{ fontSize: '0.78rem', color: '#6b7280' }}>{med.type}</p>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: med.color, background: `${med.color}18`, padding: '3px 10px', borderRadius: 999 }}>{med.dose}</span>
                                <button
                                    onClick={() => removeMed(mi)}
                                    title="Remove medication"
                                    style={{ width: 26, height: 26, borderRadius: '50%', background: '#fee2e2', border: 'none', color: '#ef4444', fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.15s' }}
                                    onMouseEnter={e => { e.currentTarget.style.background = '#ef4444'; e.currentTarget.style.color = 'white'; }}
                                    onMouseLeave={e => { e.currentTarget.style.background = '#fee2e2'; e.currentTarget.style.color = '#ef4444'; }}
                                >✕</button>
                            </div>
                        </div>

                        {/* When to take + end date */}
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem', marginTop: '0.3rem' }}>
                            <span style={{ fontSize: '0.72rem', color: '#6b7280', background: '#f3f4f6', padding: '2px 8px', borderRadius: 6 }}>🍽 {med.instructions}</span>
                            <span style={{ fontSize: '0.72rem', color: '#6b7280', background: '#f3f4f6', padding: '2px 8px', borderRadius: 6 }}>📅 Until {med.endDate}</span>
                        </div>

                        <p style={{ fontSize: '0.78rem', fontWeight: 700, color: '#374151', marginBottom: '0.5rem' }}>Today's Schedule</p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginBottom: '1rem' }}>
                            {med.times.map((t, si) => {
                                const isTaken = med.taken[si];
                                return (
                                    <div key={si} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.5rem 0.75rem', background: '#f9fafb', borderRadius: 10 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                            <span>🕐</span>
                                            <span style={{ fontWeight: 600, fontSize: '0.85rem', color: '#374151' }}>{t}</span>
                                        </div>
                                        {isTaken ? (
                                            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#16a34a', background: '#d1fae5', padding: '3px 10px', borderRadius: 999 }}>✓ Taken</span>
                                        ) : (
                                            <button onClick={() => markTaken(mi, si)} style={{ fontSize: '0.75rem', fontWeight: 600, color: '#374151', background: 'white', border: '1px solid #d1d5db', borderRadius: 8, padding: '4px 12px', cursor: 'pointer', transition: 'all 0.15s' }}
                                                onMouseEnter={e => { e.currentTarget.style.background = med.color; e.currentTarget.style.color = 'white'; e.currentTarget.style.borderColor = med.color; }}
                                                onMouseLeave={e => { e.currentTarget.style.background = 'white'; e.currentTarget.style.color = '#374151'; e.currentTarget.style.borderColor = '#d1d5db'; }}>
                                                Mark as Taken
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        <p style={{ fontSize: '0.78rem', fontWeight: 600, color: '#6b7280', marginBottom: '0.3rem', display: 'flex', justifyContent: 'space-between' }}>
                            <span>Supply Remaining</span><span style={{ fontWeight: 700, color: '#111827' }}>{med.supply}%</span>
                        </p>
                        <ProgressBar value={med.supply} color={med.color} />
                    </div>
                ))}
            </div>
        </div>
    );
}


