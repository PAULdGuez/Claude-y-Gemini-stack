"use client";

import { MarkdownHooks } from "react-markdown";
import type { Components } from "react-markdown";
import remarkGfm from "remark-gfm";

interface ChatBubbleProps {
  role: string;
  content: string;
}

export function ChatBubble({ role, content }: ChatBubbleProps) {
  const isGemini = role === "gemini";
  const isClaude = role === "claude";
  const isSystem = role === "system";

  if (isSystem) {
    return (
      <div className="flex justify-center my-6">
        <div
          className="max-w-2xl px-4 py-3 rounded-lg text-xs text-center"
          style={{
            background: "var(--bg-secondary)",
            color: "var(--text-muted)",
            border: "1px solid var(--border)",
          }}
        >
          {content}
        </div>
      </div>
    );
  }

  const accentColor = isGemini ? "var(--accent-gemini)" : "var(--accent-claude)";
  const name = isGemini ? "Gemini" : "Claude";
  const emoji = isGemini ? "🟣" : "🟠";

  // Custom component overrides for react-markdown to style with dark theme
  const markdownComponents: Components = {
    h1: ({ children }) => (
      <h1
        className="text-xl font-bold mt-5 mb-3 first:mt-0"
        style={{ color: "var(--text-primary)" }}
      >
        {children}
      </h1>
    ),
    h2: ({ children }) => (
      <h2
        className="text-lg font-bold mt-5 mb-2 first:mt-0"
        style={{ color: "var(--text-primary)" }}
      >
        {children}
      </h2>
    ),
    h3: ({ children }) => (
      <h3
        className="text-base font-bold mt-4 mb-2 first:mt-0"
        style={{ color: "var(--text-primary)" }}
      >
        {children}
      </h3>
    ),
    h4: ({ children }) => (
      <h4
        className="text-sm font-bold mt-3 mb-1 first:mt-0"
        style={{ color: "var(--text-primary)" }}
      >
        {children}
      </h4>
    ),
    p: ({ children }) => (
      <p className="my-2 leading-relaxed" style={{ color: "var(--text-primary)" }}>
        {children}
      </p>
    ),
    strong: ({ children }) => (
      <strong className="font-semibold" style={{ color: "var(--text-primary)" }}>
        {children}
      </strong>
    ),
    em: ({ children }) => (
      <em style={{ color: "var(--text-secondary)" }}>{children}</em>
    ),
    ul: ({ children }) => (
      <ul className="my-2 ml-4 space-y-1 list-none">{children}</ul>
    ),
    ol: ({ children }) => (
      <ol className="my-2 ml-4 space-y-1 list-decimal" style={{ color: accentColor }}>
        {children}
      </ol>
    ),
    li: ({ children }) => (
      <li className="flex items-start gap-2" style={{ color: "var(--text-primary)" }}>
        <span className="mt-1.5 flex-shrink-0" style={{ color: accentColor }}>
          •
        </span>
        <span className="flex-1">{children}</span>
      </li>
    ),
    code: ({ children, className }) => {
      // Detect if this is an inline code or a code block
      // react-markdown wraps block code in <pre><code className="language-xxx">
      const isBlock = className?.startsWith("language-");
      if (isBlock) {
        return (
          <code
            className="block text-xs leading-relaxed"
            style={{ color: "var(--text-primary)" }}
          >
            {children}
          </code>
        );
      }
      return (
        <code
          className="px-1.5 py-0.5 rounded text-xs font-mono"
          style={{
            background: "var(--bg-primary)",
            color: "var(--accent-blue)",
            border: "1px solid var(--border)",
          }}
        >
          {children}
        </code>
      );
    },
    pre: ({ children }) => (
      <pre
        className="my-3 p-4 rounded-lg overflow-x-auto text-xs font-mono"
        style={{
          background: "var(--bg-primary)",
          border: "1px solid var(--border)",
        }}
      >
        {children}
      </pre>
    ),
    blockquote: ({ children }) => (
      <blockquote
        className="my-3 pl-4 border-l-2"
        style={{
          borderColor: accentColor,
          color: "var(--text-secondary)",
        }}
      >
        {children}
      </blockquote>
    ),
    a: ({ href, children }) => (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="underline underline-offset-2"
        style={{ color: "var(--accent-blue)" }}
      >
        {children}
      </a>
    ),
    table: ({ children }) => (
      <div className="my-3 overflow-x-auto rounded-lg" style={{ border: "1px solid var(--border)" }}>
        <table className="w-full text-sm">{children}</table>
      </div>
    ),
    thead: ({ children }) => (
      <thead style={{ background: "var(--bg-primary)" }}>{children}</thead>
    ),
    th: ({ children }) => (
      <th
        className="text-left px-3 py-2 text-xs font-medium"
        style={{ color: "var(--text-muted)", borderBottom: "1px solid var(--border)" }}
      >
        {children}
      </th>
    ),
    td: ({ children }) => (
      <td
        className="px-3 py-2 text-xs"
        style={{ color: "var(--text-secondary)", borderBottom: "1px solid var(--border)" }}
      >
        {children}
      </td>
    ),
    hr: () => (
      <hr className="my-4" style={{ borderColor: "var(--border)" }} />
    ),
  };

  return (
    <div className={`flex gap-4 my-6 ${isGemini ? "flex-row-reverse" : ""}`}>
      {/* Avatar */}
      <div className="flex-shrink-0">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold"
          style={{
            background: `color-mix(in srgb, ${accentColor} 12%, transparent)`,
            border: `2px solid color-mix(in srgb, ${accentColor} 25%, transparent)`,
          }}
        >
          {emoji}
        </div>
      </div>

      {/* Bubble */}
      <div className={`flex-1 max-w-[80%] ${isGemini ? "text-right" : ""}`}>
        <p className="text-xs font-semibold mb-2" style={{ color: accentColor }}>
          {name}{" "}
          <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>
            — {isClaude ? "Ejecutor" : "Revisor"}
          </span>
        </p>
        <div
          className="rounded-xl p-5 text-sm leading-relaxed"
          style={{
            background: "var(--bg-card)",
            border: `1px solid color-mix(in srgb, ${accentColor} 15%, transparent)`,
            color: "var(--text-primary)",
            textAlign: "left",
          }}
        >
          <MarkdownHooks components={markdownComponents} remarkPlugins={[remarkGfm]}>{content}</MarkdownHooks>
        </div>
      </div>
    </div>
  );
}
