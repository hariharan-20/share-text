"use client";

import { useRouter } from "next/navigation";
import { nanoid } from "@/lib/utils/generateId";
import { ThemeToggle } from "@/components/UI/ThemeToggle";
import { ArrowRight, PenTool } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
    const router = useRouter();

    const handleCreateNew = () => {
        const id = nanoid();
        router.push(`/doc/${id}`);
    };

    const handleCreatePrivate = () => {
        const id = nanoid();
        const code = Math.floor(100000 + Math.random() * 900000).toString(); // 6 digit code
        router.push(`/doc/${id}?private=true&code=${code}`);
    };

    return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-background p-24 relative overflow-hidden">
            <div className="absolute top-6 right-6 z-50">
                <ThemeToggle />
            </div>

            <div className="absolute inset-0 z-0">
                <div className="absolute top-0 left-0 w-96 h-96 bg-primary/5 rounded-full filter blur-3xl opacity-30 animate-pulse -translate-x-1/2 -translate-y-1/2"></div>
                <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-500/5 rounded-full filter blur-3xl opacity-30 animate-pulse translate-x-1/2 translate-y-1/2"></div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="z-10 text-center max-w-3xl"
            >
                <div className="flex justify-center mb-6">
                    <div className="bg-primary/10 p-4 rounded-2xl">
                        <PenTool className="w-12 h-12 text-primary" />
                    </div>
                </div>
                <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl mb-6 bg-clip-text text-transparent bg-gradient-to-r from-primary to-purple-600">
                    Collaborate in <br /> Real-Time.
                </h1>
                <p className="mt-6 text-xl text-muted-foreground leading-8 mb-10">
                    A minimalist, slightly magical rich text editor for your team. <br />
                    No login required. Just share the link and start writing together.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
                    <button
                        onClick={handleCreateNew}
                        className="group relative inline-flex items-center justify-center px-8 py-3 text-lg font-medium text-primary-foreground transition-all duration-200 bg-primary rounded-full hover:bg-primary/90 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary shadow-lg hover:shadow-xl w-full sm:w-auto"
                    >
                        Start Writing
                        <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
                    </button>

                    <button
                        onClick={handleCreatePrivate}
                        className="group relative inline-flex items-center justify-center px-8 py-3 text-lg font-medium text-foreground transition-all duration-200 bg-background border border-muted-foreground/20 rounded-full hover:bg-muted/50 hover:border-primary/50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary w-full sm:w-auto"
                    >
                        Private Session
                    </button>
                </div>
            </motion.div>
        </main>
    );
}
