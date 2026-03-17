import { Loader2 } from "lucide-react";

export function Loading() {
    return (
        <div className="w-full h-full flex items-center justify-center bg-[#0f0f0f]">
            <Loader2 className="w-6 h-6 text-white/30 animate-spin" />
        </div>
    );
}