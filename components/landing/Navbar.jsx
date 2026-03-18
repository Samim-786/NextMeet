// components/landing/Navbar.jsx
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";

export default function Navbar() {
  const router = useRouter();
  const { data: session } = useSession();

  return (
    <nav
      className="glass"
      style={{
        position: "fixed",
        top: 0, left: 0, right: 0,
        zIndex: 100,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "16px 48px",
      }}
    >
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div
          style={{
            width: 34, height: 34,
            borderRadius: 8,
            background: "var(--gradient-brand)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18,
          }}
        >
          ⚡
        </div>
        <span
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 20, fontWeight: 700,
          }}
        >
          Nex<span className="gradient-text">Meet</span>
        </span>
      </div>

      {/* Nav Links */}
      <div
        style={{
          display: "flex", gap: 32,
          fontSize: 14,
          color: "var(--text-secondary)",
        }}
      >
        {["Features", "How it works", "About"].map((item) => (
          <span
            key={item}
            style={{ cursor: "pointer", transition: "color 0.2s" }}
            onMouseEnter={(e) => (e.target.style.color = "white")}
            onMouseLeave={(e) => (e.target.style.color = "var(--text-secondary)")}
          >
            {item}
          </span>
        ))}
      </div>

      {/* Auth Buttons */}
      <div style={{ display: "flex", gap: 10 }}>
        {session ? (
          <button
            className="btn-primary"
            onClick={() => router.push("/dashboard")}
          >
            Go to Dashboard →
          </button>
        ) : (
          <>
            <Link href="/login">
              <button className="btn-secondary">Sign In</button>
            </Link>
            <Link href="/register">
              <button className="btn-primary">Get Started</button>
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}