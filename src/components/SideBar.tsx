"use client";

import { memo, useMemo, useState } from "react";
import ThemeToggle from "@components/ThemeToggle";
import ChatList from "@/src/components/ChatList";
import LogoutButton from "@/src/components/LogoutButton";

interface User {
  _id: string;
  name?: string;
  email: string;
  image?: string;
  unreadCount?: number;
}

interface ConversationUser {
  user: User;
  conversationId: string;
}

type Props = {
  users: ConversationUser[];
  currentUserEmail?: string;
  activeUserId?: string;
  onConversationSelect: (id: string, user: User) => void;
  onlineUsers: Set<string>;
};

const Sidebar = ({
  users,
  currentUserEmail,
  activeUserId,
  onConversationSelect,
  onlineUsers
}: Props) => {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const senderData = useMemo(() => 
    users.find(u => u.user.email === currentUserEmail)?.user, 
    [users, currentUserEmail]
  );

  const handleUserClick = async (user: User) => {
    if (!senderData || loadingId === user._id) return;

    setLoadingId(user._id);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/conversation/fetch`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ 
          senderId: senderData._id, 
          receiverId: user._id 
        }),
      });

      if (!res.ok) throw new Error("Failed to fetch conversation");

      const conversation = await res.json();
      onConversationSelect(conversation._id, user);
    } catch (err) {
      console.error("Conversation fetch error:", err);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <aside className="flex flex-col w-90 p-4 bg-gray-50 dark:bg-[#15161b] rounded-l-2xl justify-between border-r border-gray-200 dark:border-gray-800">
      <div className="overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-bold text-xl tracking-tight">Messenger</h1>
          <ThemeToggle />
        </div>

        <nav className="space-y-1">
          {users.map((item) => {
            const isSelf = item.user.email === currentUserEmail;
            const isOnline = onlineUsers.has(item.user._id);
            return (
            <ChatList
              key={item.conversationId || item.user._id}
              data={item}
              active={item.user._id === activeUserId}
              isOnline={isOnline}
              isSelf={isSelf}
              onClick={()=>handleUserClick(item.user)}
            />
            );
          })}
        </nav>
      </div>

      <div className="pt-4 mt-auto">
        <LogoutButton />
      </div>
    </aside>
  );
};

export default memo(Sidebar);