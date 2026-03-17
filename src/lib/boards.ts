export type Board = {
    id: string;
    title: string;
    createdAt: number;
    userId: string;
};

// Lưu boards vào localStorage (sau này thay bằng database)
export function getBoards(userId: string): Board[] {
    if (typeof window === "undefined") return [];
    const raw = localStorage.getItem(`boards_${userId}`);
    return raw ? JSON.parse(raw) : [];
}

export function createBoard(userId: string, title: string): Board {
    const board: Board = {
        id: crypto.randomUUID(),
        title,
        createdAt: Date.now(),
        userId,
    };
    const boards = getBoards(userId);
    boards.unshift(board);
    localStorage.setItem(`boards_${userId}`, JSON.stringify(boards));
    return board;
}

export function deleteBoard(userId: string, boardId: string): void {
    const boards = getBoards(userId).filter((b) => b.id !== boardId);
    localStorage.setItem(`boards_${userId}`, JSON.stringify(boards));
}

export function renameBoard(userId: string, boardId: string, title: string): void {
    const boards = getBoards(userId).map((b) =>
        b.id === boardId ? { ...b, title } : b
    );
    localStorage.setItem(`boards_${userId}`, JSON.stringify(boards));
}