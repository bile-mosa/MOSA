
"use client";

import { useState } from "react";
import { supabase } from "../../lib/supabase";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSignup(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    setLoading(false);
    setMessage(
      error
        ? error.message
        : "Vérifie ta boîte e-mail pour confirmer ton compte."
    );
  }

  async function handleGoogleSignup() {
    setMessage("");

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) setMessage(error.message);
  }

  return (
    <main style={{
      minHeight: "100vh",
      display: "grid",
      placeItems: "center",
      background: "radial-gradient(circle at top, #292116, #080808 55%)",
      color: "white",
      padding: 24,
      fontFamily: "Arial, sans-serif"
    }}>
      <section style={{
        width: "100%",
        maxWidth: 430,
        padding: 36,
        border: "1px solid #493a20",
        borderRadius: 20,
        background: "rgba(17,17,17,0.94)",
        boxShadow: "0 20px 70px rgba(0,0,0,0.5)"
      }}>
        <div style={{
          color: "#d5ad62",
          fontSize: 15,
          fontWeight: 800,
          letterSpacing: 5,
          marginBottom: 35
        }}>
          MOSA.
        </div>

        <h1 style={{ fontSize: 34, marginBottom: 10 }}>
          Join MOSA
        </h1>

        <p style={{ color: "#aaa", lineHeight: 1.6, marginBottom: 30 }}>
          Your skills. Your proof. Your future.
        </p>

        <button
          onClick={handleGoogleSignup}
          style={{
            width: "100%",
            padding: 15,
            borderRadius: 10,
            background: "#fff",
            color: "#111",
            border: 0,
            cursor: "pointer",
            fontWeight: 700
          }}
        >
          Continue with Google
        </button>

        <p style={{
          textAlign: "center",
          color: "#777",
          margin: "25px 0"
        }}>
          OR CONTINUE WITH EMAIL
        </p>

        <form onSubmit={handleSignup}>
          <label style={{ color: "#ddd", fontSize: 14 }}>
            Email address
          </label>

          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            style={inputStyle}
          />

          <label style={{ color: "#ddd", fontSize: 14 }}>
            Password
          </label>

          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            style={inputStyle}
          />

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: 16,
              borderRadius: 10,
              background: "linear-gradient(135deg, #f0d28d, #b88b3d)",
              color: "#17120a",
              border: 0,
              cursor: "pointer",
              fontWeight: 800,
              marginTop: 12
            }}
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        {message && (
          <p role="status" style={{
            marginTop: 20,
            color: "#d5ad62",
            fontSize: 14
          }}>
            {message}
          </p>
        )}

        <p style={{
          textAlign: "center",
          color: "#777",
          fontSize: 12,
          marginTop: 35
        }}>
          © 2026 MOSA. All rights reserved.
        </p>
      </section>
    </main>
  );
}

const inputStyle: React.CSSProperties = {
  display: "block",
  width: "100%",
  padding: 15,
  marginTop: 9,
  marginBottom: 22,
  borderRadius: 9,
  border: "1px solid #39332a",
  background: "#101010",
  color: "white",
  boxSizing: "border-box",
  outline: "none"
};
