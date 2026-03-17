"use client";

import { memo } from "react";
import { MousePointer2 } from "lucide-react";
import { useOthersMapped } from "@/liveblocks.config";
import { colorToCss } from "@/lib/utils";

const COLORS = [
    "#DC2626", "#D97706", "#059669", "#7C3AED", "#DB2777",
    "#2563EB", "#C2410C", "#0891B2", "#65A30D", "#E11D48",
];

function Cursor({ connectionId }: { connectionId: number }) {
    const info = useOthersMapped((other) => other.info);
    const cursor = useOthersMapped((other) => other.presence.cursor);

    const allOthers = useOthersMapped((other) => ({
        cursor: other.presence.cursor,
        info: other.info,
        id: other.connectionId,
    }));

    const other = allOthers.find(([id]) => id === connectionId);
    if (!other) return null;

    const [, data] = other;
    if (!data.cursor) return null;

    const color = COLORS[connectionId % COLORS.length];
    const name = (data.info as any)?.name ?? "Anonymous";

    return (
        <foreignObject
            style={{ transform: `translateX(${data.cursor.x}px) translateY(${data.cursor.y}px)` }}
            height={50}
            width={name.length * 10 + 24}
            className="relative drop-shadow-md"
        >
            <MousePointer2
                className="absolute"
                style={{ fill: color, stroke: color }}
                size={18}
            />
            <div
                className="absolute left-5 top-3 px-2 py-0.5 rounded-full text-xs text-white font-semibold"
                style={{ backgroundColor: color }}
            >
                {name}
            </div>
        </foreignObject>
    );
}

export const Cursors = memo(function Cursors() {
    const others = useOthersMapped((other) => ({
        cursor: other.presence.cursor,
    }));

    return (
        <>
            {others.map(([connectionId]) => (
                <Cursor key={connectionId} connectionId={connectionId} />
            ))}
        </>
    );
});