import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  LiveKitRoom,
  useTracks,
  useLocalParticipant,
  useConnectionState,
  useParticipants,
  RoomAudioRenderer,
} from "@livekit/components-react";
import "@livekit/components-styles";
import { Track, ConnectionState, Participant } from "livekit-client";
import { io, Socket } from "socket.io-client";
import {
  Mic,
  MicOff,
  Video as VideoIcon,
  VideoOff,
  Monitor,
  MonitorOff,
  MessageSquare,
  X,
  Sparkles,
  Users,
  PhoneOff,
  Hand,
  Settings,
  Zap,
  Pencil,
  Eraser,
  Headphones,
  HeadphoneOff,
  Maximize2,
  Smile,
  Volume2,
  VolumeX,
  Captions,
  Eye,
  Phone,
  PhoneIncoming,
  PhoneMissed,
  Edit3,
  Check,
  ChevronDown,
  ChevronRight,
  User,
} from "lucide-react";
import { useMeetingStore } from "../store/meetingStore";
import { useMeetingCollabStore } from "../store/meetingCollabStore";
import { useChatStore } from "../store/chatStore";
import { useUserStore } from "../store/userStore";
import { useAuthStore } from "../store/authStore";
import ChatPanel from "../components/ChatPanel";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

type FocusMode = "default" | "deep" | "collab";
type SidebarTab = "chat" | "notes" | "collab" | "people" | "dm";

const SOUNDS = [
  { id: "clap", label: "👏 Clap", url: "https://www.soundjay.com/human/sounds/applause-01.mp3" },
  { id: "laugh", label: "😂 Laugh", url: "https://www.soundjay.com/human/sounds/laughter-1.mp3" },
  { id: "drumroll", label: "🥁 Drumroll", url: "https://www.soundjay.com/misc/sounds/drum-roll-01.mp3" },
  { id: "ding", label: "🔔 Ding", url: "https://www.soundjay.com/transportation/sounds/bell-ringing-01.mp3" },
  { id: "cheer", label: "🎉 Cheer", url: "https://www.soundjay.com/human/sounds/cheering-and-clapping.mp3" },
  { id: "wow", label: "😮 Wow", url: "https://www.soundjay.com/human/sounds/wow.mp3" },
];

const EMOJIS = ["👍", "❤️", "😂", "🎉", "🔥", "👏", "💯", "🚀", "✨", "😮"];

interface DMMessage {
  _id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  content: string;
  createdAt: string;
  type: string;
}

function SpeakingWaveform({ bars = 5 }: { bars?: number }) {
  return (
    <div className="flex items-center gap-0.5 h-4">
      {Array.from({ length: bars }).map((_, i) => (
        <div
          key={i}
          className="w-0.5 rounded-full bg-[#7C5CFF]"
          style={{
            animation: `waveform 0.8s ease-in-out infinite`,
            animationDelay: `${i * 0.1}s`,
          }}
        />
      ))}
    </div>
  );
}

function VideoTile({ participant, deepWork }: { participant: Participant; deepWork: boolean }) {
  const tracks = useTracks();
  const videoTrack = tracks.find(
    (t) => t.participant.identity === participant.identity && t.source === Track.Source.Camera
  );
  const screenTrack = tracks.find(
    (t) => t.participant.identity === participant.identity && t.source === Track.Source.ScreenShare
  );
  const isLocal = participant.isLocal;
  const isSpeaking = participant.isSpeaking;
  const isMicEnabled = participant.isMicrophoneEnabled;

  return (
    <div
      className={`relative flex aspect-video min-h-[200px] flex-col items-center justify-center overflow-hidden rounded-2xl transition-all duration-500 group ${
        isSpeaking
          ? "border-2 border-[#7C5CFF]/60 shadow-lg shadow-[#7C5CFF]/10 animate-speak-pulse"
          : "border border-white/[0.06]"
      } bg-[#111827]`}
    >
      {screenTrack ? (
        <video
          ref={(el) => {
            if (el && screenTrack.publication.track) {
              screenTrack.publication.track.attach(el);
            }
          }}
          className="h-full w-full object-contain"
          autoPlay
          muted
          playsInline
        />
      ) : videoTrack ? (
        <video
          ref={(el) => {
            if (el && videoTrack.publication.track) {
              videoTrack.publication.track.attach(el);
            }
          }}
          className={`h-full w-full object-cover transition-all duration-500 ${deepWork ? "brightness-75" : ""}`}
          autoPlay
          muted={isLocal}
          playsInline
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-[#111827]">
          <div className="relative">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/[0.04] text-2xl font-semibold text-white/30">
              {participant.identity.slice(0, 2).toUpperCase()}
            </div>
            {isSpeaking && (
              <div className="absolute inset-0 rounded-full animate-ping bg-[#7C5CFF]/20" />
            )}
          </div>
        </div>
      )}

      {/* Name bar */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-white">
            {isLocal ? "You" : participant.identity}
          </span>
          {isMicEnabled ? (
            <Mic className="h-3.5 w-3.5 text-white/30" />
          ) : (
            <MicOff className="h-3.5 w-3.5 text-rose-400" />
          )}
          {isSpeaking && <SpeakingWaveform />}
        </div>
      </div>

      {isLocal && (
        <div className="absolute left-3 top-3 mono rounded-md bg-[#7C5CFF]/20 px-2 py-0.5 text-[10px] font-medium text-[#7C5CFF] uppercase tracking-wider">
          You
        </div>
      )}

      {screenTrack && (
        <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-md bg-green-500/20 px-2 py-0.5 text-[10px] font-medium text-green-400 uppercase tracking-wider">
          <Monitor className="h-3 w-3" />
          Screen Share
        </div>
      )}
    </div>
  );
}

function FloatingControls({ deepWork }: { deepWork: boolean }) {
  const { localParticipant } = useLocalParticipant();
  const { isCameraOn, isMicOn, isScreenSharing, toggleCamera, toggleMic, toggleScreenShare } = useMeetingStore();
  const [showMore, setShowMore] = useState(false);
  const [showSoundboard, setShowSoundboard] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const { roomName } = useParams<{ roomName: string }>();

  useEffect(() => {
    const s = (window as any).__meetingSocket;
    if (s) socketRef.current = s;
  }, []);

  const handleMicToggle = async () => {
    await localParticipant.setMicrophoneEnabled(!isMicOn);
    toggleMic();
  };

  const handleCameraToggle = async () => {
    await localParticipant.setCameraEnabled(!isCameraOn);
    toggleCamera();
  };

  const handleScreenShare = async () => {
    try {
      await localParticipant.setScreenShareEnabled(!isScreenSharing);
      toggleScreenShare();
    } catch (err) {
      console.error("Screen share failed:", err);
    }
  };

  const playSound = (soundId: string) => {
    const sound = SOUNDS.find((s) => s.id === soundId);
    if (sound) {
      const audio = new Audio(sound.url);
      audio.volume = 0.3;
      audio.play().catch(() => {});
    }
    if (socketRef.current && roomName) {
      socketRef.current.emit("soundboard:play", { roomId: roomName, sound: soundId, userId: "local" });
    }
    setShowSoundboard(false);
  };

  const btn = (active: boolean, danger: boolean) =>
    `flex h-12 w-12 items-center justify-center rounded-xl transition-all duration-300 ${
      danger
        ? "bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 hover:scale-105"
        : active
        ? "bg-[#7C5CFF]/15 text-[#7C5CFF] hover:bg-[#7C5CFF]/25 hover:scale-105"
        : "bg-white/[0.06] text-white/40 hover:bg-white/[0.1] hover:text-white/70 hover:scale-105"
    }`;

  return (
    <div className="flex items-center gap-2">
      <button onClick={handleMicToggle} className={btn(isMicOn, !isMicOn)} title={isMicOn ? "Mute" : "Unmute"}>
        {isMicOn ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
      </button>
      <button onClick={handleCameraToggle} className={btn(isCameraOn, !isCameraOn)} title={isCameraOn ? "Stop video" : "Start video"}>
        {isCameraOn ? <VideoIcon className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
      </button>
      <button onClick={handleScreenShare} className={btn(isScreenSharing, false)} title={isScreenSharing ? "Stop sharing" : "Share screen"}>
        {isScreenSharing ? <MonitorOff className="h-5 w-5" /> : <Monitor className="h-5 w-5" />}
      </button>
      <button onClick={() => setShowSoundboard(!showSoundboard)} className={btn(showSoundboard, false)} title="Soundboard">
        {showSoundboard ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
      </button>
      <div className="relative">
        <button onClick={() => setShowMore(!showMore)} className={btn(false, false)} title="More">
          <MoreIcon />
        </button>
        {showMore && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setShowMore(false)} />
            <div className="absolute bottom-16 left-1/2 z-20 -translate-x-1/2 rounded-xl border border-white/[0.06] bg-[#08080a]/95 backdrop-blur-xl p-1.5 shadow-2xl">
              <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-white/40 hover:bg-white/[0.06] hover:text-white/70">
                <Settings className="h-4 w-4" />
                <span className="mono text-[11px]">SETTINGS</span>
              </button>
            </div>
          </>
        )}
      </div>

      {showSoundboard && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-30 rounded-2xl border border-white/[0.06] bg-[#08080a]/95 backdrop-blur-xl p-3 shadow-2xl">
          <div className="grid grid-cols-3 gap-2">
            {SOUNDS.map((s) => (
              <button
                key={s.id}
                onClick={() => playSound(s.id)}
                className="rounded-lg bg-white/[0.04] px-3 py-2 text-xs text-white/40 hover:bg-white/[0.08] hover:text-white/70 transition-all hover:scale-105"
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function MoreIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /><circle cx="5" cy="12" r="1" />
    </svg>
  );
}

function DMChatPanel({ targetId, targetName, onBack }: { targetId: string; targetName: string; onBack: () => void }) {
  const [messages, setMessages] = useState<DMMessage[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const socketRef = useRef<Socket | null>(null);
  const { userId, userName } = useUserStore();

  useEffect(() => {
    const s = (window as any).__meetingSocket;
    if (s) socketRef.current = s;
  }, []);

  useEffect(() => {
    if (!socketRef.current) return;
    const s = socketRef.current;
    s.emit("dm:join", { fromId: userId, toId: targetId, fromName: userName, toName: targetName });
    s.on("dm:message", (msg: DMMessage) => {
      const dmRoomId = [userId, targetId].sort().join("-dm-");
      if (msg.roomId === dmRoomId) setMessages((prev) => [...prev, msg]);
    });
    return () => {
      s.emit("dm:leave", { dmRoomId: [userId, targetId].sort().join("-dm-") });
      s.off("dm:message");
    };
  }, [targetId, targetName, userId, userName]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim() || !socketRef.current) return;
    socketRef.current.emit("dm:message", { fromId: userId, toId: targetId, fromName: userName, toName: targetName, content: input.trim() });
    setInput("");
  };

  const handleTypingInput = (value: string) => {
    setInput(value);
    if (!isTyping && value.length > 0) {
      setIsTyping(true);
      const dmRoomId = [userId, targetId].sort().join("-dm-");
      socketRef.current?.emit("dm:typing", { dmRoomId, userId, isTyping: true });
    }
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      const dmRoomId = [userId, targetId].sort().join("-dm-");
      socketRef.current?.emit("dm:typing", { dmRoomId, userId, isTyping: false });
    }, 2000);
  };

  return (
    <div className="flex h-full flex-col bg-[#08080a]">
      <div className="border-b border-white/[0.06] px-4 py-3">
        <div className="flex items-center gap-2">
          <button onClick={onBack} className="text-white/30 hover:text-white/60 transition-colors"><ChevronRight className="h-4 w-4 rotate-180" /></button>
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#7C5CFF]/15 text-[10px] font-medium text-[#7C5CFF]">{targetName.slice(0, 2).toUpperCase()}</div>
          <h3 className="text-sm font-semibold text-white tracking-tight">{targetName}</h3>
          <span className="mono text-[9px] text-white/15 uppercase tracking-wider">DM</span>
        </div>
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto px-4 py-3">
        {messages.length === 0 && <p className="text-center text-sm text-white/15 mt-8">Start a conversation with {targetName}</p>}
        {messages.map((msg) => {
          const isOwn = msg.senderId === userId;
          return (
            <div key={msg._id} className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] rounded-xl px-3.5 py-2.5 ${isOwn ? "bg-[#7C5CFF]/15 text-[#e0e0e0] border border-[#7C5CFF]/10" : "bg-white/[0.04] text-[#ccc] border border-white/[0.06]"}`}>
                <p className="text-sm leading-relaxed">{msg.content}</p>
                <p className={`mt-1.5 mono text-[9px] tracking-wider ${isOwn ? "text-[#7C5CFF]/40" : "text-white/20"}`}>
                  {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>
      <div className="border-t border-white/[0.06] p-3">
        <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex gap-2">
          <input type="text" value={input} onChange={(e) => handleTypingInput(e.target.value)} placeholder={`Message ${targetName}...`} className="flex-1 rounded-xl border border-white/[0.06] bg-white/[0.04] px-4 py-2.5 text-sm text-white placeholder-white/15 focus:border-[#7C5CFF]/40 focus:outline-none transition-all" />
          <button type="submit" disabled={!input.trim()} className="rounded-xl bg-[#7C5CFF]/20 px-3.5 py-2.5 text-[#7C5CFF] transition-all hover:bg-[#7C5CFF]/30 disabled:opacity-30 disabled:cursor-not-allowed">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
          </button>
        </form>
      </div>
    </div>
  );
}

function IncomingCallModal({ fromName, fromId, onAccept, onDecline }: { fromName: string; fromId: string; onAccept: () => void; onDecline: () => void }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="rounded-2xl border border-white/[0.06] bg-[#08080a]/95 backdrop-blur-xl p-8 text-center shadow-2xl max-w-sm animate-fade-slide-up">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#7C5CFF]/15">
          <PhoneIncoming className="h-8 w-8 text-[#7C5CFF] animate-pulse" />
        </div>
        <h3 className="text-lg font-semibold text-white mb-1">Incoming Call</h3>
        <p className="text-white/40 text-sm mb-6">{fromName} is calling you</p>
        <div className="flex items-center justify-center gap-4">
          <button onClick={onDecline} className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/15 text-rose-400 hover:bg-rose-500/25 transition-colors"><PhoneMissed className="h-5 w-5" /></button>
          <button onClick={onAccept} className="flex h-12 w-12 items-center justify-center rounded-full bg-green-500/15 text-green-400 hover:bg-green-500/25 transition-colors animate-pulse"><Phone className="h-5 w-5" /></button>
        </div>
      </div>
    </div>
  );
}

function VideoGrid({ deepWork }: { deepWork: boolean }) {
  const participants = useParticipants();
  const { localParticipant } = useLocalParticipant();
  const allParticipants = [localParticipant, ...participants.filter((p) => p.sid !== localParticipant.sid)];

  if (allParticipants.length === 1) {
    return (
      <div className="flex w-full items-center justify-center">
        <div className="w-full max-w-3xl"><VideoTile participant={allParticipants[0]} deepWork={deepWork} /></div>
      </div>
    );
  }

  if (allParticipants.length === 2) {
    return (
      <div className="grid w-full grid-cols-2 gap-3">
        {allParticipants.map((p) => <VideoTile key={p.sid} participant={p} deepWork={deepWork} />)}
      </div>
    );
  }

  const cols = allParticipants.length <= 4 ? 2 : allParticipants.length <= 9 ? 3 : 4;
  return (
    <div className="grid w-full gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
      {allParticipants.map((p) => <VideoTile key={p.sid} participant={p} deepWork={deepWork} />)}
    </div>
  );
}

function EmojiRain() {
  const { emojiReactions } = useMeetingCollabStore();
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {emojiReactions.map((reaction) => (
        <div key={reaction.id} className="absolute text-3xl" style={{ left: `${reaction.x}%`, bottom: "0", animation: "float-up 2.5s ease-out forwards" }}>
          {reaction.emoji}
        </div>
      ))}
    </div>
  );
}

function Scratchpad({ roomId }: { roomId: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState("#e5e5e5");
  const [brushSize, setBrushSize] = useState(3);
  const [tool, setTool] = useState<"pen" | "eraser">("pen");
  const lastPos = useRef<{ x: number; y: number } | null>(null);
  const currentStroke = useRef<{ x: number; y: number }[]>([]);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    const s = (window as any).__meetingSocket;
    if (s) socketRef.current = s;
  }, []);

  useEffect(() => {
    if (!socketRef.current || !roomId) return;
    const s = socketRef.current;
    s.on("scratchpad:stroke", (stroke: any) => drawRemoteStroke(stroke));
    s.on("scratchpad:clear", () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    });
    return () => { s.off("scratchpad:stroke"); s.off("scratchpad:clear"); };
  }, [roomId]);

  const drawRemoteStroke = (stroke: any) => {
    const canvas = canvasRef.current;
    if (!canvas || stroke.points.length < 2) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    ctx.beginPath();
    ctx.moveTo(stroke.points[0].x * dpr, stroke.points[0].y * dpr);
    for (let i = 1; i < stroke.points.length; i++) {
      ctx.lineTo(stroke.points[i].x * dpr, stroke.points[i].y * dpr);
    }
    ctx.strokeStyle = stroke.tool === "eraser" ? "#0B0F19" : stroke.color;
    ctx.lineWidth = (stroke.tool === "eraser" ? stroke.size * 4 : stroke.size) * dpr;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  };

  const getCtx = useCallback(() => canvasRef.current?.getContext("2d") ?? null, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = window.devicePixelRatio || 1;
      const rect = parent.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      const ctx = canvas.getContext("2d");
      if (ctx) { ctx.scale(dpr, dpr); ctx.lineCap = "round"; ctx.lineJoin = "round"; }
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  const getPos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    if ("touches" in e) return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top };
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    setIsDrawing(true);
    const pos = getPos(e);
    lastPos.current = pos;
    currentStroke.current = [pos];
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (!isDrawing || !lastPos.current) return;
    const ctx = getCtx();
    if (!ctx) return;
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.strokeStyle = tool === "eraser" ? "#0B0F19" : color;
    ctx.lineWidth = tool === "eraser" ? brushSize * 4 : brushSize;
    ctx.stroke();
    currentStroke.current.push(pos);
    lastPos.current = pos;
  };

  const stopDraw = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const points = currentStroke.current;
    currentStroke.current = [];
    if (points.length < 2) return;
    const stroke = { points, color, size: brushSize, tool, userId: "local", timestamp: Date.now() };
    if (socketRef.current && roomId) socketRef.current.emit("scratchpad:stroke", { roomId, stroke });
    lastPos.current = null;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (socketRef.current && roomId) socketRef.current.emit("scratchpad:clear", { roomId });
  };

  const colors = ["#e5e5e5", "#7C5CFF", "#22c55e", "#D9F99D", "#ef4444", "#ec4899", "#06b6d4"];

  return (
    <div className="flex h-full flex-col bg-[#08080a]">
      <div className="border-b border-white/[0.06] px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2"><Pencil className="h-4 w-4 text-white/30" /><h3 className="text-sm font-semibold text-white tracking-tight">Scratchpad</h3></div>
          <button onClick={clearCanvas} className="mono text-[10px] text-white/20 hover:text-white/60 uppercase tracking-wider transition-colors">Clear</button>
        </div>
      </div>
      <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-2">
        <button onClick={() => setTool("pen")} className={`flex h-8 w-8 items-center justify-center rounded-md transition ${tool === "pen" ? "bg-[#7C5CFF]/15 text-[#7C5CFF]" : "text-white/20 hover:text-white/50"}`}><Pencil className="h-4 w-4" /></button>
        <button onClick={() => setTool("eraser")} className={`flex h-8 w-8 items-center justify-center rounded-md transition ${tool === "eraser" ? "bg-[#7C5CFF]/15 text-[#7C5CFF]" : "text-white/20 hover:text-white/50"}`}><Eraser className="h-4 w-4" /></button>
        <div className="h-5 w-px bg-white/[0.08]" />
        <div className="flex items-center gap-1">
          {colors.map((c) => (
            <button key={c} onClick={() => setColor(c)} className={`h-5 w-5 rounded-full transition-all ${color === c ? "ring-2 ring-[#7C5CFF] ring-offset-1 ring-offset-[#0B0F19] scale-110" : "opacity-50 hover:opacity-100"}`} style={{ backgroundColor: c }} />
          ))}
        </div>
        <div className="h-5 w-px bg-white/[0.08]" />
        <input type="range" min="1" max="12" value={brushSize} onChange={(e) => setBrushSize(Number(e.target.value))} className="w-16 accent-[#7C5CFF]" />
      </div>
      <div className="flex-1 overflow-hidden scratchpad">
        <canvas ref={canvasRef} className="h-full w-full cursor-crosshair touch-none" onMouseDown={startDraw} onMouseMove={draw} onMouseUp={stopDraw} onMouseLeave={stopDraw} onTouchStart={startDraw} onTouchMove={draw} onTouchEnd={stopDraw} />
      </div>
    </div>
  );
}

function SharedNotes({ roomId }: { roomId: string }) {
  const { notes, setNotes } = useMeetingCollabStore();
  const [localContent, setLocalContent] = useState(notes);
  const [isSaving, setIsSaving] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const s = (window as any).__meetingSocket;
    if (s) socketRef.current = s;
  }, []);

  useEffect(() => {
    if (!socketRef.current || !roomId) return;
    const s = socketRef.current;
    s.on("notes:sync", (data: { content: string }) => { setLocalContent(data.content); setNotes(data.content); });
    return () => { s.off("notes:sync"); };
  }, [roomId]);

  useEffect(() => { setLocalContent(notes); }, [notes]);

  const handleChange = (value: string) => {
    setLocalContent(value);
    setNotes(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (socketRef.current && roomId) socketRef.current.emit("notes:sync", { roomId, content: value, userId: "local" });
    }, 150);
  };

  const saveNotes = async () => {
    if (!localContent.trim()) return;
    setIsSaving(true);
    try {
      await fetch(`${API_URL}/api/notes`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: `Notes - ${roomId}`, content: localContent, meetingId: roomId }) });
    } catch (err) { console.error("Failed to save notes:", err); }
    setIsSaving(false);
  };

  const generateSummary = async () => {
    const transcript = useMeetingStore.getState().transcript;
    const text = transcript.map((t) => `${t.speaker}: ${t.text}`).join("\n");
    if (!text) return;
    useMeetingStore.getState().setIsGeneratingSummary(true);
    try {
      const res = await fetch(`${API_URL}/api/ai/summarize`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ transcript: text, roomName: roomId }) });
      if (res.ok) { const data = await res.json(); useMeetingStore.getState().setSummary(data); }
    } catch (err) { console.error("Failed to generate summary:", err); }
    useMeetingStore.getState().setIsGeneratingSummary(false);
  };

  return (
    <div className="flex h-full flex-col bg-[#08080a]">
      <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3">
        <div className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-white/20" /><h3 className="text-sm font-semibold tracking-tight">Shared Notes</h3><span className="mono text-[9px] text-[#D9F99D]/60 bg-[#D9F99D]/10 px-1.5 py-0.5 rounded uppercase tracking-wider">Live</span></div>
        <div className="flex items-center gap-2">
          <button onClick={generateSummary} disabled={useMeetingStore.getState().isGeneratingSummary} className="flex items-center gap-1 rounded-md bg-[#7C5CFF]/15 px-2.5 py-1 text-[10px] font-medium text-[#7C5CFF] uppercase tracking-wider transition hover:bg-[#7C5CFF]/25 disabled:opacity-50"><Zap className="h-3 w-3" />AI</button>
          <button onClick={saveNotes} disabled={isSaving || !localContent.trim()} className="rounded-md bg-white/[0.06] px-2.5 py-1 text-[10px] font-medium text-white/40 uppercase tracking-wider transition hover:bg-white/[0.1] hover:text-white/70 disabled:opacity-50">{isSaving ? "..." : "Save"}</button>
        </div>
      </div>
      <textarea value={localContent} onChange={(e) => handleChange(e.target.value)} placeholder="Collaborative notes..." className="flex-1 resize-none bg-[#08080a] px-4 py-3 text-sm text-white placeholder-white/15 focus:outline-none leading-relaxed" />
    </div>
  );
}

function FocusModeToggle({ mode, onChange }: { mode: FocusMode; onChange: (m: FocusMode) => void }) {
  return (
    <div className="flex items-center rounded-full border border-white/[0.06] bg-white/[0.03] p-1">
      {([
        { key: "collab" as FocusMode, icon: Maximize2, label: "Collab" },
        { key: "default" as FocusMode, icon: Users, label: "Normal" },
        { key: "deep" as FocusMode, icon: Zap, label: "Focus" },
      ]).map(({ key, icon: Icon, label }) => (
        <button key={key} onClick={() => onChange(key)} className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-300 ${mode === key ? "bg-white/[0.08] text-white shadow-sm" : "text-white/20 hover:text-white/40"}`}>
          <Icon className="h-3.5 w-3.5" /><span>{label}</span>
        </button>
      ))}
    </div>
  );
}

function LiveCaptions() {
  const { captions } = useMeetingCollabStore();
  const last = captions[captions.length - 1];
  if (!last) return null;
  return (
    <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-20 max-w-xl">
      <div className="bg-[#08080a]/85 backdrop-blur-xl rounded-2xl border border-white/[0.06] px-6 py-3 text-center shadow-2xl">
        <p className="text-sm text-white/90 leading-relaxed">{last.text}</p>
        <p className="mono text-[9px] text-white/20 mt-1 uppercase tracking-wider">{last.speaker}</p>
      </div>
    </div>
  );
}

function TeamGroup({ name, members, localParticipant, onDm, onCall, isAdmin, socketRef, roomId }: {
  name: string;
  members: Participant[];
  localParticipant: any;
  onDm: (target: { id: string; name: string }) => void;
  onCall: (id: string, name: string) => void;
  isAdmin: boolean;
  socketRef: React.MutableRefObject<any>;
  roomId: string;
}) {
  const [expanded, setExpanded] = useState(true);
  const { userName } = useUserStore();

  const kickUser = (targetSid: string) => {
    if (socketRef.current) {
      socketRef.current.emit("admin:kick", { roomId, targetSocketId: targetSid, adminId: localParticipant.sid });
    }
  };

  const muteUser = (targetSid: string) => {
    if (socketRef.current) {
      socketRef.current.emit("admin:mute", { roomId, targetSocketId: targetSid, adminId: localParticipant.sid });
    }
  };

  const unmuteUser = (targetSid: string) => {
    if (socketRef.current) {
      socketRef.current.emit("admin:unmute", { roomId, targetSocketId: targetSid, adminId: localParticipant.sid });
    }
  };

  const cameraOff = (targetSid: string) => {
    if (socketRef.current) {
      socketRef.current.emit("admin:cameraOff", { roomId, targetSocketId: targetSid, adminId: localParticipant.sid });
    }
  };

  const cameraOn = (targetSid: string) => {
    if (socketRef.current) {
      socketRef.current.emit("admin:cameraOn", { roomId, targetSocketId: targetSid, adminId: localParticipant.sid });
    }
  };

  return (
    <div className="mb-2">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 w-full px-3 py-1.5 mono text-[9px] text-white/20 uppercase tracking-widest hover:text-white/40 transition-colors"
      >
        {expanded ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
        {name} <span className="text-white/10">({members.length})</span>
      </button>
      {expanded && members.map((p) => {
        const isLocal = p.isLocal;
        const displayName = isLocal ? (userName || "You") : p.identity;
        const isMicEnabled = p.isMicrophoneEnabled;
        const isCameraEnabled = p.isCameraEnabled;
        return (
          <div key={p.sid} className="group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-white/[0.04] transition-colors">
            <div className="relative">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.04] text-xs font-medium text-white/20">
                {displayName.slice(0, 2).toUpperCase()}
              </div>
              <div className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0B0F19] ${isMicEnabled ? "bg-green-500" : "bg-rose-500"}`} />
            </div>
            <span className="flex-1 truncate text-white/70 text-xs">{displayName}</span>
            {p.isSpeaking && <SpeakingWaveform bars={3} />}
            {isAdmin && !isLocal && (
              <div className="hidden group-hover:flex items-center gap-1">
                <button onClick={() => isMicEnabled ? muteUser(p.sid) : unmuteUser(p.sid)} className={`flex h-6 w-6 items-center justify-center rounded-md transition-colors ${isMicEnabled ? "text-white/15 hover:text-rose-400 hover:bg-white/[0.06]" : "text-rose-400/60 hover:text-green-400 hover:bg-white/[0.06]"}`} title={isMicEnabled ? "Mute" : "Unmute"}>
                  {isMicEnabled ? <MicOff className="h-3 w-3" /> : <Mic className="h-3 w-3" />}
                </button>
                <button onClick={() => isCameraEnabled ? cameraOff(p.sid) : cameraOn(p.sid)} className={`flex h-6 w-6 items-center justify-center rounded-md transition-colors ${isCameraEnabled ? "text-white/15 hover:text-rose-400 hover:bg-white/[0.06]" : "text-rose-400/60 hover:text-green-400 hover:bg-white/[0.06]"}`} title={isCameraEnabled ? "Camera Off" : "Camera On"}>
                  {isCameraEnabled ? <VideoOff className="h-3 w-3" /> : <VideoIcon className="h-3 w-3" />}
                </button>
                <button onClick={() => kickUser(p.sid)} className="flex h-6 w-6 items-center justify-center rounded-md text-white/15 hover:text-rose-400 hover:bg-white/[0.06] transition-colors" title="Kick">
                  <PhoneOff className="h-3 w-3" />
                </button>
              </div>
            )}
            {!isAdmin && !isLocal && (
              <div className="hidden group-hover:flex items-center gap-1">
                <button onClick={() => onDm({ id: p.identity, name: displayName })} className="flex h-6 w-6 items-center justify-center rounded-md text-white/15 hover:text-[#7C5CFF] hover:bg-white/[0.06] transition-colors" title="DM">
                  <MessageSquare className="h-3 w-3" />
                </button>
                <button onClick={() => onCall(p.identity, displayName)} className="flex h-6 w-6 items-center justify-center rounded-md text-white/15 hover:text-green-400 hover:bg-white/[0.06] transition-colors" title="Call">
                  <Phone className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function LiveCaptionCapture({ roomName }: { roomName: string }) {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const socketRef = useRef<Socket | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    const s = (window as any).__meetingSocket;
    if (s) socketRef.current = s;
  }, []);

  useEffect(() => {
    if (!roomName || !socketRef.current) return;

    const startCapture = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        streamRef.current = stream;
        const mediaRecorder = new MediaRecorder(stream, {
          mimeType: "audio/webm",
          audioBitsPerSecond: 16000,
        });
        mediaRecorderRef.current = mediaRecorder;
        chunksRef.current = [];

        mediaRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) {
            chunksRef.current.push(e.data);
          }
        };

        mediaRecorder.onstop = async () => {
          if (chunksRef.current.length > 0) {
            const blob = new Blob(chunksRef.current, { type: "audio/webm" });
            const arrayBuffer = await blob.arrayBuffer();
            const base64 = btoa(
              new Uint8Array(arrayBuffer).reduce(
                (data, byte) => data + String.fromCharCode(byte),
                ""
              )
            );
            socketRef.current?.emit("caption:audio", { roomId: roomName, audioBase64: base64 });
          }
          chunksRef.current = [];
        };

        mediaRecorder.start(100);
        intervalRef.current = setInterval(() => {
          if (mediaRecorderRef.current?.state === "recording") {
            mediaRecorderRef.current.stop();
            mediaRecorderRef.current.start(100);
          }
        }, 3000);
      } catch (err) {
        console.error("Failed to start caption capture:", err);
      }
    };

    startCapture();

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (mediaRecorderRef.current?.state === "recording") {
        mediaRecorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [roomName]);

  return null;
}

function MeetingContent({ roomName, onLeave, isAdmin }: { roomName: string; onLeave: () => void; isAdmin: boolean }) {
  const connectionState = useConnectionState();
  const [sidebarTab, setSidebarTab] = useState<SidebarTab | null>(null);
  const [focusMode, setFocusMode] = useState<FocusMode>("default");
  const [lofiPlaying, setLofiPlaying] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [showNameEditor, setShowNameEditor] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [incomingCall, setIncomingCall] = useState<{ fromName: string; fromId: string } | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const [dmTarget, setDmTarget] = useState<{ id: string; name: string } | null>(null);

  const { raisedHands, raiseHand, lowerHand, addEmojiReaction, antiFatigue, toggleAntiFatigue, showCaptions, toggleCaptions } = useMeetingCollabStore();
  const { unreadCounts, clearUnread } = useChatStore();
  const { userId, userName, setUserName } = useUserStore();

  const deepWork = focusMode === "deep";
  const collabMode = focusMode === "collab";
  const chatUnread = unreadCounts[roomName] || 0;

  useEffect(() => {
    const s = io(API_URL, { transports: ["websocket", "polling"], reconnection: true, reconnectionDelay: 1000 });
    (window as any).__meetingSocket = s;
    socketRef.current = s;
    s.on("connect", () => console.log("[Meeting] Socket connected:", s.id));
    s.on("disconnect", () => console.log("[Meeting] Socket disconnected"));
    s.on("hand:raised", (data: any) => { raiseHand(data.userId, data.userName); });
    s.on("hand:lowered", (data: any) => { lowerHand(data.userId); });
    s.on("hand:cleared", () => { useMeetingCollabStore.getState().clearHands(); });
    s.on("emoji:rain", (data: any) => { addEmojiReaction(data.emoji, data.userId, data.x); });
    s.on("call:incoming", (data: { fromId: string; fromName: string }) => { setIncomingCall({ fromName: data.fromName, fromId: data.fromId }); });
    s.on("call:accepted", () => { console.log("Call accepted"); });
    s.on("call:declined", () => { console.log("Call declined"); });
    s.on("caption:result", (data: { text: string; speaker: string; timestamp: number }) => {
      useMeetingCollabStore.getState().addCaption(data.speaker, data.text);
    });
    s.on("admin:kicked", () => {
      alert("You have been kicked from the meeting by an admin.");
      onLeave();
    });
    s.on("admin:muted", () => {
      const lp = document.querySelector("[data-lk-local-participant]");
      if (lp) (window as any).__muteLocal?.();
    });
    s.on("admin:unmuted", () => {
      const lp = document.querySelector("[data-lk-local-participant]");
      if (lp) (window as any).__unmuteLocal?.();
    });
    s.on("admin:cameraOff", () => {
      if ((window as any).__cameraOffLocal) (window as any).__cameraOffLocal();
    });
    s.on("admin:cameraOn", () => {
      if ((window as any).__cameraOnLocal) (window as any).__cameraOnLocal();
    });
    return () => { s.disconnect(); delete (window as any).__meetingSocket; };
  }, []);

  useEffect(() => {
    if (connectionState === ConnectionState.Connected) {
      useMeetingStore.getState().setConnected(true);
      const interval = setInterval(() => setElapsed((e) => e + 1), 1000);
      return () => clearInterval(interval);
    }
  }, [connectionState]);

  useEffect(() => {
    if (focusMode === "deep" && !lofiPlaying) {
      if (!audioRef.current) {
        audioRef.current = new Audio("https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=lofi-study-112191.mp3");
        audioRef.current.loop = true;
        audioRef.current.volume = 0.15;
      }
      audioRef.current.play().catch(() => {});
      setLofiPlaying(true);
    } else if (focusMode !== "deep" && lofiPlaying && audioRef.current) {
      audioRef.current.pause();
      setLofiPlaying(false);
    }
  }, [focusMode]);

  useEffect(() => {
    if (deepWork) setSidebarTab(null);
  }, [deepWork]);

  const formatTime = useCallback((seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    return `${m}:${String(s).padStart(2, "0")}`;
  }, []);

  const toggleLoFi = () => {
    if (!audioRef.current) {
      audioRef.current = new Audio("https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=lofi-study-112191.mp3");
      audioRef.current.loop = true;
      audioRef.current.volume = 0.15;
    }
    if (lofiPlaying) { audioRef.current.pause(); setLofiPlaying(false); }
    else { audioRef.current.play().catch(() => {}); setLofiPlaying(true); }
  };

  const sendEmoji = (emoji: string) => {
    const x = Math.random() * 80 + 10;
    addEmojiReaction(emoji, "local", x);
    if (socketRef.current && roomName) socketRef.current.emit("emoji:react", { roomId: roomName, emoji, userId: "local", x });
    setShowEmojiPicker(false);
  };

  const handleRaiseHand = () => {
    const hasRaised = raisedHands.some((h) => h.userId === "local");
    if (hasRaised) {
      lowerHand("local");
      if (socketRef.current && roomName) socketRef.current.emit("hand:lower", { roomId: roomName, userId: "local" });
    } else {
      raiseHand("local", "You");
      if (socketRef.current && roomName) socketRef.current.emit("hand:raise", { roomId: roomName, userId: "local", userName: "You" });
    }
  };

  const openSidebar = (tab: SidebarTab) => {
    setSidebarTab(tab === sidebarTab ? null : tab);
    if (tab === "chat") clearUnread(roomName);
    if (tab !== "chat") setDmTarget(null);
  };

  const handleSaveName = () => {
    const trimmed = nameInput.trim();
    if (trimmed) {
      setUserName(trimmed);
      if (socketRef.current) socketRef.current.emit("user:updateName", { userId, newName: trimmed });
    }
    setShowNameEditor(false);
  };

  const handleCallUser = (targetId: string, targetName: string) => {
    if (socketRef.current) socketRef.current.emit("call:invite", { fromId: userId, fromName: userName, toId: targetId });
  };

  const handleAcceptCall = () => {
    if (!incomingCall) return;
    if (socketRef.current) socketRef.current.emit("call:accept", { fromId: incomingCall.fromId, toId: userId, roomName: `call-${[userId, incomingCall.fromId].sort().join("-")}` });
    setIncomingCall(null);
  };

  const handleDeclineCall = () => {
    if (!incomingCall) return;
    if (socketRef.current) socketRef.current.emit("call:decline", { fromId: incomingCall.fromId, toId: userId });
    setIncomingCall(null);
  };

  const hasRaisedHand = raisedHands.some((h) => h.userId === "local");
  const sidebarWidth = sidebarTab ? 360 : 0;

  const participants = useParticipants();
  const { localParticipant } = useLocalParticipant();
  const allParticipants = [localParticipant, ...participants.filter((p) => p.sid !== localParticipant.sid)];

  useEffect(() => {
    (window as any).__muteLocal = () => localParticipant.setMicrophoneEnabled(false);
    (window as any).__unmuteLocal = () => localParticipant.setMicrophoneEnabled(true);
    (window as any).__cameraOffLocal = () => localParticipant.setCameraEnabled(false);
    (window as any).__cameraOnLocal = () => localParticipant.setCameraEnabled(true);
  }, [localParticipant]);

  // Non-admin users only see themselves
  const visibleParticipants = isAdmin ? allParticipants : [localParticipant];

  const teamGroups: Record<string, typeof allParticipants> = {};
  visibleParticipants.forEach((p) => {
    const name = p.isLocal ? (userName || "You") : p.identity;
    const prefix = name.includes("-") ? name.split("-")[0] : name.slice(0, 1).toUpperCase();
    const groupKey = prefix.charAt(0).toUpperCase() + prefix.slice(1).toLowerCase();
    if (!teamGroups[groupKey]) teamGroups[groupKey] = [];
    teamGroups[groupKey].push(p);
  });

  const sortedTeams = Object.entries(teamGroups).sort(([a], [b]) => a.localeCompare(b));

  return (
    <div className={`flex h-screen flex-col bg-[#08080a] text-white transition-all duration-500 ${deepWork ? "deep-work-mode" : ""} ${antiFatigue ? "brightness-90 saturate-75" : ""}`}>
      <RoomAudioRenderer />
      <EmojiRain />
      {showCaptions && <LiveCaptionCapture roomName={roomName} />}

      {incomingCall && (
        <IncomingCallModal fromName={incomingCall.fromName} fromId={incomingCall.fromId} onAccept={handleAcceptCall} onDecline={handleDeclineCall} />
      )}

      {/* Top bar */}
      <div className={`flex items-center justify-between border-b px-5 py-3 transition-all duration-500 ${deepWork ? "border-transparent bg-[#08080a]" : "border-white/[0.06] bg-[#08080a]/85 backdrop-blur-xl"}`}>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className={`h-2.5 w-2.5 rounded-full transition-all duration-500 ${deepWork ? "bg-white/10" : "bg-green-500"}`} />
              <span className="text-sm font-semibold tracking-tight">{roomName}</span>
            </div>
            <span className="mono rounded bg-white/[0.04] px-2 py-0.5 text-[11px] text-white/20 tracking-wider">
              {connectionState === ConnectionState.Connected ? formatTime(elapsed) : "00:00"}
            </span>
          </div>
          <FocusModeToggle mode={focusMode} onChange={setFocusMode} />
        </div>

        <div className="flex items-center gap-2">
          {/* Username */}
          <div className="flex items-center gap-1.5 mr-2">
            {showNameEditor ? (
              <div className="flex items-center gap-1">
                <input value={nameInput} onChange={(e) => setNameInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSaveName()} placeholder="Your name" className="w-28 rounded-lg border border-white/[0.06] bg-white/[0.04] px-2.5 py-1 text-xs text-white placeholder-white/20 focus:border-[#7C5CFF]/40 focus:outline-none" autoFocus />
                <button onClick={handleSaveName} className="flex h-6 w-6 items-center justify-center rounded-md bg-[#7C5CFF]/15 text-[#7C5CFF] hover:bg-[#7C5CFF]/25"><Check className="h-3 w-3" /></button>
                <button onClick={() => setShowNameEditor(false)} className="flex h-6 w-6 items-center justify-center rounded-md text-white/20 hover:text-white/40"><X className="h-3 w-3" /></button>
              </div>
            ) : (
              <button onClick={() => { setNameInput(userName); setShowNameEditor(true); }} className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs text-white/40 hover:bg-white/[0.04] hover:text-white/60 transition-all">
                <User className="h-3.5 w-3.5" />
                <span className="mono text-[10px] uppercase tracking-wider">{userName || "Set Name"}</span>
                <Edit3 className="h-3 w-3" />
              </button>
            )}
          </div>

          {deepWork && (
            <button onClick={toggleLoFi} className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs transition-all ${lofiPlaying ? "bg-[#7C5CFF]/15 text-[#7C5CFF]" : "text-white/20 hover:text-white/40"}`}>
              {lofiPlaying ? <Headphones className="h-3.5 w-3.5" /> : <HeadphoneOff className="h-3.5 w-3.5" />}
              <span className="mono uppercase tracking-wider">Lo-Fi</span>
            </button>
          )}

          {!deepWork && (
            <>
              <button onClick={() => openSidebar("collab")} className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs transition-all ${sidebarTab === "collab" ? "bg-[#7C5CFF]/15 text-[#7C5CFF]" : "text-white/20 hover:bg-white/[0.04] hover:text-white/40"}`}>
                <Pencil className="h-3.5 w-3.5" /><span className="mono uppercase tracking-wider">Board</span>
              </button>
              <button onClick={() => openSidebar("notes")} className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs transition-all ${sidebarTab === "notes" ? "bg-[#7C5CFF]/15 text-[#7C5CFF]" : "text-white/20 hover:bg-white/[0.04] hover:text-white/40"}`}>
                <Sparkles className="h-3.5 w-3.5" /><span className="mono uppercase tracking-wider">Notes</span>
              </button>
              <button onClick={() => openSidebar("chat")} className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs transition-all relative ${sidebarTab === "chat" ? "bg-[#7C5CFF]/15 text-[#7C5CFF]" : "text-white/20 hover:bg-white/[0.04] hover:text-white/40"}`}>
                <MessageSquare className="h-3.5 w-3.5" /><span className="mono uppercase tracking-wider">Chat</span>
                {chatUnread > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#D9F99D] text-[9px] font-bold text-[#0B0F19] px-1">{chatUnread > 9 ? "9+" : chatUnread}</span>
                )}
              </button>
              <button onClick={() => openSidebar("people")} className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs transition-all ${sidebarTab === "people" ? "bg-[#7C5CFF]/15 text-[#7C5CFF]" : "text-white/20 hover:bg-white/[0.04] hover:text-white/40"}`}>
                <Users className="h-3.5 w-3.5" /><span className="mono uppercase tracking-wider">People</span>
              </button>
            </>
          )}

          <div className="h-5 w-px bg-white/[0.08]" />

          <button onClick={handleRaiseHand} className={`flex h-8 w-8 items-center justify-center rounded-full transition-all ${hasRaisedHand ? "bg-[#D9F99D]/15 text-[#D9F99D] animate-pulse" : "text-white/20 hover:bg-white/[0.04] hover:text-white/40"}`}>
            <Hand className="h-4 w-4" />
          </button>

          <div className="relative">
            <button onClick={() => setShowEmojiPicker(!showEmojiPicker)} className="flex h-8 w-8 items-center justify-center rounded-full text-white/20 hover:bg-white/[0.04] hover:text-white/40 transition-all">
              <Smile className="h-4 w-4" />
            </button>
            {showEmojiPicker && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowEmojiPicker(false)} />
                <div className="absolute bottom-10 right-0 z-30 flex gap-1 rounded-xl border border-white/[0.06] bg-[#08080a]/95 backdrop-blur-xl p-2 shadow-2xl">
                  {EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => sendEmoji(emoji)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-lg hover:bg-white/[0.08] transition-all hover:scale-125 active:scale-95"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {!deepWork && (
            <>
              <button onClick={toggleCaptions} className={`flex h-8 w-8 items-center justify-center rounded-full transition-all ${showCaptions ? "bg-[#7C5CFF]/15 text-[#7C5CFF]" : "text-white/20 hover:bg-white/[0.04] hover:text-white/40"}`}>
                <Captions className="h-4 w-4" />
              </button>
              <button onClick={toggleAntiFatigue} className={`flex h-8 w-8 items-center justify-center rounded-full transition-all ${antiFatigue ? "bg-[#D9F99D]/15 text-[#D9F99D]" : "text-white/20 hover:bg-white/[0.04] hover:text-white/40"}`}>
                <Eye className="h-4 w-4" />
              </button>
            </>
          )}

          <div className="h-5 w-px bg-white/[0.08]" />

          <button onClick={onLeave} className="flex items-center gap-1.5 rounded-full bg-rose-500/10 px-4 py-2 text-xs font-medium text-rose-400 transition-all hover:bg-rose-500/20">
            <PhoneOff className="h-3.5 w-3.5" />
            <span className="mono uppercase tracking-wider">Leave</span>
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden relative">
        <div className="flex flex-1 flex-col">
          <div className="flex flex-1 overflow-hidden p-4">
            {collabMode ? (
              <div className="flex w-full flex-col">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2"><Pencil className="h-4 w-4 text-white/20" /><h2 className="text-lg font-bold tracking-tight">Collaborative Board</h2><span className="mono text-[10px] text-white/15 uppercase tracking-wider">Ideation Mode</span></div>
                  <button onClick={() => setFocusMode("default")} className="mono text-[10px] text-white/20 hover:text-white/50 uppercase tracking-wider transition-colors">Exit Collab Mode</button>
                </div>
                <div className="flex-1 overflow-hidden rounded-2xl border border-white/[0.06]"><Scratchpad roomId={roomName} /></div>
              </div>
            ) : (
              <VideoGrid deepWork={deepWork} />
            )}
          </div>

          {showCaptions && <LiveCaptions />}

          {/* Floating bottom controls */}
          <div className="flex items-center justify-center pb-6 pt-2">
            <div className={`flex items-center gap-2 rounded-2xl px-4 py-3 transition-all duration-500 ${
              deepWork ? "bg-[#08080a]/80" : "bg-[#111827]/80 border border-white/[0.06] backdrop-blur-xl shadow-2xl"
            }`}>
              <FloatingControls deepWork={deepWork} />
            </div>
          </div>
        </div>

        {/* Sidebar */}
        {sidebarWidth > 0 && !deepWork && (
          <div className="border-l border-white/[0.06] bg-[#08080a] transition-all duration-300 flex flex-col" style={{ width: sidebarWidth, minWidth: sidebarWidth }}>
            {sidebarTab === "collab" && <Scratchpad roomId={roomName} />}
            {sidebarTab === "notes" && <SharedNotes roomId={roomName} />}
            {sidebarTab === "chat" && !dmTarget && <div className="h-full"><ChatPanel roomId={roomName} /></div>}
            {sidebarTab === "chat" && dmTarget && <DMChatPanel targetId={dmTarget.id} targetName={dmTarget.name} onBack={() => setDmTarget(null)} />}
            {sidebarTab === "people" && (
              <div className="flex h-full flex-col bg-[#08080a]">
                <div className="border-b border-white/[0.06] px-4 py-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white tracking-tight">People</h3>
                    <div className="flex items-center gap-2">
                      <span className="mono text-[10px] text-white/20 uppercase tracking-wider">{allParticipants.length} online</span>
                      {raisedHands.length > 0 && <span className="mono text-[10px] text-[#7C5CFF] bg-[#7C5CFF]/10 rounded-full px-2 py-0.5">{raisedHands.length}</span>}
                    </div>
                  </div>
                </div>
                {raisedHands.length > 0 && (
                  <div className="px-2 py-2 border-b border-white/[0.06]">
                    <div className="px-3 py-1.5 mono text-[9px] text-[#7C5CFF]/40 uppercase tracking-widest">Raised Hands</div>
                    {raisedHands.map((h) => (
                      <div key={h.userId} className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm bg-[#7C5CFF]/5 border border-[#7C5CFF]/10 mx-2 mb-1">
                        <Hand className="h-4 w-4 text-[#7C5CFF]" />
                        <span className="flex-1 truncate text-[#7C5CFF]/80">{h.userName}</span>
                        <button onClick={() => lowerHand(h.userId)} className="text-white/20 hover:text-white/60 text-xs"><X className="h-3.5 w-3.5" /></button>
                      </div>
                    ))}
                  </div>
                )}
                <div className="flex-1 overflow-y-auto px-2 py-2">
                  {sortedTeams.map(([groupName, members]) => (
                    <TeamGroup key={groupName} name={groupName} members={members} localParticipant={localParticipant} onDm={setDmTarget} onCall={handleCallUser} isAdmin={isAdmin} socketRef={socketRef} roomId={roomName} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function MeetingRoomPage() {
  const { roomName } = useParams<{ roomName: string }>();
  const navigate = useNavigate();
  const [token, setToken] = useState("");
  const [liveKitUrl, setLiveKitUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { token: authToken, firebaseUser } = useAuthStore();

  useEffect(() => {
    if (!roomName) { navigate("/"); return; }
    useMeetingStore.getState().setCurrentRoom(roomName);

    const fetchToken = async () => {
      try {
        const identity = firebaseUser ? `${firebaseUser.uid}-${firebaseUser.displayName || "user"}` : `guest-${Math.random().toString(36).slice(2, 9)}`;
        const headers: Record<string, string> = {};
        if (authToken) headers["Authorization"] = `Bearer ${authToken}`;
        const res = await fetch(`${API_URL}/api/livekit/token?roomName=${encodeURIComponent(roomName)}&identity=${identity}`, { headers });
        if (!res.ok) { setError("Failed to join meeting"); setLoading(false); return; }
        const data = await res.json();
        setToken(data.token);
        setLiveKitUrl(data.url);
      } catch { setError("Network error"); }
      setLoading(false);
    };
    fetchToken();
  }, [roomName, navigate]);

  const leaveMeeting = () => {
    useMeetingStore.getState().resetMeeting();
    useMeetingCollabStore.getState().reset();
    navigate("/");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#08080a]">
        <div className="text-center animate-fade-slide-up">
          <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-[3px] border-[#7C5CFF]/30 border-t-[#7C5CFF]" />
          <p className="text-lg font-semibold tracking-tight text-white">Entering the room</p>
          <p className="mt-1 mono text-xs text-white/15 tracking-wider uppercase">{roomName}</p>
        </div>
      </div>
    );
  }

  if (error || !token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#08080a]">
        <div className="rounded-2xl border border-rose-500/20 bg-white/[0.03] p-8 text-center animate-fade-slide-up">
          <p className="mb-4 text-lg text-rose-400">{error || "Could not join meeting"}</p>
          <button onClick={() => navigate("/")} className="btn-primary px-6 py-2.5 text-sm font-medium text-white">Go Home</button>
        </div>
      </div>
    );
  }

  return (
    <LiveKitRoom token={token} serverUrl={liveKitUrl} connect={true}>
      <MeetingContent roomName={roomName!} onLeave={leaveMeeting} isAdmin={false} />
    </LiveKitRoom>
  );
}
