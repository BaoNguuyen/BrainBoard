import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Room } from "./_components/room";
import { Canvas } from "@/components/canvas/canvas";
import { Loading } from "./_components/loading";

interface BoardPageProps {
    params: Promise<{
        boardId: string;
    }>;
}

export default async function BoardPage({ params }: BoardPageProps) {
    const { userId } = await auth();
    if (!userId) redirect("/sign-in");

    const { boardId } = await params;

    return (
        <div className="w-full h-screen bg-[#0f0f0f]">
            <Room roomId={boardId} fallback={<Loading />}>
                <Suspense fallback={<Loading />}>
                    <Canvas boardId={boardId} />
                </Suspense>
            </Room>
        </div>
    );
}