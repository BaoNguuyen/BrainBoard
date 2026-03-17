"use client";

import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { createBoard } from "@/lib/boards";

interface NewBoardButtonProps {
    userId: string;
}

export function NewBoardButton({ userId }: NewBoardButtonProps) {
    const router = useRouter();

    const handleCreate = () => {
        const board = createBoard(userId, "Untitled Board");
        router.push(`/board/${board.id}`);
    };

    return (
        <button
            onClick={handleCreate}
            className="h-36 bg-blue-500/10 border border-blue-500/20 border-dashed
        rounded-xl flex flex-col items-center justify-center gap-2
        text-blue-400 hover:bg-blue-500/20 hover:border-blue-500/40
        transition-all cursor-pointer group"
        >
            <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center
        justify-center group-hover:bg-blue-500/30 transition">
                <Plus size={20} />
            </div>
            <span className="text-sm font-medium">New Board</span>
        </button>
    );
}