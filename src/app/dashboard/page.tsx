"use client";

import { useEffect, useState } from "react";
import { useUser, UserButton } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { Board, getBoards } from "@/lib/boards";
import { BoardCard } from "../board/[boardId]/_components/board-card";
import { NewBoardButton } from "../board/[boardId]/_components/new-board-button";
import { Loader2 } from "lucide-react";

export default function DashboardPage() {
    const { user, isLoaded } = useUser();
    const router = useRouter();
    const [boards, setBoards] = useState<Board[]>([]);

    useEffect(() => {
        if (isLoaded && !user) router.push("/sign-in");
    }, [isLoaded, user, router]);

    useEffect(() => {
        if (user) setBoards(getBoards(user.id));
    }, [user]);

    if (!isLoaded || !user) {
        return (
            <div className="w-full h-screen bg-[#0f0f0f] flex items-center justify-center">
                <Loader2 className="w-6 h-6 text-white/30 animate-spin" />
            </div>
        );
    }

    const handleDelete = (id: string) =>
        setBoards((prev) => prev.filter((b) => b.id !== id));

    const handleRename = (id: string, title: string) =>
        setBoards((prev) => prev.map((b) => (b.id === id ? { ...b, title } : b)));

    return (
        <div className="min-h-screen bg-[#0f0f0f] text-white">
            {/* Navbar */}
            <div className="flex items-center justify-between px-6 h-14
        border-b border-white/10 bg-[#1a1a1a] sticky top-0 z-10">
                <div className="flex items-center gap-2">
                    <div className="w-7 h-7 bg-blue-500 rounded-lg flex items-center
            justify-center font-bold text-sm">M</div>
                    <span className="font-semibold text-sm">MiroClone</span>
                </div>
                <UserButton />
            </div>

            {/* Content */}
            <div className="max-w-6xl mx-auto px-6 py-10">
                <div className="mb-8">
                    <h1 className="text-2xl font-semibold">
                        Welcome, {user.firstName ?? "there"} 👋
                    </h1>
                    <p className="text-white/40 text-sm mt-1">
                        {boards.length} board{boards.length !== 1 ? "s" : ""}
                    </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    <NewBoardButton userId={user.id} />
                    {boards.map((board) => (
                        <BoardCard
                            key={board.id}
                            board={board}
                            userId={user.id}
                            onDelete={handleDelete}
                            onRename={handleRename}
                        />
                    ))}
                </div>

                {boards.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-24 text-white/20">
                        <div className="text-5xl mb-4">🗒️</div>
                        <p className="text-base font-medium">No boards yet</p>
                        <p className="text-sm mt-1">Click the button above to create your first board</p>
                    </div>
                )}
            </div>
        </div>
    );
}