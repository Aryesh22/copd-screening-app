'use client';

import React, { useState, useEffect } from 'react';
import { Wind, LayoutDashboard, Pill, Wind as BreathIcon, FileText, Phone, Sparkles } from 'lucide-react';
import DashboardHome from '../../components/dashboard/DashboardHome';
import Medications from '../../components/dashboard/Medications';
import Breathing from '../../components/dashboard/Breathing';
import HealthLog from '../../components/dashboard/HealthLog';


type Section = 'dashboard' | 'medications' | 'breathing' | 'healthlog' | 'emergency';

const VALID_SECTIONS: Section[] = ['dashboard', 'medications', 'breathing', 'healthlog', 'emergency'];

const NAV_ITEMS: { id: Section; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { id: 'medications', label: 'Medications', icon: <Pill size={18} /> },
    { id: 'breathing', label: 'Breathing', icon: <BreathIcon size={18} /> },
    { id: 'healthlog', label: 'Health Log', icon: <FileText size={18} /> },

    { id: 'emergency', label: 'Emergency', icon: <Phone size={18} /> },
];

export default function DashboardPage() {
    const [active, setActive] = useState<Section>('dashboard');

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const s = params.get('section') as Section;
        if (s && VALID_SECTIONS.includes(s)) {
            setActive(s);
        }
    }, []);

    const navigate = (s: Section) => {
        setActive(s);
        const url = new URL(window.location.href);
        url.searchParams.set('section', s);
        window.history.replaceState({}, '', url.toString());
    };

    const renderContent = () => {
        switch (active) {
            case 'dashboard': return <DashboardHome />;
            case 'medications': return <Medications />;
            case 'breathing': return <Breathing />;
            case 'healthlog': return <HealthLog />;

            case 'emergency': return <EmergencySection />;
        }
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc', fontFamily: "'Inter', -apple-system, sans-serif" }}>

            {/* ── Sidebar ── */}
            <aside style={{
                width: 240,
                background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)',
                borderRight: '1px solid #e2e8f0',
                display: 'flex', flexDirection: 'column',
                position: 'sticky', top: 0, height: '100vh', overflow: 'hidden',
            }}>
                {/* Logo */}
                <div style={{ padding: '1.5rem 1.25rem 1.1rem', borderBottom: '1px solid #f1f5f9' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '0.25rem' }}>
                        <div style={{ width: 34, height: 34, borderRadius: 10, background: 'linear-gradient(135deg, #0d9488, #064e3b)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 3px 12px rgba(13,148,136,0.25)' }}>
                            <Wind size={17} color="white" />
                        </div>
                        <span style={{ fontWeight: 800, fontSize: '1.08rem', color: '#0d9488', letterSpacing: '-0.02em' }}>COPD Care</span>
                    </div>
                    <p style={{ fontSize: '0.7rem', color: '#94a3b8', paddingLeft: 42, fontWeight: 500 }}>Your Health Companion</p>
                </div>

                {/* Nav */}
                <nav style={{ flex: 1, padding: '0.85rem 0.85rem 0' }}>
                    {NAV_ITEMS.map(item => {
                        const isActive = active === item.id;
                        const isEmergency = item.id === 'emergency';
                        return (
                            <button
                                key={item.id}
                                onClick={() => navigate(item.id)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: '0.7rem',
                                    width: '100%', padding: '0.75rem 0.95rem', marginBottom: '0.25rem',
                                    borderRadius: 12, border: 'none', cursor: 'pointer', textAlign: 'left',
                                    fontWeight: isActive ? 700 : 500,
                                    fontSize: '0.875rem',
                                    background: isActive ? 'linear-gradient(135deg, #f0fdfa, #ccfbf1)' : 'transparent',
                                    color: isActive ? '#0d9488' : (isEmergency ? '#ef4444' : '#334155'),
                                    transition: 'all 0.25s cubic-bezier(0.4,0,0.2,1)',
                                    position: 'relative',
                                    boxShadow: isActive ? '0 2px 8px rgba(13,148,136,0.1)' : 'none',
                                    letterSpacing: '-0.01em',
                                }}
                                onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = '#f8fafc'; }}
                                onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
                            >
                                {/* Active indicator */}
                                {isActive && (
                                    <div style={{
                                        position: 'absolute', left: -2, top: '50%', transform: 'translateY(-50%)',
                                        width: 4, height: 20, borderRadius: 4,
                                        background: 'linear-gradient(180deg, #0d9488, #064e3b)',
                                    }} />
                                )}
                                <span style={{ color: isActive ? '#0d9488' : (isEmergency ? '#ef4444' : '#94a3b8'), transition: 'color 0.2s' }}>{item.icon}</span>
                                {item.label}
                            </button>
                        );
                    })}
                </nav>

                {/* Help box */}
                <div style={{
                    margin: '1rem',
                    background: 'linear-gradient(135deg, #f0fdfa, #ecfdf5)',
                    border: '1px solid #a7f3d0',
                    borderRadius: 14,
                    padding: '1rem',
                    boxShadow: '0 2px 8px rgba(16,185,129,0.08)',
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: '0.3rem' }}>
                        <Sparkles size={13} color="#0d9488" />
                        <p style={{ fontWeight: 700, fontSize: '0.82rem', color: '#064e3b' }}>Need Help?</p>
                    </div>
                    <p style={{ fontSize: '0.74rem', color: '#16a34a', lineHeight: 1.5 }}>
                        Call your doctor or use{' '}
                        <button onClick={() => navigate('emergency')} style={{ background: 'none', border: 'none', color: '#0d9488', fontWeight: 700, cursor: 'pointer', padding: 0, fontSize: '0.74rem', textDecoration: 'underline', textUnderlineOffset: 2 }}>Emergency</button>
                    </p>
                </div>
            </aside>

            {/* ── Main content ── */}
            <main style={{
                flex: 1, padding: '2rem', overflowY: 'auto', maxHeight: '100vh',
                background: 'radial-gradient(ellipse at 50% 0%, rgba(13,148,136,0.03) 0%, transparent 60%)',
            }}>
                {renderContent()}
            </main>
        </div>
    );
}

/* ── Emergency section ── */
function EmergencySection() {
    return (
        <div>
            <h1 style={{ fontWeight: 800, fontSize: '1.7rem', color: '#ef4444', marginBottom: 6, letterSpacing: '-0.02em' }}>🚨 Emergency Contacts</h1>
            <p style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: '1.75rem' }}>Quick access to emergency services and your care team</p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: '1.25rem', marginBottom: '1.75rem' }}>
                {[
                    { label: 'Emergency Services', number: '911', desc: 'Life-threatening emergencies', color: '#ef4444', bg: '#fef2f2', gradient: 'linear-gradient(135deg, #fef2f2, #fee2e2)' },
                    { label: 'COPD Helpline', number: '1-800-COPD-NOW', desc: 'Respiratory crisis support', color: '#0ea5e9', bg: '#f0f9ff', gradient: 'linear-gradient(135deg, #f0f9ff, #e0f2fe)' },
                    { label: 'Nurse Hotline', number: '1-800-NURSE-24', desc: '24/7 clinical advice', color: '#10b981', bg: '#f0fdf4', gradient: 'linear-gradient(135deg, #f0fdf4, #dcfce7)' },
                    { label: 'Poison Control', number: '1-800-222-1222', desc: 'Medication emergencies', color: '#8b5cf6', bg: '#faf5ff', gradient: 'linear-gradient(135deg, #faf5ff, #ede9fe)' },
                ].map((c, i) => (
                    <div key={i} style={{
                        background: 'white',
                        border: `1px solid ${c.color}20`,
                        borderRadius: 16, padding: '1.35rem',
                        boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                        transition: 'all 0.3s cubic-bezier(0.4,0,0.2,1)',
                        position: 'relative',
                        overflow: 'hidden',
                    }}
                        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = `0 8px 24px ${c.color}15`; }}
                        onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.04)'; }}
                    >
                        <div style={{ width: 44, height: 44, borderRadius: 12, background: c.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', marginBottom: '0.85rem', border: `1px solid ${c.color}15` }}>📞</div>
                        <p style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f172a', marginBottom: '0.25rem' }}>{c.label}</p>
                        <p style={{ fontWeight: 800, fontSize: '1.1rem', color: c.color, marginBottom: '0.25rem', letterSpacing: '-0.01em' }}>{c.number}</p>
                        <p style={{ fontSize: '0.75rem', color: '#94a3b8', marginBottom: '0.85rem' }}>{c.desc}</p>
                        <button style={{
                            width: '100%', background: c.color, color: 'white', border: 'none',
                            borderRadius: 10, padding: '0.6rem', fontWeight: 700, fontSize: '0.82rem',
                            cursor: 'pointer', transition: 'all 0.2s ease',
                            boxShadow: `0 2px 8px ${c.color}30`,
                        }}
                            onMouseEnter={e => { e.currentTarget.style.opacity = '0.9'; e.currentTarget.style.transform = 'scale(1.02)'; }}
                            onMouseLeave={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.transform = 'scale(1)'; }}
                        >
                            Call Now
                        </button>
                    </div>
                ))}
            </div>

            <div style={{
                background: 'linear-gradient(135deg, #fff7ed, #fffbeb)',
                border: '1px solid #fed7aa',
                borderRadius: 16, padding: '1.25rem 1.5rem',
                boxShadow: '0 2px 8px rgba(251,146,60,0.06)',
            }}>
                <p style={{ fontWeight: 700, color: '#9a3412', fontSize: '0.9rem', marginBottom: '0.4rem', display: 'flex', alignItems: 'center', gap: 6 }}>⚠️ COPD Emergency Warning Signs</p>
                <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.84rem', color: '#7c2d12', lineHeight: 2.2 }}>
                    <li>Severe shortness of breath that doesn&apos;t improve with your inhaler</li>
                    <li>Lips or fingernails turning blue or grey</li>
                    <li>Fast heartbeat combined with confusion or disorientation</li>
                    <li>Inability to speak in full sentences due to breathlessness</li>
                </ul>
            </div>
        </div>
    );
}
