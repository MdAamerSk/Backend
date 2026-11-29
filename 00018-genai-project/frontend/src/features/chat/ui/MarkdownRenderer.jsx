import CodeBlock from "./CodeBlock.jsx";

/**
 * Renders inline Markdown elements: bold, italic, code, links.
 */
function renderInlineText(text) {
  if (!text) return null;

  // Split text by inline code, bold, italic, and links
  const parts = [];
  let remaining = text;
  let keyIndex = 0;

  while (remaining.length > 0) {
    // 1. Inline code: `code`
    const codeMatch = remaining.match(/^(.*?)`([^`]+)`([\s\S]*)$/);
    // 2. Bold: **text**
    const boldMatch = remaining.match(/^(.*?)\*\*([^*]+)\*\*([\s\S]*)$/);
    // 3. Italic: *text* or _text_
    const italicMatch = remaining.match(/^(.*?)(?:\*([^*]+)\*|_([^_]+)_)([\s\S]*)$/);
    // 4. Link: [text](url)
    const linkMatch = remaining.match(/^(.*?)\[([^\]]+)\]\(([^)]+)\)([\s\S]*)$/);

    // Find the earliest matching pattern
    const matches = [
      codeMatch && { type: "code", index: codeMatch[1].length, match: codeMatch },
      boldMatch && { type: "bold", index: boldMatch[1].length, match: boldMatch },
      italicMatch && { type: "italic", index: italicMatch[1].length, match: italicMatch },
      linkMatch && { type: "link", index: linkMatch[1].length, match: linkMatch },
    ]
      .filter(Boolean)
      .sort((a, b) => a.index - b.index);

    if (matches.length > 0) {
      const earliest = matches[0];
      const match = earliest.match;
      const prefix = match[1];

      if (prefix) {
        parts.push(<span key={keyIndex++}>{prefix}</span>);
      }

      if (earliest.type === "code") {
        parts.push(
          <code
            key={keyIndex++}
            className="rounded bg-[#D5D1D4]/40 px-1.5 py-0.5 font-mono text-[13px] font-medium text-[#1F1A1C] border border-[#D5D1D4]"
          >
            {match[2]}
          </code>
        );
        remaining = match[3];
      } else if (earliest.type === "bold") {
        parts.push(
          <strong key={keyIndex++} className="font-semibold text-[#1F1A1C]">
            {match[2]}
          </strong>
        );
        remaining = match[3];
      } else if (earliest.type === "italic") {
        parts.push(
          <em key={keyIndex++} className="italic text-[#1F1A1C]">
            {match[2] || match[3]}
          </em>
        );
        remaining = match[4];
      } else if (earliest.type === "link") {
        parts.push(
          <a
            key={keyIndex++}
            href={match[3]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#867077] underline decoration-1 underline-offset-2 hover:text-[#6E5B61]"
          >
            {match[2]}
          </a>
        );
        remaining = match[4];
      }
    } else {
      parts.push(<span key={keyIndex++}>{remaining}</span>);
      break;
    }
  }

  return parts;
}

/**
 * Parses markdown text into blocks: code, table, headers, lists, blockquotes, paragraphs.
 */
function parseBlocks(markdown) {
  if (!markdown) return [];

  const lines = markdown.split("\n");
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // 1. Fenced Code Block
    if (line.trim().startsWith("```")) {
      const lang = line.trim().slice(3).trim();
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // Skip closing ```
      blocks.push({
        type: "code",
        language: lang,
        content: codeLines.join("\n"),
      });
      continue;
    }

    // 2. Table detection (line starts with | and next line has |---)
    if (
      line.trim().startsWith("|") &&
      line.trim().endsWith("|") &&
      i + 1 < lines.length &&
      lines[i + 1].includes("|---")
    ) {
      const headers = line
        .split("|")
        .slice(1, -1)
        .map((cell) => cell.trim());
      i += 2; // skip header and divider

      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const rowCells = lines[i]
          .split("|")
          .slice(1, -1)
          .map((cell) => cell.trim());
        rows.push(rowCells);
        i++;
      }

      blocks.push({
        type: "table",
        headers,
        rows,
      });
      continue;
    }

    // 3. Headings
    if (line.startsWith("#")) {
      const match = line.match(/^(#{1,6})\s+(.*)$/);
      if (match) {
        blocks.push({
          type: "heading",
          level: match[1].length,
          content: match[2],
        });
        i++;
        continue;
      }
    }

    // 4. Horizontal Rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line.trim())) {
      blocks.push({ type: "hr" });
      i++;
      continue;
    }

    // 5. Blockquote
    if (line.trim().startsWith(">")) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      blocks.push({
        type: "blockquote",
        content: quoteLines.join("\n"),
      });
      continue;
    }

    // 6. Unordered List
    if (/^\s*[-*+]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*+]\s+/, ""));
        i++;
      }
      blocks.push({
        type: "ul",
        items,
      });
      continue;
    }

    // 7. Ordered List
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ""));
        i++;
      }
      blocks.push({
        type: "ol",
        items,
      });
      continue;
    }

    // 8. Blank line
    if (!line.trim()) {
      i++;
      continue;
    }

    // 9. Standard Paragraph (collect lines until blank line or special block)
    const pLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith("```") &&
      !lines[i].startsWith("#") &&
      !lines[i].trim().startsWith(">") &&
      !/^\s*[-*+]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !(lines[i].trim().startsWith("|") && i + 1 < lines.length && lines[i + 1].includes("|---"))
    ) {
      pLines.push(lines[i]);
      i++;
    }

    if (pLines.length > 0) {
      blocks.push({
        type: "paragraph",
        content: pLines.join(" "),
      });
    }
  }

  return blocks;
}

export default function MarkdownRenderer({ content }) {
  if (!content) return null;

  const blocks = parseBlocks(content);

  return (
    <div className="space-y-3.5 text-sm leading-relaxed text-[#1F1A1C]">
      {blocks.map((block, idx) => {
        switch (block.type) {
          case "code":
            return (
              <CodeBlock
                key={idx}
                code={block.content}
                language={block.language}
              />
            );

          case "heading": {
            const Tag = `h${Math.min(block.level, 6)}`;
            const sizeClass =
              block.level === 1
                ? "text-xl font-bold tracking-tight text-[#1F1A1C] mt-5 mb-2"
                : block.level === 2
                ? "text-lg font-semibold tracking-tight text-[#1F1A1C] mt-4 mb-2"
                : "text-base font-semibold text-[#1F1A1C] mt-3 mb-1.5";
            return (
              <Tag key={idx} className={sizeClass}>
                {renderInlineText(block.content)}
              </Tag>
            );
          }

          case "ul":
            return (
              <ul key={idx} className="list-disc space-y-1.5 pl-5 text-[#1F1A1C]">
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx} className="leading-relaxed">
                    {renderInlineText(item)}
                  </li>
                ))}
              </ul>
            );

          case "ol":
            return (
              <ol key={idx} className="list-decimal space-y-1.5 pl-5 text-[#1F1A1C]">
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx} className="leading-relaxed">
                    {renderInlineText(item)}
                  </li>
                ))}
              </ol>
            );

          case "blockquote":
            return (
              <blockquote
                key={idx}
                className="border-l-3 border-[#867077] bg-[#D5D1D4]/20 py-2 px-4 rounded-r-lg text-[#6E6266] italic my-2"
              >
                {renderInlineText(block.content)}
              </blockquote>
            );

          case "table":
            return (
              <div key={idx} className="my-4 overflow-x-auto rounded-lg border border-[#D5D1D4]">
                <table className="w-full text-left text-xs text-[#1F1A1C]">
                  <thead className="border-b border-[#D5D1D4] bg-[#D5D1D4]/40 font-semibold">
                    <tr>
                      {block.headers.map((h, hIdx) => (
                        <th key={hIdx} className="px-3.5 py-2.5">
                          {renderInlineText(h)}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D5D1D4] bg-white">
                    {block.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-[#D5D1D4]/15 transition-colors">
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="px-3.5 py-2 text-[#1F1A1C]">
                            {renderInlineText(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          case "hr":
            return <hr key={idx} className="my-4 border-[#D5D1D4]" />;

          case "paragraph":
          default:
            return (
              <p key={idx} className="text-[#1F1A1C] leading-relaxed">
                {renderInlineText(block.content)}
              </p>
            );
        }
      })}
    </div>
  );
}
