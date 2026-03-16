"use client";

import { useState } from "react";
import Link from "next/link";

export function MobileSidebarToggle() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Hamburger button — hidden on desktop via CSS */}
      <button
        onClick={() => setOpen(true)}
        className="sidebar-mobile-toggle fixed top-4 left-4 z-50 w-10 h-10 rounded-lg flex items-center justify-center"
        style={{
          background: "var(--bg-secondary)",
          border: "1px solid var(--border)",
          color: "var(--text-primary)",
        }}
        aria-label="Abrir menu"
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M3 5h14M3 10h14M3 15h14" />
        </svg>
      </button>

      {/* Overlay + slide-out sidebar */}
      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          {/* Backdrop */}
          <div
            className="absolute inset-0"
            style={{ background: "rgba(0,0,0,0.6)" }}
            onClick={() => setOpen(false)}
          />

          {/* Sidebar panel */}
          <aside
            className="sidebar absolute inset-y-0 left-0 w-64 flex flex-col border-r"
            style={{
              background: "var(--bg-secondary)",
              borderColor: "var(--border)",
            }}
          >
            <div className="p-6 border-b" style={{ borderColor: "var(--border)" }}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
                    style={{
                      background:
                        "linear-gradient(135deg, var(--accent-claude), var(--accent-gemini))",
                    }}
                  >
                    ⚔️
                  </div>
                  <div>
                    <h1 className="font-bold text-sm" style={{ color: "var(--text-primary)" }}>
                      Expert Review
                    </h1>
                    <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                      Dashboard
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center"
                  style={{ color: "var(--text-muted)" }}
                  aria-label="Cerrar menu"
                >
                  ✕
                </button>
              </div>
            </div>
            <nav className="flex-1 p-4">
              <Link
                href="/"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium mb-1"
                style={{ color: "var(--text-secondary)" }}
              >
                <span>📋</span>
                Todos los Debates
              </Link>
            </nav>
            <div className="p-4 border-t" style={{ borderColor: "var(--border)" }}>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                Claude vs Gemini
              </p>
              <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                Revisiones adversariales de codigo
              </p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
