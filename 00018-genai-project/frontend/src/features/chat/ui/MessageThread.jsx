import { useEffect, useRef, useState } from "react";
import MessageItem from "./MessageItem.jsx";

export default function MessageThread({ messages, isStreaming, loadingMessages }) {
  const containerRef = useRef(null);
  const bottomRef = useRef(null);
  const [userScrolledUp, setUserScrolledUp] = useState(false);

  // Detect user manual scrolling
  const handleScroll = () => {
    if (!containerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
    const isAtBottom = scrollHeight - scrollTop - clientHeight < 100;
    setUserScrolledUp(!isAtBottom);
  };

  // Scroll to bottom when new messages arrive or while streaming, unless scrolled up
  useEffect(() => {
    if (!userScrolledUp && bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isStreaming, userScrolledUp]);

  if (loadingMessages) {
    return (
      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-6 md:px-8 max-w-3xl mx-auto w-full">
        <div className="flex justify-end">
          <div className="h-10 w-48 animate-pulse rounded-2xl bg-[#D5D1D4]/40" />
        </div>
        <div className="flex items-start gap-3">
          <div className="h-7 w-7 animate-pulse rounded-lg bg-[#D5D1D4]/40" />
          <div className="space-y-2 flex-1">
            <div className="h-4 w-3/4 animate-pulse rounded bg-[#D5D1D4]/40" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-[#D5D1D4]/40" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className="flex-1 overflow-y-auto px-4 py-6 md:px-8"
    >
      <div className="mx-auto max-w-3xl space-y-4">
        {messages.map((msg, index) => {
          const isLast = index === messages.length - 1;
          return (
            <MessageItem
              key={msg._id || index}
              message={msg}
              isStreaming={isLast && isStreaming && msg.role === "assistant"}
            />
          );
        })}
        <div ref={bottomRef} className="h-2" />
      </div>

      {/* Floating Scroll to Bottom pill if user scrolled up */}
      {userScrolledUp && (
        <button
          type="button"
          onClick={() => {
            setUserScrolledUp(false);
            bottomRef.current?.scrollIntoView({ behavior: "smooth" });
          }}
          className="fixed bottom-24 right-8 z-30 flex h-9 w-9 items-center justify-center rounded-full border border-[#D5D1D4] bg-white text-[#1F1A1C] shadow-md transition hover:bg-[#D5D1D4]/40"
          title="Scroll to bottom"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
          </svg>
        </button>
      )}
    </div>
  );
}
