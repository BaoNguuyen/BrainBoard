import { createClient } from "@liveblocks/client";
import { createRoomContext } from "@liveblocks/react";
import { Layer, Color, Point } from "@/types";

const client = createClient({
    authEndpoint: async (room) => {
        const res = await fetch("/api/liveblocks-auth", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ room }),
        });
        return res.json();
    },
});

type Presence = {
    cursor: Point | null;
    selection: string[];
    pencilDraft: [x: number, y: number, pressure: number][] | null;
    penColor: Color | null;
};

type Storage = {
    layers: any;
    layerIds: any;
};

type UserMeta = {
    id?: string;
    info?: {
        name?: string;
        picture?: string;
    };
};

type RoomEvent = never;

export const {
    suspense: {
        RoomProvider,
        useHistory,
        useCanUndo,
        useCanRedo,
        useMutation,
        useStorage,
        useOthersMapped,
        useSelf,
        useOthers,
    },
} = createRoomContext<Presence, Storage, UserMeta, RoomEvent>(client);