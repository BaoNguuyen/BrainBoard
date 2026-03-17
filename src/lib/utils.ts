import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { Color } from "@/types";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function colorToCss(color: Color) {
    return `#${color.r.toString(16).padStart(2, "0")}${color.g.toString(16).padStart(2, "0")}${color.b.toString(16).padStart(2, "0")}`;
}

export function getContrastingTextColor(color: Color) {
    const luminance = 0.299 * color.r + 0.587 * color.g + 0.114 * color.b;
    return luminance > 182 ? "#000000" : "#ffffff";
}

export function penPointsToPathLayer(
    points: number[][],
    color: Color
) {
    if (points.length < 2) return null;

    let left = Number.POSITIVE_INFINITY;
    let top = Number.POSITIVE_INFINITY;
    let right = Number.NEGATIVE_INFINITY;
    let bottom = Number.NEGATIVE_INFINITY;

    for (const [x, y] of points) {
        left = Math.min(left, x);
        top = Math.min(top, y);
        right = Math.max(right, x);
        bottom = Math.max(bottom, y);
    }

    return {
        x: left,
        y: top,
        width: right - left,
        height: bottom - top,
        fill: color,
        points: points.map(([x, y, pressure]) => [x - left, y - top, pressure]),
    };
}

export function getSvgPathFromStroke(stroke: number[][]) {
    if (!stroke.length) return "";

    const d = stroke.reduce(
        (acc, [x0, y0], i, arr) => {
            const [x1, y1] = arr[(i + 1) % arr.length];
            acc.push(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
            return acc;
        },
        ["M", ...stroke[0], "Q"]
    );

    d.push("Z");
    return d.join(" ");
}

export function pointerEventToCanvasPoint(
    e: React.PointerEvent,
    camera: { x: number; y: number }
) {
    return {
        x: Math.round(e.clientX) - camera.x,
        y: Math.round(e.clientY) - camera.y,
    };
}

export function resizeBounds(
    bounds: { x: number; y: number; width: number; height: number },
    corner: number,
    point: { x: number; y: number }
) {
    const result = { ...bounds };

    // Side.Left = 4, Side.Right = 8, Side.Top = 1, Side.Bottom = 2
    if ((corner & 4) === 4) {
        result.x = Math.min(point.x, bounds.x + bounds.width);
        result.width = Math.abs(bounds.x + bounds.width - point.x);
    }
    if ((corner & 8) === 8) {
        result.x = Math.min(point.x, bounds.x);
        result.width = Math.abs(point.x - bounds.x);
    }
    if ((corner & 1) === 1) {
        result.y = Math.min(point.y, bounds.y + bounds.height);
        result.height = Math.abs(bounds.y + bounds.height - point.y);
    }
    if ((corner & 2) === 2) {
        result.y = Math.min(point.y, bounds.y);
        result.height = Math.abs(point.y - bounds.y);
    }

    return result;
}

export function findIntersectingLayersWithRectangle(
    layerIds: string[],
    layers: Map<string, any>,
    a: { x: number; y: number },
    b: { x: number; y: number }
) {
    const rect = {
        x: Math.min(a.x, b.x),
        y: Math.min(a.y, b.y),
        width: Math.abs(a.x - b.x),
        height: Math.abs(a.y - b.y),
    };

    return layerIds.filter((id) => {
        const layer = layers.get(id);
        if (!layer) return false;
        return !(
            layer.x + layer.width < rect.x ||
            layer.x > rect.x + rect.width ||
            layer.y + layer.height < rect.y ||
            layer.y > rect.y + rect.height
        );
    });
}