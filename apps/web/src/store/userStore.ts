import { create } from "zustand";

interface UserState {
  userId: string;
  userName: string;
  setUserName: (name: string) => void;
  getDmRoomId: (otherId: string) => string;
}

function getOrCreateUserId(): string {
  let id = localStorage.getItem("meetin_userId");
  if (!id) {
    id = `user-${Math.random().toString(36).slice(2, 12)}`;
    localStorage.setItem("meetin_userId", id);
  }
  return id;
}

function getStoredName(): string {
  return localStorage.getItem("meetin_userName") || "";
}

export const useUserStore = create<UserState>((set, get) => ({
  userId: getOrCreateUserId(),
  userName: getStoredName(),
  setUserName: (name: string) => {
    localStorage.setItem("meetin_userName", name);
    set({ userName: name });
  },
  getDmRoomId: (otherId: string) => {
    const { userId } = get();
    return [userId, otherId].sort().join("-dm-");
  },
}));
