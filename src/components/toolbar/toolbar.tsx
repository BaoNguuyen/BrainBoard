"use client";

import { CanvasMode, CanvasState, LayerType } from "@/types";
import {
    MousePointer2, StickyNote, Type,
    Square, Circle, Pencil, Undo2, Redo2, ArrowUpRight,
} from "lucide-react";

interface ToolbarProps {
    canvasState: CanvasState;
    setCanvasState: (state: CanvasState) => void;
    canUndo: boolean;
    canRedo: boolean;
    undo: () => void;
    redo: () => void;
}

interface ToolButtonProps {
    icon: React.ReactNode;
    label: string;
    onClick: () => void;
    isActive?: boolean;
}

function ToolButton({ icon, label, onClick, isActive }: ToolButtonProps) {
    return (
        <button
            onClick={onClick}
            title={label}
            className={`
        w-10 h-10 flex items-center justify-center rounded-lg transition-all
        ${isActive
                    ? "bg-blue-500/20 text-blue-400"
                    : "text-white/50 hover:bg-white/10 hover:text-white"}
      `}
        >
            {icon}
        </button>
    );
}

export function Toolbar({
    canvasState, setCanvasState,
    canUndo, canRedo, undo, redo,
}: ToolbarProps) {
    const isActive = (mode: CanvasMode, layerType?: LayerType) => {
        if (mode === CanvasMode.Inserting && layerType !== undefined) {
            return canvasState.mode === mode && (canvasState as any).layerType === layerType;
        }
        return canvasState.mode === mode;
    };

    return (
        <div className="absolute left-4 top-1/2 -translate-y-1/2 z-50 flex flex-col gap-1
      bg-[#1a1a1a] border border-white/10 rounded-2xl p-2 shadow-xl">

            <ToolButton
                icon={<MousePointer2 size={18} />}
                label="Select (V)"
                onClick={() => setCanvasState({ mode: CanvasMode.None })}
                isActive={canvasState.mode === CanvasMode.None || canvasState.mode === CanvasMode.Translating}
            />

            <ToolButton
                icon={<StickyNote size={18} />}
                label="Sticky Note (S)"
                onClick={() => setCanvasState({ mode: CanvasMode.Inserting, layerType: LayerType.Note })}
                isActive={isActive(CanvasMode.Inserting, LayerType.Note)}
            />

            <ToolButton
                icon={<Type size={18} />}
                label="Text (T)"
                onClick={() => setCanvasState({ mode: CanvasMode.Inserting, layerType: LayerType.Text })}
                isActive={isActive(CanvasMode.Inserting, LayerType.Text)}
            />

            <div className="h-px bg-white/10 my-1" />

            <ToolButton
                icon={<Square size={18} />}
                label="Rectangle (R)"
                onClick={() => setCanvasState({ mode: CanvasMode.Inserting, layerType: LayerType.Rectangle })}
                isActive={isActive(CanvasMode.Inserting, LayerType.Rectangle)}
            />

            <ToolButton
                icon={<Circle size={18} />}
                label="Circle (C)"
                onClick={() => setCanvasState({ mode: CanvasMode.Inserting, layerType: LayerType.Ellipse })}
                isActive={isActive(CanvasMode.Inserting, LayerType.Ellipse)}
            />

            <div className="h-px bg-white/10 my-1" />

            <ToolButton
                icon={<Pencil size={18} />}
                label="Pen (P)"
                onClick={() => setCanvasState({ mode: CanvasMode.Pencil })}
                isActive={isActive(CanvasMode.Pencil)}
            />

            <div className="h-px bg-white/10 my-1" />

            <ToolButton
                icon={<Undo2 size={18} />}
                label="Undo (⌘Z)"
                onClick={undo}
                isActive={false}
            />

            <ToolButton
                icon={<Redo2 size={18} />}
                label="Redo (⌘⇧Z)"
                onClick={redo}
                isActive={false}
            />
        </div>
    );
}