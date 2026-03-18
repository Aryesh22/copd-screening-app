'use client';

import React, { useState } from 'react';
import { Upload, FileText, AlertCircle, Check, Loader2, Sparkles, RotateCcw } from 'lucide-react';

export const XRayUploader: React.FC = () => {
    const [file, setFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setError(null);
            setResult(null);
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        setLoading(true);
        setError(null);

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch('http://127.0.0.1:8000/analyze', {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                let errorMessage = 'Analysis failed';
                try {
                    const errorData = await response.json();
                    errorMessage = errorData.detail || errorMessage;
                } catch {
                    errorMessage = `Analysis failed with status ${response.status}`;
                }
                throw new Error(errorMessage);
            }

            const data = await response.json();
            setResult(data);
        } catch (err) {
            console.error('Upload error:', err);
            setError(err instanceof Error ? err.message : 'An unknown error occurred');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: '1.75rem', background: 'white' }}>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '1.25rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: 8, letterSpacing: '-0.01em' }}>
                <div style={{ width: 32, height: 32, borderRadius: 9, background: 'linear-gradient(135deg, #0ea5e9, #0369a1)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 8px rgba(14,165,233,0.25)' }}>
                    <Upload size={16} color="white" />
                </div>
                X-Ray Analysis
            </h2>

            <div style={{ marginBottom: '1.5rem' }}>
                <label style={{
                    display: 'block', width: '100%', cursor: 'pointer',
                    background: file ? 'linear-gradient(135deg, #f0f9ff, #e0f2fe)' : '#f8fafc',
                    border: `2px dashed ${file ? '#0ea5e9' : '#cbd5e1'}`,
                    borderRadius: 16, padding: '2.5rem 1.5rem', textAlign: 'center',
                    transition: 'all 0.3s ease',
                    position: 'relative', overflow: 'hidden',
                }}>
                    <input
                        type="file"
                        style={{ display: 'none' }}
                        accept="image/*"
                        onChange={handleFileChange}
                    />
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.6rem', position: 'relative', zIndex: 1 }}>
                        <div style={{
                            width: 56, height: 56, borderRadius: 16,
                            background: file ? 'linear-gradient(135deg, #0ea5e9, #0369a1)' : 'linear-gradient(135deg, #e2e8f0, #cbd5e1)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            boxShadow: file ? '0 4px 16px rgba(14,165,233,0.25)' : 'none',
                            transition: 'all 0.3s ease',
                        }}>
                            <FileText size={24} color={file ? 'white' : '#94a3b8'} />
                        </div>
                        <span style={{ fontSize: '0.88rem', color: file ? '#0369a1' : '#475569', fontWeight: 600 }}>
                            {file ? file.name : "Click to upload chest X-ray image"}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: '#94a3b8', fontWeight: 500 }}>
                            {file ? 'Click to change file' : 'JPG, PNG — Please upload the actual X-Ray picture, not the PDF report'}
                        </span>
                    </div>
                </label>
            </div>

            {file && !result && (
                <button
                    onClick={handleUpload}
                    disabled={loading}
                    style={{
                        width: '100%',
                        background: loading ? '#e2e8f0' : 'linear-gradient(135deg, #0ea5e9, #0369a1)',
                        color: loading ? '#64748b' : 'white',
                        fontWeight: 700, fontSize: '0.88rem',
                        padding: '0.75rem', borderRadius: 12, border: 'none',
                        cursor: loading ? 'not-allowed' : 'pointer',
                        transition: 'all 0.3s ease',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                        boxShadow: loading ? 'none' : '0 4px 16px rgba(14,165,233,0.3)',
                        opacity: loading ? 0.7 : 1,
                    }}
                >
                    {loading ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> : <Sparkles size={16} />}
                    {loading ? 'Analyzing with Gemini Vision...' : 'Run Analysis'}
                </button>
            )}

            {error && (
                <div style={{
                    marginTop: '1rem', padding: '0.85rem 1rem',
                    background: 'linear-gradient(135deg, #fef2f2, #fee2e2)',
                    border: '1px solid #fecaca', borderRadius: 12,
                    fontSize: '0.85rem', color: '#b91c1c',
                    display: 'flex', alignItems: 'center', gap: 8,
                }}>
                    <AlertCircle size={16} />
                    {error}
                </div>
            )}

            {result && (
                <div style={{ marginTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{
                        padding: '1.25rem', background: '#f8fafc', borderRadius: 16,
                        border: '1px solid #e2e8f0',
                    }}>
                        <h3 style={{ fontWeight: 700, fontSize: '0.95rem', color: '#0f172a', marginBottom: '0.85rem', letterSpacing: '-0.01em' }}>Analysis Results</h3>

                        {/* AI Summary */}
                        {result.summary && (
                            <p style={{
                                fontSize: '0.88rem', color: '#475569', fontStyle: 'italic',
                                marginBottom: '1rem', paddingBottom: '0.85rem',
                                borderBottom: '1px solid #e2e8f0', lineHeight: 1.6,
                            }}>
                                🩺 {result.summary}
                            </p>
                        )}

                        {/* Healthy lungs */}
                        {result.lung_healthy ? (
                            <div style={{
                                padding: '1rem 1.15rem',
                                background: 'linear-gradient(135deg, #f0fdf4, #dcfce7)',
                                border: '1px solid #bbf7d0',
                                borderRadius: 14,
                                display: 'flex', alignItems: 'flex-start', gap: '0.85rem',
                            }}>
                                <span style={{ fontSize: '1.5rem', marginTop: 2 }}>✅</span>
                                <div>
                                    <p style={{ fontWeight: 700, color: '#14532d', marginBottom: 4, fontSize: '0.92rem' }}>Lungs appear healthy</p>
                                    <p style={{ fontSize: '0.83rem', color: '#166534', lineHeight: 1.6 }}>
                                        No significant COPD-related pathologies were detected. The X-ray shows clear lung fields with no high-confidence findings.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            /* Pathology findings */
                            <div>
                                <p style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.85rem' }}>COPD Indicators Detected</p>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    {Object.entries(result.copd_relevance).map(([key, val]: [string, any]) => {
                                        const score = val.score;
                                        const likelihood = val.likelihood;
                                        const description = val.description;

                                        let barColor = '#eab308';
                                        let badgeBg = '#fef9c3';
                                        let badgeColor = '#854d0e';

                                        if (likelihood === 'Very Likely') {
                                            barColor = '#dc2626';
                                            badgeBg = '#fee2e2';
                                            badgeColor = '#b91c1c';
                                        } else if (likelihood === 'Likely') {
                                            barColor = '#f97316';
                                            badgeBg = '#fed7aa';
                                            badgeColor = '#c2410c';
                                        }

                                        return (
                                            <div key={key} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.88rem' }}>
                                                    <span style={{ fontWeight: 600, color: '#0f172a' }}>{key}</span>
                                                    <span style={{
                                                        padding: '2px 10px', borderRadius: 999,
                                                        fontSize: '0.72rem', fontWeight: 700,
                                                        background: badgeBg, color: badgeColor,
                                                    }}>
                                                        {likelihood}
                                                    </span>
                                                </div>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                    <div style={{ flex: 1, height: 7, background: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
                                                        <div
                                                            style={{
                                                                height: '100%', background: barColor,
                                                                borderRadius: 999,
                                                                width: `${Math.min(score * 100, 100)}%`,
                                                                transition: 'width 0.6s cubic-bezier(0.4,0,0.2,1)',
                                                            }}
                                                        />
                                                    </div>
                                                    <span style={{ width: 36, textAlign: 'right', fontFamily: 'monospace', fontSize: '0.75rem', color: '#475569', fontWeight: 600 }}>{(score * 100).toFixed(0)}%</span>
                                                </div>
                                                {description && (
                                                    <p style={{ fontSize: '0.78rem', color: '#64748b', paddingLeft: 2 }}>{description}</p>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>

                    <p style={{ fontSize: '0.72rem', color: '#94a3b8', fontStyle: 'italic' }}>
                        * Powered by Gemini Vision. This is experimental and NOT a medical diagnosis. Always consult a qualified radiologist.
                    </p>

                    <button
                        onClick={() => { setFile(null); setResult(null); }}
                        style={{
                            width: '100%', background: 'none', border: '1px solid #e2e8f0',
                            borderRadius: 12, padding: '0.65rem',
                            color: '#475569', fontSize: '0.85rem', fontWeight: 600,
                            cursor: 'pointer', transition: 'all 0.2s ease',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                        }}
                        onMouseEnter={e => { e.currentTarget.style.borderColor = '#0d9488'; e.currentTarget.style.color = '#0d9488'; }}
                        onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.color = '#475569'; }}
                    >
                        <RotateCcw size={14} /> Analyze another image
                    </button>
                </div>
            )}

            <style>{`
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
};
