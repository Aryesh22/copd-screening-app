'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Message } from './Message';
import { Send, RefreshCw, Loader2, Stethoscope, Zap, Sparkles } from 'lucide-react';

interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
}

const QUICK_STARTERS = [
    "I've been coughing a lot lately",
    "I get breathless going up stairs",
    "I'm a smoker and worried about my lungs",
    "I have chest tightness in the morning",
];

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8000';

export const ChatInterface: React.FC = () => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [inputText, setInputText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [sessionHistory, setSessionHistory] = useState<{ role: string; content: string }[]>([]);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isLoading]);

    useEffect(() => {
        sendToAI([], true);
    }, []);

    const addMessage = (role: 'user' | 'assistant', content: string) => {
        setMessages(prev => [...prev, { id: Date.now().toString() + Math.random(), role, content }]);
    };

    const sendToAI = async (history: { role: string; content: string }[], isOpening = false) => {
        setIsLoading(true);
        try {
            const response = await fetch(`${BACKEND_URL}/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ messages: history }),
            });

            if (!response.ok) {
                throw new Error(`Server error: ${response.status}`);
            }

            const data = await response.json();
            const reply = data.reply || "I'm sorry, I couldn't generate a response. Please try again.";

            addMessage('assistant', reply);
            setSessionHistory(prev => [...prev, { role: 'assistant', content: reply }]);
        } catch (err) {
            const errorMsg = isOpening
                ? "Hello! I'm Dr. COPD, your respiratory health assistant. I'm here to help you understand your risk and give advice about COPD. What brings you here today?"
                : "Sorry, I'm having trouble connecting to the server. Please make sure the backend is running.";
            addMessage('assistant', errorMsg);
            if (!isOpening) {
                setSessionHistory(prev => [...prev, { role: 'assistant', content: errorMsg }]);
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleSend = async (text?: string) => {
        const msgText = (text || inputText).trim();
        if (!msgText || isLoading) return;

        setInputText('');
        addMessage('user', msgText);

        const newHistory = [...sessionHistory, { role: 'user', content: msgText }];
        setSessionHistory(newHistory);

        await sendToAI(newHistory);
        inputRef.current?.focus();
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleRestart = () => {
        setMessages([]);
        setSessionHistory([]);
        setInputText('');
        setTimeout(() => sendToAI([], true), 100);
    };

    return (
        <div style={{
            display: 'flex', flexDirection: 'column', height: 700, width: '100%', maxWidth: 672,
            margin: '0 auto', background: '#f8fafc', overflow: 'hidden',
        }}>
            {/* Header */}
            <div style={{
                background: 'linear-gradient(135deg, #047857, #064e3b)',
                padding: '1rem 1.25rem', color: 'white',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                position: 'relative', overflow: 'hidden',
            }}>
                <div style={{ position: 'absolute', top: -15, right: -15, width: 60, height: 60, borderRadius: '50%', background: 'rgba(255,255,255,0.06)', pointerEvents: 'none' }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', position: 'relative', zIndex: 1 }}>
                    <div style={{ background: 'rgba(255,255,255,0.15)', padding: '0.45rem', borderRadius: 10, display: 'flex', backdropFilter: 'blur(8px)' }}>
                        <Stethoscope size={20} color="white" />
                    </div>
                    <div>
                        <h1 style={{ fontWeight: 700, fontSize: '1.05rem', lineHeight: 1.2 }}>Dr. COPD Assistant</h1>
                        <p style={{ fontSize: '0.7rem', opacity: 0.8, display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                            <Zap size={10} color="#fde047" />
                            AI-Powered · Advice Only
                        </p>
                    </div>
                </div>
                <button
                    onClick={handleRestart}
                    style={{
                        fontSize: '0.75rem', background: 'rgba(255,255,255,0.12)', border: 'none',
                        padding: '0.4rem 0.85rem', borderRadius: 999, color: 'white',
                        cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5,
                        fontWeight: 600, transition: 'all 0.2s ease', position: 'relative', zIndex: 1,
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}
                >
                    <RefreshCw size={12} />
                    Restart
                </button>
            </div>

            {/* Messages Area */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.85rem', background: '#f8fafc' }}>
                {messages.map((msg) => (
                    <Message key={msg.id} role={msg.role} content={msg.content} />
                ))}

                {/* Typing indicator */}
                {isLoading && (
                    <div style={{ display: 'flex', alignItems: 'start', gap: '0.5rem' }}>
                        <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, #10b981, #047857)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 2px 8px rgba(16,185,129,0.25)' }}>
                            <Stethoscope size={14} color="white" />
                        </div>
                        <div style={{ background: 'white', border: '1px solid #e2e8f0', borderRadius: '16px 16px 16px 4px', padding: '0.7rem 1rem', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <span style={{ fontSize: '0.72rem', color: '#94a3b8', marginRight: 2 }}>Thinking</span>
                                {[0, 1, 2].map(i => (
                                    <span key={i} style={{
                                        width: 7, height: 7, borderRadius: '50%',
                                        background: 'linear-gradient(135deg, #10b981, #0d9488)',
                                        display: 'inline-block',
                                        animation: `subtleBounce 1s ease-in-out ${i * 0.15}s infinite`,
                                    }} />
                                ))}
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Quick starters */}
            {messages.length <= 1 && !isLoading && (
                <div style={{ padding: '0 1rem 0.5rem' }}>
                    <p style={{ fontSize: '0.72rem', color: '#94a3b8', marginBottom: '0.5rem', fontWeight: 500 }}>
                        <Sparkles size={11} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4 }} />
                        Quick start — tap to begin:
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                        {QUICK_STARTERS.map((s) => (
                            <button
                                key={s}
                                onClick={() => handleSend(s)}
                                style={{
                                    fontSize: '0.75rem', background: '#f0fdfa', color: '#0d9488',
                                    border: '1px solid #ccfbf1', padding: '0.4rem 0.85rem',
                                    borderRadius: 999, cursor: 'pointer', fontWeight: 600,
                                    transition: 'all 0.2s ease',
                                }}
                                onMouseEnter={e => { e.currentTarget.style.background = '#ccfbf1'; e.currentTarget.style.borderColor = '#99f6e4'; }}
                                onMouseLeave={e => { e.currentTarget.style.background = '#f0fdfa'; e.currentTarget.style.borderColor = '#ccfbf1'; }}
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Input Area */}
            <div style={{ padding: '1rem', background: 'white', borderTop: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'end' }}>
                    <textarea
                        ref={inputRef}
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Describe your symptoms or ask a question..."
                        rows={2}
                        disabled={isLoading}
                        style={{
                            flex: 1, resize: 'none', border: '1px solid #e2e8f0',
                            borderRadius: 14, padding: '0.75rem 1rem', fontSize: '0.875rem',
                            color: '#0f172a', fontFamily: "'Inter', sans-serif",
                            outline: 'none', transition: 'all 0.2s ease',
                            opacity: isLoading ? 0.5 : 1,
                            background: '#f8fafc',
                        }}
                        onFocus={e => { e.currentTarget.style.borderColor = '#0d9488'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(13,148,136,0.1)'; e.currentTarget.style.background = 'white'; }}
                        onBlur={e => { e.currentTarget.style.borderColor = '#e2e8f0'; e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.background = '#f8fafc'; }}
                    />
                    <button
                        onClick={() => handleSend()}
                        disabled={isLoading || !inputText.trim()}
                        style={{
                            background: isLoading || !inputText.trim() ? '#e2e8f0' : 'linear-gradient(135deg, #10b981, #047857)',
                            color: isLoading || !inputText.trim() ? '#94a3b8' : 'white',
                            border: 'none', padding: '0.75rem', borderRadius: 14,
                            cursor: isLoading || !inputText.trim() ? 'not-allowed' : 'pointer',
                            transition: 'all 0.2s ease', flexShrink: 0,
                            boxShadow: isLoading || !inputText.trim() ? 'none' : '0 2px 10px rgba(16,185,129,0.3)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}
                    >
                        {isLoading ? (
                            <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} />
                        ) : (
                            <Send size={20} />
                        )}
                    </button>
                </div>
                <p style={{ fontSize: '0.7rem', color: '#94a3b8', marginTop: '0.5rem', textAlign: 'center', fontWeight: 500 }}>
                    This is an AI assistant. Not a substitute for professional medical advice.
                </p>
            </div>

            <style>{`
                @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            `}</style>
        </div>
    );
};
