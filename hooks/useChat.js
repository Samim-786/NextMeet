import { useEffect, useState, useCallback, useRef } from "react";

export function useChat({ socket, roomId, userName }) {

  const [messages, setMessages] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const isChatOpenRef = useRef(false);

  // sync ref
  useEffect(() => {
    isChatOpenRef.current = isChatOpen;
  }, [isChatOpen]);

  // reset chat when room changes
  useEffect(() => {
    setMessages([]);
    setUnreadCount(0);
  }, [roomId]);

  // send message
  const sendMessage = useCallback((text) => {

    if (!socket || !roomId || !text?.trim()) return;

    const message = {
      id: crypto.randomUUID(), // prevent duplicates
      roomId,
      message: text.trim(),
      userName,
      timestamp: new Date().toISOString(),
    };

    socket.emit("send-message", message);

    // optimistic update
    setMessages(prev => {
      const updated = [...prev, { ...message, isOwn: true }];

      // limit message list (performance)
      if (updated.length > 200) updated.shift();

      return updated;
    });

  }, [socket, roomId, userName]);

  // receive message
  useEffect(() => {

    if (!socket) return;

    const handleMessage = (data) => {

      // ignore own message if server echoes
      if (data.userName === userName) return;

      setMessages(prev => {

        const updated = [...prev, { ...data, isOwn: false }];

        if (updated.length > 200) updated.shift();

        return updated;
      });

      if (!isChatOpenRef.current) {
        setUnreadCount(prev => prev + 1);
      }

    };

    socket.on("receive-message", handleMessage);

    return () => {
      socket.off("receive-message", handleMessage);
    };

  }, [socket, userName]);

  // toggle chat
  const toggleChat = useCallback(() => {

    setIsChatOpen(prev => {

      const newState = !prev;

      if (newState) {
        setUnreadCount(0);
      }

      return newState;

    });

  }, []);

  return {
    messages,
    unreadCount,
    isChatOpen,
    sendMessage,
    toggleChat,
  };
}