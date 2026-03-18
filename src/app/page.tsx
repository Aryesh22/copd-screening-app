'use client';

import { useState, useRef, useEffect } from 'react';
import { ChatInterface } from '../components/ChatInterface';
import { XRayUploader } from '../components/XRayUploader';
import { ContentModal } from '../components/ContentModal';
import { SearchOverlay } from '../components/SearchOverlay';
import ParticleBackground from '../components/ParticleBackground';
import {
    Search, ChevronDown, X, TrendingUp, Wind, Heart,
    Activity, ScanLine, MessageSquare, ChevronRight, ChevronLeft, Menu, Sparkles, Shield,
} from 'lucide-react';
import {
    TICKER_ITEMS, TRENDING, WELLNESS, TOPICS, NAV_SECTIONS,
    Article, WellnessItem, Topic,
} from '../lib/content';

type ToolModal = 'xray' | 'chat' | null;
type ContentModalState =
    | { kind: 'article'; data: Article }
    | { kind: 'wellness'; data: WellnessItem }
    | { kind: 'topic'; data: Topic }
    | null;

interface NewsItem {
    title: string;
    link: string;
    source: string;
    pubDate: string;
    category: string;
    img: string;
}

function timeAgo(dateStr: string): string {
    const now = Date.now();
    const then = new Date(dateStr).getTime();
    if (isNaN(then)) return '';
    const diff = Math.floor((now - then) / 1000);
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
}

const WELLNESS_COLORS: Record<string, string> = {
    Nutrition: '#10b981', Sleep: '#6366f1', Exercise: '#f59e0b',
    'Mental Health': '#ec4899', Hydration: '#0ea5e9', Monitoring: '#f97316',
};

export default function Home() {
    const [toolModal, setToolModal] = useState<ToolModal>(null);
    const [contentModal, setContentModal] = useState<ContentModalState>(null);
    const [searchOpen, setSearchOpen] = useState(false);
    const [openNav, setOpenNav] = useState<string | null>(null);
    const [mobileOpen, setMobileOpen] = useState(false);
    const carouselRef = useRef<HTMLDivElement>(null);
    const [newsItems, setNewsItems] = useState<NewsItem[]>([]);
    const [newsLoading, setNewsLoading] = useState(true);

    useEffect(() => {
        fetch('/api/news')
            .then(r => r.json())
            .then(data => {
                if (data.articles && data.articles.length > 0) {
                    const parsed: NewsItem[] = data.articles.map((a: {
                        title: string; url: string; source: string;
                        publishedAt: string; img: string; category: string;
                    }) => ({
                        title: a.title, link: a.url, source: a.source,
                        pubDate: a.publishedAt, category: a.category, img: a.img,
                    }));
                    setNewsItems(parsed);
                } else { throw new Error(data.error || 'No articles'); }
            })
            .catch(() => {
                const fallback: NewsItem[] = TRENDING.map(t => ({
                    title: t.title, link: '#', source: 'RespiraHealth',
                    pubDate: '', category: t.category, img: t.img,
                }));
                setNewsItems(fallback);
            })
            .finally(() => setNewsLoading(false));
    }, []);

    const scrollCarousel = (dir: 'left' | 'right') =>
        carouselRef.current?.scrollBy({ left: dir === 'left' ? -300 : 300, behavior: 'smooth' });

    const scrollToSection = (id: string) => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setOpenNav(null); setMobileOpen(false);
    };

    const handleNavItem = (section: string, label: string, item: string) => {
        if (section === 'dashboard') {
            const sectionMap: Record<string, string> = {
                'Overview': 'dashboard', 'Medications': 'medications',
                'Breathing': 'breathing', 'Health Log': 'healthlog', 'Emergency': 'emergency',
            };
            window.open(`/dashboard?section=${sectionMap[item] || 'dashboard'}`, '_blank');
        } else if (section === 'tools') {
            if (item === 'X-Ray Analysis') setToolModal('xray');
            else if (item === 'COPD Assistant') setToolModal('chat');
        } else if (section === 'topics') {
            const t = TOPICS.find(tp => tp.label.toLowerCase().includes(item.toLowerCase()));
            if (t) setContentModal({ kind: 'topic', data: t }); else scrollToSection('topics');
        } else if (section === 'wellness') {
            const w = WELLNESS.find(w => w.category.toLowerCase() === item.toLowerCase());
            if (w) setContentModal({ kind: 'wellness', data: w }); else scrollToSection('wellness');
        } else { scrollToSection(section); }
        setOpenNav(null); setMobileOpen(false);
    };

    return (
        <div style={{ minHeight: '100vh', background: 'var(--background)', fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif", color: 'var(--text-main)' }}>

            {/* ── Navbar ── */}
            <nav className="glass" style={{ position: 'sticky', top: 0, zIndex: 40, borderBottom: '1px solid rgba(255,255,255,0.07)', borderTop: 'none', borderLeft: 'none', borderRight: 'none' }}>
                <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 1.5rem', display: 'flex', alignItems: 'center', height: 68, gap: '0.5rem' }}>
                    {/* Logo */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginRight: '1.5rem', flexShrink: 0, cursor: 'pointer' }} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                        <div style={{ width: 38, height: 38, borderRadius: 12, background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 3px 12px rgba(13,148,136,0.3)' }}>
                            <Wind size={20} color="white" />
                        </div>
                        <span style={{ fontWeight: 800, fontSize: '1.18rem', color: '#f0f6ff', letterSpacing: '-0.03em' }}>
                            respira<span style={{ color: 'var(--primary)' }}>health</span>
                        </span>
                    </div>

                    {/* Desktop links */}
                    <div style={{ display: 'flex', flex: 1, alignItems: 'center' }} className="hidden-mobile">
                        {NAV_SECTIONS.map(nav => (
                            <div key={nav.label} style={{ position: 'relative' }}>
                                <button
                                    onClick={() => setOpenNav(openNav === nav.label ? null : nav.label)}
                                    onBlur={() => setTimeout(() => setOpenNav(null), 180)}
                                    style={{ display: 'flex', alignItems: 'center', gap: 4, background: openNav === nav.label ? 'rgba(45,212,191,0.08)' : 'none', border: 'none', cursor: 'pointer', padding: '0.45rem 0.85rem', borderRadius: 10, fontWeight: 500, fontSize: '0.875rem', color: openNav === nav.label ? 'var(--primary)' : 'var(--text-secondary)', transition: 'all 0.25s ease' }}
                                >
                                    {nav.label}
                                    <ChevronDown size={14} style={{ transition: 'transform 0.3s ease', transform: openNav === nav.label ? 'rotate(180deg)' : 'none', opacity: 0.6 }} />
                                </button>
                                {openNav === nav.label && (
                                    <div className="dropdown-menu" style={{ minWidth: 200 }}>
                                        {nav.items.map(item => (
                                            <button key={item} className="dropdown-item" onMouseDown={() => handleNavItem(nav.section, nav.label, item)}>
                                                {item}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Right */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginLeft: 'auto' }}>
                        <button onClick={() => setSearchOpen(true)} style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', cursor: 'pointer', padding: '0.45rem 0.85rem', color: '#64748b', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', transition: 'all 0.2s ease' }} title="Search"
                            onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.color = 'var(--primary)'; }}
                            onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = '#64748b'; }}
                        >
                            <Search size={15} />
                            <span className="hidden-mobile" style={{ fontWeight: 500 }}>Search</span>
                        </button>
                        <button
                            onClick={() => setToolModal('chat')}
                            className="btn-primary"
                            style={{ fontSize: '0.8rem', padding: '0.5rem 1.2rem', whiteSpace: 'nowrap' }}
                        >
                            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <Sparkles size={14} /> Connect
                            </span>
                        </button>
                        <button onClick={() => setMobileOpen(!mobileOpen)} className="mobile-menu-btn" style={{ display: 'none', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', padding: 4 }}>
                            <Menu size={22} />
                        </button>
                    </div>
                </div>

                {/* Mobile menu */}
                {mobileOpen && (
                    <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)', padding: '0.5rem 1.5rem 1rem', background: 'rgba(10,18,32,0.98)' }}>
                        {NAV_SECTIONS.map(nav => (
                            <div key={nav.label}>
                                <p style={{ fontWeight: 700, fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em', padding: '0.6rem 0 0.2rem' }}>{nav.label}</p>
                                {nav.items.map(item => (
                                    <button key={item} className="dropdown-item" style={{ paddingLeft: 0 }} onClick={() => handleNavItem(nav.section, nav.label, item)}>{item}</button>
                                ))}
                            </div>
                        ))}
                    </div>
                )}
            </nav>

            {/* ── Full-Height Particle Hero ── */}
            <div
                className="particle-hero"
                style={{ height: 540 }}
            >
                {/* Ambient glow orbs for depth */}
                <div
                    className="ambient-orb"
                    style={{
                        width: 520, height: 520,
                        background: 'rgba(13,148,136,0.18)',
                        top: '-140px', left: '-100px',
                        animationDuration: '14s',
                    }}
                />
                <div
                    className="ambient-orb"
                    style={{
                        width: 380, height: 380,
                        background: 'rgba(124,58,237,0.14)',
                        bottom: '-80px', right: '-60px',
                        animationDuration: '10s',
                        animationDelay: '-5s',
                    }}
                />
                <div
                    className="ambient-orb"
                    style={{
                        width: 260, height: 260,
                        background: 'rgba(56,189,248,0.1)',
                        top: '30%', right: '20%',
                        animationDuration: '18s',
                        animationDelay: '-9s',
                    }}
                />

                {/* Particle canvas fills entire hero */}
                <ParticleBackground />

                {/* Hero content — above canvas */}
                <div
                    style={{
                        position: 'relative',
                        zIndex: 2,
                        textAlign: 'center',
                        padding: '0 1.5rem',
                        maxWidth: 780,
                        animation: 'heroReveal 0.9s cubic-bezier(0.22, 1, 0.36, 1) both',
                    }}
                >
                    {/* Badge */}
                    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
                        <span className="hero-badge">
                            <Sparkles size={11} />
                            AI-Powered Respiratory Health
                        </span>
                    </div>

                    {/* Headline */}
                    <h1
                        className="hero-headline"
                        style={{
                            fontSize: 'clamp(2.2rem, 5.5vw, 3.8rem)',
                            fontWeight: 900,
                            lineHeight: 1.1,
                            letterSpacing: '-0.04em',
                            marginBottom: '1.25rem',
                        }}
                    >
                        Breathe Easier.<br />Live Healthier.
                    </h1>

                    {/* Subheadline */}
                    <p
                        className="hero-sub"
                        style={{ margin: '0 auto 2rem' }}
                    >
                        Advanced COPD screening, AI-powered X-ray analysis, and
                        personalised respiratory health guidance — all in one place.
                    </p>

                    {/* CTA Buttons */}
                    <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '2.5rem' }}>
                        <button className="hero-cta-primary" onClick={() => setToolModal('chat')}>
                            <MessageSquare size={16} /> Talk to AI Assistant
                        </button>
                        <button className="hero-cta-ghost" onClick={() => setToolModal('xray')}>
                            <ScanLine size={16} /> Analyse X-Ray
                        </button>
                    </div>

                    {/* Stats strip */}
                    <div
                        style={{
                            display: 'flex',
                            gap: '2.5rem',
                            justifyContent: 'center',
                            flexWrap: 'wrap',
                            padding: '1rem 2rem',
                            background: 'rgba(255,255,255,0.04)',
                            backdropFilter: 'blur(16px)',
                            border: '1px solid rgba(255,255,255,0.07)',
                            borderRadius: 999,
                        }}
                    >
                        {[
                            { value: '98%',  label: 'AI Accuracy'    },
                            { value: '50K+', label: 'Scans Analysed' },
                            { value: '<30s', label: 'Results Time'   },
                            { value: '24/7', label: 'AI Available'   },
                        ].map(s => (
                            <div key={s.label} className="hero-stat">
                                <span className="hero-stat-value">{s.value}</span>
                                <span className="hero-stat-label">{s.label}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bottom fade */}
                <div
                    style={{
                        position: 'absolute',
                        bottom: 0, left: 0, right: 0,
                        height: 80,
                        background: 'linear-gradient(to bottom, transparent, var(--background))',
                        pointerEvents: 'none',
                        zIndex: 3,
                    }}
                />
            </div>

            {/* ── Main ── */}
            <main style={{ maxWidth: 1200, margin: '0 auto', padding: '2.5rem 1.5rem' }}>

                {/* ── Hero + Trending ── */}
                <div id="trending" style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '2rem', marginBottom: '3.5rem', alignItems: 'start' }}>
                    {/* Featured Article Card */}
                    <div
                        style={{
                            borderRadius: 'var(--radius-lg)',
                            overflow: 'hidden',
                            position: 'relative',
                            boxShadow: 'var(--shadow-lg)',
                            background: 'linear-gradient(145deg, #0a1828 0%, #0d1f30 50%, #0c1220 100%)',
                            border: '1px solid rgba(45,212,191,0.12)',
                            display: 'flex',
                            flexDirection: 'column',
                            padding: '2.2rem',
                            gap: '1.2rem',
                            minHeight: 360,
                            justifyContent: 'space-between',
                        }}
                    >
                        {/* Ambient top-right glow inside card */}
                        <div style={{ position: 'absolute', top: -60, right: -60, width: 220, height: 220, borderRadius: '50%', background: 'rgba(13,148,136,0.12)', filter: 'blur(60px)', pointerEvents: 'none' }} />
                        <div style={{ position: 'absolute', bottom: -40, left: -40, width: 180, height: 180, borderRadius: '50%', background: 'rgba(124,58,237,0.1)', filter: 'blur(50px)', pointerEvents: 'none' }} />

                        <div>
                            {/* Badges */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: '1rem', flexWrap: 'wrap' }}>
                                <span style={{ color: '#5eead4', background: 'rgba(13,148,136,0.2)', backdropFilter: 'blur(8px)', padding: '4px 14px', borderRadius: 999, fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', border: '1px solid rgba(94,234,212,0.2)' }}>
                                    Respiratory Health
                                </span>
                                <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'rgba(255,255,255,0.55)', fontSize: '0.68rem', fontWeight: 500 }}>
                                    <Shield size={11} /> Medically Reviewed
                                </span>
                            </div>

                            {/* Headline */}
                            <h2 style={{ color: '#f0f6ff', fontWeight: 800, fontSize: '1.65rem', lineHeight: 1.2, marginBottom: '0.85rem', letterSpacing: '-0.025em', maxWidth: 480 }}>
                                Understanding COPD: Everything You Need to Know
                            </h2>

                            {/* Body */}
                            <p style={{ color: 'rgba(240,246,255,0.6)', fontSize: '0.9rem', lineHeight: 1.7, maxWidth: 480 }}>
                                From early symptoms to advanced treatment — your complete guide to managing COPD with AI-assisted tools and personalised insights.
                            </p>
                        </div>

                        {/* Divider */}
                        <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', borderRadius: 999 }} />

                        {/* Key stats row */}
                        <div style={{ display: 'flex', gap: '1.8rem', flexWrap: 'wrap' }}>
                            {[
                                { value: '300M+', label: 'Affected globally' },
                                { value: '3rd',   label: 'Leading cause of death' },
                                { value: '90%',   label: 'Cases preventable' },
                            ].map(s => (
                                <div key={s.label} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                    <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)', letterSpacing: '-0.02em', lineHeight: 1 }}>{s.value}</span>
                                    <span style={{ fontSize: '0.64rem', fontWeight: 600, color: 'rgba(240,246,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s.label}</span>
                                </div>
                            ))}
                        </div>

                        {/* CTA row */}
                        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                            <button
                                className="btn-primary"
                                style={{ fontSize: '0.84rem', padding: '0.65rem 1.5rem' }}
                                onClick={() => setToolModal('chat')}
                            >
                                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                    <MessageSquare size={15} /> Talk to AI Assistant
                                </span>
                            </button>
                            <button
                                onClick={() => setToolModal('xray')}
                                style={{ background: 'rgba(255,255,255,0.06)', backdropFilter: 'blur(12px)', color: 'rgba(240,246,255,0.85)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 999, padding: '0.6rem 1.4rem', fontWeight: 600, fontSize: '0.84rem', cursor: 'pointer', transition: 'all 0.3s ease', display: 'flex', alignItems: 'center', gap: 6 }}
                                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; e.currentTarget.style.borderColor = 'rgba(45,212,191,0.4)'; e.currentTarget.style.color = '#fff'; }}
                                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'; e.currentTarget.style.color = 'rgba(240,246,255,0.85)'; }}
                            >
                                <ScanLine size={15} /> Analyze X-Ray
                            </button>
                        </div>
                    </div>

                    {/* Trending */}
                    <div style={{ background: 'var(--card-bg)', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(255,255,255,0.07)', boxShadow: 'var(--shadow-md)', padding: '1.25rem' }}>
                        <div className="section-header" style={{ marginBottom: '0.75rem' }}>
                            <div className="section-title" style={{ fontSize: '1.05rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                <TrendingUp size={18} style={{ color: 'var(--primary)' }} /> Trending
                                {!newsLoading && newsItems.some(n => n.source !== 'RespiraHealth') && (
                                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'rgba(34,197,94,0.15)', borderRadius: 999, padding: '2px 9px', fontSize: '0.6rem', fontWeight: 700, color: '#4ade80', letterSpacing: '0.04em' }}>
                                        <span className="live-dot" /> LIVE
                                    </span>
                                )}
                            </div>
                            <button onClick={() => scrollToSection('trending')} className="view-all-link" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>View all</button>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                            {newsLoading ? (
                                Array.from({ length: 4 }).map((_, i) => (
                                    <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', padding: '0.85rem 0', borderBottom: i < 3 ? '1px solid var(--border-light)' : 'none' }}>
                                        <div className="news-skeleton" style={{ width: 80, height: 60, borderRadius: 10, flexShrink: 0 }} />
                                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                                            <div className="news-skeleton" style={{ width: '40%', height: 10 }} />
                                            <div className="news-skeleton" style={{ width: '90%', height: 12 }} />
                                            <div className="news-skeleton" style={{ width: '70%', height: 12 }} />
                                        </div>
                                    </div>
                                ))
                            ) : (
                                newsItems.map((item, i) => (
                                    <a
                                        key={i}
                                        href={item.link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="trending-card"
                                        style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', padding: '0.8rem 0.5rem', borderBottom: i < newsItems.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none', cursor: 'pointer', background: 'none', textAlign: 'left', width: '100%', textDecoration: 'none', transition: 'all 0.25s ease' }}
                                    >
                                        <img src={item.img} alt={item.title} style={{ width: 76, height: 56, borderRadius: 10, objectFit: 'cover', flexShrink: 0, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }} />
                                        <div style={{ flex: 1 }}>
                                            <span style={{ color: 'var(--primary)', fontSize: '0.66rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: 3 }}>{item.category}</span>
                                            <p style={{ fontSize: '0.8rem', fontWeight: 600, color: '#e2e8f0', lineHeight: 1.35, marginBottom: 4 }}>{item.title}</p>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                                <span style={{ fontSize: '0.66rem', color: '#64748b', fontWeight: 500 }}>{item.source}</span>
                                                {item.pubDate && <><span style={{ color: '#334155', fontSize: '0.6rem' }}>·</span><span style={{ fontSize: '0.66rem', color: '#64748b' }}>{timeAgo(item.pubDate)}</span></>}
                                            </div>
                                        </div>
                                    </a>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* ── Tools ── */}
                <section id="tools" style={{ marginBottom: '3.5rem' }}>
                    <div className="section-header">
                        <div className="section-title"><Activity size={22} style={{ color: 'var(--primary)' }} /> Our Tools</div>
                        <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 500 }}>AI-powered respiratory tools</span>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
                        {/* X-Ray */}
                        <div className="tool-card" onClick={() => setToolModal('xray')} style={{ background: 'linear-gradient(135deg, #081828 0%, #0a1e35 100%)', border: '1px solid rgba(14,165,233,0.25)', borderRadius: 'var(--radius-lg)', padding: '1.75rem', cursor: 'pointer', position: 'relative', boxShadow: '0 0 40px rgba(14,165,233,0.08)' }}>
                            <div style={{ width: 52, height: 52, borderRadius: 14, background: 'linear-gradient(135deg, #0ea5e9, #0369a1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.1rem', boxShadow: '0 6px 24px rgba(14,165,233,0.4)' }}>
                                <ScanLine size={24} color="white" />
                            </div>
                            <h3 style={{ fontWeight: 700, fontSize: '1.1rem', color: '#7dd3fc', marginBottom: '0.5rem', letterSpacing: '-0.01em' }}>X-Ray Analysis</h3>
                            <p style={{ fontSize: '0.84rem', color: '#94a3b8', lineHeight: 1.6, marginBottom: '1.1rem' }}>Upload a chest X-ray image and receive an AI-powered analysis for COPD-related pathologies.</p>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#38bdf8', background: 'rgba(14,165,233,0.15)', padding: '4px 12px', borderRadius: 999, display: 'flex', alignItems: 'center', gap: 4, border: '1px solid rgba(14,165,233,0.2)' }}>
                                    <Sparkles size={11} /> Gemini Vision
                                </span>
                                <ChevronRight size={16} color="#38bdf8" />
                            </div>
                        </div>
                        {/* Chat */}
                        <div className="tool-card" onClick={() => setToolModal('chat')} style={{ background: 'linear-gradient(135deg, #071a12 0%, #0a1e14 100%)', border: '1px solid rgba(16,185,129,0.25)', borderRadius: 'var(--radius-lg)', padding: '1.75rem', cursor: 'pointer', position: 'relative', boxShadow: '0 0 40px rgba(16,185,129,0.08)' }}>
                            <div style={{ width: 52, height: 52, borderRadius: 14, background: 'linear-gradient(135deg, #10b981, #047857)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.1rem', boxShadow: '0 6px 24px rgba(16,185,129,0.4)' }}>
                                <MessageSquare size={24} color="white" />
                            </div>
                            <h3 style={{ fontWeight: 700, fontSize: '1.1rem', color: '#6ee7b7', marginBottom: '0.5rem', letterSpacing: '-0.01em' }}>COPD AI Assistant</h3>
                            <p style={{ fontSize: '0.84rem', color: '#94a3b8', lineHeight: 1.6, marginBottom: '1.1rem' }}>Chat with Dr. COPD — your AI-powered respiratory health assistant for personalized guidance.</p>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#34d399', background: 'rgba(16,185,129,0.15)', padding: '4px 12px', borderRadius: 999, display: 'flex', alignItems: 'center', gap: 4, border: '1px solid rgba(16,185,129,0.2)' }}>
                                    <Sparkles size={11} /> AI Screening
                                </span>
                                <ChevronRight size={16} color="#34d399" />
                            </div>
                        </div>
                    </div>
                </section>

                {/* ── Wellness ── */}
                <section id="wellness" style={{ marginBottom: '3.5rem' }}>
                    <div className="section-header">
                        <div className="section-title"><Heart size={22} style={{ color: 'var(--primary)' }} /> Wellness Advice</div>
                        <button onClick={() => scrollToSection('wellness')} className="view-all-link" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>View all</button>
                    </div>
                    <div className="wellness-grid">
                        {WELLNESS.map((w, i) => {
                            const color = WELLNESS_COLORS[w.category] || '#0d9488';
                            const slug = w.category.toLowerCase().replace(/\s+/g, '-');
                            return (
                                <button
                                    key={i}
                                    className="wellness-card"
                                    onClick={() => window.open(`/wellness/${slug}`, '_blank')}
                                    style={{
                                        background: 'var(--card-bg)',
                                        border: '1px solid rgba(255,255,255,0.07)',
                                        borderRadius: 16,
                                        padding: 0,
                                        cursor: 'pointer',
                                        boxShadow: 'var(--shadow-md)',
                                        textAlign: 'left',
                                        width: '100%',
                                        animationDelay: `${i * 80}ms`,
                                        ['--wellness-color' as string]: color,
                                        ['--wellness-shadow' as string]: `${color}40`,
                                    }}
                                >
                                    {/* Gradient accent bar */}
                                    <div style={{ height: 4, background: `linear-gradient(90deg, ${color}, ${color}66)`, borderRadius: '16px 16px 0 0' }} />
                                    <div style={{ padding: '1.1rem 1.2rem 1.2rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '0.65rem' }}>
                                            <div
                                                className="wellness-icon-badge"
                                                style={{
                                                    width: 42,
                                                    height: 42,
                                                    borderRadius: 12,
                                                    background: `${color}12`,
                                                    fontSize: '1.3rem',
                                                    flexShrink: 0,
                                                    border: `1px solid ${color}25`,
                                                }}
                                            >
                                                {w.icon}
                                            </div>
                                            <span style={{ fontSize: '0.66rem', fontWeight: 800, color, textTransform: 'uppercase', letterSpacing: '0.07em' }}>{w.category}</span>
                                        </div>
                                        <h4 style={{ fontWeight: 700, fontSize: '0.9rem', color: '#e2e8f0', marginBottom: '0.4rem', lineHeight: 1.35 }}>{w.title}</h4>
                                        <p style={{ fontSize: '0.78rem', color: '#64748b', lineHeight: 1.6 }}>{w.desc}</p>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: '0.7rem' }}>
                                            <span style={{ fontSize: '0.75rem', color, fontWeight: 700 }}>Read more</span>
                                            <ChevronRight size={13} color={color} />
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </section>

                {/* ── Topics Carousel ── */}
                <section id="topics" style={{ marginBottom: '3.5rem' }}>
                    <div className="section-header">
                        <div className="section-title" style={{ fontSize: '1.3rem', color: '#e2e8f0' }}>Explore by health topic</div>
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                            <button onClick={() => scrollToSection('topics')} className="view-all-link" style={{ background: 'none', border: 'none', cursor: 'pointer', marginRight: '0.75rem' }}>View all</button>
                            {(['left', 'right'] as const).map(dir => (
                                <button key={dir} onClick={() => scrollCarousel(dir)} style={{ width: 38, height: 38, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(13,21,37,0.8)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-sm)', color: '#94a3b8', transition: 'all 0.25s ease' }}
                                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.color = 'var(--primary)'; e.currentTarget.style.boxShadow = '0 2px 16px rgba(45,212,191,0.2)'; }}
                                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; }}
                                >
                                    {dir === 'left' ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div ref={carouselRef} className="scroll-carousel">
                        {TOPICS.map((t, i) => (
                            <button key={i} className="topic-card" onClick={() => setContentModal({ kind: 'topic', data: t })} style={{ width: 230, background: 'var(--card-bg)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', cursor: 'pointer', boxShadow: 'var(--shadow-md)', border: '1px solid rgba(255,255,255,0.07)', flexShrink: 0, padding: 0, textAlign: 'left' }}>
                                <div style={{ position: 'relative', overflow: 'hidden' }}>
                                    <img src={t.img} alt={t.label} style={{ width: '100%', height: 200, objectFit: 'cover', display: 'block' }} />
                                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '60%', background: 'linear-gradient(to top, rgba(6,13,26,0.85), transparent)', pointerEvents: 'none' }} />
                                </div>
                                <div style={{ padding: '0.85rem 1rem' }}>
                                    <p style={{ fontWeight: 700, fontSize: '0.92rem', color: '#e2e8f0', letterSpacing: '-0.01em' }}>{t.label}</p>
                                    <p style={{ fontSize: '0.72rem', color: 'var(--primary)', marginTop: 3, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 3 }}>Learn more <ChevronRight size={12} /></p>
                                </div>
                            </button>
                        ))}
                    </div>
                </section>

                {/* Disclaimer */}
                <div style={{ textAlign: 'center', padding: '1.5rem 0', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                    <p style={{ fontSize: '0.75rem', color: '#475569', lineHeight: 1.6 }}>Disclaimer: This tool is for informational purposes only and does not constitute medical advice or diagnosis. Always consult a healthcare professional.</p>
                </div>
            </main>

            {/* ── Footer ── */}
            <footer style={{ background: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)', color: 'white', padding: '0', position: 'relative' }}>
                {/* Gradient accent line */}
                <div style={{ height: 3, background: 'var(--gradient-hero)', backgroundSize: '200% 100%', animation: 'gradientShift 6s ease infinite' }} />
                <div style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ width: 32, height: 32, borderRadius: 10, background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 10px rgba(13,148,136,0.25)' }}>
                            <Wind size={16} color="white" />
                        </div>
                        <span style={{ fontWeight: 700, fontSize: '1rem' }}>respira<span style={{ color: '#5eead4' }}>health</span></span>
                    </div>
                    <p style={{ fontSize: '0.75rem', color: '#64748b' }}>© 2026 RespiraHealth. For informational purposes only.</p>
                    <div style={{ display: 'flex', gap: '1.5rem' }}>
                        {['Privacy', 'Terms', 'Contact'].map(l => (
                            <button key={l}
                                onClick={() => l === 'Contact' ? setToolModal('chat') : undefined}
                                style={{ color: '#94a3b8', fontSize: '0.78rem', textDecoration: 'none', background: 'none', border: 'none', cursor: 'pointer', transition: 'all 0.25s ease', fontWeight: 500 }}
                                onMouseEnter={e => { e.currentTarget.style.color = '#5eead4'; }}
                                onMouseLeave={e => { e.currentTarget.style.color = '#94a3b8'; }}
                            >{l}</button>
                        ))}
                    </div>
                </div>
            </footer>

            {/* ── Tool Modals ── */}
            {toolModal && (
                <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) setToolModal(null); }}>
                    <div className="modal-container">
                        <div style={{ padding: '1.1rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: toolModal === 'xray' ? 'linear-gradient(135deg, #0ea5e9, #0369a1)' : 'linear-gradient(135deg, #10b981, #047857)', color: 'white', flexShrink: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                                <div style={{ background: 'rgba(255,255,255,0.15)', padding: '0.35rem', borderRadius: 10, display: 'flex' }}>
                                    {toolModal === 'xray' ? <ScanLine size={20} /> : <MessageSquare size={20} />}
                                </div>
                                <div>
                                    <span style={{ fontWeight: 700, fontSize: '1.05rem', display: 'block' }}>{toolModal === 'xray' ? 'X-Ray Analysis' : 'COPD AI Assistant'}</span>
                                    <span style={{ fontSize: '0.68rem', opacity: 0.8, fontWeight: 500 }}>Powered by AI</span>
                                </div>
                            </div>
                            <button onClick={() => setToolModal(null)} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: '50%', width: 34, height: 34, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', transition: 'background 0.2s ease' }}
                                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.25)'}
                                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.15)'}
                            >
                                <X size={18} />
                            </button>
                        </div>
                        <div style={{ flex: 1, overflow: 'auto' }}>
                            {toolModal === 'xray' ? <XRayUploader /> : <ChatInterface />}
                        </div>
                    </div>
                </div>
            )}

            {/* ── Content Modals ── */}
            {contentModal?.kind === 'article' && (
                <ContentModal
                    onClose={() => setContentModal(null)}
                    title={contentModal.data.title}
                    category={contentModal.data.category}
                    img={contentModal.data.img}
                    content={contentModal.data.content}
                    tips={contentModal.data.tips}
                    accentColor="#0d9488"
                />
            )}
            {contentModal?.kind === 'wellness' && (
                <ContentModal
                    onClose={() => setContentModal(null)}
                    title={contentModal.data.title}
                    category={contentModal.data.category}
                    content={contentModal.data.content}
                    tips={contentModal.data.tips}
                    accentColor={WELLNESS_COLORS[contentModal.data.category] || '#0d9488'}
                />
            )}
            {contentModal?.kind === 'topic' && (
                <ContentModal
                    onClose={() => setContentModal(null)}
                    title={contentModal.data.label}
                    category="Health Topic"
                    img={contentModal.data.img}
                    content={contentModal.data.description}
                    tips={contentModal.data.facts}
                    accentColor="#0d9488"
                />
            )}

            {/* ── Search ── */}
            {searchOpen && (
                <SearchOverlay
                    onClose={() => setSearchOpen(false)}
                    onSelectArticle={a => { setContentModal({ kind: 'article', data: a }); setSearchOpen(false); }}
                    onSelectWellness={w => { setContentModal({ kind: 'wellness', data: w }); setSearchOpen(false); }}
                    onSelectTopic={t => { setContentModal({ kind: 'topic', data: t }); setSearchOpen(false); }}
                />
            )}

            <style>{`
        @media (max-width: 768px) { .hidden-mobile { display: none !important; } .mobile-menu-btn { display: flex !important; } }
        @media (max-width: 900px) { #trending { grid-template-columns: 1fr !important; } }
      `}</style>
        </div>
    );
}
