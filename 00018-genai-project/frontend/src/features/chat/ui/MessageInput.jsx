import { useEffect, useRef, useState } from "react";

export default function MessageInput({
  onSendMessage,
  onStopGeneration,
  isStreaming,
  disabled,
}) {
  const [content, setContent] = useState("");
  const textareaRef = useRef(null);

  const adjustHeight = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const nextHeight = Math.min(el.scrollHeight, 180);
    el.style.height = `${nextHeight}px`;
  };

  useEffect(() => {
    adjustHeight();
  }, [content]);

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (isStreaming) {
      onStopGeneration?.();
      return;
    }
    const trimmed = content.trim();
    if (!trimmed || disabled) return;

    onSendMessage(trimmed);
    setContent("");

    // Reset height next tick
    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    }, 0);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const canSubmit = content.trim().length > 0 && !disabled;

  return (
    <div className="bg-[#FEF8FB] px-4 py-3 md:px-8">
      <div className="mx-auto max-w-3xl">
        <form
          onSubmit={handleSubmit}
          className="relative flex items-end gap-2 rounded-2xl border border-[#D5D1D4] bg-white p-2 shadow-xs transition-colors focus-within:border-[#867077] focus-within:ring-2 focus-within:ring-[#867077]/15"
        >
          {/* Expanding Textarea */}
          <textarea
            ref={textareaRef}
            rows={1}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isStreaming
                ? "Samvaad is thinking..."
                : "Ask Samvaad a question, paste code, or explore ideas..."
            }
            disabled={disabled}
            className="max-h-44 min-h-[44px] flex-1 resize-none bg-transparent px-3 py-2.5 text-sm text-[#1F1A1C] placeholder-[#A09E9F] focus:outline-none"
          />

          {/* Action / Send Button */}
          <button
            type="submit"
            disabled={!isStreaming && !canSubmit}
            aria-label={isStreaming ? "Stop generation" : "Send message"}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition ${
              isStreaming
                ? "bg-[#1F1A1C] text-white hover:bg-[#332B2E]"
                : canSubmit
                ? "bg-[#867077] text-white hover:bg-[#6E5B61]"
                : "bg-[#D5D1D4]/60 text-[#A09E9F] cursor-not-allowed"
            }`}
          >
            {isStreaming ? (
              // Stop square icon
              <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24">
                <rect x="6" y="6" width="12" height="12" rx="2" />
              </svg>
            ) : (
              // Up arrow / send icon
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 10l7-7m0 0l7 7m-7-7v18"
                />
              </svg>
            )}
          </button>
        </form>

        <p className="mt-2 text-center text-[11px] text-[#A09E9F]">
          Use <kbd className="rounded bg-[#D5D1D4]/40 px-1 py-0.5 font-mono text-[10px]">Enter</kbd> to send, <kbd className="rounded bg-[#D5D1D4]/40 px-1 py-0.5 font-mono text-[10px]">Shift + Enter</kbd> for new line.
        </p>
      </div>
    </div>
  );
}
