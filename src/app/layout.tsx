import type { Metadata } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { MobileSidebarToggle } from "@/components/ui/mobile-sidebar-toggle";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistSans-Variable.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
});

const geistMono = localFont({
  src: "./fonts/GeistMono-Variable.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "Expert Review Dashboard",
  description:
    "Visualiza debates adversariales entre Claude y Gemini para revisiones de codigo",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="antialiased min-h-screen font-[family-name:var(--font-geist-sans)]">
        <div className="flex min-h-screen">
          {/* Mobile sidebar toggle (client component, hidden on desktop via CSS) */}
          <MobileSidebarToggle />

          {/* Desktop sidebar (hidden on mobile via CSS) */}
          <aside
            className="sidebar-desktop sidebar w-64 border-r flex-shrink-0 flex flex-col"
          >
            <div className="p-6 border-b" style={{ borderColor: "var(--border)" }}>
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
            </div>
            <nav className="flex-1 p-4">
              <Link
                href="/"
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

          {/* Main content */}
          <main className="flex-1 overflow-y-auto" style={{ background: "var(--bg-primary)" }}>
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
