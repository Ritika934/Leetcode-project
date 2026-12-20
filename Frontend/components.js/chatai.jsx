import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import axiosclient from "../axiosclient";
import { Send, User } from "lucide-react";

// Half solid black and half solid yellow ChatAI icon
const ChatAIIcon = () => (
  <div className="w-9 h-9 rounded-full overflow-hidden border border-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.35)] shrink-0 flex items-center justify-center relative select-none">
    {/* Left half solid black */}
    <div className="absolute left-0 top-0 bottom-0 w-1/2 bg-black" />
    {/* Right half solid yellow */}
    <div className="absolute right-0 top-0 bottom-0 w-1/2 bg-yellow-400" />
    {/* Central core emblem */}
    <div className="relative z-10 w-2 h-2 rounded-full bg-white shadow-sm" />
  </div>
);

function ChatAI({ problem }) {
  const user = useSelector((state) => state.slice1?.user);

  const [message, setMessage] = useState([
    {
      role: "model",
      parts: [{ text: "Hey! I am your AI assistant. Ask me anything about this problem or your approach!" }],
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
  } = useForm();

  const chatContainerRef = useRef(null);
  const messageEndRef = useRef(null);
  const isFirstRender = useRef(true);

  // Prevent jumping the page on initial click / mount: only scroll inside chat container when new messages arrive
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [message, isTyping]);

  const onSubmit = async (data) => {
    if (!data.message || !data.message.trim()) return;
    const userText = data.message.trim();

    const updatedMessages = [
      ...message,
      { role: "user", parts: [{ text: userText }] },
    ];
    setMessage(updatedMessages);
    setIsTyping(true);
    reset();

    try {
      const response = await axiosclient.post("/ai/chat", {
        message: updatedMessages,
        title: problem?.title,
        description: problem?.description,
        testcases: problem?.visibletestCases,
        startcode: problem?.startcode,
      });

      setMessage((prev) => [
        ...prev,
        {
          role: "model",
          parts: [{ text: response.data?.message || "No response received." }],
        },
      ]);
    } catch (error) {
      console.error("AI Chat Error:", error);
      setMessage((prev) => [
        ...prev,
        {
          role: "model",
          parts: [{ text: "Oops! Something went wrong. Please try again." }],
          error: true,
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div
      style={{ backgroundColor: "#000000" }}
      className="flex flex-col h-full min-h-[500px] bg-black text-white font-sans"
    >
      {/* Messages stream directly on solid black background - NO outer box */}
      <div
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar"
      >
        {message.map((msg, index) => {
          const isUser = msg.role === "user";
          return (
            <div
              key={index}
              className={`flex items-end gap-2.5 ${
                isUser ? "justify-end" : "justify-start"
              }`}
            >
              {/* Bot Avatar on Left */}
              {!isUser && <ChatAIIcon />}

              {/* Message Bubble: curved edges with yellow background */}
              <div
                className={`max-w-[78%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                  isUser
                    ? "bg-yellow-400 text-black font-semibold rounded-br-none shadow-[0_2px_12px_rgba(250,204,21,0.2)]"
                    : msg.error
                    ? "bg-red-500/20 text-red-300 border border-red-500/30 rounded-bl-none"
                    : "bg-yellow-400 text-black font-medium rounded-bl-none shadow-[0_2px_12px_rgba(250,204,21,0.2)]"
                }`}
              >
                {msg.parts[0].text}
              </div>

              {/* User Profile Picture on Right */}
              {isUser && (
                <div className="shrink-0 mb-0.5">
                  {user?.profilePicture ? (
                    <img
                      src={user.profilePicture}
                      alt={user.FirstName || "User"}
                      className="w-9 h-9 rounded-full object-cover border-2 border-yellow-400 shadow-sm"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-black border-2 border-yellow-400 text-yellow-400 flex items-center justify-center font-bold text-sm shadow-sm">
                      {user?.FirstName ? (
                        user.FirstName.charAt(0).toUpperCase()
                      ) : (
                        <User size={18} />
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-end gap-2.5 justify-start">
            <ChatAIIcon />
            <div className="bg-yellow-400 text-black font-semibold px-4 py-2.5 rounded-2xl rounded-bl-none flex items-center gap-1.5 shadow-md">
              <span className="w-2 h-2 rounded-full bg-black animate-bounce" />
              <span className="w-2 h-2 rounded-full bg-black animate-bounce [animation-delay:0.2s]" />
              <span className="w-2 h-2 rounded-full bg-black animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}

        <div ref={messageEndRef} />
      </div>

      {/* Input Box: solid black bg, yellow outline, white text, submit button on the right */}
      <div className="p-3 bg-black border-t border-yellow-400/20">
        <form onSubmit={handleSubmit(onSubmit)} className="relative flex items-center gap-2">
          <input
            placeholder="Ask AI anything about this problem..."
            className="flex-1 bg-black text-white placeholder-zinc-500 border border-yellow-400 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-yellow-400 focus:shadow-[0_0_12px_rgba(250,204,21,0.2)]"
            {...register("message", { required: true, minLength: 1 })}
          />
          <button
            type="submit"
            disabled={isTyping}
            className="px-5 py-2.5 bg-yellow-400 text-black font-extrabold rounded-xl hover:bg-yellow-300 active:scale-95 transition-all flex items-center gap-1.5 text-sm shrink-0 cursor-pointer shadow-[0_0_10px_rgba(250,204,21,0.25)] disabled:opacity-50"
          >
            <span>Submit</span>
            <Send size={15} />
          </button>
        </form>
      </div>
    </div>
  );
}

export default ChatAI;
