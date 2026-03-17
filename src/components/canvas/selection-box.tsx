"use client";

import { memo } from "react";
import { useSelf, useStorage } from "@/liveblocks.config";
import { Side, XYWH } from "@/types";

const HANDLE_SIZE = 8;

interface SelectionBoxProps {
    onResizeHandlePointerDown: (corner: Side, initialBounds: XYWH) => void;
}

export const SelectionBox = memo(function SelectionBox({
    onResizeHandlePointerDown,
}: SelectionBoxProps) {
    const selection = useSelf((me) => me.presence.selection);
    const layers = useStorage((root) => root.layers);

    if (!selection || selection.length === 0) return null;

    // compute bounding box of all selected layers
    let left = Infinity, top = Infinity;
    let right = -Infinity, bottom = -Infinity;

    for (const id of selection) {
        const l = layers.get(id);
        if (!l) continue;
        left = Math.min(left, l.x);
        top = Math.min(top, l.y);
        right = Math.max(right, l.x + l.width);
        bottom = Math.max(bottom, l.y + l.height);
    }

    const bounds = { x: left, y: top, width: right - left, height: bottom - top };

    const handles = [
        { corner: Side.Top | Side.Left, x: bounds.x - HANDLE_SIZE / 2, y: bounds.y - HANDLE_SIZE / 2, cursor: "nw-resize" },
        { corner: Side.Top | Side.Right, x: bounds.x + bounds.width - HANDLE_SIZE / 2, y: bounds.y - HANDLE_SIZE / 2, cursor: "ne-resize" },
        { corner: Side.Bottom | Side.Left, x: bounds.x - HANDLE_SIZE / 2, y: bounds.y + bounds.height - HANDLE_SIZE / 2, cursor: "sw-resize" },
        { corner: Side.Bottom | Side.Right, x: bounds.x + bounds.width - HANDLE_SIZE / 2, y: bounds.y + bounds.height - HANDLE_SIZE / 2, cursor: "se-resize" },
    ];

    return (
        <>
            <rect
                className="fill-transparent stroke-blue-500 stroke-1 pointer-events-none"
                style={{ transform: `translate(${bounds.x}px, ${bounds.y}px)` }}
                x={0} y={0}
                width={bounds.width}
                height={bounds.height}
            />
            {handles.map((h) => (
                <rect
                    key={h.corner}
                    className="fill-white stroke-blue-500 stroke-1"
                    x={h.x} y={h.y}
                    width={HANDLE_SIZE}
                    height={HANDLE_SIZE}
                    style={{ cursor: h.cursor }}
                    onPointerDown={(e) => {
                        e.stopPropagation();
                        onResizeHandlePointerDown(h.corner, bounds);
                    }}
                />
            ))}
        </>
    );
});