"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {

  const router = useRouter();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value
    });

    setError("");
  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    try {

      const result = await signIn("credentials", {
        email: form.email.trim(),
        password: form.password,
        redirect: false
      });

      if (result?.error) {

        setError("Invalid email or password");
        setLoading(false);
        return;

      }

      router.push("/dashboard");
      router.refresh();

    } catch (err) {

      setError("Something went wrong. Please try again.");
      setLoading(false);

    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "var(--bg-primary)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        overflow: "hidden",
        padding: "24px",
      }}
    >

      <div className="bg-grid" style={{ position: "absolute", inset: 0 }} />

      <div
        className="glass animate-fadeInScale"
        style={{
          width: "100%",
          maxWidth: 420,
          borderRadius: 20,
          padding: "40px 36px",
          position: "relative",
          zIndex: 10,
        }}
      >

        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 24,
            fontWeight: 700,
            marginBottom: 8,
            textAlign: "center",
          }}
        >
          Welcome back
        </h1>

        <p
          style={{
            color: "var(--text-secondary)",
            fontSize: 14,
            textAlign: "center",
            marginBottom: 32,
          }}
        >
          Sign in to your NexMeet account
        </p>

        {error && (

          <div
            style={{
              padding: "12px 16px",
              borderRadius: 10,
              background: "rgba(239,68,68,0.08)",
              border: "1px solid rgba(239,68,68,0.2)",
              color: "#ef4444",
              fontSize: 13,
              marginBottom: 20,
              textAlign: "center",
            }}
          >
            {error}
          </div>

        )}

        <form onSubmit={handleSubmit}>

          <div style={{ marginBottom: 16 }}>
            <label
              style={{
                display: "block",
                fontSize: 13,
                color: "var(--text-secondary)",
                marginBottom: 8,
                fontWeight: 500,
              }}
            >
              Email address
            </label>

            <input
              className="input"
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              required
              autoComplete="email"
            />
          </div>

          <div style={{ marginBottom: 24 }}>
            <label
              style={{
                fontSize: 13,
                color: "var(--text-secondary)",
                fontWeight: 500,
                marginBottom: 8,
                display: "block",
              }}
            >
              Password
            </label>

            <input
              className="input"
              type="password"
              name="password"
              placeholder="••••••••"
              value={form.password}
              onChange={handleChange}
              required
              minLength={6}
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={loading}
            aria-busy={loading}
            style={{
              width: "100%",
              padding: "13px",
              fontSize: 15,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >

            {loading ? (
              <>
                <span className="animate-spin">⟳</span>
                Signing in...
              </>
            ) : (
              "Sign In →"
            )}

          </button>

        </form>

        <div className="divider" />

        <p
          style={{
            textAlign: "center",
            fontSize: 14,
            color: "var(--text-secondary)",
          }}
        >
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            style={{
              color: "var(--accent-cyan)",
              fontWeight: 600,
            }}
          >
            Create one free
          </Link>
        </p>

      </div>
    </div>
  );
}