"use client";

import React, { useEffect, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Collaboration from "@tiptap/extension-collaboration";
import CollaborationCursor from "@tiptap/extension-collaboration-cursor";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import Highlight from "@tiptap/extension-highlight";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import { common, createLowlight } from "lowlight";
import * as Y from "yjs";
import { createProvider, UserAwareness } from "@/lib/yjs/provider";
import Toolbar from "./Toolbar";
import { useEditorStore } from "@/lib/hooks/useEditorStore";
import { motion } from "framer-motion";

// Create lowlight instance
const lowlight = createLowlight(common);

type EditorProps = {
    room: string;
    doc: Y.Doc;
    provider: any;
};

const Editor = ({ room, doc, provider }: EditorProps) => {
    // Provider is now passed from parent


    // We don't destroy provider here anymore as it is managed by parent


    if (!provider) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <EditorContentWrapper room={room} doc={doc} provider={provider} />
    );
};

// Extracted inner component to ensure hooks run with valid data
const EditorContentWrapper = ({ room, doc, provider }: { room: string, doc: Y.Doc, provider: any }) => {
    const editor = useEditor({
        extensions: [
            StarterKit.configure({
                history: false, // Managed by Y.js
                codeBlock: false, // We use the lowlight extension
            } as any),
            Collaboration.configure({
                document: doc,
            }),
            CollaborationCursor.configure({
                provider: provider,
                user: {
                    name: provider.awareness.getLocalState()?.user?.name || "Anonymous",
                    color: provider.awareness.getLocalState()?.user?.color || "#555",
                }
            }),
            Placeholder.configure({
                placeholder: "Start typing to collaborate...",
            }),
            Underline,
            TaskList,
            TaskItem.configure({
                nested: true,
            }),
            Highlight,
            CodeBlockLowlight.configure({
                lowlight,
            }),
        ],
        editorProps: {
            attributes: {
                class: "focus:outline-none min-h-[500px]",
            },
        },
        immediatelyRender: false, // Fix hydration mismatch
    }, [provider]); // IMPORTANT: Re-init when provider changes

    return (
        <div className="w-full max-w-4xl mx-auto p-4 bg-background min-h-screen">
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                <Toolbar editor={editor} />
                <div className="border rounded-lg shadow-sm bg-card p-6 min-h-[calc(100vh-200px)]">
                    <EditorContent editor={editor} />
                </div>
            </motion.div>
        </div>
    );
};

export default Editor;
