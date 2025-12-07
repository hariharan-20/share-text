"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Editor from "@/components/Editor/Editor";
import { createDoc, createProvider, UserAwareness } from "@/lib/yjs/provider";
import CursorAvatar from "@/components/Editor/CursorAvatar";
import { useEditorStore } from "@/lib/hooks/useEditorStore";
import { Share2, ArrowLeft, FileCode, Lock } from "lucide-react";
import LockScreen from "@/components/UI/LockScreen";
import { ThemeToggle } from "@/components/UI/ThemeToggle";
import Link from "next/link";
import { Toaster, toast } from 'sonner';

export default function DocumentPage() {
    const params = useParams();
    const id = params.id as string;
    const { users, setUsers, setRoom } = useEditorStore();
    const [doc] = useState(() => createDoc());
    const [provider, setProvider] = useState<any>(null);
    const [title, setTitle] = useState("Untitled Document");
    const [isSynced, setIsSynced] = useState(false);

    // Private Mode States
    const [isLocked, setIsLocked] = useState(false);
    const [isAuthorized, setIsAuthorized] = useState(false);
    const [accessCode, setAccessCode] = useState<string | null>(null);
    const [unlockError, setUnlockError] = useState(false);

    useEffect(() => {
        if (!doc || !id) return;

        setRoom(id);
        const newProvider = createProvider(id, doc);
        setProvider(newProvider);

        // Handle Awareness (Users)
        if (newProvider.awareness) {
            newProvider.awareness.on("change", () => {
                const states = newProvider?.awareness?.getStates();
                const activeUsers: UserAwareness[] = [];
                states?.forEach((state: any) => {
                    if (state.user) {
                        activeUsers.push(state.user);
                    }
                });
                setUsers(activeUsers);
            });
        }

        // Handle Sync Status
        // We use a timeout to ensure we don't block forever if signaling fails
        const syncTimeout = setTimeout(() => {
            setIsSynced(true);
        }, 2000);

        newProvider.on('synced', (event: any) => {
            // y-webrtc might emit different event structures, but usually we just care that it fired.
            // or we check the 'synced' property on the provider.
            setIsSynced(true);
            clearTimeout(syncTimeout);
        });

        const ymap = doc.getMap("meta");

        // Initialization Logic for Creator
        const searchParams = new URLSearchParams(window.location.search);
        const isPrivate = searchParams.get("private");
        const code = searchParams.get("code");

        if (isPrivate && code) {
            ymap.set("isLocked", true);
            ymap.set("code", code);
            setIsAuthorized(true);
            setAccessCode(code);
            window.history.replaceState({}, '', `/doc/${id}`);
        }

        const updateState = () => {
            const storedTitle = ymap.get("title") as string;
            const locked = ymap.get("isLocked") as boolean;
            const storedCode = ymap.get("code") as string;

            if (storedTitle && storedTitle !== title) {
                setTitle(storedTitle);
            }
            if (locked !== undefined) {
                setIsLocked(locked);
                setAccessCode(storedCode);
            }
        };

        ymap.observe(updateState);

        updateState(); // Initial check

        return () => {
            ymap.unobserve(updateState);
            newProvider.destroy();
        };
    }, [doc, id, setRoom, setUsers]); // Removed dependencies that shouldn't trigger re-init

    const handleUnlock = (inputCode: string) => {
        if (inputCode === accessCode) {
            setIsAuthorized(true);
            setUnlockError(false);
        } else {
            setUnlockError(true);
        }
    };

    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newTitle = e.target.value;
        setTitle(newTitle);
        doc.getMap("meta").set("title", newTitle);
    };

    const handleShare = () => {
        navigator.clipboard.writeText(window.location.href);
        toast.success("Link copied to clipboard!");
    };

    const handleExport = (type: 'markdown' | 'html') => {
        const event = new CustomEvent('editor:export', { detail: { type } });
        window.dispatchEvent(event);
    };


    if (!id || !provider) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-background">
                <div className="flex flex-col items-center gap-4">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    <p className="text-muted-foreground text-sm">Connecting to secure session...</p>
                </div>
            </div>
        );
    }

    // Wait for sync before checking security
    // We only strictly block if we suspect it might be private and we haven't loaded metadata yet.
    // However, for better UX, we can just show the lock screen if it turns out to be locked later.
    // The critical part is ensuring we don't show *content* if it IS locked.
    // But if we are creating a new doc, it won't be locked.

    // Improved Logic:
    // If IS_LOCKED is false (default), we show the editor.
    // If IS_LOCKED becomes true, the LockScreen component helps us (but we need to handle the transition).
    // The current issue is 'isSynced' blocking everything. 
    // We already added a timeout to fix the infinite load.

    if (!isSynced) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-background">
                <div className="flex flex-col items-center gap-4">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    <p className="text-muted-foreground text-sm">Syncing document state...</p>
                </div>
            </div>
        );
    }

    // Lock Screen Gate
    if (isLocked && !isAuthorized) {
        return <LockScreen onUnlock={handleUnlock} error={unlockError} />;
    }

    // ... Render Header and Editor (pass provider)

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <header className="flex items-center justify-between px-6 py-3 border-b border-border/50 backdrop-blur-sm bg-background/80 sticky top-0 z-50">
                <div className="flex items-center gap-4">
                    <Link href="/" className="p-2 hover:bg-muted rounded-full transition-colors text-muted-foreground hover:text-foreground">
                        <ArrowLeft className="w-5 h-5" />
                    </Link>
                    <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                            <input
                                value={title}
                                onChange={handleTitleChange}
                                className="text-sm font-medium text-foreground bg-transparent border-none outline-none focus:ring-0 p-0 w-48 placeholder:text-muted-foreground/50 transition-all hover:w-64 focus:w-64"
                                placeholder="Untitled Document"
                            />
                            {isLocked && accessCode && (
                                <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold border border-primary/20 cursor-help" title={`Access Code: ${accessCode}`}>
                                    PRIVATE
                                </span>
                            )}
                        </div>
                        <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${isSynced ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                            <span className="text-xs text-muted-foreground">{isSynced ? 'Saved' : 'Syncing...'}</span>
                        </div>
                    </div>
                </div>

                {isLocked && accessCode && (
                    <div className="absolute left-1/2 -translate-x-1/2 hidden md:block">
                        <div className="flex items-center gap-2 px-3 py-1 bg-muted/50 rounded-full border border-border">
                            <Lock className="w-3 h-3 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground font-mono">Code: <span className="text-foreground font-bold">{accessCode}</span></span>
                        </div>
                    </div>
                )}

                <div className="flex items-center gap-3">
                    <ThemeToggle />
                    <div className="flex -space-x-2 mr-4">
                        {users.map((user: UserAwareness, i: number) => (
                            <CursorAvatar key={i} user={user} className="ring-2 ring-background" />
                        ))}
                        {users.length > 3 && (
                            <div className="flex items-center justify-center w-8 h-8 rounded-full border-2 border-white bg-muted text-xs text-muted-foreground font-medium ring-2 ring-background z-10">
                                +{users.length - 3}
                            </div>
                        )}
                    </div>

                    <div className="flex items-center gap-2 border-r pr-4 mr-1 border-border">
                        <button onClick={() => handleExport('html')} title="Export HTML" className="p-2 hover:bg-muted rounded-md text-muted-foreground hover:text-foreground transition-colors">
                            <FileCode className="w-4 h-4" />
                        </button>
                        {/* Markdown export to be implemented via Editor listener */}
                    </div>

                    <button
                        onClick={handleShare}
                        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-primary-foreground bg-primary rounded-full hover:bg-primary/90 transition-all shadow-sm active:scale-95"
                    >
                        <Share2 className="w-4 h-4" />
                        Share
                    </button>
                </div>
            </header>

            <div className="flex-1 flex flex-col">
                <Editor room={id} doc={doc} provider={provider} />
            </div>
        </div>
    );
}
