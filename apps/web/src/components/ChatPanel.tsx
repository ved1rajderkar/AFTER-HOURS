import { useState, useRef, useEffect, useCallback } from "react";
import { Smile } from "lucide-react";
import { useChatStore } from "../store/chatStore";

const EMOJIS = ["👍", "❤️", "😂", "🎉", "🔥", "👏", "💯", "🚀", "✨", "😮"];

interface ChatPanelProps {
  roomId: string;
}

interface Message {
  _id: string;
  roomId: string;
  senderId: string;
  senderName: string;
  content: string;
  createdAt: string;
  type: string;
}

export default function ChatPanel({ roomId }: ChatPanelProps) {
  const { messages, typingUsers, sendMessage, sendTyping, joinRoom, leaveRoom, markRoomRead } = useChatStore();
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const userId = useRef(`user-${Math.random().toString(36).slice(2, 9)}`);
  const userName = useRef("Guest");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    joinRoom(roomId);
    return () => { leaveRoom(roomId); };
  }, [roomId]);

  useEffect(() => {
    markRoomRead(roomId);
  }, [messages.length, roomId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const roomMessages = messages.filter((m: Message) => m.roomId === roomId);
  const typingArray = Array.from(typingUsers) as string[];
  const typingList = typingArray
    .filter((id: string) => id !== userId.current)
    .map((id: string) => id.split("-")[0]);

  const handleSend = useCallback(() => {
    if (!input.trim()) return;
    sendMessage(roomId, userId.current, userName.current, input.trim());
    setInput("");
    setIsTyping(false);
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
  }, [input, roomId, sendMessage]);

  const handleTyping = useCallback(
    (value: string) => {
      setInput(value);
      if (!isTyping && value.length > 0) {
        setIsTyping(true);
        sendTyping(roomId, userId.current, true);
      }
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        setIsTyping(false);
        sendTyping(roomId, userId.current, false);
      }, 2000);
    },
    [isTyping, roomId, sendTyping]
  );

  const insertEmoji = (emoji: string) => {
    setInput((prev) => prev + emoji);
    setShowEmoji(false);
  };

  return (
    <div className="flex h-full flex-col bg-[#0B0F19] relative">
      <div className="border-b border-white/[0.08] px-4 py-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white tracking-tight">Chat</h3>
          {typingList.length > 0 && (
            <p className="mono text-[10px] text-[#7C5CFF]/60 animate-pulse tracking-wider">
              {typingList.join(", ")} {typingList.length === 1 ? "is" : "are"} typing...
            </p>
          )}
        </div>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto px-4 py-3">
        {roomMessages.length === 0 && (
          <p className="text-center text-sm text-white/15 mt-8">No messages yet. Say something!</p>
        )}
        {roomMessages.map((msg: Message) => {
          const isOwn = msg.senderId === userId.current;
          return (
            <div key={msg._id} className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] rounded-xl px-3.5 py-2.5 ${
                isOwn
                  ? "bg-[#7C5CFF]/15 text-[#e0e0e0] border border-[#7C5CFF]/10"
                  : "bg-white/[0.04] text-[#ccc] border border-white/[0.08]"
              }`}>
                {!isOwn && (
                  <p className="mb-1 text-[10px] font-semibold text-[#7C5CFF] uppercase tracking-wider mono">
                    {msg.senderName}
                  </p>
                )}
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

      <div className="border-t border-white/[0.08] p-3">
        <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => handleTyping(e.target.value)}
            placeholder="Type a message..."
            className="input-premium flex-1 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/15"
          />
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowEmoji(!showEmoji)}
              className="rounded-xl bg-white/[0.04] border border-white/[0.08] px-3 py-2.5 text-white/40 hover:bg-white/[0.08] hover:text-white/70 transition-all"
            >
              <Smile className="h-4 w-4" />
            </button>
            {showEmoji && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowEmoji(false)} />
                <div className="absolute bottom-12 right-0 z-20 flex gap-1 rounded-xl border border-white/[0.06] bg-[#08080a]/95 backdrop-blur-xl p-2 shadow-2xl">
                  {EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => insertEmoji(emoji)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-lg hover:bg-white/[0.08] transition-all hover:scale-125 active:scale-95"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          <button
            type="submit"
            disabled={!input.trim()}
            className="rounded-xl bg-[#7C5CFF]/20 px-3.5 py-2.5 text-[#7C5CFF] transition-all hover:bg-[#7C5CFF]/30 hover:scale-105 disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13" />
              <polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}
