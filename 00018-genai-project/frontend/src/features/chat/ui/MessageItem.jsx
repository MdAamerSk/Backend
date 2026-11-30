import MarkdownRenderer from "./MarkdownRenderer.jsx";

export default function MessageItem({ message, isStreaming = false }) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex w-full justify-end py-2">
        <div className="max-w-[85%] sm:max-w-[75%] rounded-2xl border border-[#D5D1D4] bg-white px-4 py-3 text-sm text-[#1F1A1C] shadow-xs whitespace-pre-wrap leading-relaxed">
          {message.content}
        </div>
      </div>
    );
  }

  // Assistant Message
  return (
    <div className="flex w-full items-start gap-3.5 py-3">
      {/* Assistant Avatar */}
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#867077] text-white shadow-xs">
        <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
          <path
            d="M5 6.75A2.75 2.75 0 0 1 7.75 4h8.5A2.75 2.75 0 0 1 19 6.75v6.5A2.75 2.75 0 0 1 16.25 16H11l-4.5 4v-4.22A2.75 2.75 0 0 1 5 13.25v-6.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M8.5 9h7M8.5 12h4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </div>

      {/* Assistant Body */}
      <div className="min-w-0 flex-1 pt-0.5">
        {message.content ? (
          <div className="text-sm">
            <MarkdownRenderer content={message.content} />
            {isStreaming && (
              <span className="inline-block h-3.5 w-1.5 ml-1 rounded-xs bg-[#867077] animate-pulse align-middle" />
            )}
          </div>
        ) : isStreaming ? (
          <div className="flex items-center gap-1.5 py-2">
            <span className="h-2 w-2 rounded-full bg-[#867077] animate-bounce" style={{ animationDelay: "0ms" }} />
            <span className="h-2 w-2 rounded-full bg-[#867077] animate-bounce" style={{ animationDelay: "150ms" }} />
            <span className="h-2 w-2 rounded-full bg-[#867077] animate-bounce" style={{ animationDelay: "300ms" }} />
          </div>
        ) : (
          <div className="text-xs text-[#A09E9F] italic py-1">No response received</div>
        )}
      </div>
    </div>
  );
}
