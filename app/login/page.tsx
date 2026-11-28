
"use client";

import { useState } from "react";
import { getSupabase } from "../../lib/supabase";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const supabase = getSupabase();

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    if (!data.session) {
      setMessage("La session n'a pas été créée. Réessaie.");
      return;
    }

    window.location.assign("/dashboard");
  }

  async function handleGoogleLogin() {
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
        background: "#111",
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
          Welcome back
        </h1>

        <p style={{ color: "#aaa", marginBottom: 30 }}>
          Connecte-toi à ton espace MOSA.
        </p>

        <button onClick={handleGoogleLogin} style={{
          width: "100%",
          padding: 15,
          borderRadius: 10,
          background: "white",
          color: "#111",
          border: 0,
          cursor: "pointer",
          fontWeight: 700
        }}>
          Continue with Google
        </button>

        <p style={{ textAlign: "center", color: "#777", margin: "25px 0" }}>
          OR CONTINUE WITH EMAIL
        </p>

        <form onSubmit={handleLogin}>
          <label>Email address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            style={inputStyle}
          />

          <label>Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Your password"
            style={inputStyle}
          />

          <button type="submit" disabled={loading} style={{
            width: "100%",
            padding: 16,
            borderRadius: 10,
            background: "linear-gradient(135deg, #f0d28d, #b88b3d)",
            color: "#17120a",
            border: 0,
            cursor: "pointer",
            fontWeight: 800,
            marginTop: 12
          }}>
            {loading ? "Connecting..." : "Sign in"}
          </button>
        </form>

        {message && (
          <p style={{ color: "#d5ad62", marginTop: 20 }}>
            {message}
          </p>
        )}

        <p style={{ color: "#888", textAlign: "center", marginTop: 30 }}>
          Don't have an account?{" "}
          <a href="/signup" style={{ color: "#d5ad62" }}>
            Sign up
          </a>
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
  boxSizing: "border-box"
};
