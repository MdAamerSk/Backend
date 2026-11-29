import { useEffect } from "react";
import { useAuth } from "../../auth/hooks/useAuth.js";
import { useChat } from "../hooks/useChat.js";

export default function ChatSidebar({ isOpen, setIsOpen }) {
  const { user, signOut } = useAuth();
  const {
    conversations,
    activeConversationId,
    loadingConversations,
    loadConversations,
    selectConversation,
    newChat,
  } = useChat();

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  const handleSelect = (id) => {
    selectConversation(id);
    if (window.innerWidth < 768) {
      setIsOpen(false);
    }
  };

  const handleNewChat = () => {
    newChat();
    if (window.innerWidth < 768) {
      setIsOpen(false);
    }
  };

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : "U";

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#1F1A1C]/25 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container - tinted slightly darker than canvas (#F5EFF2 vs #FEF8FB) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-[#D5D1D4] bg-[#F5EFF2] transition-transform duration-200 ease-in-out md:static md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full md:w-0 md:border-r-0 md:overflow-hidden"
        }`}
      >
        {/* Sidebar Header with Brand + Panel toggle icon */}
        <div className="flex h-14 items-center justify-between border-b border-[#D5D1D4] px-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#D5D1D4]/50 text-[#867077]">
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
            <span className="font-semibold text-xs tracking-tight text-[#1F1A1C]">
              Samvaad
            </span>
          </div>

          {/* Panel toggle button in sidebar header */}
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-[#6E6266] transition hover:bg-[#D5D1D4]/40 hover:text-[#1F1A1C]"
          >
            <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <rect width="18" height="18" x="3" y="3" rx="2" strokeWidth="1.8" />
              <path d="M9 3v18" strokeWidth="1.8" />
            </svg>
          </button>
        </div>

        {/* New Chat Button */}
        <div className="p-3">
          <button
            type="button"
            onClick={handleNewChat}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#867077] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-[#6E5B61] focus:outline-none focus:ring-2 focus:ring-[#867077]/30"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>New Chat</span>
          </button>
        </div>

        {/* History List */}
        <div className="flex-1 overflow-y-auto px-3 py-2">
          <div className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-[#A09E9F]">
            Recent Conversations
          </div>

          {loadingConversations ? (
            <div className="space-y-2 px-1 py-2">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="h-9 animate-pulse rounded-lg bg-[#D5D1D4]/40" />
              ))}
            </div>
          ) : conversations.length === 0 ? (
            <div className="px-2 py-8 text-center text-xs text-[#A09E9F]">
              No past conversations
            </div>
          ) : (
            <div className="space-y-1">
              {conversations.map((conv) => {
                const isActive = conv._id === activeConversationId;
                return (
                  <button
                    key={conv._id}
                    type="button"
                    onClick={() => handleSelect(conv._id)}
                    className={`group flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                      isActive
                        ? "bg-[#867077] text-white font-medium shadow-xs"
                        : "text-[#6E6266] hover:bg-[#D5D1D4]/40 hover:text-[#1F1A1C]"
                    }`}
                  >
                    <svg
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? "text-white" : "text-[#A09E9F] group-hover:text-[#1F1A1C]"
                      }`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.8}
                        d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                      />
                    </svg>
                    <span className="truncate flex-1">
                      {conv.title || "Untitled chat"}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* User Profile / Logout */}
        <div className="border-t border-[#D5D1D4] p-3">
          <div className="flex items-center justify-between rounded-xl border border-[#D5D1D4] bg-white p-2.5 shadow-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#B3A8AA]/25 text-xs font-semibold text-[#1F1A1C] border border-[#B3A8AA]">
                {userInitial}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-[#1F1A1C]">
                  {user?.name || "User"}
                </p>
                <p className="truncate text-[11px] text-[#6E6266]">
                  {user?.email || ""}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={signOut}
              title="Sign out"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#6E6266] transition hover:bg-[#D5D1D4]/40 hover:text-[#1F1A1C]"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.8}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
