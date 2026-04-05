import { create } from "zustand";

interface MeetingState {
  currentRoom: string | null;
  isConnected: boolean;
  isCameraOn: boolean;
  isMicOn: boolean;
  isScreenSharing: boolean;
  participants: Array<{ identity: string; isSpeaking: boolean }>;
  transcript: Array<{ speaker: string; text: string; timestamp: Date }>;
  summary: { actionItems: string[]; keyPoints: string[]; summary: string } | null;
  isTranscribing: boolean;
  isGeneratingSummary: boolean;

  setCurrentRoom: (room: string | null) => void;
  setConnected: (connected: boolean) => void;
  toggleCamera: () => void;
  toggleMic: () => void;
  toggleScreenShare: () => void;
  setParticipants: (participants: Array<{ identity: string; isSpeaking: boolean }>) => void;
  addTranscriptEntry: (speaker: string, text: string) => void;
  setTranscript: (transcript: Array<{ speaker: string; text: string; timestamp: Date }>) => void;
  setSummary: (summary: { actionItems: string[]; keyPoints: string[]; summary: string } | null) => void;
  setIsTranscribing: (isTranscribing: boolean) => void;
  setIsGeneratingSummary: (isGeneratingSummary: boolean) => void;
  resetMeeting: () => void;
}

export const useMeetingStore = create<MeetingState>((set) => ({
  currentRoom: null,
  isConnected: false,
  isCameraOn: true,
  isMicOn: true,
  isScreenSharing: false,
  participants: [],
  transcript: [],
  summary: null,
  isTranscribing: false,
  isGeneratingSummary: false,

  setCurrentRoom: (room) => set({ currentRoom: room }),
  setConnected: (connected) => set({ isConnected: connected }),
  toggleCamera: () => set((state) => ({ isCameraOn: !state.isCameraOn })),
  toggleMic: () => set((state) => ({ isMicOn: !state.isMicOn })),
  toggleScreenShare: () => set((state) => ({ isScreenSharing: !state.isScreenSharing })),
  setParticipants: (participants) => set({ participants }),
  addTranscriptEntry: (speaker, text) =>
    set((state) => ({
      transcript: [...state.transcript, { speaker, text, timestamp: new Date() }],
    })),
  setTranscript: (transcript) => set({ transcript }),
  setSummary: (summary) => set({ summary }),
  setIsTranscribing: (isTranscribing) => set({ isTranscribing }),
  setIsGeneratingSummary: (isGeneratingSummary) => set({ isGeneratingSummary }),
  resetMeeting: () =>
    set({
      currentRoom: null,
      isConnected: false,
      isCameraOn: true,
      isMicOn: true,
      isScreenSharing: false,
      participants: [],
      transcript: [],
      summary: null,
      isTranscribing: false,
      isGeneratingSummary: false,
    }),
}));
