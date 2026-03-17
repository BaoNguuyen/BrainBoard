"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, Pencil, Check, X } from "lucide-react";
import { Board, deleteBoard, renameBoard } from "@/lib/boards";

interface BoardCardProps {
    board: Board;
    userId: string;
    onDelete: (id: string) => void;
    onRename: (id: string, title: string) => void;
}

export function BoardCard({ board, userId, onDelete, onRename }: BoardCardProps) {
    const router = useRouter();
    const [isEditing, setIsEditing] = useState(false);
    const [title, setTitle] = useState(board.title);

    const handleOpen = () => {
        if (!isEditing) router.push(`/board/${board.id}`);
    };

    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        deleteBoard(userId, board.id);
        onDelete(board.id);
    };

    const handleRename = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsEditing(true);
    };

    const handleSave = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (title.trim()) {
            renameBoard(userId, board.id, title.trim());
            onRename(board.id, title.trim());
        }
        setIsEditing(false);
    };

    const handleCancel = (e: React.MouseEvent) => {
        e.stopPropagation();
        setTitle(board.title);
        setIsEditing(false);
    };

    return (
        <div
            onClick={handleOpen}
            className="group relative bg-[#1a1a1a] border border-white/10 rounded-xl
        overflow-hidden cursor-pointer hover:border-white/20 transition-all hover:scale-[1.01]"
        >
            {/* Preview area */}
            <div className="h-36 bg-gradient-to-br from-[#1e1e2e] to-[#0f0f1a]
        flex items-center justify-center border-b border-white/10">
                <div className="text-4xl opacity-20">⬜</div>
            </div>

            {/* Footer */}
            <div className="p-3 flex items-center gap-2">
                {isEditing ? (
                    <>
                        <input
                            autoFocus
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") handleSave(e as any);
                                if (e.key === "Escape") handleCancel(e as any);
                            }}
                            className="flex-1 bg-white/10 text-white text-sm px-2 py-1
                rounded outline-none border border-blue-500/50 min-w-0"
                        />
                        <button onClick={handleSave} className="text-green-400 hover:text-green-300"><Check size={14} /></button>
                        <button onClick={handleCancel} className="text-red-400   hover:text-red-300">  <X size={14} /></button>
                    </>
                ) : (
                    <>
                        <span className="flex-1 text-sm font-medium text-white truncate">
                            {board.title}
                        </span>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                                onClick={handleRename}
                                className="p-1 text-white/40 hover:text-white rounded hover:bg-white/10"
                            >
                                <Pencil size={13} />
                            </button>
                            <button
                                onClick={handleDelete}
                                className="p-1 text-white/40 hover:text-red-400 rounded hover:bg-red-500/10"
                            >
                                <Trash2 size={13} />
                            </button>
                        </div>
                    </>
                )}
            </div>

            <div className="px-3 pb-3 text-xs text-white/30">
                {new Date(board.createdAt).toLocaleDateString()}
            </div>
        </div>
    );
}