import { create } from "zustand";

interface Channel {
  _id: string;
  name: string;
  description?: string;
  type: "public" | "private";
  createdBy: string;
  members: string[];
  createdAt: string;
  updatedAt: string;
}

interface Note {
  _id: string;
  title: string;
  content: string;
  yjsDocId: string;
  meetingId?: string;
  channelId?: string;
  createdBy: string;
  collaborators: string[];
  createdAt: string;
  updatedAt: string;
}

interface CollaborationState {
  channels: Channel[];
  activeChannel: string | null;
  notes: Note[];
  activeNote: string | null;
  isLoading: boolean;

  setChannels: (channels: Channel[]) => void;
  setActiveChannel: (channelId: string | null) => void;
  addChannel: (channel: Channel) => void;
  removeChannel: (channelId: string) => void;
  setNotes: (notes: Note[]) => void;
  setActiveNote: (noteId: string | null) => void;
  addNote: (note: Note) => void;
  updateNote: (noteId: string, updates: Partial<Note>) => void;
  removeNote: (noteId: string) => void;
  setLoading: (isLoading: boolean) => void;
}

export const useCollabStore = create<CollaborationState>((set) => ({
  channels: [],
  activeChannel: null,
  notes: [],
  activeNote: null,
  isLoading: false,

  setChannels: (channels) => set({ channels }),
  setActiveChannel: (channelId) => set({ activeChannel: channelId }),
  addChannel: (channel) => set((state) => ({ channels: [...state.channels, channel] })),
  removeChannel: (channelId) =>
    set((state) => ({
      channels: state.channels.filter((c) => c._id !== channelId),
      activeChannel: state.activeChannel === channelId ? null : state.activeChannel,
    })),
  setNotes: (notes) => set({ notes }),
  setActiveNote: (noteId) => set({ activeNote: noteId }),
  addNote: (note) => set((state) => ({ notes: [...state.notes, note] })),
  updateNote: (noteId, updates) =>
    set((state) => ({
      notes: state.notes.map((n) =>
        n._id === noteId ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n
      ),
    })),
  removeNote: (noteId) =>
    set((state) => ({
      notes: state.notes.filter((n) => n._id !== noteId),
      activeNote: state.activeNote === noteId ? null : state.activeNote,
    })),
  setLoading: (isLoading) => set({ isLoading }),
}));
