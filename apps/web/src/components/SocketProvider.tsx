import { useEffect } from "react";
import { useChatStore } from "../store/chatStore";

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const { initSocket, disconnectSocket } = useChatStore();

  useEffect(() => {
    initSocket();
    return () => {
      disconnectSocket();
    };
  }, [initSocket, disconnectSocket]);

  return <>{children}</>;
}
