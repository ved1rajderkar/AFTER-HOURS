import { useCallback, useEffect, useRef, useState } from "react";
import { useChatStore } from "../store/chatStore";

interface Message {
  roomId: string;
  senderId: string;
}

export function useChat(roomId: string) {
  const { messages, typingUsers, joinRoom, leaveRoom, sendMessage, sendTyping } = useChatStore();
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const userId = useRef(`user-${Math.random().toString(36).slice(2, 9)}`);
  const userName = useRef("Guest");

  useEffect(() => {
    joinRoom(roomId);
    return () => {
      leaveRoom(roomId);
    };
  }, [roomId, joinRoom, leaveRoom]);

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
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  }, [input, roomId, sendMessage]);

  const handleTyping = useCallback(
    (value: string) => {
      setInput(value);
      if (!isTyping && value.length > 0) {
        setIsTyping(true);
        sendTyping(roomId, userId.current, true);
      }
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      typingTimeoutRef.current = setTimeout(() => {
        setIsTyping(false);
        sendTyping(roomId, userId.current, false);
      }, 2000);
    },
    [isTyping, roomId, sendTyping]
  );

  return {
    messages: roomMessages,
    input,
    setInput,
    isTyping,
    typingList,
    handleSend,
    handleTyping,
    userId: userId.current,
    userName: userName.current,
  };
}
