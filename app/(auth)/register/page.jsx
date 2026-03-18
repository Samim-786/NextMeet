"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {

  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setError("");

    const name = form.name.trim();
    const email = form.email.trim();
    const password = form.password;
    const confirmPassword = form.confirmPassword;

    // ─── Validation ─────────────────────────

    if (!name) {
      setError("Name is required");
      setLoading(false);
      return;
    }

    if (!email.includes("@")) {
      setError("Invalid email address");
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    try {

      const res = await fetch("/api/users", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name,
          email,
          password
        })
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Registration failed");
        setLoading(false);
        return;
      }

      // Redirect to login
      router.push("/login?registered=true");

    } catch (err) {

      setError("Something went wrong. Please try again.");
      setLoading(false);

    }
  };

  const passwordsMatch =
    form.confirmPassword &&
    form.password === form.confirmPassword;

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

      {/* Background */}
      <div className="bg-grid" style={{ position: "absolute", inset: 0 }} />

      <div
        className="orb orb-indigo"
        style={{ width: 500, height: 500, top: "-20%", right: "-10%" }}
      />

      <div
        className="orb orb-cyan"
        style={{ width: 400, height: 400, bottom: "-10%", left: "-10%" }}
      />

      {/* Card */}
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

        {/* Logo */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            marginBottom: 32,
          }}
        >

          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 8,
              background: "var(--gradient-brand)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 18,
            }}
          >
            ⚡
          </div>

          <span
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 22,
              fontWeight: 700,
            }}
          >
            Nex<span className="gradient-text">Meet</span>
          </span>

        </div>

        {/* Heading */}
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 24,
            fontWeight: 700,
            marginBottom: 8,
            textAlign: "center",
          }}
        >
          Create account
        </h1>

        <p
          style={{
            color: "var(--text-secondary)",
            fontSize: 14,
            textAlign: "center",
            marginBottom: 32,
          }}
        >
          Join NexMeet for free today
        </p>

        {/* Error */}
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

        {/* Form */}
        <form onSubmit={handleSubmit}>

          {/* Name */}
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
              Full name
            </label>

            <input
              className="input"
              type="text"
              name="name"
              placeholder="Arjun Kumar"
              value={form.name}
              onChange={handleChange}
              required
              autoComplete="name"
            />
          </div>

          {/* Email */}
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

          {/* Password */}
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
              Password
            </label>

            <input
              className="input"
              type="password"
              name="password"
              placeholder="Min. 6 characters"
              value={form.password}
              onChange={handleChange}
              required
              minLength={6}
              autoComplete="new-password"
            />
          </div>

          {/* Confirm Password */}
          <div style={{ marginBottom: 24 }}>
            <label
              style={{
                display: "block",
                fontSize: 13,
                color: "var(--text-secondary)",
                marginBottom: 8,
                fontWeight: 500,
              }}
            >
              Confirm password
            </label>

            <input
              className="input"
              type="password"
              name="confirmPassword"
              placeholder="••••••••"
              value={form.confirmPassword}
              onChange={handleChange}
              required
              autoComplete="new-password"
            />

            {form.confirmPassword && (
              <p
                style={{
                  fontSize: 12,
                  marginTop: 6,
                  color: passwordsMatch
                    ? "var(--accent-green)"
                    : "var(--accent-red)",
                }}
              >
                {passwordsMatch
                  ? "✓ Passwords match"
                  : "✗ Passwords don't match"}
              </p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="btn-primary"
            disabled={
              loading ||
              form.password !== form.confirmPassword
            }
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
                Creating account...
              </>
            ) : (
              "Create Account →"
            )}

          </button>

        </form>

        {/* Divider */}
        <div className="divider" />

        {/* Login link */}
        <p
          style={{
            textAlign: "center",
            fontSize: 14,
            color: "var(--text-secondary)",
          }}
        >
          Already have an account?{" "}
          <Link
            href="/login"
            style={{
              color: "var(--accent-cyan)",
              fontWeight: 600,
            }}
          >
            Sign in
          </Link>
        </p>

      </div>
    </div>
  );
}