import { useState } from "react";

function highlightCode(code, language) {
  // A lightweight, robust syntax tokenizer for common languages (js, ts, py, html, css, json, bash, sql)
  const tokens = [];
  let remaining = code;

  // Patterns
  const patterns = [
    // Comments
    { type: "comment", regex: /^(\/\/.*|\/\*[\s\S]*?\*\/|#.*)/ },
    // Strings
    { type: "string", regex: /^("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)/ },
    // Numbers
    { type: "number", regex: /^(\b\d+(\.\d+)?\b)/ },
    // Keywords
    {
      type: "keyword",
      regex:
        /^(\b(const|let|var|function|return|if|else|for|while|import|export|from|default|class|extends|new|this|async|await|try|catch|finally|throw|def|elif|in|is|not|and|or|SELECT|FROM|WHERE|INSERT|UPDATE|DELETE|JOIN|GROUP|ORDER|BY)\b)/,
    },
    // Booleans and null
    { type: "boolean", regex: /^(\b(true|false|null|undefined|None|True|False)\b)/ },
    // Function calls
    { type: "function", regex: /^([a-zA-Z_$][a-zA-Z0-9_$]*)(?=\s*\()/ },
    // Plain word
    { type: "identifier", regex: /^[a-zA-Z_$][a-zA-Z0-9_$]*/ },
    // Whitespace
    { type: "whitespace", regex: /^\s+/ },
    // Punctuation / operator
    { type: "punctuation", regex: /^[^\w\s"'/`#]+/ },
    // Fallback single character
    { type: "other", regex: /^[\s\S]/ },
  ];

  while (remaining.length > 0) {
    let matched = false;
    for (const { type, regex } of patterns) {
      const match = remaining.match(regex);
      if (match) {
        tokens.push({ type, text: match[0] });
        remaining = remaining.slice(match[0].length);
        matched = true;
        break;
      }
    }
    if (!matched) {
      tokens.push({ type: "plain", text: remaining[0] });
      remaining = remaining.slice(1);
    }
  }

  return tokens.map((t, idx) => {
    switch (t.type) {
      case "comment":
        return (
          <span key={idx} className="text-[#A09E9F] italic">
            {t.text}
          </span>
        );
      case "string":
        return (
          <span key={idx} className="text-[#D5D1D4]">
            {t.text}
          </span>
        );
      case "keyword":
        return (
          <span key={idx} className="text-[#E5DCDD] font-medium">
            {t.text}
          </span>
        );
      case "boolean":
      case "number":
        return (
          <span key={idx} className="text-[#C5B8BB]">
            {t.text}
          </span>
        );
      case "function":
        return (
          <span key={idx} className="text-[#F2EEF0]">
            {t.text}
          </span>
        );
      default:
        return t.text;
    }
  });
}

export default function CodeBlock({ code, language = "" }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  const displayLang = language ? language.trim().toLowerCase() : "code";

  return (
    <div className="my-4 rounded-xl border border-[#D5D1D4] overflow-hidden bg-[#1F1A1C] text-[#FEF8FB] shadow-xs text-xs">
      {/* Code Header */}
      <div className="flex items-center justify-between border-b border-[#332B2E] bg-[#272124] px-4 py-2">
        <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-[#B3A8AA]">
          {displayLang}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium text-[#D5D1D4] transition hover:bg-[#383034] hover:text-white"
        >
          {copied ? (
            <>
              <svg className="h-3.5 w-3.5 text-[#D5D1D4]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              <span>Copied!</span>
            </>
          ) : (
            <>
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
              <span>Copy code</span>
            </>
          )}
        </button>
      </div>

      {/* Code Content */}
      <pre className="overflow-x-auto p-4 font-mono text-[13px] leading-relaxed text-[#FEF8FB]">
        <code>{highlightCode(code, displayLang)}</code>
      </pre>
    </div>
  );
}
