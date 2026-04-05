import { create } from "zustand";
import { io, Socket } from "socket.io-client";

interface Message {
  _id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  content: string;
  createdAt: string;
  type: string;
}

interface ChatState {
  socket: Socket | null;
  socketReady: boolean;
  messages: Message[];
  typingUsers: Set<string>;
  unreadCounts: Record<string, number>;

  initSocket: () => void;
  disconnectSocket: () => void;
  sendMessage: (roomId: string, senderId: string, senderName: string, content: string) => void;
  sendTyping: (roomId: string, userId: string, isTyping: boolean) => void;
  joinRoom: (roomId: string) => void;
  leaveRoom: (roomId: string) => void;
  markRoomRead: (roomId: string) => void;
  clearUnread: (roomId: string) => void;
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

export const useChatStore = create<ChatState>((set, get) => ({
  socket: null,
  socketReady: false,
  messages: [],
  typingUsers: new Set(),
  unreadCounts: {},

  initSocket: () => {
    const existing = get().socket;
    if (existing) return;

    const socket = io(API_URL, {
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 10,
    });

    socket.on("connect", () => {
      console.log("[Chat] Socket connected:", socket.id);
      set({ socketReady: true });
    });

    socket.on("disconnect", () => {
      console.log("[Chat] Socket disconnected");
      set({ socketReady: false });
    });

    socket.on("chat:message", (message: Message) => {
      console.log("[Chat] Received message:", message);
      set((state) => {
        const exists = state.messages.some((m) => m._id === message._id);
        if (exists) return state;
        const newMessages = [...state.messages, message];
        const currentRoom = state.messages.length > 0
          ? state.messages[state.messages.length - 1].roomId
          : null;
        const newUnread = { ...state.unreadCounts };
        if (message.roomId !== currentRoom) {
          newUnread[message.roomId] = (newUnread[message.roomId] || 0) + 1;
        }
        return { messages: newMessages, unreadCounts: newUnread };
      });
    });

    socket.on("chat:typing", ({ userId, isTyping }: { userId: string; isTyping: boolean }) => {
      set((state) => {
        const newTyping = new Set(state.typingUsers);
        if (isTyping) {
          newTyping.add(userId);
        } else {
          newTyping.delete(userId);
        }
        return { typingUsers: newTyping };
      });
    });

    socket.on("chat:user-joined", ({ userId }: { userId: string }) => {
      console.log("[Chat] User joined:", userId);
    });

    socket.on("chat:user-left", ({ userId }: { userId: string }) => {
      console.log("[Chat] User left:", userId);
    });

    set({ socket });
  },

  disconnectSocket: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
    }
    set({ socket: null, socketReady: false, messages: [], typingUsers: new Set(), unreadCounts: {} });
  },

  joinRoom: (roomId: string) => {
    const { socket, socketReady } = get();
    const doJoin = () => {
      if (socket && socket.connected) {
        socket.emit("chat:join", { roomId });
        console.log("[Chat] Joined room:", roomId);
      }
    };

    if (socketReady && socket?.connected) {
      doJoin();
    } else if (socket) {
      socket.on("connect", doJoin);
    }
  },

  leaveRoom: (roomId: string) => {
    const { socket } = get();
    if (socket?.connected) {
      socket.emit("chat:leave", { roomId });
    }
  },

  sendMessage: (roomId: string, senderId: string, senderName: string, content: string) => {
    const { socket } = get();
    if (socket?.connected) {
      socket.emit("chat:message", { roomId, senderId, senderName, content, type: "text" });
      console.log("[Chat] Sent message to", roomId);
    } else {
      console.error("[Chat] Socket not connected, cannot send");
    }
  },

  sendTyping: (roomId: string, userId: string, isTyping: boolean) => {
    const { socket } = get();
    if (socket?.connected) {
      socket.emit("chat:typing", { roomId, userId, isTyping });
    }
  },

  markRoomRead: (roomId: string) => {
    set((state) => {
      const newUnread = { ...state.unreadCounts };
      delete newUnread[roomId];
      return { unreadCounts: newUnread };
    });
  },

  clearUnread: (roomId: string) => {
    set((state) => {
      const newUnread = { ...state.unreadCounts };
      delete newUnread[roomId];
      return { unreadCounts: newUnread };
    });
  },
}));
