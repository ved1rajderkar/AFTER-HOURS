import { create } from "zustand";

interface Stroke {
  points: { x: number; y: number }[];
  color: string;
  size: number;
  tool: "pen" | "eraser";
  userId: string;
  timestamp: number;
}

interface RaisedHand {
  userId: string;
  userName: string;
  timestamp: number;
}

interface EmojiReaction {
  id: string;
  emoji: string;
  userId: string;
  timestamp: number;
  x: number;
}

interface MeetingCollabState {
  strokes: Stroke[];
  notes: string;
  raisedHands: RaisedHand[];
  emojiReactions: EmojiReaction[];
  antiFatigue: boolean;
  showCaptions: boolean;
  captions: Array<{ speaker: string; text: string; timestamp: number }>;

  addStroke: (stroke: Stroke) => void;
  clearStrokes: () => void;
  setStrokes: (strokes: Stroke[]) => void;
  setNotes: (notes: string) => void;
  raiseHand: (userId: string, userName: string) => void;
  lowerHand: (userId: string) => void;
  clearHands: () => void;
  addEmojiReaction: (emoji: string, userId: string, x: number) => void;
  removeEmojiReaction: (id: string) => void;
  clearExpiredEmojis: () => void;
  toggleAntiFatigue: () => void;
  toggleCaptions: () => void;
  addCaption: (speaker: string, text: string) => void;
  reset: () => void;
}

export const useMeetingCollabStore = create<MeetingCollabState>((set) => ({
  strokes: [],
  notes: "",
  raisedHands: [],
  emojiReactions: [],
  antiFatigue: false,
  showCaptions: false,
  captions: [],

  addStroke: (stroke) => set((state) => ({ strokes: [...state.strokes, stroke] })),
  clearStrokes: () => set({ strokes: [] }),
  setStrokes: (strokes) => set({ strokes }),
  setNotes: (notes) => set({ notes }),
  raiseHand: (userId, userName) =>
    set((state) => {
      if (state.raisedHands.some((h) => h.userId === userId)) return state;
      return {
        raisedHands: [...state.raisedHands, { userId, userName, timestamp: Date.now() }],
      };
    }),
  lowerHand: (userId) =>
    set((state) => ({
      raisedHands: state.raisedHands.filter((h) => h.userId !== userId),
    })),
  clearHands: () => set({ raisedHands: [] }),
  addEmojiReaction: (emoji, userId, x) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    set((state) => ({
      emojiReactions: [...state.emojiReactions, { id, emoji, userId, timestamp: Date.now(), x }],
    }));
    setTimeout(() => {
      set((state) => ({
        emojiReactions: state.emojiReactions.filter((e) => e.id !== id),
      }));
    }, 3000);
  },
  removeEmojiReaction: (id) =>
    set((state) => ({
      emojiReactions: state.emojiReactions.filter((e) => e.id !== id),
    })),
  clearExpiredEmojis: () => {
    const cutoff = Date.now() - 3000;
    set((state) => ({
      emojiReactions: state.emojiReactions.filter((e) => e.timestamp > cutoff),
    }));
  },
  toggleAntiFatigue: () => set((state) => ({ antiFatigue: !state.antiFatigue })),
  toggleCaptions: () => set((state) => ({ showCaptions: !state.showCaptions })),
  addCaption: (speaker, text) =>
    set((state) => ({
      captions: [...state.captions.slice(-20), { speaker, text, timestamp: Date.now() }],
    })),
  reset: () => set({
    strokes: [],
    notes: "",
    raisedHands: [],
    emojiReactions: [],
    antiFatigue: false,
    showCaptions: false,
    captions: [],
  }),
}));
