'use client';

import React from 'react';
import { X, Check } from 'lucide-react';

interface ContentModalProps {
    onClose: () => void;
    title: string;
    category: string;
    img?: string;
    content: string;
    symptoms?: string[];
    tips: string[];
    accentColor?: string;
}

export const ContentModal: React.FC<ContentModalProps> = ({
    onClose, title, category, img, content, symptoms, tips, accentColor = '#0d9488',
}) => {
    return (
        <div
            className="modal-overlay"
            onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
            <div className="modal-container" style={{ maxWidth: 680 }}>
                {/* Header */}
                <div style={{
                    padding: '1.25rem 1.5rem',
                    background: `linear-gradient(135deg, ${accentColor}, ${accentColor}bb)`,
                    color: 'white',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    flexShrink: 0,
                    position: 'relative',
                    overflow: 'hidden',
                }}>
                    {/* Decorative circles */}
                    <div style={{ position: 'absolute', top: -20, right: -20, width: 80, height: 80, borderRadius: '50%', background: 'rgba(255,255,255,0.08)', pointerEvents: 'none' }} />
                    <div style={{ position: 'absolute', bottom: -30, right: 60, width: 60, height: 60, borderRadius: '50%', background: 'rgba(255,255,255,0.05)', pointerEvents: 'none' }} />
                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <span style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.85, background: 'rgba(255,255,255,0.15)', padding: '2px 10px', borderRadius: 999 }}>{category}</span>
                        <h2 style={{ fontWeight: 800, fontSize: '1.1rem', lineHeight: 1.3, marginTop: 6, letterSpacing: '-0.01em' }}>{title}</h2>
                    </div>
                    <button
                        onClick={onClose}
                        style={{
                            background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: '50%',
                            width: 34, height: 34, cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white',
                            flexShrink: 0, marginLeft: '1rem', transition: 'background 0.2s ease',
                            position: 'relative', zIndex: 1,
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.25)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.15)'}
                    >
                        <X size={16} />
                    </button>
                </div>

                {/* Body */}
                <div style={{ overflow: 'auto', padding: '1.75rem' }}>
                    {img && (
                        <img
                            src={img}
                            alt={title}
                            style={{ width: '100%', height: 200, objectFit: 'cover', borderRadius: 14, marginBottom: '1.5rem', display: 'block', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                        />
                    )}
                    <p style={{ fontSize: '0.92rem', color: '#cbd5e1', lineHeight: 1.75, marginBottom: '1.75rem' }}>{content}</p>

                    {symptoms && symptoms.length > 0 && (
                        <div style={{
                            background: 'linear-gradient(135deg, #0c1a2e, #0e1f33)',
                            borderRadius: 16, padding: '1.25rem',
                            border: '1px solid rgba(56, 189, 248, 0.2)',
                            marginBottom: '1.25rem',
                        }}>
                            <p style={{
                                fontSize: '0.72rem', fontWeight: 700, color: '#38bdf8',
                                textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.85rem',
                                display: 'flex', alignItems: 'center', gap: 6,
                            }}>
                                <span style={{ width: 20, height: 20, borderRadius: 6, background: 'rgba(56, 189, 248, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.7rem' }}>ℹ</span>
                                Common Symptoms
                            </p>
                            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {symptoms.map((s, i) => (
                                    <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem', fontSize: '0.85rem', color: '#e2e8f0', lineHeight: 1.55 }}>
                                        <span style={{ color: '#38bdf8', fontWeight: 700, fontSize: '0.7rem', marginTop: 3, flexShrink: 0 }}>•</span>
                                        {s}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <div style={{
                        background: 'linear-gradient(135deg, #f8fafc, #f0fdf4)',
                        borderRadius: 16, padding: '1.25rem',
                        border: `1px solid ${accentColor}18`,
                    }}>
                        <p style={{
                            fontSize: '0.72rem', fontWeight: 700, color: accentColor,
                            textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.85rem',
                            display: 'flex', alignItems: 'center', gap: 6,
                        }}>
                            <span style={{ width: 20, height: 20, borderRadius: 6, background: `${accentColor}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Check size={12} color={accentColor} />
                            </span>
                            Key Points
                        </p>
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                            {tips.map((tip, i) => (
                                <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', fontSize: '0.87rem', color: '#334155', lineHeight: 1.6 }}>
                                    <span style={{
                                        width: 22, height: 22, borderRadius: 8, background: `${accentColor}12`,
                                        color: accentColor, fontWeight: 700, fontSize: '0.68rem',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2,
                                        border: `1px solid ${accentColor}20`,
                                    }}>{i + 1}</span>
                                    {tip}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <p style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '1.5rem', fontStyle: 'italic' }}>
                        This content is for informational purposes only. Always consult a qualified healthcare provider.
                    </p>
                </div>
            </div>
        </div>
    );
};
