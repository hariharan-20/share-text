import { create } from 'zustand';
import { UserAwareness } from '../yjs/provider';

interface EditorState {
    room: string;
    setRoom: (room: string) => void;
    users: UserAwareness[];
    setUsers: (users: UserAwareness[]) => void;
}

export const useEditorStore = create<EditorState>((set) => ({
    room: '',
    setRoom: (room) => set({ room }),
    users: [],
    setUsers: (users) => set({ users }),
}));
