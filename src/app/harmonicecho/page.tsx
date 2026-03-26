'use client';

import React, { useEffect, useRef } from 'react';
import { HarmonicEcho } from '../../components/dashboard/HarmonicEcho';

export default function HarmonicEchoPage() {
    const streamRef = useRef<MediaStream | null>(null);

    // Ensure mic is released when the tab/window is closed
    useEffect(() => {
        const handleBeforeUnload = () => {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(t => t.stop());
                streamRef.current = null;
            }
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, []);

    return (
        <div style={{
            minHeight: '100vh',
            background: '#f8fafc',
            fontFamily: "'Inter', -apple-system, sans-serif",
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
        }}>
            <div style={{ width: '100%', maxWidth: 800 }}>
                <HarmonicEcho />
            </div>
        </div>
    );
}
