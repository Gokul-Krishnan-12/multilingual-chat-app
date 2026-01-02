"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Sidebar from "./SideBar";
import ChatWindow from "./ChatWindow";
import HistoryPanel from "./HistoryPanel";
import { socket } from "@/lib/socket";

type Props = {
  users: any[];
  currentUserEmail?: any;
};


type ActiveChat = {
  user: any | null;
  conversationId: string | null;
};

export default function ChatLayout({ users, currentUserEmail }: Props) {
  const { data: session } = useSession();
  const currentUserId = session?.user?.id;

  const [activeChat, setActiveChat] = useState<ActiveChat>({
    user: null,
    conversationId: null,
  });

  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());

   useEffect(() => {
    if (!currentUserId) return;

    socket.connect();

    socket.on("connect", () => {
      socket.emit("user:online", currentUserId);
      socket.emit("presence:sync");
    });

    socket.on("presence:update", ({ userId, online }) => {
      setOnlineUsers(prev => {
        const next = new Set(prev);
        online ? next.add(userId) : next.delete(userId);
        return next;
      });
    });

    socket.on("presence:state", (users: string[]) => {
      setOnlineUsers(new Set(users));
    });

    return () => {
      socket.off("presence:update");
      socket.off("presence:state");
      socket.disconnect();
    };
  }, [currentUserId]);

   const handleConversationSelect = (conversationId: string, user: any) => {
    setActiveChat({ user, conversationId });
  };

  return (
    <>

        <Sidebar
          users={users}
          currentUserEmail={currentUserEmail}
          onConversationSelect={handleConversationSelect}
          activeUserId={activeChat.user?._id}
          onlineUsers={onlineUsers}
        />

       <ChatWindow
        receiver={activeChat.user}
        conversationId={activeChat.conversationId}
        isReceiverOnline={
          activeChat.user
            ? onlineUsers.has(activeChat.user._id)
            : false
        }
      />

      <HistoryPanel
        user={activeChat.user}
        isUserOnline={
          activeChat.user
            ? onlineUsers.has(activeChat.user._id)
            : false
        }
      />
     </>
  );
}
