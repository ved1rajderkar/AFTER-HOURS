import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Hash, Lock, Plus, ArrowLeft, Send } from "lucide-react";
import { useCollabStore } from "../store/collabStore";
import { useChat } from "../hooks/useChat";
import { format } from "date-fns";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

interface Channel {
  _id: string;
  name: string;
  description?: string;
  type: "public" | "private";
  createdBy: string;
  members: string[];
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

export default function ChannelsPage() {
  const navigate = useNavigate();
  const { channels, activeChannel, setChannels, setActiveChannel } = useCollabStore();
  const [isLoading, setIsLoading] = useState(true);
  const [showSidebar, setShowSidebar] = useState(true);

  useEffect(() => {
    const fetchChannels = async () => {
      try {
        const res = await fetch(`${API_URL}/api/channels`);
        if (res.ok) {
          const data = await res.json();
          setChannels(data.data || []);
        }
      } catch (err) {
        console.error("Failed to fetch channels:", err);
      }
      setIsLoading(false);
    };
    fetchChannels();
  }, [setChannels]);

  const activeChannelData = channels.find((c) => c._id === activeChannel);

  const selectChannel = (channelId: string) => {
    setActiveChannel(channelId);
    if (window.innerWidth < 768) setShowSidebar(false);
  };

  return (
    <div className="flex h-screen bg-slate-950 text-white">
      {/* Mobile sidebar toggle */}
      {!showSidebar && (
        <button
          onClick={() => setShowSidebar(true)}
          className="fixed left-3 top-3 z-50 flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800 border border-slate-700 md:hidden"
        >
          <Hash className="h-4 w-4" />
        </button>
      )}

      {/* Sidebar */}
      <div className={`${showSidebar ? "translate-x-0" : "-translate-x-full"} md:translate-x-0 fixed md:relative z-40 h-full w-72 flex-shrink-0 flex flex-col border-r border-slate-800 bg-slate-900 transition-transform duration-300`}>
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-4">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/dashboard")} className="text-slate-400 hover:text-white md:hidden">
              <ArrowLeft className="h-4 w-4" />
            </button>
            <h2 className="font-semibold">Channels</h2>
          </div>
          <button onClick={() => setShowSidebar(false)} className="text-slate-400 hover:text-white md:hidden">
            <ArrowLeft className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-1 overflow-y-auto px-2 py-3">
          {isLoading ? (
            <p className="px-3 text-sm text-slate-500">Loading...</p>
          ) : channels.length === 0 ? (
            <p className="px-3 text-sm text-slate-500">No channels yet. Create one!</p>
          ) : (
            channels.map((channel: Channel) => (
              <button
                key={channel._id}
                onClick={() => selectChannel(channel._id)}
                className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition ${
                  activeChannel === channel._id
                    ? "bg-slate-700 text-white"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`}
              >
                {channel.type === "private" ? (
                  <Lock className="h-3.5 w-3.5" />
                ) : (
                  <Hash className="h-3.5 w-3.5" />
                )}
                <span className="truncate">{channel.name}</span>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Mobile overlay */}
      {showSidebar && (
        <div className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={() => setShowSidebar(false)} />
      )}

      <div className="flex flex-1 flex-col min-w-0">
        {activeChannelData ? (
          <>
            <div className="border-b border-slate-800 px-4 sm:px-6 py-3 sm:py-4">
              <div className="flex items-center gap-2">
                {activeChannelData.type === "private" ? (
                  <Lock className="h-4 w-4 text-slate-400" />
                ) : (
                  <Hash className="h-4 w-4 text-slate-400" />
                )}
                <h2 className="text-base sm:text-lg font-semibold truncate">{activeChannelData.name}</h2>
              </div>
              {activeChannelData.description && (
                <p className="mt-1 text-xs sm:text-sm text-slate-400 truncate">{activeChannelData.description}</p>
              )}
            </div>
            <ChannelChat roomId={activeChannelData.name} />
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center px-4">
            <div className="text-center">
              <Hash className="mx-auto mb-4 h-12 w-12 text-slate-600" />
              <h3 className="text-lg font-medium text-slate-400">Select a channel</h3>
              <p className="mt-1 text-sm text-slate-500">Choose a channel from the sidebar to start chatting</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ChannelChat({ roomId }: { roomId: string }) {
  const { messages, input, setInput, typingList, handleSend, handleTyping, userId, userName } = useChat(roomId);

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex-1 space-y-3 overflow-y-auto px-6 py-4">
        {messages.length === 0 && (
          <p className="text-center text-sm text-slate-500">No messages yet. Start the conversation!</p>
        )}
        {messages.map((msg: Message) => {
          const isOwn = msg.senderId === userId;
          return (
            <div key={msg._id} className={`flex ${isOwn ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[70%] rounded-lg px-3 py-2 ${
                  isOwn ? "bg-cyan-600 text-white" : "bg-slate-700 text-slate-100"
                }`}
              >
                {!isOwn && <p className="mb-1 text-xs font-medium text-cyan-300">{msg.senderName}</p>}
                <p className="text-sm">{msg.content}</p>
                <p className={`mt-1 text-[10px] ${isOwn ? "text-cyan-200" : "text-slate-400"}`}>
                  {format(new Date(msg.createdAt), "HH:mm")}
                </p>
              </div>
            </div>
          );
        })}
        {typingList.length > 0 && (
          <p className="text-xs text-slate-400 animate-pulse">
            {typingList.join(", ")} {typingList.length === 1 ? "is" : "are"} typing...
          </p>
        )}
      </div>

      <div className="border-t border-slate-800 p-4">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex gap-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => handleTyping(e.target.value)}
            placeholder={`Message #${roomId}`}
            className="flex-1 rounded-lg border border-slate-600 bg-slate-800 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className="rounded-lg bg-cyan-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-cyan-500 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
