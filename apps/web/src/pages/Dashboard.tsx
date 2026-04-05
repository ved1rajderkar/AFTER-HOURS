import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Video, MessageSquare, FileText, PenTool, Plus, Hash, Lock, Trash2, ArrowUpRight, Zap, Clock, Users, LogOut, Shield } from "lucide-react";
import { useCollabStore } from "../store/collabStore";
import { useAuthStore } from "../store/authStore";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

interface Channel {
  _id: string;
  name: string;
  description?: string;
  type: "public" | "private";
}

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6 },
  }),
};

export default function Dashboard() {
  const navigate = useNavigate();
  const { channels, activeChannel, setChannels, setActiveChannel, addChannel, removeChannel } = useCollabStore();
  const { firebaseUser, logout } = useAuthStore();
  const [showCreateChannel, setShowCreateChannel] = useState(false);
  const [newChannelName, setNewChannelName] = useState("");
  const [newChannelType, setNewChannelType] = useState<"public" | "private">("public");
  const [isLoading, setIsLoading] = useState(true);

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

  const createChannel = async () => {
    if (!newChannelName.trim()) return;
    try {
      const res = await fetch(`${API_URL}/api/channels`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newChannelName.trim().toLowerCase(), type: newChannelType }),
      });
      if (res.ok) {
        const channel = await res.json();
        addChannel(channel);
        setNewChannelName("");
        setShowCreateChannel(false);
      }
    } catch (err) {
      console.error("Failed to create channel:", err);
    }
  };

  const deleteChannel = async (channelId: string) => {
    try {
      const res = await fetch(`${API_URL}/api/channels/${channelId}`, { method: "DELETE" });
      if (res.ok) {
        removeChannel(channelId);
        if (activeChannel === channelId) {
          setActiveChannel(null);
        }
      }
    } catch (err) {
      console.error("Failed to delete channel:", err);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#08080a] text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-4 sm:pt-6 pb-12">
        <div className="mb-4 sm:mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full bg-[#7C5CFF]/15 text-sm font-semibold text-[#7C5CFF]">
              {firebaseUser?.displayName?.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium text-white truncate">{firebaseUser?.displayName}</p>
              <p className="text-xs text-slate-500 truncate hidden sm:block">{firebaseUser?.email}</p>
            </div>
            {firebaseUser?.email && (
              <span className="hidden sm:flex items-center gap-1 rounded-full bg-[#7C5CFF]/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-[#7C5CFF]">
                <Shield className="h-3 w-3" />
                Admin
              </span>
            )}
          </div>
          <button
            onClick={() => { logout(); navigate("/"); }}
            className="flex items-center gap-2 rounded-xl border border-white/10 px-3 sm:px-4 py-2 text-sm text-slate-400 transition hover:border-rose-500/30 hover:text-rose-400"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          className="mb-6 sm:mb-10"
        >
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-medium tracking-tighter leading-tight">
            Your workspace
            <span className="block gradient-text">at a glance.</span>
          </h1>
          <p className="mt-2 sm:mt-3 text-base sm:text-lg text-slate-400 leading-relaxed max-w-xl">
            Manage meetings, collaborate in real-time, and organize your team's work—all in one place.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-3 md:grid-rows-2">
          <motion.div
            custom={0}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            className="bento-card md:col-span-2 md:row-span-1 flex flex-col justify-between p-5 sm:p-8 lg:p-10"
          >
            <div>
              <div className="mb-4 sm:mb-6 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/20 to-purple-500/20">
                <Video className="h-5 w-5 sm:h-6 sm:w-6 text-violet-400" />
              </div>
              <h2 className="text-xl sm:text-2xl font-semibold tracking-tight">Start a Meeting</h2>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed">
                Launch instant video calls with your team. Screen sharing, recording, and live collaboration built in.
              </p>
            </div>
            <button
              onClick={() => navigate("/")}
              className="btn-primary mt-4 sm:mt-6 w-fit px-5 sm:px-6 py-2.5 sm:py-3 text-sm font-medium text-white"
            >
              Start Meeting
            </button>
          </motion.div>

          <motion.div
            custom={1}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            className="bento-card flex flex-col justify-between bg-gradient-to-br from-violet-600/10 to-purple-600/5 p-5 sm:p-8"
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Status</p>
              <div className="mt-3 flex items-center gap-2">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
                </span>
                <p className="text-base sm:text-lg font-medium">Available for projects</p>
              </div>
            </div>
            <div className="mt-4 sm:mt-6 space-y-3">
              <div className="flex items-center gap-3 text-sm text-slate-400">
                <Clock className="h-4 w-4" />
                <span>3 meetings today</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-400">
                <Users className="h-4 w-4" />
                <span>12 team members online</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            custom={2}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            className="bento-card flex flex-col justify-between p-5 sm:p-8"
          >
            <div>
              <div className="mb-3 sm:mb-4 flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-slate-800/80">
                <Zap className="h-4 w-4 sm:h-5 sm:w-5 text-amber-400" />
              </div>
              <h3 className="text-lg font-semibold tracking-tight">Quick Actions</h3>
            </div>
            <div className="mt-4 sm:mt-6 space-y-2">
              <button
                onClick={() => navigate("/channels")}
                className="group flex w-full items-center justify-between rounded-xl bg-white/5 px-3 sm:px-4 py-2.5 sm:py-3 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <span className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  <span className="hidden sm:inline">Open Team Chat</span>
                  <span className="sm:hidden">Chat</span>
                </span>
                <ArrowUpRight className="h-4 w-4 opacity-0 transition group-hover:opacity-60" />
              </button>
              <button
                onClick={() => navigate("/notes")}
                className="group flex w-full items-center justify-between rounded-xl bg-white/5 px-3 sm:px-4 py-2.5 sm:py-3 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <span className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  <span className="hidden sm:inline">Create Note</span>
                  <span className="sm:hidden">Notes</span>
                </span>
                <ArrowUpRight className="h-4 w-4 opacity-0 transition group-hover:opacity-60" />
              </button>
              <button
                onClick={() => navigate("/whiteboard")}
                className="group flex w-full items-center justify-between rounded-xl bg-white/5 px-3 sm:px-4 py-2.5 sm:py-3 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <span className="flex items-center gap-2">
                  <PenTool className="h-4 w-4" />
                  <span className="hidden sm:inline">Open Whiteboard</span>
                  <span className="sm:hidden">Board</span>
                </span>
                <ArrowUpRight className="h-4 w-4 opacity-0 transition group-hover:opacity-60" />
              </button>
            </div>
          </motion.div>

          <motion.div
            custom={3}
            initial="hidden"
            animate="visible"
            variants={cardVariants}
            className="bento-card md:col-span-2 p-5 sm:p-8 lg:p-10"
          >
            <div className="mb-4 sm:mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg sm:text-xl font-semibold tracking-tight">Channels</h3>
                <p className="mt-1 text-xs sm:text-sm text-slate-400">Your team's communication hubs</p>
              </div>
              <button
                onClick={() => setShowCreateChannel(true)}
                className="btn-glass flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            {isLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="skeleton h-14 w-full rounded-xl" />
                ))}
              </div>
            ) : channels.length === 0 ? (
              <div className="py-8 sm:py-12 text-center">
                <Hash className="mx-auto mb-3 h-8 w-8 text-slate-600" />
                <p className="text-sm text-slate-500">No channels yet. Create one to get started.</p>
              </div>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {channels.slice(0, 6).map((channel: Channel) => (
                  <div
                    key={channel._id}
                    className="group relative flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-3 sm:px-4 py-2.5 sm:py-3 transition hover:border-violet-500/20 hover:bg-white/[0.04]"
                  >
                    <button
                      onClick={() => {
                        setActiveChannel(channel._id);
                        navigate("/channels");
                      }}
                      className="flex flex-1 items-center gap-2 sm:gap-3 text-left min-w-0"
                    >
                      {channel.type === "private" ? (
                        <Lock className="h-4 w-4 text-slate-500 flex-shrink-0" />
                      ) : (
                        <Hash className="h-4 w-4 text-slate-500 flex-shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{channel.name}</p>
                        {channel.description && (
                          <p className="text-xs text-slate-500 truncate hidden sm:block">{channel.description}</p>
                        )}
                      </div>
                    </button>
                    <button
                      onClick={() => deleteChannel(channel._id)}
                      className="hidden sm:flex rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-400 group-hover:opacity-100 opacity-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {showCreateChannel && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setShowCreateChannel(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="w-full max-w-md rounded-3xl border border-white/10 bg-[#0e0e14] p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="mb-4 sm:mb-6 text-lg sm:text-xl font-semibold tracking-tight">Create Channel</h3>
            <div className="space-y-4 sm:space-y-5">
              <div>
                <label className="mb-2 block text-sm text-slate-400">Channel Name</label>
                <input
                  value={newChannelName}
                  onChange={(e) => setNewChannelName(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                  placeholder="e.g., project-alpha"
                  className="input-premium w-full rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500"
                  autoFocus
                />
              </div>
              <div>
                <label className="mb-2 block text-sm text-slate-400">Visibility</label>
                <div className="flex gap-3">
                  <button
                    onClick={() => setNewChannelType("public")}
                    className={`flex-1 rounded-xl border px-4 py-3 text-sm transition ${
                      newChannelType === "public"
                        ? "border-violet-500/40 bg-violet-500/10 text-violet-400"
                        : "border-white/10 text-slate-400 hover:border-white/20"
                    }`}
                  >
                    <Hash className="mx-auto mb-1 h-4 w-4" />
                    Public
                  </button>
                  <button
                    onClick={() => setNewChannelType("private")}
                    className={`flex-1 rounded-xl border px-4 py-3 text-sm transition ${
                      newChannelType === "private"
                        ? "border-violet-500/40 bg-violet-500/10 text-violet-400"
                        : "border-white/10 text-slate-400 hover:border-white/20"
                    }`}
                  >
                    <Lock className="mx-auto mb-1 h-4 w-4" />
                    Private
                  </button>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setShowCreateChannel(false)}
                  className="btn-glass flex-1 rounded-xl px-4 py-3 text-sm text-slate-300"
                >
                  Cancel
                </button>
                <button
                  onClick={createChannel}
                  disabled={!newChannelName.trim()}
                  className="btn-primary flex-1 rounded-xl px-4 py-3 text-sm font-medium text-white disabled:opacity-40"
                >
                  Create
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
