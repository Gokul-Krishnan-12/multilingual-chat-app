type Props = {
  role?: "user" | "receiver";
  text: string;
  time?: string;
};

export default function ChatMessage({ role = "user", text, time }: Props) {
  const isUser = role === "user";

  return (
    <div className={`mb-3 flex ${isUser ? "justify-end" : "justify-start"}`}>
       <div
        className={`
          max-w-[50%] px-4 py-2 text-sm leading-relaxed
          shadow-sm
          ${
            isUser
              ? "bg-indigo-600 text-white rounded-l-xl rounded-tr-xl"
              : "bg-white text-gray-900 dark:bg-[#2a2b31] dark:text-gray-200 rounded-r-xl rounded-tl-xl"
          }
        `}
      >
        {text}
        {time && (
          <div
            className={`mt-1 text-[10px] opacity-70 ${
              isUser ? "text-right" : "text-left"
            }`}
          >
            {time}
          </div>
        )}
      </div>
    </div>
  );
}
