"use client";

import Image from "next/image";

type ChatListProps = {
 data: ConversationUser;
  unreadCount?: number;
  active?: boolean;
  onClick: (userId: string) => void;
  isSelf: boolean;
  isOnline: boolean;
};

type ConversationUser = {
  user: User;                
  conversationId: string | null;
  lastMessagePreview?: string | null;
  lastMessageAt?: string | Date | null;
  unreadCount?: number;
};

type User = {
  _id: string;
  name?: string;
  email: string;
  image?: string;
  
};

export default function ChatList({
 data,
  active = false,
  onClick,
  isSelf,
  isOnline
}: ChatListProps) {

  const { user, lastMessagePreview, unreadCount = 0 } = data;
  const initial = user.name?.charAt(0).toUpperCase() || user.email.charAt(0).toUpperCase();

  return (
    <div
      onClick={() => onClick(user._id)}
      role="button"
      aria-selected={active}
      className={`
        group flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer transition-all duration-200
        ${active
          ? "bg-indigo-600 text-white shadow-md shadow-indigo-200 dark:shadow-none"
          : "text-gray-700 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-[#23242b]"}
      `}
    >
      <div className="relative flex-shrink-0">
        {user.image ? (
          <Image
            src={user.image}
            alt={user.name || user.email}
            width={40}
            height={40}
            className="rounded-full object-cover border border-gray-100 dark:border-gray-800"
          />
        ) : (
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm
            ${active ? "bg-indigo-500 text-white" : "bg-indigo-100 text-indigo-600 dark:bg-gray-800 dark:text-gray-500"}`}>
            {initial}
          </div>
        )}

        {isOnline && (
          <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white dark:border-[#15161b] rounded-full" />
        )}
      </div>

      <div className="flex flex-col flex-1 min-w-0">
        <span className="font-bold truncate text-sm text-white">
          {user.name} {isSelf && <span className="text-[10px] ml-1 font-normal">(You)</span>}
        </span>
        {lastMessagePreview && (
          <p className={`text-xs truncate ${active ? "text-indigo-100" : "text-gray-500"} ${unreadCount > 0 ? "text-white font-bold opacity-80" :""}`}>
            {lastMessagePreview}
          </p>
        )}
      </div>

      {unreadCount > 0 && (
        <span className={`
          ml-auto min-w-[20px] h-5 px-1.5 flex items-center justify-center rounded-full text-[10px] font-bold
          ${active ? "bg-white text-indigo-600" : "bg-indigo-600 text-white"}
        `}>
          {unreadCount > 99 ? '99+' : unreadCount}
        </span>
      )}
    </div>
  );
}