import { useState } from "react";
import { signInGoogle, signInEmail, signUpEmail, signInAnon } from "../firebase/config";

export default function AuthModal({ onClose }) {
  const [mode, setMode] = useState("login"); // login | signup
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handle = async (fn) => {
    setError("");
    setLoading(true);
    try {
      await fn();
      onClose();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={styles.modal}>
        <div style={styles.logo}>🔁</div>
        <h2 style={styles.title}>MV AROL PDF</h2>
        <p style={styles.sub}>My Version At Real Oriented Loop</p>

        <div style={styles.tabs}>
          {["login", "signup"].map(m => (
            <button key={m} onClick={() => setMode(m)}
              style={{ ...styles.tab, ...(mode === m ? styles.tabActive : {}) }}>
              {m === "login" ? "Sign In" : "Sign Up"}
            </button>
          ))}
        </div>

        <button style={styles.googleBtn} onClick={() => handle(signInGoogle)} disabled={loading}>
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" width={18} alt="G" />
          Continue with Google
        </button>

        <div style={styles.divider}><span>or</span></div>

        <input style={styles.input} type="email" placeholder="Email address"
          value={email} onChange={e => setEmail(e.target.value)} />
        <input style={styles.input} type="password" placeholder="Password"
          value={password} onChange={e => setPassword(e.target.value)} />

        {error && <p style={styles.error}>{error}</p>}

        <button style={styles.primaryBtn} disabled={loading}
          onClick={() => handle(() => mode === "login"
            ? signInEmail(email, password)
            : signUpEmail(email, password))}>
          {loading ? "..." : mode === "login" ? "Sign In" : "Create Account"}
        </button>

        <button style={styles.guestBtn} onClick={() => handle(signInAnon)} disabled={loading}>
          Continue as Guest
        </button>

        <p style={styles.switchText}>
          {mode === "login" ? "No account? " : "Have an account? "}
          <span style={styles.switchLink} onClick={() => setMode(mode === "login" ? "signup" : "login")}>
            {mode === "login" ? "Sign up" : "Sign in"}
          </span>
        </p>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)",
    display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000,
    backdropFilter: "blur(6px)"
  },
  modal: {
    background: "#0e0e0e", border: "1px solid #c9a84c44",
    borderRadius: 16, padding: "40px 36px", width: 380,
    display: "flex", flexDirection: "column", gap: 12,
    boxShadow: "0 0 60px #c9a84c22"
  },
  logo: { fontSize: 32, textAlign: "center" },
  title: { color: "#c9a84c", margin: 0, textAlign: "center", fontFamily: "Georgia, serif", fontSize: 22 },
  sub: { color: "#666", margin: 0, textAlign: "center", fontSize: 11, letterSpacing: 1 },
  tabs: { display: "flex", gap: 8, background: "#1a1a1a", borderRadius: 8, padding: 4 },
  tab: {
    flex: 1, padding: "8px 0", border: "none", borderRadius: 6,
    background: "transparent", color: "#888", cursor: "pointer", fontSize: 13
  },
  tabActive: { background: "#c9a84c22", color: "#c9a84c" },
  googleBtn: {
    display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
    padding: "11px 0", background: "#1e1e1e", border: "1px solid #333",
    borderRadius: 8, color: "#eee", cursor: "pointer", fontSize: 14
  },
  divider: {
    textAlign: "center", color: "#444", fontSize: 12,
    borderTop: "1px solid #222", paddingTop: 12, marginTop: 4
  },
  input: {
    padding: "11px 14px", background: "#1a1a1a", border: "1px solid #333",
    borderRadius: 8, color: "#eee", fontSize: 14, outline: "none"
  },
  error: { color: "#ff6b6b", fontSize: 12, margin: 0 },
  primaryBtn: {
    padding: "12px 0", background: "#c9a84c", border: "none",
    borderRadius: 8, color: "#000", fontWeight: 700, cursor: "pointer", fontSize: 14
  },
  guestBtn: {
    padding: "10px 0", background: "transparent", border: "1px solid #444",
    borderRadius: 8, color: "#888", cursor: "pointer", fontSize: 13
  },
  switchText: { color: "#666", fontSize: 12, textAlign: "center", margin: 0 },
  switchLink: { color: "#c9a84c", cursor: "pointer" }
};
