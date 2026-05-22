"use client";

import React, { useEffect } from 'react';
import { CheckCircle, XCircle, X } from 'lucide-react';

interface FeedbackModalProps {
    isOpen: boolean;
    type: 'success' | 'error';
    message: string;
    onClose: () => void;
    autoCloseDuration?: number; // ms, default 2000 untuk sukses
}

export default function FeedbackModal({
    isOpen,
    type,
    message,
    onClose,
    autoCloseDuration = 2000,
}: FeedbackModalProps) {
    const isSuccess = type === 'success';

    useEffect(() => {
        if (!isOpen || !isSuccess) return;
        const timer = setTimeout(() => onClose(), autoCloseDuration);
        return () => clearTimeout(timer);
    }, [isOpen, isSuccess, autoCloseDuration, onClose]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-2xl w-full max-w-sm shadow-2xl animate-in zoom-in-95 duration-200 overflow-hidden">
                {/* Top accent strip */}
                <div className={`h-1.5 w-full ${isSuccess ? 'bg-emerald-500' : 'bg-red-500'}`} />

                <div className="p-6 text-center flex flex-col items-center">
                    {/* Close button */}
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
                        aria-label="Tutup"
                    >
                        <X size={18} />
                    </button>

                    {/* Icon */}
                    <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
                        isSuccess ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'
                    }`}>
                        {isSuccess
                            ? <CheckCircle size={36} strokeWidth={1.8} />
                            : <XCircle size={36} strokeWidth={1.8} />
                        }
                    </div>

                    {/* Title */}
                    <h3 className={`text-xl font-bold mb-1 ${isSuccess ? 'text-emerald-700' : 'text-red-700'}`}>
                        {isSuccess ? 'Berhasil!' : 'Gagal!'}
                    </h3>

                    {/* Message */}
                    <p className="text-sm text-slate-500 mb-6 break-words whitespace-normal w-full">
                        {message}
                    </p>

                    {/* Auto-close progress bar (sukses only) */}
                    {isSuccess && (
                        <div className="w-full bg-slate-100 rounded-full h-1 mb-5 overflow-hidden">
                            <div
                                className="h-full bg-emerald-400 rounded-full"
                                style={{ animation: `shrink ${autoCloseDuration}ms linear forwards` }}
                            />
                        </div>
                    )}

                    {/* Button */}
                    <button
                        onClick={onClose}
                        className={`w-full py-2.5 rounded-xl font-semibold text-white transition-colors shadow-md ${
                            isSuccess
                                ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/25'
                                : 'bg-red-600 hover:bg-red-700 shadow-red-600/25'
                        }`}
                    >
                        Oke
                    </button>
                </div>
            </div>

            {/* Keyframe animation for progress bar */}
            <style>{`
                @keyframes shrink {
                    from { width: 100%; }
                    to   { width: 0%; }
                }
            `}</style>
        </div>
    );
}
