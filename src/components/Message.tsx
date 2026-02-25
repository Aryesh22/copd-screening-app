
import React from 'react';
import { User, Bot } from 'lucide-react';

interface MessageProps {
    role: 'user' | 'assistant';
    content: string;
}

export const Message: React.FC<MessageProps> = ({ role, content }) => {
    const isUser = role === 'user';

    return (
        <div className={`flex w-full mb-4 ${isUser ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex max-w-[80%] ${isUser ? 'flex-row-reverse' : 'flex-row'} items-start gap-2`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${isUser ? 'bg-blue-600 text-white' : 'bg-emerald-600 text-white'}`}>
                    {isUser ? <User size={16} /> : <Bot size={16} />}
                </div>
                <div
                    className={`p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${isUser
                            ? 'bg-blue-600 text-white rounded-tr-none'
                            : 'bg-white border border-slate-100 text-slate-700 rounded-tl-none'
                        }`}
                >
                    {content.split('\n').map((line, i) => (
                        <p key={i} className={i > 0 ? 'mt-2' : ''}>{line}</p>
                    ))}
                </div>
            </div>
        </div>
    );
};
