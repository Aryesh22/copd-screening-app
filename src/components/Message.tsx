
import React from 'react';
import { User, Bot } from 'lucide-react';

interface MessageProps {
    role: 'user' | 'assistant';
    content: string;
}

export const Message: React.FC<MessageProps> = ({ role, content }) => {
    const isUser = role === 'user';

    return (
        <div style={{ display: 'flex', width: '100%', justifyContent: isUser ? 'flex-end' : 'flex-start' }}>
            <div style={{ display: 'flex', maxWidth: '80%', flexDirection: isUser ? 'row-reverse' : 'row', alignItems: 'flex-start', gap: '0.5rem' }}>
                <div style={{
                    width: 32, height: 32, borderRadius: '50%',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0,
                    background: isUser ? 'linear-gradient(135deg, #3b82f6, #1d4ed8)' : 'linear-gradient(135deg, #10b981, #047857)',
                    color: 'white',
                    boxShadow: isUser ? '0 2px 8px rgba(59,130,246,0.25)' : '0 2px 8px rgba(16,185,129,0.25)',
                }}>
                    {isUser ? <User size={15} /> : <Bot size={15} />}
                </div>
                <div
                    style={{
                        padding: '0.75rem 1rem', fontSize: '0.875rem', lineHeight: 1.65,
                        borderRadius: isUser ? '16px 4px 16px 16px' : '4px 16px 16px 16px',
                        background: isUser ? 'linear-gradient(135deg, #3b82f6, #2563eb)' : 'white',
                        color: isUser ? 'white' : '#334155',
                        border: isUser ? 'none' : '1px solid #e2e8f0',
                        boxShadow: isUser ? '0 2px 10px rgba(59,130,246,0.2)' : '0 1px 4px rgba(0,0,0,0.04)',
                    }}
                >
                    {content.split('\n').map((line, i) => (
                        <p key={i} style={{ marginTop: i > 0 ? '0.5rem' : 0 }}>{line}</p>
                    ))}
                </div>
            </div>
        </div>
    );
};
