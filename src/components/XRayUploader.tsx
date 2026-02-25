'use client';

import React, { useState } from 'react';
import { Upload, FileText, AlertCircle, Check, Loader2 } from 'lucide-react';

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
        <div className="p-6 bg-white rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-xl font-semibold mb-4 text-slate-800 flex items-center gap-2">
                <Upload size={20} className="text-blue-600" />
                X-Ray Analysis
            </h2>

            <div className="mb-6">
                <label className="block w-full cursor-pointer bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:bg-slate-100 transition-colors">
                    <input
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={handleFileChange}
                    />
                    <div className="flex flex-col items-center gap-2">
                        <FileText size={32} className="text-slate-400" />
                        <span className="text-sm text-slate-600 font-medium">
                            {file ? file.name : "Click to upload chest X-ray IMAGE (JPG/PNG)"}
                        </span>
                        <span className="text-xs text-slate-400">Please upload the actual X-Ray picture, not the PDF report.</span>
                    </div>
                </label>
            </div>

            {file && !result && (
                <button
                    onClick={handleUpload}
                    disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                    {loading ? <Loader2 className="animate-spin" size={18} /> : <Check size={18} />}
                    {loading ? 'Analyzing with Gemini Vision...' : 'Run Analysis'}
                </button>
            )}

            {error && (
                <div className="mt-4 p-3 bg-red-50 text-red-700 rounded-lg text-sm flex items-center gap-2">
                    <AlertCircle size={16} />
                    {error}
                </div>
            )}

            {result && (
                <div className="mt-6 space-y-4">
                    <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                        <h3 className="font-semibold text-slate-900 mb-3">Analysis Results</h3>

                        {/* AI Summary */}
                        {result.summary && (
                            <p className="text-sm text-slate-600 italic mb-4 pb-3 border-b border-slate-200">
                                🩺 {result.summary}
                            </p>
                        )}

                        {/* Healthy lungs */}
                        {result.lung_healthy ? (
                            <div className="p-4 bg-emerald-50 text-emerald-800 rounded-lg border border-emerald-200 flex items-start gap-3">
                                <span className="text-2xl mt-0.5">✅</span>
                                <div>
                                    <p className="font-semibold text-emerald-900 mb-1">Lungs appear healthy</p>
                                    <p className="text-sm text-emerald-700">
                                        No significant COPD-related pathologies were detected. The X-ray shows clear lung fields with no high-confidence findings for emphysema, consolidation, or airway disease.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            /* Pathology findings */
                            <div>
                                <p className="text-xs font-bold text-slate-500 uppercase tracking-wide mb-3">COPD Indicators Detected</p>
                                <div className="space-y-4">
                                    {Object.entries(result.copd_relevance).map(([key, val]: [string, any]) => {
                                        const score = val.score;
                                        const likelihood = val.likelihood;
                                        const description = val.description;

                                        let barColor = 'bg-yellow-500';
                                        let badgeColor = 'bg-yellow-100 text-yellow-700';

                                        if (likelihood === 'Very Likely') {
                                            barColor = 'bg-red-600';
                                            badgeColor = 'bg-red-100 text-red-700';
                                        } else if (likelihood === 'Likely') {
                                            barColor = 'bg-orange-500';
                                            badgeColor = 'bg-orange-100 text-orange-700';
                                        }

                                        return (
                                            <div key={key} className="flex flex-col gap-1">
                                                <div className="flex items-center justify-between text-sm">
                                                    <span className="font-medium text-slate-800">{key}</span>
                                                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${badgeColor}`}>
                                                        {likelihood}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                                                        <div
                                                            className={`h-full ${barColor} transition-all duration-500`}
                                                            style={{ width: `${Math.min(score * 100, 100)}%` }}
                                                        />
                                                    </div>
                                                    <span className="w-10 text-right font-mono text-xs text-slate-600">{(score * 100).toFixed(0)}%</span>
                                                </div>
                                                {description && (
                                                    <p className="text-xs text-slate-500 pl-0.5">{description}</p>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="text-xs text-slate-400 italic">
                        * Powered by Gemini Vision. This is experimental and NOT a medical diagnosis. Always consult a qualified radiologist.
                    </div>

                    <button
                        onClick={() => { setFile(null); setResult(null); }}
                        className="w-full mt-2 text-slate-500 hover:text-slate-700 text-sm"
                    >
                        Analyze another image
                    </button>
                </div>
            )}
        </div>
    );
};
