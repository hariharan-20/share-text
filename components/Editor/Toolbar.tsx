import React from "react";
import { Editor } from "@tiptap/react";
import {
    Bold,
    Italic,
    Underline,
    Heading1,
    Heading2,
    List,
    ListOrdered,
    Quote,
    Code,
    Highlighter,
    Undo,
    Redo,
} from "lucide-react";
import { cn } from "@/lib/utils/classnames"; // Assuming we'll create a classnames util or use clsx directly

type ToolbarProps = {
    editor: Editor | null;
};

const Toolbar = ({ editor }: ToolbarProps) => {
    if (!editor) {
        return null;
    }

    const buttons = [
        {
            icon: Bold,
            onClick: () => editor.chain().focus().toggleBold().run(),
            isActive: editor.isActive("bold"),
            label: "Bold",
        },
        {
            icon: Italic,
            onClick: () => editor.chain().focus().toggleItalic().run(),
            isActive: editor.isActive("italic"),
            label: "Italic",
        },
        {
            icon: Underline,
            onClick: () => editor.chain().focus().toggleUnderline().run(),
            isActive: editor.isActive("underline"),
            label: "Underline",
        },
        {
            icon: Heading1,
            onClick: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
            isActive: editor.isActive("heading", { level: 1 }),
            label: "H1",
        },
        {
            icon: Heading2,
            onClick: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
            isActive: editor.isActive("heading", { level: 2 }),
            label: "H2",
        },
        {
            icon: List,
            onClick: () => editor.chain().focus().toggleBulletList().run(),
            isActive: editor.isActive("bulletList"),
            label: "Bullet List",
        },
        {
            icon: ListOrdered,
            onClick: () => editor.chain().focus().toggleOrderedList().run(),
            isActive: editor.isActive("orderedList"),
            label: "Ordered List",
        },
        {
            icon: Quote,
            onClick: () => editor.chain().focus().toggleBlockquote().run(),
            isActive: editor.isActive("blockquote"),
            label: "Quote",
        },
        {
            icon: Code,
            onClick: () => editor.chain().focus().toggleCodeBlock().run(),
            isActive: editor.isActive("codeBlock"),
            label: "Code",
        },
        {
            icon: Highlighter,
            onClick: () => editor.chain().focus().toggleHighlight().run(),
            isActive: editor.isActive('highlight'),
            label: "Highlight",
        }
    ];

    return (
        <div className="flex items-center gap-1 p-2 mb-4 bg-background border rounded-lg shadow-sm sticky top-0 z-10 w-full overflow-x-auto">
            {buttons.map((btn, index) => (
                <button
                    key={index}
                    onClick={btn.onClick}
                    className={cn(
                        "p-2 rounded-md transition-colors hover:bg-muted text-muted-foreground",
                        btn.isActive ? "bg-muted text-foreground" : ""
                    )}
                    title={btn.label}
                >
                    <btn.icon className="w-4 h-4" />
                </button>
            ))}
            <div className="w-[1px] h-6 bg-border mx-2" />
            <button
                onClick={() => editor.chain().focus().undo().run()}
                disabled={!editor.can().undo()}
                className="p-2 rounded-md transition-colors hover:bg-muted text-muted-foreground disabled:opacity-50"
                title="Undo"
            >
                <Undo className="w-4 h-4" />
            </button>
            <button
                onClick={() => editor.chain().focus().redo().run()}
                disabled={!editor.can().redo()}
                className="p-2 rounded-md transition-colors hover:bg-muted text-muted-foreground disabled:opacity-50"
                title="Redo"
            >
                <Redo className="w-4 h-4" />
            </button>
        </div>
    );
};

export default Toolbar;
