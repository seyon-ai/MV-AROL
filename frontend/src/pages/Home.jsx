import { useNavigate } from "react-router-dom";
import { useState } from "react";
import AuthModal from "../components/AuthModal";
import { signInAnon } from "../firebase/config";

export default function Home() {
  const navigate = useNavigate();
  const [showAuth, setShowAuth] = useState(false);

  const startGuest = async () => {
    await signInAnon();
    navigate("/studio");
  };

  const features = [
    { icon: "✍️", title: "Rich Text Editor", desc: "TipTap-powered editor with headings, lists, blockquotes, code blocks & more" },
    { icon: "🎨", title: "Full Theme Engine", desc: "6 presets + full custom color picker. Background, text, headings, accent — all yours" },
    { icon: "🤖", title: "Groq AI Assistant", desc: "Llama 3.3 70B writes sections, suggests formatting, and improves your content" },
    { icon: "📄", title: "Python PDF Export", desc: "ReportLab backend generates pixel-perfect styled PDFs matching your theme exactly" },
    { icon: "💾", title: "Firebase Drafts", desc: "Save & load unlimited drafts. Auto-saves as you type so nothing is ever lost" },
    { icon: "🔒", title: "Auth Options", desc: "Google, Email/Password, or continue as Guest — your choice" }
  ];

  return (
    <div style={styles.page}>
      {showAuth && <AuthModal onClose={() => { setShowAuth(false); navigate("/studio"); }} />}

      {/* Hero */}
      <div style={styles.hero}>
        <div style={styles.badge}>🔁 My Version At Real Oriented Loop</div>
        <h1 style={styles.heroTitle}>
          <span style={styles.mv}>MV AROL</span>
          <span style={styles.pdf}> PDF</span>
        </h1>
        <p style={styles.heroSub}>
          A professional PDF studio with a rich text editor, full theme engine,<br />
          AI writing assistant, and Python-powered export.
        </p>
        <div style={styles.heroActions}>
          <button style={styles.ctaPrimary} onClick={() => setShowAuth(true)}>
            Sign In & Start Creating
          </button>
          <button style={styles.ctaSecondary} onClick={startGuest}>
            Try as Guest →
          </button>
        </div>
      </div>

      {/* Features */}
      <div style={styles.features}>
        {features.map(f => (
          <div key={f.title} style={styles.featureCard}>
            <div style={styles.featureIcon}>{f.icon}</div>
            <h3 style={styles.featureTitle}>{f.title}</h3>
            <p style={styles.featureDesc}>{f.desc}</p>
          </div>
        ))}
      </div>

      {/* CTA */}
      <div style={styles.cta}>
        <h2 style={styles.ctaTitle}>Ready to build your PDF?</h2>
        <button style={styles.ctaPrimary} onClick={() => navigate("/studio")}>
          Open Studio →
        </button>
      </div>

      <footer style={styles.footer}>
        <p>MV AROL PDF · Built with React, Flask, ReportLab, Firebase & Groq AI</p>
      </footer>
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh", background: "#080808",
    display: "flex", flexDirection: "column", alignItems: "center"
  },
  hero: {
    padding: "100px 24px 60px", textAlign: "center",
    maxWidth: 700, display: "flex", flexDirection: "column", alignItems: "center", gap: 20
  },
  badge: {
    padding: "6px 18px", background: "#c9a84c11",
    border: "1px solid #c9a84c33", borderRadius: 20,
    color: "#c9a84c", fontSize: 12, letterSpacing: 1
  },
  heroTitle: { margin: 0, lineHeight: 1.1 },
  mv: {
    display: "block", fontSize: "clamp(48px, 8vw, 80px)",
    color: "#c9a84c", fontFamily: "Georgia, serif"
  },
  pdf: {
    display: "block", fontSize: "clamp(48px, 8vw, 80px)",
    color: "#e8e8e8", fontFamily: "Georgia, serif"
  },
  heroSub: { color: "#888", fontSize: 16, lineHeight: 1.7, margin: 0 },
  heroActions: { display: "flex", gap: 14, flexWrap: "wrap", justifyContent: "center" },
  ctaPrimary: {
    padding: "14px 32px", background: "#c9a84c", border: "none",
    borderRadius: 10, color: "#000", fontWeight: 700, cursor: "pointer", fontSize: 15
  },
  ctaSecondary: {
    padding: "14px 32px", background: "transparent",
    border: "1px solid #333", borderRadius: 10, color: "#aaa", cursor: "pointer", fontSize: 15
  },
  features: {
    display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: 20, padding: "0 24px 60px", maxWidth: 900, width: "100%"
  },
  featureCard: {
    background: "#0e0e0e", border: "1px solid #1e1e1e", borderRadius: 12,
    padding: "24px 20px", transition: "border-color 0.2s"
  },
  featureIcon: { fontSize: 28, marginBottom: 12 },
  featureTitle: { color: "#c9a84c", margin: "0 0 8px", fontSize: 15, fontFamily: "Georgia, serif" },
  featureDesc: { color: "#666", fontSize: 13, lineHeight: 1.6, margin: 0 },
  cta: {
    padding: "40px 24px 60px", textAlign: "center",
    display: "flex", flexDirection: "column", alignItems: "center", gap: 20
  },
  ctaTitle: { color: "#e8e8e8", fontFamily: "Georgia, serif", margin: 0, fontSize: 28 },
  footer: { borderTop: "1px solid #1a1a1a", width: "100%", textAlign: "center", padding: 24 },
};

// add to footer p
const footerPStyle = { color: "#333", fontSize: 12 };
