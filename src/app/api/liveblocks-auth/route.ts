import { auth, currentUser } from "@clerk/nextjs/server";
import { liveblocks } from "@/lib/liveblocks";
import { NextRequest } from "next/server";

export async function POST(req: NextRequest) {
    const { userId } = await auth();
    if (!userId) {
        return new Response("Unauthorized", { status: 401 });
    }

    const user = await currentUser();

    const { room } = await req.json();

    const session = liveblocks.prepareSession(userId, {
        userInfo: {
            name: user?.firstName ?? "Anonymous",
            picture: user?.imageUrl ?? "",
        },
    });

    session.allow(room, session.FULL_ACCESS);

    const { status, body } = await session.authorize();

    return new Response(body, { status });
}