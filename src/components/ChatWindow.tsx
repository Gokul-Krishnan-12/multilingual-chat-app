"use client";

import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import ChatMessage from "@/src/components/ChatMessage";
import { socket } from "@/lib/socket";

type ChatWindowProps = {
  receiver: any | null;
  conversationId: string | null;
    isReceiverOnline: boolean;
};

export default function ChatWindow({
  receiver,
  conversationId,
  isReceiverOnline
}: ChatWindowProps) {
  const { data: session } = useSession();
  const currentUserId = session?.user?.id;

  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  const activeConversationRef = useRef<string | null>(null);
  const messagesRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (messages.length === 0) return;

    messagesRef.current?.scrollIntoView({ behavior: 'auto' });
  }, [messages]);

  useEffect(() => {
    if (!conversationId) {
      setMessages([]);
      return;
    }

    let isActive = true;

    // leave previous room
    if (activeConversationRef.current) {
      socket.emit(
        "leave:conversation",
        activeConversationRef.current
      );
    }

    activeConversationRef.current = conversationId;

    socket.emit("join:conversation", conversationId);

    const onReceiveMessage = (newMessage: any) => {
      if (
        newMessage.conversationId !== conversationId
      )
        return;

      setMessages(prev => {
        if (prev.some(m => m._id === newMessage._id))
          return prev;
        return [...prev, newMessage];
      });
    };

    socket.on("receive_message", onReceiveMessage);

    async function fetchMessages() {
      setLoading(true);
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/message/${conversationId}`,
          {
            credentials: "include",
          }
        );

        if (!res.ok) return;

        const data = await res.json();

        if (isActive) {
          setMessages(data.messages || data || []);
        }
      } catch (err) {
        console.error("Fetch messages failed", err);
      } finally {
        if (isActive) setLoading(false);
      }
    }

    fetchMessages();

    return () => {
      isActive = false;
      socket.off("receive_message", onReceiveMessage);
    };
  }, [conversationId]);

  /**
   * SEND MESSAGE
   */
  async function sendMessage() {
    if (!text.trim() || !conversationId) return;

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/message/send`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            conversationId,
            content: text.trim(),
          }),
        }
      );

      if (!res.ok) {
        console.error("Send failed");
        return;
      }

      setText("");
      // sender message is added via REST response,
      // receiver gets it via socket
    } catch (err) {
      console.error("Send error", err);
    }
  }

  /**
   * DATE LABEL
   */
  const getDateLabel = (date: Date) => {
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (date.toDateString() === today.toDateString())
      return "Today";

    if (
      date.toDateString() ===
      yesterday.toDateString()
    )
      return "Yesterday";

    return date.toLocaleDateString(undefined, {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (!receiver) {
    return (
      <main className="flex-1 flex items-center justify-center text-gray-500">
        Select a chat to start messaging
      </main>
    );
  }

  return (
    <main className="flex-1 flex flex-col p-6">
      {/* Header */}
      <div className="flex items-center gap-4 px-4 py-3 mb-3 rounded-xl border bg-white dark:bg-[#1e1f25] dark:border-[#2a2b31]">
        {receiver.image && (
          <Image
            src={receiver.image}
            alt={receiver.name}
            width={40}
            height={40}
            className="rounded-full"
          />
        )}
        <div>
          <div className="font-semibold">
            {receiver.name || receiver.email}
          </div>
          <div
            className={`text-xs ${
              isReceiverOnline ? "text-green-500" : "text-gray-400"
            }`}
          >
            ● {isReceiverOnline ? "Online" : "Offline"}
          </div>

        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto bg-gray-100 dark:bg-[#23242b] rounded-xl p-4 chat-scrollbar">
        {messages.map((message, index) => {
          const currentDate = new Date(
            message.createdAt
          ).toDateString();
          const prevDate =
            index > 0
              ? new Date(
                  messages[index - 1].createdAt
                ).toDateString()
              : null;

          const showDate =
            currentDate !== prevDate;

          return (
            <div key={message._id} ref={messagesRef}>
              {showDate && (
                <div className="flex justify-center my-4">
                  <span className="px-3 py-1 text-xs rounded-full bg-gray-200 dark:bg-[#2f3037]">
                    {getDateLabel(
                      new Date(message.createdAt)
                    )}
                  </span>
                </div>
              )}

              <ChatMessage
                role={
                  message.senderId === currentUserId
                    ? "user"
                    : "receiver"
                }
                text={message.content}
                time={new Date(
                  message.createdAt
                ).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              />
            </div>
          );
        })}
      </div>

      {/* Input */}
      <div className="mt-4 flex gap-3">
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e =>
            e.key === "Enter" && sendMessage()
          }
          className="flex-1 px-4 py-3 rounded-xl outline-none bg-white border dark:bg-[#2a2b31]"
          placeholder={`Message ${receiver.name}`}
        />
        <button
          onClick={sendMessage}
          className="px-4 py-3 rounded-xl bg-indigo-600 text-white"
        >
          ➤
        </button>
      </div>
    </main>
  );
}
