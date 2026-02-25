'use client';

import { useState } from 'react';
import { ChatInterface } from '../components/ChatInterface';
import { XRayUploader } from '../components/XRayUploader';
import { MessageSquare, ScanLine } from 'lucide-react';

export default function Home() {
    const [mode, setMode] = useState<'chat' | 'xray'>('chat');

    return (
        <main className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
            <div className="w-full max-w-4xl">
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold text-slate-800 mb-2">Respiratory Health Screening</h1>
                    <p className="text-slate-600">A simple tool to help you understand your risk.</p>
                </div>

                <div className="flex justify-center gap-4 mb-6">
                    <button
                        onClick={() => setMode('chat')}
                        className={`flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all ${mode === 'chat'
                                ? 'bg-emerald-600 text-white shadow-lg scale-105'
                                : 'bg-white text-slate-600 hover:bg-slate-50'
                            }`}
                    >
                        <MessageSquare size={18} />
                        Screening Chat
                    </button>
                    <button
                        onClick={() => setMode('xray')}
                        className={`flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all ${mode === 'xray'
                                ? 'bg-blue-600 text-white shadow-lg scale-105'
                                : 'bg-white text-slate-600 hover:bg-slate-50'
                            }`}
                    >
                        <ScanLine size={18} />
                        X-Ray Analysis
                    </button>
                </div>

                <div className="transition-all duration-300">
                    {mode === 'chat' ? <ChatInterface /> : <XRayUploader />}
                </div>

                <div className="mt-8 text-center text-xs text-slate-400">
                    <p>Disclaimer: This tool is for informational purposes only and does not constitute medical advice or diagnosis.</p>
                    <p>Always consult a healthcare professional for specific concerns.</p>
                </div>
            </div>
        </main>
    );
}
