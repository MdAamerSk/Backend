import { useState } from "react";
import { useChat } from "../hooks/useChat.js";
import ChatSidebar from "./ChatSidebar.jsx";
import EmptyChatState from "./EmptyChatState.jsx";
import MessageInput from "./MessageInput.jsx";
import MessageThread from "./MessageThread.jsx";

export default function ChatPage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const {
    activeConversationId,
    conversations,
    messages,
    isStreaming,
    loadingMessages,
    error,
    clearError,
    sendMessage,
    stopGeneration,
    newChat,
  } = useChat();

  const currentConversation = conversations.find((c) => c._id === activeConversationId);
  const title = currentConversation?.title || "New Chat";
  const isEmptyChat = messages.length === 0 && !loadingMessages;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#FEF8FB] text-[#1F1A1C]">
      {/* Left Collapsible Sidebar */}
      <ChatSidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      {/* Main Chat Workspace */}
      <main className="flex flex-1 flex-col overflow-hidden bg-[#FEF8FB]">
        {/* Top Navbar */}
        <header
          className={`flex h-14 shrink-0 items-center justify-between ${
            isEmptyChat ? "" : "border-b border-[#D5D1D4]"
          } bg-[#FEF8FB] px-4 md:px-6`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {/* Show panel toggle + compact + New button ONLY when collapsed */}
            {!sidebarOpen && (
              <div className="flex items-center gap-1.5 mr-2">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  title="Expand sidebar"
                  aria-label="Expand sidebar"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6E6266] transition hover:bg-[#D5D1D4]/40 hover:text-[#1F1A1C]"
                >
                  <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <rect width="18" height="18" x="3" y="3" rx="2" strokeWidth="1.8" />
                    <path d="M9 3v18" strokeWidth="1.8" />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={newChat}
                  title="New chat"
                  className="flex items-center gap-1.5 rounded-lg border border-[#D5D1D4] bg-white px-2.5 py-1 text-xs font-medium text-[#1F1A1C] shadow-xs transition hover:bg-[#D5D1D4]/40"
                >
                  <svg className="h-3.5 w-3.5 text-[#867077]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  <span>New</span>
                </button>
              </div>
            )}

            <div className="flex items-center gap-2 min-w-0">
              <span className="truncate text-xs font-semibold text-[#1F1A1C]">
                {title}
              </span>
              {activeConversationId && (
                <span className="shrink-0 rounded-md border border-[#B3A8AA] bg-[#B3A8AA]/25 px-1.5 py-0.5 text-[10px] font-medium text-[#1F1A1C]">
                  Saved
                </span>
              )}
            </div>
          </div>

          {/* Right side has no duplicate + New button */}
          <div className="flex items-center" />
        </header>

        {/* Error Notification Banner */}
        {error && (
          <div className="mx-4 mt-3 flex items-center justify-between rounded-xl border border-[#F87171] bg-[#FDF2F2] px-4 py-2.5 text-xs text-[#991B1B] shadow-xs md:mx-8">
            <div className="flex items-center gap-2">
              <svg className="h-4 w-4 shrink-0 text-[#991B1B]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={clearError}
              className="text-[#991B1B] hover:text-[#7F1D1D] font-medium"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Central Content Area */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {isEmptyChat ? (
            <div className="flex-1 overflow-y-auto">
              <EmptyChatState onSelectPrompt={sendMessage} />
            </div>
          ) : (
            <MessageThread
              messages={messages}
              isStreaming={isStreaming}
              loadingMessages={loadingMessages}
            />
          )}
        </div>

        {/* Bottom Input Composer */}
        <MessageInput
          onSendMessage={sendMessage}
          onStopGeneration={stopGeneration}
          isStreaming={isStreaming}
          disabled={loadingMessages}
        />
      </main>
    </div>
  );
}
