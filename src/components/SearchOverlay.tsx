'use client';

import React, { useState } from 'react';
import { Search, X, ChevronRight } from 'lucide-react';
import { TRENDING, WELLNESS, TOPICS, Article, WellnessItem, Topic } from '../lib/content';

type SearchResult =
    | { kind: 'article'; data: Article }
    | { kind: 'wellness'; data: WellnessItem }
    | { kind: 'topic'; data: Topic };

interface SearchOverlayProps {
    onClose: () => void;
    onSelectArticle: (a: Article) => void;
    onSelectWellness: (w: WellnessItem) => void;
    onSelectTopic: (t: Topic) => void;
}

export const SearchOverlay: React.FC<SearchOverlayProps> = ({
    onClose, onSelectArticle, onSelectWellness, onSelectTopic,
}) => {
    const [query, setQuery] = useState('');

    const q = query.toLowerCase();

    const results: SearchResult[] = q.length < 2 ? [] : [
        ...TRENDING.filter(a => a.title.toLowerCase().includes(q) || a.category.toLowerCase().includes(q)).map(a => ({ kind: 'article' as const, data: a })),
        ...WELLNESS.filter(w => w.title.toLowerCase().includes(q) || w.category.toLowerCase().includes(q)).map(w => ({ kind: 'wellness' as const, data: w })),
        ...TOPICS.filter(t => t.label.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)).map(t => ({ kind: 'topic' as const, data: t })),
    ];

    const handleSelect = (r: SearchResult) => {
        if (r.kind === 'article') onSelectArticle(r.data);
        else if (r.kind === 'wellness') onSelectWellness(r.data);
        else onSelectTopic(r.data);
        onClose();
    };

    return (
        <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
            <div style={{
                background: '#0d1525', borderRadius: 'var(--radius-xl, 28px)', width: '100%', maxWidth: 580,
                boxShadow: '0 32px 80px rgba(0,0,0,0.7), 0 0 0 1px rgba(45,212,191,0.1)', overflow: 'hidden',
                animation: 'fadeInScale 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                border: '1px solid rgba(255,255,255,0.08)',
            }}>
                {/* Search input */}
                <div style={{ padding: '1.15rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.85rem', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                    <Search size={18} color="#2dd4bf" />
                    <input
                        autoFocus
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                        placeholder="Search COPD, breathing exercises, wellness..."
                        style={{
                            flex: 1, border: 'none', outline: 'none',
                            fontSize: '0.95rem', color: '#f0f6ff',
                            fontFamily: "'Inter', -apple-system, sans-serif",
                            fontWeight: 500,
                            background: 'transparent',
                        }}
                    />
                    <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.06)', border: 'none', cursor: 'pointer', color: '#64748b', display: 'flex', borderRadius: 8, padding: '0.3rem', transition: 'all 0.2s ease' }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
                    >
                        <X size={16} />
                    </button>
                </div>

                {/* Results */}
                <div style={{ maxHeight: 420, overflowY: 'auto' }}>
                    {query.length < 2 && (
                        <div style={{ padding: '2rem 1.5rem', textAlign: 'center' }}>
                            <div style={{ width: 48, height: 48, borderRadius: 14, background: 'rgba(45,212,191,0.1)', border: '1px solid rgba(45,212,191,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.75rem', fontSize: '1.3rem' }}>🔍</div>
                            <p style={{ fontSize: '0.88rem', color: '#94a3b8', fontWeight: 500 }}>Start typing to search</p>
                            <p style={{ fontSize: '0.78rem', color: '#475569', marginTop: 4 }}>Articles, wellness tips, and health topics</p>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'center', marginTop: '1.25rem' }}>
                                {['COPD', 'Breathing', 'Oxygen', 'Exercise', 'Sleep', 'Nutrition'].map(tag => (
                                    <button key={tag} onClick={() => setQuery(tag)} style={{
                                        background: 'rgba(45,212,191,0.08)', color: '#2dd4bf', border: '1px solid rgba(45,212,191,0.2)',
                                        borderRadius: 999, padding: '0.3rem 0.85rem', fontSize: '0.78rem',
                                        fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s ease',
                                    }}
                                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(45,212,191,0.15)'; e.currentTarget.style.borderColor = 'rgba(45,212,191,0.4)'; }}
                                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(45,212,191,0.08)'; e.currentTarget.style.borderColor = 'rgba(45,212,191,0.2)'; }}
                                    >{tag}</button>
                                ))}
                            </div>
                        </div>
                    )}

                    {query.length >= 2 && results.length === 0 && (
                        <div style={{ padding: '2.5rem', textAlign: 'center' }}>
                            <p style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>🔍</p>
                            <p style={{ fontSize: '0.88rem', color: '#64748b', fontWeight: 500 }}>No results found for &ldquo;{query}&rdquo;</p>
                        </div>
                    )}

                    {results.map((r, i) => {
                        const label = r.kind === 'article' ? r.data.category : r.kind === 'wellness' ? r.data.category : 'Health Topic';
                        const title = r.kind === 'article' ? r.data.title : r.kind === 'wellness' ? r.data.title : r.data.label;
                        return (
                            <button key={i} onClick={() => handleSelect(r)} style={{
                                display: 'flex', alignItems: 'center', gap: '0.85rem',
                                width: '100%', padding: '0.9rem 1.5rem',
                                background: 'none', border: 'none', cursor: 'pointer',
                                borderBottom: '1px solid rgba(255,255,255,0.04)', textAlign: 'left',
                                transition: 'all 0.2s ease',
                            }}
                                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(45,212,191,0.06)')}
                                onMouseLeave={e => (e.currentTarget.style.background = 'none')}
                            >
                                <div style={{
                                    width: 40, height: 40, borderRadius: 12, background: 'rgba(45,212,191,0.1)', flexShrink: 0,
                                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem',
                                    border: '1px solid rgba(45,212,191,0.2)',
                                }}>
                                    {r.kind === 'wellness' ? r.data.icon : '📄'}
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <p style={{ fontSize: '0.68rem', color: '#2dd4bf', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
                                    <p style={{ fontSize: '0.86rem', color: '#e2e8f0', fontWeight: 600, lineHeight: 1.3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{title}</p>
                                </div>
                                <ChevronRight size={15} color="#475569" style={{ flexShrink: 0 }} />
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};
