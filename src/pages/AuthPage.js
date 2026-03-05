// src/pages/AuthPage.js
import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";

const S = {
  page: { background: "#0f0f13", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', sans-serif", padding: 20 },
  card: { background: "#1a1a22", border: "1px solid #2e2e3e", borderRadius: 20, padding: "36px 32px", width: "100%", maxWidth: 420 },
  title: { fontFamily: "Bebas Neue, sans-serif", fontSize: 52, lineHeight: 0.9, letterSpacing: 2, background: "linear-gradient(135deg,#4ade80 0%,#fb923c 50%,#f43f5e 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text", marginBottom: 6 },
  sub: { fontSize: 13, color: "#666", marginBottom: 28 },
  label: { display: "block", fontSize: 10, textTransform: "uppercase", letterSpacing: 2, color: "#555", marginBottom: 5 },
  input: { width: "100%", background: "#22222e", border: "1px solid #2e2e3e", borderRadius: 10, padding: "11px 14px", color: "#f0f0f5", fontSize: 14, outline: "none", fontFamily: "'DM Sans', sans-serif", marginBottom: 14, boxSizing: "border-box" },
  btn: { width: "100%", padding: 13, border: "none", borderRadius: 10, fontFamily: "Bebas Neue, sans-serif", fontSize: 20, letterSpacing: 2, cursor: "pointer", marginBottom: 12, transition: "all 0.2s" },
  toggle: { textAlign: "center", fontSize: 13, color: "#555" },
  toggleLink: { color: "#4ade80", cursor: "pointer", textDecoration: "underline", marginLeft: 4 },
  error: { background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.3)", borderRadius: 8, padding: "10px 14px", fontSize: 12, color: "#f43f5e", marginBottom: 14 },
};

export default function AuthPage() {
  const { signup, login } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!email || !password) { setError("Please fill in all fields."); return; }
    if (!isLogin && !name) { setError("Please enter your name."); return; }
    if (password.length < 6) { setError("Password must be at least 6 characters."); return; }
    setError(""); setLoading(true);
    try {
      if (isLogin) await login(email, password);
      else await signup(email, password, name);
    } catch (e) {
      const msgs = {
        "auth/user-not-found": "No account found with that email.",
        "auth/wrong-password": "Incorrect password.",
        "auth/email-already-in-use": "An account with this email already exists.",
        "auth/invalid-email": "Please enter a valid email address.",
        "auth/invalid-credential": "Invalid email or password.",
      };
      setError(msgs[e.code] || "Something went wrong. Please try again.");
    }
    setLoading(false);
  }

  return (
    <div style={S.page}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&display=swap'); * { box-sizing: border-box; }`}</style>
      <div style={S.card}>
        <div style={S.title}>45 DAYS</div>
        <div style={S.sub}>Family Fitness Challenge · {isLogin ? "Welcome back!" : "Create your account"}</div>

        {error && <div style={S.error}>{error}</div>}

        {!isLogin && (
          <div>
            <label style={S.label}>Your Name</label>
            <input style={S.input} type="text" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Mom, Dad, Sarah..." />
          </div>
        )}

        <label style={S.label}>Email</label>
        <input style={S.input} type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@email.com" onKeyDown={e => e.key === "Enter" && handleSubmit()} />

        <label style={S.label}>Password</label>
        <input style={S.input} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" onKeyDown={e => e.key === "Enter" && handleSubmit()} />

        <button onClick={handleSubmit} disabled={loading} style={{ ...S.btn, background: isLogin ? "#4ade80" : "#fb923c", color: isLogin ? "#052e1b" : "#2d1500", opacity: loading ? 0.7 : 1 }}>
          {loading ? "..." : isLogin ? "SIGN IN" : "CREATE ACCOUNT"}
        </button>

        <div style={S.toggle}>
          {isLogin ? "New to the challenge?" : "Already have an account?"}
          <span style={S.toggleLink} onClick={() => { setIsLogin(!isLogin); setError(""); }}>
            {isLogin ? " Sign up" : " Sign in"}
          </span>
        </div>
      </div>
    </div>
  );
}
