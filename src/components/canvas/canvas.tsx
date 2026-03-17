"use client";

import { useCallback, useMemo, useState, useEffect } from "react";
import { nanoid } from "nanoid";
import {
    Camera,
    CanvasMode,
    CanvasState,
    Color,
    LayerType,
    Point,
    Side,
    XYWH,
} from "@/types";
import {
    colorToCss,
    pointerEventToCanvasPoint,
    resizeBounds,
    findIntersectingLayersWithRectangle,
    penPointsToPathLayer,
    getSvgPathFromStroke,
} from "@/lib/utils";
import {
    useHistory,
    useCanUndo,
    useCanRedo,
    useMutation,
    useStorage,
    useOthersMapped,
    useSelf,
} from "@/liveblocks.config";
import { LiveList, LiveMap, LiveObject } from "@liveblocks/client";
import { LayerPreview } from "./layer-preview";
import { SelectionBox } from "./selection-box";
import { Cursors } from "./cursor";
import { Toolbar } from "../toolbar/toolbar";

const MAX_LAYERS = 100;

interface CanvasProps {
    boardId: string;
}

export function Canvas({ boardId }: CanvasProps) {
    const [canvasState, setCanvasState] = useState<CanvasState>({
        mode: CanvasMode.None,
    });
    const [camera, setCamera] = useState<Camera>({ x: 0, y: 0 });
    const [lastColor, setLastColor] = useState<Color>({ r: 252, g: 240, b: 100 });

    const history = useHistory();
    const canUndo = useCanUndo();
    const canRedo = useCanRedo();

    const layerIds = useStorage((root) => root.layerIds);

    // ── Insert layer ──
    const insertLayer = useMutation(
        ({ storage, setMyPresence }, layerType: LayerType, position: Point) => {
            const liveLayers = storage.get("layers");
            const liveLayerIds = storage.get("layerIds");

            if (liveLayers.size >= MAX_LAYERS) return;

            const id = nanoid();
            const layer = new LiveObject({
                type: layerType,
                x: position.x,
                y: position.y,
                width: layerType === LayerType.Note ? 200 : 160,
                height: layerType === LayerType.Note ? 200 : 120,
                fill: lastColor,
                value: layerType === LayerType.Note ? "Note" : layerType === LayerType.Text ? "Text" : undefined,
            });

            liveLayerIds.push(id);
            liveLayers.set(id, layer as any);
            setMyPresence({ selection: [id] }, { addToHistory: true });
            setCanvasState({ mode: CanvasMode.None });
        },
        [lastColor]
    );

    // ── Translate selected layers ──
    const translateSelectedLayers = useMutation(
        ({ storage, self }, point: Point) => {
            if (canvasState.mode !== CanvasMode.Translating) return;

            const offset = {
                x: point.x - canvasState.current.x,
                y: point.y - canvasState.current.y,
            };

            const liveLayers = storage.get("layers");
            for (const id of self.presence.selection) {
                const layer = liveLayers.get(id);
                if (layer) {
                    layer.update({
                        x: layer.get("x") + offset.x,
                        y: layer.get("y") + offset.y,
                    });
                }
            }

            setCanvasState({ mode: CanvasMode.Translating, current: point });
        },
        [canvasState]
    );

    // ── Resize layer ──
    const resizeLayer = useMutation(
        ({ storage, self }, point: Point) => {
            if (canvasState.mode !== CanvasMode.Resizing) return;

            const bounds = resizeBounds(canvasState.initialBounds, canvasState.corner, point);
            const liveLayers = storage.get("layers");

            for (const id of self.presence.selection) {
                const layer = liveLayers.get(id);
                if (layer) layer.update(bounds);
            }
        },
        [canvasState]
    );

    // ── Unselect ──
    const unselectLayers = useMutation(({ setMyPresence }) => {
        setMyPresence({ selection: [] }, { addToHistory: true });
    }, []);

    // ── Selection net ──
    const updateSelectionNet = useMutation(
        ({ storage, setMyPresence }, current: Point, origin: Point) => {
            const layers = storage.get("layers").toImmutable() as Map<string, any>;
            const layerIds = storage.get("layerIds").toImmutable() as string[];

            const ids = findIntersectingLayersWithRectangle(layerIds, layers, origin, current);
            setMyPresence({ selection: ids });
        },
        []
    );

    // ── Start multi-select ──
    const startMultiSelection = useCallback((current: Point, origin: Point) => {
        if (Math.abs(current.x - origin.x) + Math.abs(current.y - origin.y) > 5) {
            setCanvasState({ mode: CanvasMode.SelectionNet, origin, current });
        }
    }, []);

    // ── Pencil ──
    const continueDrawing = useMutation(
        ({ self, setMyPresence }, point: Point, e: React.PointerEvent) => {
            const { pencilDraft } = self.presence;
            if (canvasState.mode !== CanvasMode.Pencil || !pencilDraft) return;

            setMyPresence({
                cursor: point,
                pencilDraft:
                    pencilDraft.length === 1 &&
                        pencilDraft[0][0] === point.x &&
                        pencilDraft[0][1] === point.y
                        ? pencilDraft
                        : [...pencilDraft, [point.x, point.y, e.pressure]],
            });
        },
        [canvasState.mode]
    );

    const insertPath = useMutation(({ storage, self, setMyPresence }) => {
        const liveLayers = storage.get("layers");
        const liveLayerIds = storage.get("layerIds");
        const { pencilDraft } = self.presence;

        if (!pencilDraft || pencilDraft.length < 2 || liveLayers.size >= MAX_LAYERS) {
            setMyPresence({ pencilDraft: null });
            return;
        }

        const id = nanoid();
        const data = penPointsToPathLayer(pencilDraft, lastColor);
        if (!data) return;

        liveLayers.set(id, new LiveObject({ type: LayerType.Path, ...data }) as any);
        liveLayerIds.push(id);
        setMyPresence({ pencilDraft: null });
        setCanvasState({ mode: CanvasMode.Pencil });
    }, [lastColor]);

    // ── Pointer handlers ──
    const onPointerMove = useMutation(
        ({ setMyPresence }, e: React.PointerEvent) => {
            e.preventDefault();
            const current = pointerEventToCanvasPoint(e, camera);

            if (canvasState.mode === CanvasMode.Pressing) {
                startMultiSelection(current, canvasState.origin);
            } else if (canvasState.mode === CanvasMode.SelectionNet) {
                updateSelectionNet(current, canvasState.origin);
            } else if (canvasState.mode === CanvasMode.Translating) {
                translateSelectedLayers(current);
            } else if (canvasState.mode === CanvasMode.Resizing) {
                resizeLayer(current);
            } else if (canvasState.mode === CanvasMode.Pencil) {
                continueDrawing(current, e);
            }

            setMyPresence({ cursor: current });
        },
        [camera, canvasState, translateSelectedLayers, resizeLayer, continueDrawing]
    );

    const onPointerLeave = useMutation(({ setMyPresence }) => {
        setMyPresence({ cursor: null });
    }, []);

    const onPointerDown = useCallback(
        (e: React.PointerEvent) => {
            const point = pointerEventToCanvasPoint(e, camera);

            if (canvasState.mode === CanvasMode.Inserting) return;

            if (canvasState.mode === CanvasMode.Pencil) {
                // handled in startDrawing
                return;
            }

            setCanvasState({ mode: CanvasMode.Pressing, origin: point });
        },
        [camera, canvasState.mode]
    );

    const onPointerUp = useMutation(
        ({ setMyPresence }, e: React.PointerEvent) => {
            const point = pointerEventToCanvasPoint(e, camera);

            if (canvasState.mode === CanvasMode.None || canvasState.mode === CanvasMode.Pressing) {
                unselectLayers();
                setCanvasState({ mode: CanvasMode.None });
            } else if (canvasState.mode === CanvasMode.Pencil) {
                insertPath();
            } else if (canvasState.mode === CanvasMode.Inserting) {
                insertLayer(canvasState.layerType, point);
            } else {
                setCanvasState({ mode: CanvasMode.None });
            }

            history.resume();
        },
        [camera, canvasState, history, insertLayer, insertPath, unselectLayers]
    );

    // ── Layer pointer down ──
    const onLayerPointerDown = useMutation(
        ({ self, setMyPresence }, e: React.PointerEvent, layerId: string) => {
            if (canvasState.mode === CanvasMode.Pencil || canvasState.mode === CanvasMode.Inserting) return;

            history.pause();
            e.stopPropagation();

            const point = pointerEventToCanvasPoint(e, camera);

            if (!self.presence.selection.includes(layerId)) {
                setMyPresence({ selection: [layerId] }, { addToHistory: true });
            }

            setCanvasState({ mode: CanvasMode.Translating, current: point });
        },
        [canvasState.mode, camera, history]
    );

    // ── Resize handle ──
    const onResizeHandlePointerDown = useCallback(
        (corner: Side, initialBounds: XYWH) => {
            history.pause();
            setCanvasState({ mode: CanvasMode.Resizing, initialBounds, corner });
        },
        [history]
    );

    // ── Wheel (pan) ──
    const onWheel = useCallback((e: React.WheelEvent) => {
        setCamera((cam) => ({ x: cam.x - e.deltaX, y: cam.y - e.deltaY }));
    }, []);

    // ── Keyboard shortcuts ──
    useEffect(() => {
        function onKeyDown(e: KeyboardEvent) {
            if ((e.metaKey || e.ctrlKey) && e.key === "z") {
                if (e.shiftKey) canRedo && history.redo();
                else canUndo && history.undo();
            }
        }
        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [history, canUndo, canRedo]);

    // ── Selection color per user ──
    const selectionColors = useOthersMapped((other) => other.presence.selection);

    const layerIdsToColorSelection = useMemo(() => {
        const map: Record<string, string> = {};
        const COLORS = ["#DC2626", "#D97706", "#059669", "#7C3AED", "#DB2777"];

        selectionColors.forEach(([connectionId, selection]) => {
            for (const id of selection ?? []) {
                map[id] = COLORS[connectionId % COLORS.length];
            }
        });

        return map;
    }, [selectionColors]);

    return (
        <main className="w-full h-full relative bg-[#0f0f0f] touch-none overflow-hidden">
            <Toolbar
                canvasState={canvasState}
                setCanvasState={setCanvasState}
                canUndo={canUndo}
                canRedo={canRedo}
                undo={history.undo}
                redo={history.redo}
            />

            <svg
                className="w-full h-full"
                onPointerMove={onPointerMove}
                onPointerLeave={onPointerLeave}
                onPointerDown={onPointerDown}
                onPointerUp={onPointerUp}
                onWheel={onWheel}
            >
                {/* dot grid */}
                <defs>
                    <pattern id="dot" x="0" y="0" width="28" height="28" patternUnits="userSpaceOnUse"
                        patternTransform={`translate(${camera.x}, ${camera.y})`}>
                        <circle cx="1" cy="1" r="1" fill="rgba(255,255,255,0.08)" />
                    </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#dot)" />

                <g style={{ transform: `translate(${camera.x}px, ${camera.y}px)` }}>
                    {(layerIds as string[])?.map((id: string) => (
                        <LayerPreview
                            key={id}
                            id={id}
                            onLayerPointerDown={onLayerPointerDown}
                            selectionColor={layerIdsToColorSelection[id]}
                        />
                    ))}

                    <SelectionBox onResizeHandlePointerDown={onResizeHandlePointerDown} />
                    <Cursors />
                </g>
            </svg>
        </main>
    );
}