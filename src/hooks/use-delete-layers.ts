
import { useMutation, useHistory } from "../liveblocks.config";

export function useDeleteLayers() {
    const history = useHistory();

    return useMutation(
        ({ storage, setMyPresence }, ids: string[]) => {
            const liveLayers = storage.get("layers");
            const liveLayerIds = storage.get("layerIds");

            for (const id of ids) {
                liveLayers.delete(id);
                const idx = liveLayerIds.indexOf(id);
                if (idx !== -1) liveLayerIds.delete(idx);
            }

            setMyPresence({ selection: [] }, { addToHistory: true });
        },
        [history]
    );
}