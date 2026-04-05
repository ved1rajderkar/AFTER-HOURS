import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth, isConfigured } from "./firebase";
import App from "./App";
import { useAuthStore } from "./store/authStore";
import "./index.css";

function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setFirebaseUser } = useAuthStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isConfigured || !auth) {
      console.warn("Firebase not configured. Add VITE_FIREBASE_* env vars.");
      setLoading(false);
      return;
    }

    const unsub = onAuthStateChanged(auth, async (user: User | null) => {
      if (user) {
        const token = await user.getIdToken();
        setFirebaseUser(user, token);
      } else {
        setFirebaseUser(null, null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  if (loading) return <div className="flex h-screen items-center justify-center bg-[#08080a] text-white">Loading...</div>;

  return <>{children}</>;
}

function CursorGlow() {
  const [pos, setPos] = useState({ x: -500, y: -500 });

  useEffect(() => {
    const handler = (e: MouseEvent) => setPos({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", handler);
    return () => window.removeEventListener("mousemove", handler);
  }, []);

  return (
    <div
      className="cursor-glow"
      style={{ left: pos.x, top: pos.y }}
    />
  );
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CursorGlow />
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
