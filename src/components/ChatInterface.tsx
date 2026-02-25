
'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Message } from './Message'; // Import Message component (adjust path if needed)
import {
    INITIAL_QUESTION_ID,
    QUESTIONS,
    calculateRisk,
    ScreeningState,
    Question
} from '../lib/screening-logic';
import { Send, RefreshCw, AlertTriangle, CheckCircle, Info } from 'lucide-react';

interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
}

export const ChatInterface: React.FC = () => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [screeningState, setScreeningState] = useState<ScreeningState>({
        currentQuestionId: INITIAL_QUESTION_ID,
        answers: {},
        isComplete: false
    });
    const [inputText, setInputText] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Initial message
    useEffect(() => {
        if (messages.length === 0 && screeningState.currentQuestionId) {
            const q = QUESTIONS[screeningState.currentQuestionId];
            if (q) {
                addBotMessage(q.text);
            }
        }
    }, []);

    const addBotMessage = (text: string) => {
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: text }]);
    };

    const addUserMessage = (text: string) => {
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', content: text }]);
    };

    const handleAnswer = (answer: string) => {
        if (screeningState.isComplete) return;

        addUserMessage(answer);

        const currentQ = QUESTIONS[screeningState.currentQuestionId!];
        if (!currentQ) return;

        // Store answer
        const nextQId = currentQ.next(answer);

        // Update state
        setScreeningState(prev => {
            const newAnswers = { ...prev.answers, [currentQ.id]: answer.toLowerCase() };

            // Check if finished
            if (!nextQId) {
                const result = calculateRisk(newAnswers);
                return {
                    ...prev,
                    answers: newAnswers,
                    currentQuestionId: null,
                    isComplete: true,
                    riskLevel: result.level,
                    riskReason: result.reason
                };
            }

            return {
                ...prev,
                answers: newAnswers,
                currentQuestionId: nextQId
            };
        });

        if (nextQId) {
            setTimeout(() => {
                const nextQ = QUESTIONS[nextQId];
                addBotMessage(nextQ.text);
            }, 500);
        } else {
            // Calculate result immediately effectively (state update is async, so we do it in effect or helper)
            // But we calculated above for state. Let's use a timeout for the result message.
            setTimeout(() => {
                // We need to re-calculate here or rely on the state update in next render?
                // To be safe and simple, let's recalculate or pull from logic
                const newAnswers = { ...screeningState.answers, [currentQ.id]: answer.toLowerCase() };
                const result = calculateRisk(newAnswers);

                let resultMsg = `**Screening Complete**\n\nResult: **${result.level} Risk**\n\n${result.reason}`;

                if (result.level === 'High' || result.level === 'Emergency') {
                    resultMsg += "\n\n**Recommendation:** Please see a pulmonologist or doctor as soon as possible for a proper evaluation.";
                } else if (result.level === 'Moderate') {
                    resultMsg += "\n\n**Recommendation:** It is advisable to consult a doctor and consider a spirometry test to check your lung function.";
                } else {
                    resultMsg += "\n\n**Recommendation:** Keep a healthy lifestyle and avoid smoking. If symptoms appear, consult a doctor.";
                }

                addBotMessage(resultMsg);
            }, 600);
        }
    };

    const handleRestart = () => {
        setMessages([]);
        setScreeningState({
            currentQuestionId: INITIAL_QUESTION_ID,
            answers: {},
            isComplete: false
        });
        // Re-trigger welcome message
        setTimeout(() => {
            const q = QUESTIONS[INITIAL_QUESTION_ID];
            addBotMessage(q.text);
        }, 100);
    };

    const currentQuestion = screeningState.currentQuestionId ? QUESTIONS[screeningState.currentQuestionId] : null;

    return (
        <div className="flex flex-col h-[700px] w-full max-w-2xl mx-auto bg-slate-50 rounded-xl shadow-xl overflow-hidden border border-slate-200">
            {/* Header */}
            <div className="bg-emerald-700 p-4 text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="bg-white/20 p-2 rounded-lg">
                        <RefreshCw size={20} className="text-white" />
                    </div>
                    <div>
                        <h1 className="font-bold text-lg">COPD Screening Assistant</h1>
                        <p className="text-emerald-100 text-xs">Automated Risk Assessment</p>
                    </div>
                </div>
                <button onClick={handleRestart} className="text-xs bg-emerald-800 hover:bg-emerald-600 px-3 py-1.5 rounded-full transition-colors">
                    Restart
                </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
                {messages.map((msg, idx) => (
                    <Message key={idx} role={msg.role} content={msg.content} />
                ))}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-slate-200">
                {!screeningState.isComplete && currentQuestion ? (
                    <div className="space-y-3">
                        {currentQuestion.type === 'yes_no' && (
                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleAnswer('Yes')}
                                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-3 rounded-lg transition-colors shadow-sm"
                                >
                                    Yes
                                </button>
                                <button
                                    onClick={() => handleAnswer('No')}
                                    className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-800 font-medium py-3 rounded-lg transition-colors shadow-sm"
                                >
                                    No
                                </button>
                            </div>
                        )}
                        {currentQuestion.type === 'multi_choice' && currentQuestion.options && (
                            <div className="flex flex-wrap gap-2">
                                {currentQuestion.options.map(opt => (
                                    <button
                                        key={opt}
                                        onClick={() => {
                                            if (opt === 'Restart') handleRestart();
                                            // Add handling for other multi-choice scenarios if they existed
                                        }}
                                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-lg"
                                    >
                                        {opt}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="flex gap-2 justify-center">
                        <button onClick={handleRestart} className="flex items-center gap-2 text-emerald-700 font-medium hover:underline">
                            <RefreshCw size={16} /> Start New Screening
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};
