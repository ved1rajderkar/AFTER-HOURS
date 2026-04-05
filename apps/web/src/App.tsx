import { Route, Routes, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Auth from "./pages/Auth";
import MeetingRoom from "./pages/MeetingRoom";
import Dashboard from "./pages/Dashboard";
import Channels from "./pages/Channels";
import Notes from "./pages/Notes";
import Whiteboard from "./pages/Whiteboard";
import { SocketProvider } from "./components/SocketProvider";
import { useAuthStore } from "./store/authStore";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { token } = useAuthStore();
  return token ? <>{children}</> : <Navigate to="/auth" />;
}

export default function App() {
  return (
    <SocketProvider>
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route path="/" element={<Home />} />
        <Route path="/meeting/:roomName" element={<MeetingRoom />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/channels" element={<ProtectedRoute><Channels /></ProtectedRoute>} />
        <Route path="/notes" element={<ProtectedRoute><Notes /></ProtectedRoute>} />
        <Route path="/whiteboard" element={<ProtectedRoute><Whiteboard /></ProtectedRoute>} />
      </Routes>
    </SocketProvider>
  );
}
