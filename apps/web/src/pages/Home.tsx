import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import {
  Video,
  Users,
  ArrowRight,
  Zap,
  MessageSquare,
  Shield,
  Sparkles,
  Play,
  Lock,
  Activity,
  Server,
  Eye,
  ChevronRight,
  ArrowUpRight,
  LayoutDashboard,
  LogOut,
  Mic,
  MicOff,
  Video as VideoIcon,
  VideoOff,
  Monitor,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

const MOCK_TRANSCRIPT = [
  { speaker: "Alex", text: "Let's review the Q4 roadmap priorities..." },
  { speaker: "Sarah", text: "I think we should focus on the API redesign first." },
  { speaker: "Alex", text: "Agreed. The current endpoints are too coupled." },
  { speaker: "Mike", text: "I can start the migration next sprint." },
];

const MOCK_SUMMARY = {
  keyPoints: ["API redesign is top priority", "Migration starts next sprint", "Current endpoints need decoupling"],
  actionItems: ["Mike: Start API migration", "Alex: Draft new endpoint specs"],
};

function FilmGrain() {
  return (
    <div
      className="fixed inset-0 pointer-events-none z-[9999] opacity-[0.03]"
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        backgroundRepeat: "repeat",
        backgroundSize: "128px 128px",
      }}
    />
  );
}

function TypingCursor() {
  return <span className="inline-block w-0.5 h-4 bg-[#7C5CFF] ml-0.5 animate-pulse" />;
}

function MagneticButton({ children, onClick, className }: { children: React.ReactNode; onClick: () => void; className?: string }) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const [transform, setTransform] = useState("");

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    setTransform(`translate(${x * 0.15}px, ${y * 0.15}px)`);
  }, []);

  const handleMouseLeave = useCallback(() => setTransform(""), []);

  return (
    <button
      ref={btnRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ transform, transition: "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)" }}
      className={className}
    >
      {children}
    </button>
  );
}

function BentoCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const handler = (e: MouseEvent) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
      card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
    };
    card.addEventListener("mousemove", handler);
    return () => card.removeEventListener("mousemove", handler);
  }, []);

  return (
    <div ref={cardRef} className={`bento-card ${className}`}>
      <div className="relative p-6 h-full">{children}</div>
    </div>
  );
}

function DevicePreview({ onEnter }: { onEnter: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraOn, setCameraOn] = useState(true);
  const [micOn, setMicOn] = useState(true);
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then((s) => { setStream(s); if (videoRef.current) videoRef.current.srcObject = s; })
      .catch(() => {});
    return () => { stream?.getTracks().forEach((t) => t.stop()); };
  }, []);

  const toggleCamera = () => {
    if (stream) { stream.getVideoTracks().forEach((t) => (t.enabled = !cameraOn)); setCameraOn(!cameraOn); }
  };

  const toggleMic = () => {
    if (stream) { stream.getAudioTracks().forEach((t) => (t.enabled = !micOn)); setMicOn(!micOn); }
  };

  return (
    <div className="relative rounded-2xl overflow-hidden border border-white/[0.06] bg-[#08080a]">
      <div className="absolute inset-0 bg-gradient-to-br from-[#7C5CFF]/8 via-transparent to-[#06b6d4]/6" />
      <div className="relative aspect-video bg-[#0c0c10]">
        {cameraOn && stream ? (
          <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/[0.03] text-2xl font-semibold text-white/15">YOU</div>
          </div>
        )}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 rounded-full bg-black/50 backdrop-blur-xl px-3 py-2 border border-white/[0.06]">
          <button onClick={toggleMic} className={`flex h-8 w-8 items-center justify-center rounded-full transition ${micOn ? "bg-white/10 text-white/70" : "bg-rose-500/30 text-rose-400"}`}>
            {micOn ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
          </button>
          <button onClick={toggleCamera} className={`flex h-8 w-8 items-center justify-center rounded-full transition ${cameraOn ? "bg-white/10 text-white/70" : "bg-rose-500/30 text-rose-400"}`}>
            {cameraOn ? <VideoIcon className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
          </button>
          <button className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/70">
            <Monitor className="h-4 w-4" />
          </button>
        </div>
        <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-black/50 backdrop-blur px-2.5 py-1 border border-white/[0.06]">
          <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
          <span className="text-[10px] font-medium text-white/60 uppercase tracking-wider">Preview</span>
        </div>
      </div>
      <div className="p-4 flex items-center justify-between border-t border-white/[0.06] bg-[#08080a]/80 backdrop-blur-xl">
        <div>
          <p className="text-sm font-medium text-white">Ready to join?</p>
          <p className="text-xs text-white/25">Your camera and mic look good</p>
        </div>
        <MagneticButton onClick={onEnter} className="btn-primary flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white">
          Enter Room <ArrowRight className="h-4 w-4" />
        </MagneticButton>
      </div>
    </div>
  );
}

function AIPreview() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => setStep((s) => (s + 1) % (MOCK_TRANSCRIPT.length + 1)), 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#7C5CFF]/15 text-[#7C5CFF]">
          <Sparkles className="h-4 w-4" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-white">AI Summarist</h3>
          <p className="text-[10px] text-white/25">Real-time transcript → bullets</p>
        </div>
        <span className="ml-auto mono text-[9px] text-[#D9F99D]/50 bg-[#D9F99D]/8 px-1.5 py-0.5 rounded uppercase tracking-wider">Live</span>
      </div>

      <div className="space-y-1.5 max-h-28 overflow-hidden">
        {MOCK_TRANSCRIPT.slice(0, Math.min(step, MOCK_TRANSCRIPT.length)).map((line, i) => (
          <div key={i} className="flex items-start gap-2 text-[11px] opacity-30">
            <span className="mono text-[#7C5CFF]/50 flex-shrink-0 w-10">{line.speaker}</span>
            <span className="text-white/30 line-through">{line.text}</span>
          </div>
        ))}
      </div>

      {step > 0 && <div className="flex justify-center"><ArrowUpRight className="h-3.5 w-3.5 text-[#7C5CFF] rotate-90" /></div>}

      {step > 2 && (
        <div className="rounded-xl bg-[#7C5CFF]/8 border border-[#7C5CFF]/10 p-3 animate-fade-slide-up">
          <p className="text-[9px] font-semibold text-[#7C5CFF]/70 uppercase tracking-wider mb-2">Key Points</p>
          <div className="space-y-1">
            {MOCK_SUMMARY.keyPoints.map((point, i) => (
              <p key={i} className="text-[11px] text-white/60 flex items-start gap-1.5">
                <span className="text-[#7C5CFF] mt-0.5">•</span>{point}
              </p>
            ))}
          </div>
          <div className="mt-2 pt-2 border-t border-[#7C5CFF]/10">
            <p className="text-[9px] font-semibold text-[#D9F99D]/50 uppercase tracking-wider mb-1.5">Action Items</p>
            {MOCK_SUMMARY.actionItems.map((item, i) => (
              <p key={i} className="text-[11px] text-white/50 flex items-start gap-1.5">
                <span className="text-[#D9F99D]/60 mt-0.5">→</span>{item}
              </p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function NotesPreview() {
  const [text, setText] = useState("");
  const fullText = "Meeting notes from today's standup:\n\n• API redesign is top priority\n• Migration starts next sprint\n• Need to decouple endpoints\n\nAction items assigned...";

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      if (i < fullText.length) { setText(fullText.slice(0, i + 1)); i++; }
      else { i = 0; setText(""); }
    }, 45);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#7C5CFF]/15 text-[#7C5CFF]">
          <MessageSquare className="h-3.5 w-3.5" />
        </div>
        <h3 className="text-sm font-semibold text-white">Shared Notes</h3>
      </div>
      <div className="rounded-xl bg-white/[0.02] border border-white/[0.06] p-3 font-mono text-[11px] text-white/40 leading-relaxed min-h-[100px]">
        {text}<TypingCursor />
      </div>
      <div className="flex items-center gap-2">
        <div className="flex -space-x-2">
          <div className="h-5 w-5 rounded-full bg-[#7C5CFF]/20 border border-[#08080a] flex items-center justify-center text-[8px] text-[#7C5CFF]">A</div>
          <div className="h-5 w-5 rounded-full bg-[#06b6d4]/20 border border-[#08080a] flex items-center justify-center text-[8px] text-[#06b6d4]">S</div>
          <div className="h-5 w-5 rounded-full bg-[#D9F99D]/20 border border-[#08080a] flex items-center justify-center text-[8px] text-[#D9F99D]">M</div>
        </div>
        <span className="text-[10px] text-white/15">3 people editing</span>
      </div>
    </div>
  );
}

export default function Home() {
  const [title, setTitle] = useState("");
  const [roomName, setRoomName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeRooms] = useState(Math.floor(Math.random() * 50) + 120);
  const navigate = useNavigate();
  const { token, firebaseUser } = useAuthStore();

  const generateRoomName = () => {
    const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
    let result = "";
    for (let i = 0; i < 8; i++) result += chars.charAt(Math.floor(Math.random() * chars.length));
    return result;
  };

  const createMeeting = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    const finalRoomName = roomName || generateRoomName();
    if (!title) { setError("Please enter a meeting title"); return; }
    setIsLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/meetings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, roomName: finalRoomName, guestAccess: true }),
      });
      if (!res.ok) { const data = await res.json(); setError(data?.message ?? "Failed to create meeting"); setIsLoading(false); return; }
      navigate(`/meeting/${encodeURIComponent(finalRoomName)}`);
    } catch { setError("Network error. Please try again."); setIsLoading(false); }
  };

  const quickJoin = async (event: React.FormEvent) => {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    const input = form.elements.namedItem("quickRoom") as HTMLInputElement;
    if (input.value.trim()) navigate(`/meeting/${encodeURIComponent(input.value.trim())}`);
  };

  const trySandbox = () => navigate(`/meeting/sandbox-${generateRoomName()}`);

  return (
    <div className="min-h-screen bg-[#08080a] text-white relative overflow-x-hidden" style={{ fontFamily: "'Geist Sans', 'Inter', system-ui, sans-serif" }}>
      <FilmGrain />

      {/* Ambient auras */}
      <div className="fixed top-[-20%] left-[-10%] w-[700px] h-[700px] rounded-full pointer-events-none" style={{ background: "radial-gradient(circle, rgba(124,92,255,0.1), transparent 60%)", filter: "blur(120px)" }} />
      <div className="fixed bottom-[-20%] right-[-10%] w-[800px] h-[800px] rounded-full pointer-events-none" style={{ background: "radial-gradient(circle, rgba(6,182,212,0.06), transparent 60%)", filter: "blur(140px)" }} />

      {/* Sticky nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/[0.04] bg-[#08080a]/70 backdrop-blur-2xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-[#7C5CFF] animate-glow-pulse" />
            <span className="text-sm font-semibold tracking-tight">The Clubhouse</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            {token && firebaseUser ? (
              <>
                <button onClick={() => navigate("/dashboard")} className="btn-glass rounded-lg px-2 sm:px-3 py-1.5 text-xs text-white/50 flex items-center gap-1.5">
                  <LayoutDashboard className="h-3.5 w-3.5" /><span className="hidden sm:inline">App</span>
                </button>
                <button onClick={() => { useAuthStore.getState().logout(); }} className="btn-glass rounded-lg px-2 sm:px-3 py-1.5 text-xs text-white/50 flex items-center gap-1.5">
                  <LogOut className="h-3.5 w-3.5" /><span className="hidden sm:inline">Sign out</span>
                </button>
              </>
            ) : (
              <>
                <button onClick={() => navigate("/auth")} className="btn-glass rounded-lg px-2 sm:px-3 py-1.5 text-xs text-white/50">Sign in</button>
                <MagneticButton onClick={trySandbox} className="btn-primary rounded-lg px-3 sm:px-4 py-1.5 text-xs font-medium text-white">Drop In</MagneticButton>
              </>
            )}
          </div>
        </div>
      </nav>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 pt-24 sm:pt-28 pb-16">
        {/* Active rooms counter */}
        <div className="flex items-center justify-center mb-8 sm:mb-10 animate-fade-slide-up">
          <div className="flex items-center gap-2.5 rounded-full bg-white/[0.02] border border-white/[0.06] px-3 sm:px-4 py-2">
            <div className="relative"><div className="h-2 w-2 rounded-full bg-green-500" /><div className="absolute inset-0 h-2 w-2 rounded-full bg-green-500 animate-ping" /></div>
            <span className="text-sm text-white/40"><span className="text-white font-semibold">{activeRooms}</span> Active Rooms</span>
          </div>
        </div>

        {/* Hero: 60/40 split */}
        <div className="grid gap-10 lg:gap-16 lg:grid-cols-5 items-start mb-16 sm:mb-24">
          {/* Left: Meeting inputs */}
          <div className="lg:col-span-3 animate-fade-slide-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#7C5CFF]/15 bg-[#7C5CFF]/8 px-3 sm:px-4 py-1.5 text-sm text-[#7C5CFF] mb-6 sm:mb-8">
              <Zap className="h-4 w-4" />Drop in. Get things done.
            </div>

            <h1 className="text-[3.5rem] sm:text-[5.5rem] lg:text-[7rem] font-bold tracking-[-0.04em] leading-[0.85] mb-6 sm:mb-8" style={{ letterSpacing: "-0.04em" }}>
              <span className="text-white/80">The</span><br />
              <span className="gradient-text neon-glow">Clubhouse</span>
            </h1>

            <p className="text-base sm:text-lg text-white/25 max-w-md mb-8 sm:mb-10 leading-relaxed">
              Modern video rooms with AI summaries, real-time collaboration, and shared scratchpads.
              One link. No downloads.
            </p>

            {/* Meeting inputs */}
            <form onSubmit={createMeeting} className="space-y-6 sm:space-y-8 max-w-md">
              <div className="relative group">
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Meeting title"
                  className="w-full bg-transparent border-b border-white/[0.08] pb-3 text-white placeholder-white/15 focus:outline-none focus:border-[#7C5CFF]/40 transition-all duration-500 text-lg"
                />
                <div className="absolute bottom-0 left-0 h-px bg-gradient-to-r from-[#7C5CFF] via-[#A855F7] to-transparent w-0 group-focus-within:w-full transition-all duration-700" />
              </div>
              <div className="relative group">
                <input
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                  placeholder="Room ID (optional)"
                  className="w-full bg-transparent border-b border-white/[0.08] pb-3 text-white placeholder-white/15 focus:outline-none focus:border-[#7C5CFF]/40 transition-all duration-500"
                />
                <div className="absolute bottom-0 left-0 h-px bg-gradient-to-r from-[#7C5CFF] via-[#A855F7] to-transparent w-0 group-focus-within:w-full transition-all duration-700" />
              </div>
              {error && <p className="text-sm text-rose-400">{error}</p>}
              <div className="flex items-center gap-4 pt-2">
                <button type="submit" className="btn-primary flex items-center gap-2 px-6 sm:px-8 py-3 sm:py-3.5 text-sm font-semibold text-white">
                  Drop In <ArrowRight className="h-4 w-4" />
                </button>
                <button onClick={trySandbox} className="flex items-center gap-2 text-sm text-white/20 hover:text-white/50 transition-colors">
                  <Play className="h-4 w-4" />Sandbox
                </button>
              </div>
            </form>

            {/* Quick join */}
            <form onSubmit={quickJoin} className="mt-8 sm:mt-10 flex items-center gap-3 max-w-md">
              <div className="relative group flex-1">
                <input name="quickRoom" placeholder="Enter room ID" className="w-full bg-transparent border-b border-white/[0.06] pb-2 text-sm text-white placeholder-white/10 focus:outline-none focus:border-white/[0.15] transition-all" />
                <div className="absolute bottom-0 left-0 h-px bg-gradient-to-r from-white/15 to-transparent w-0 group-focus-within:w-full transition-all duration-700" />
              </div>
              <button type="submit" className="text-sm text-white/20 hover:text-white/50 transition-colors flex items-center gap-1">
                Enter <ChevronRight className="h-3 w-3" />
              </button>
            </form>
          </div>

          {/* Right: Device preview */}
          <div className="lg:col-span-2 animate-fade-slide-up" style={{ animationDelay: "0.15s" }}>
            <DevicePreview onEnter={trySandbox} />
          </div>
        </div>

        {/* Bento Grid */}
        <div className="mb-16 sm:mb-24">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight mb-3">
              Built for <span className="gradient-text">productivity</span>
            </h2>
            <p className="text-sm sm:text-base text-white/20 max-w-md mx-auto">Everything you need for modern collaboration, nothing you don't.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Large: AI Summarist */}
            <div className="md:col-span-2 md:row-span-2">
              <BentoCard><AIPreview /></BentoCard>
            </div>

            {/* HD Video */}
            <div className="md:col-span-1 lg:col-span-1">
              <BentoCard>
                <div className="space-y-4">
                  <div className="flex items-center gap-2.5">
                    <div className="relative">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7C5CFF]/12 text-[#7C5CFF]"><Video className="h-4.5 w-4.5" /></div>
                      <div className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-green-500 border-2 border-[#08080a]" />
                    </div>
                    <div><h3 className="text-sm font-semibold text-white">HD Video</h3><p className="text-[10px] text-white/20 mono">SFU Architecture</p></div>
                  </div>
                  <div className="rounded-xl bg-white/[0.02] border border-white/[0.06] p-3.5">
                    <div className="flex items-center justify-between mb-2.5">
                      <span className="mono text-[9px] text-white/15 uppercase tracking-wider">Performance</span>
                      <span className="mono text-[9px] text-green-400/70">Optimal</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[11px]"><span className="text-white/30">Latency</span><span className="mono text-white/60">&lt; 50ms</span></div>
                      <div className="h-1 rounded-full bg-white/[0.04] overflow-hidden"><div className="h-full w-[12%] rounded-full bg-green-500/70" /></div>
                      <div className="flex items-center justify-between text-[11px]"><span className="text-white/30">Uptime</span><span className="mono text-white/60">99.9%</span></div>
                      <div className="h-1 rounded-full bg-white/[0.04] overflow-hidden"><div className="h-full w-[99%] rounded-full bg-[#7C5CFF]/60" /></div>
                    </div>
                  </div>
                </div>
              </BentoCard>
            </div>

            {/* Shared Notes */}
            <div className="md:col-span-1 lg:col-span-1">
              <BentoCard><NotesPreview /></BentoCard>
            </div>

            {/* Live Chat + Security combined */}
            <div className="md:col-span-2 lg:col-span-2">
              <BentoCard>
                <div className="space-y-4">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#7C5CFF]/12 text-[#7C5CFF]">
                      <MessageSquare className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white">Live Chat</h3>
                      <p className="text-[10px] text-white/20">Real-time messaging</p>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex justify-end"><div className="rounded-lg bg-[#7C5CFF]/10 px-3 py-1.5 text-[11px] text-white/60 max-w-[85%]">Hey team! 👋</div></div>
                    <div className="flex justify-start"><div className="rounded-lg bg-white/[0.03] px-3 py-1.5 text-[11px] text-white/40 max-w-[85%]">Ready for standup</div></div>
                  </div>
                  <div className="pt-3 border-t border-white/[0.06]">
                    <div className="flex items-center gap-2 mb-2">
                      <Shield className="h-3.5 w-3.5 text-[#D9F99D]/40" />
                      <span className="text-[10px] font-semibold text-[#D9F99D]/50 uppercase tracking-wider">100% End-to-End Encrypted</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5 rounded-md bg-[#D9F99D]/8 px-2 py-1">
                        <Lock className="h-3 w-3 text-[#D9F99D]/40" />
                        <span className="mono text-[9px] text-[#D9F99D]/30">E2E + AES-256</span>
                      </div>
                      <span className="text-[10px] text-white/15">All data encrypted client-side before transmission</span>
                    </div>
                  </div>
                </div>
              </BentoCard>
            </div>
          </div>
        </div>

        {/* Technical Authority */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-16 sm:mb-24">
          {[
            { icon: Activity, color: "[#7C5CFF]", title: "< 100ms Latency", desc: "SFU architecture routes media through optimized edge servers, keeping latency below human perception thresholds." },
            { icon: Server, color: "[#D9F99D]", title: "99.9% Uptime", desc: "Redundant infrastructure with automatic failover. Your meetings never drop, even during peak hours." },
            { icon: Eye, color: "[#06b6d4]", title: "Zero-Knowledge", desc: "We can't see your data. Notes, chats, and recordings are encrypted client-side before transmission." },
          ].map((card) => (
            <div key={card.title} className="bento-card">
              <div className="p-4 sm:p-6 flex items-start gap-3 sm:gap-4">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-${card.color}/10 text-${card.color} flex-shrink-0`}>
                  <card.icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white mb-1">{card.title}</h3>
                  <p className="text-[11px] text-white/20 leading-relaxed">{card.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer CTA */}
        <div className="text-center py-12 sm:py-16 border-t border-white/[0.04]">
          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight mb-3 sm:mb-4">Ready to <span className="gradient-text">drop in</span>?</h2>
          <p className="text-sm sm:text-base text-white/20 mb-6 sm:mb-8 max-w-md mx-auto">No account needed. No downloads required. Just a link.</p>
          <MagneticButton onClick={trySandbox} className="btn-primary inline-flex items-center gap-2 px-8 sm:px-10 py-3 sm:py-4 text-sm sm:text-base font-semibold text-white">
            Enter a Room <ArrowUpRight className="h-5 w-5" />
          </MagneticButton>
        </div>
      </div>
    </div>
  );
}
