"use client";

import { memo } from "react";
import { LayerType } from "@/types";
import { useStorage } from "@/liveblocks.config";
import { colorToCss } from "@/lib/utils";

interface LayerPreviewProps {
    id: string;
    onLayerPointerDown: (e: React.PointerEvent, id: string) => void;
    selectionColor?: string;
}

export const LayerPreview = memo(function LayerPreview({
    id,
    onLayerPointerDown,
    selectionColor,
}: LayerPreviewProps) {
    const layer = useStorage((root) => root.layers.get(id));
    if (!layer) return null;

    switch (layer.type) {
        case LayerType.Rectangle:
            return (
                <rect
                    onPointerDown={(e) => onLayerPointerDown(e, id)}
                    style={{ transform: `translate(${layer.x}px, ${layer.y}px)` }}
                    x={0} y={0}
                    width={layer.width}
                    height={layer.height}
                    fill={colorToCss(layer.fill)}
                    stroke={selectionColor ?? "transparent"}
                    strokeWidth={2}
                    rx={8}
                />
            );

        case LayerType.Ellipse:
            return (
                <ellipse
                    onPointerDown={(e) => onLayerPointerDown(e, id)}
                    style={{ transform: `translate(${layer.x}px, ${layer.y}px)` }}
                    cx={layer.width / 2}
                    cy={layer.height / 2}
                    rx={layer.width / 2}
                    ry={layer.height / 2}
                    fill={colorToCss(layer.fill)}
                    stroke={selectionColor ?? "transparent"}
                    strokeWidth={2}
                />
            );

        case LayerType.Note:
            return (
                <foreignObject
                    onPointerDown={(e) => onLayerPointerDown(e, id)}
                    style={{ transform: `translate(${layer.x}px, ${layer.y}px)` }}
                    x={0} y={0}
                    width={layer.width}
                    height={layer.height}
                >
                    <div
                        className="w-full h-full flex items-center justify-center p-3 text-sm font-medium drop-shadow-md"
                        style={{
                            backgroundColor: colorToCss(layer.fill),
                            outline: selectionColor ? `2px solid ${selectionColor}` : "none",
                            borderRadius: 4,
                        }}
                    >
                        <p className="text-[#1a1a1a] break-words text-center">
                            {layer.value ?? "Note"}
                        </p>
                    </div>
                </foreignObject>
            );

        case LayerType.Text:
            return (
                <foreignObject
                    onPointerDown={(e) => onLayerPointerDown(e, id)}
                    style={{ transform: `translate(${layer.x}px, ${layer.y}px)` }}
                    x={0} y={0}
                    width={layer.width}
                    height={layer.height}
                >
                    <div
                        contentEditable
                        suppressContentEditableWarning
                        className="w-full h-full outline-none text-white text-lg font-semibold"
                        style={{
                            outline: selectionColor ? `2px solid ${selectionColor}` : "none",
                        }}
                    >
                        {layer.value ?? "Text"}
                    </div>
                </foreignObject>
            );

        default:
            return null;
    }
});