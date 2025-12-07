"use client";

import React, { useState } from "react";
import { Lock } from "lucide-react";

interface LockScreenProps {
    onUnlock: (code: string) => void;
    error: boolean;
}

export default function LockScreen({ onUnlock, error }: LockScreenProps) {
    const [code, setCode] = useState("");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onUnlock(code);
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-background p-4">
            <div className="w-full max-w-md p-8 space-y-8 bg-card rounded-xl shadow-lg border border-border text-center">
                <div className="flex justify-center">
                    <div className="p-4 bg-primary/10 rounded-full">
                        <Lock className="w-8 h-8 text-primary" />
                    </div>
                </div>

                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-foreground">Private Document</h2>
                    <p className="mt-2 text-sm text-muted-foreground">
                        This document is password protected. Please enter the access code to continue.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="mt-8 space-y-6">
                    <div className="relative">
                        <input
                            type="text"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            placeholder="Enter 6-digit code"
                            className="block w-full px-4 py-3 text-center text-lg tracking-widest bg-background border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                            maxLength={6}
                            autoFocus
                        />
                        {error && (
                            <p className="mt-2 text-sm text-red-500 font-medium animate-pulse">
                                Incorrect code. Please try again.
                            </p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={code.length < 1}
                        className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-primary-foreground bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                    >
                        Unlock Document
                    </button>
                </form>
            </div>
        </div>
    );
}
