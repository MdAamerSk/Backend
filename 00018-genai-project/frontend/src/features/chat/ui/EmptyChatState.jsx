export default function EmptyChatState({ onSelectPrompt }) {
  const starterCards = [
    {
      title: "Draft a professional email",
      description: "Write a concise, polished follow-up message after a product launch demo.",
      prompt: "Please draft a concise and professional follow-up email after a product demonstration with key action items and next steps.",
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      title: "Explain a technical concept",
      description: "Understand how large language models handle attention and generate tokens.",
      prompt: "Can you explain how attention mechanisms and token generation work in large language models in clear, accessible terms?",
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
        </svg>
      ),
    },
    {
      title: "Code review & optimization",
      description: "Analyze code for performance bottlenecks, best practices, and edge cases.",
      prompt: "Review and optimize a JavaScript async function for rate-limiting and error handling with clear code examples.",
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
        </svg>
      ),
    },
    {
      title: "Brainstorm creative solutions",
      description: "Explore 5 unique product ideas for a focused, distraction-free writing tool.",
      prompt: "Brainstorm 5 innovative feature ideas for a distraction-free, minimalist writing application.",
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="flex h-full flex-col items-center justify-center px-4 py-8 text-center">
      {/* Brand Icon */}
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D5D1D4]/40 text-[#867077]">
        <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6">
          <path
            d="M5 6.75A2.75 2.75 0 0 1 7.75 4h8.5A2.75 2.75 0 0 1 19 6.75v6.5A2.75 2.75 0 0 1 16.25 16H11l-4.5 4v-4.22A2.75 2.75 0 0 1 5 13.25v-6.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M8.5 9h7M8.5 12h4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      </div>

      {/* Greeting */}
      <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#1F1A1C]">
        Where would you like to begin?
      </h2>
      <p className="mt-2 max-w-md text-sm text-[#6E6266]">
        Samvaad is your intelligent workspace for drafting, problem-solving, and creative thinking.
      </p>

      {/* Starter Prompt Cards with strictly left-aligned contents */}
      <div className="mt-8 grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
        {starterCards.map((card, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onSelectPrompt(card.prompt)}
            className="group flex flex-col items-start justify-between rounded-xl border border-[#D5D1D4] bg-white p-4 text-left shadow-xs transition hover:border-[#867077] hover:bg-[#D5D1D4]/20"
          >
            <div className="flex w-full items-start gap-2.5 text-left text-[#867077]">
              <span className="shrink-0 mt-0.5">{card.icon}</span>
              <span className="text-xs font-semibold text-[#1F1A1C] text-left">
                {card.title}
              </span>
            </div>
            <p className="mt-2 w-full text-left text-xs leading-relaxed text-[#6E6266]">
              {card.description}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
