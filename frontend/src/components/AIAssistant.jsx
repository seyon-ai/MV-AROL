import { useState } from "react";
import { askGroq, suggestFormat } from "../utils/groq";

export default function AIAssistant({ editorContent, onInsert }) {
  const [prompt, setPrompt] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState("write"); // write | format

  const run = async () => {
    if (!prompt.trim() && mode === "write") return;
    setLoading(true);
    setError("");
    setResult("");
    try {
      let res;
      if (mode === "write") {
        res = await askGroq(prompt, editorContent);
      } else {
        res = await suggestFormat(editorContent);
      }
      setResult(res);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const insert = () => {
    if (result && onInsert) {
      onInsert(result);
      setResult("");
      setPrompt("");
    }
  };

  return (
    <div style={styles.panel}>
      <h3 style={styles.heading}>🤖 AI Assistant</h3>
      <p style={styles.sub}>Powered by Groq · Llama 3.3 70B</p>

      <div style={styles.tabs}>
        {["write", "format"].map(m => (
          <button key={m} onClick={() => setMode(m)}
            style={{ ...styles.tab, ...(mode === m ? styles.tabActive : {}) }}>
            {m === "write" ? "✍️ Write" : "🎯 Format"}
          </button>
        ))}
      </div>

      {mode === "write" ? (
        <>
          <textarea
            style={styles.textarea}
            placeholder="Tell AI what to write... e.g. 'Write an introduction about machine learning for a report'"
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            rows={4}
          />
          <button style={styles.runBtn} onClick={run} disabled={loading || !prompt.trim()}>
            {loading ? "⏳ Generating..." : "⚡ Generate"}
          </button>
        </>
      ) : (
        <>
          <p style={styles.formatInfo}>
            AI will analyze your current document and suggest formatting improvements.
          </p>
          <button style={styles.runBtn} onClick={run} disabled={loading || !editorContent}>
            {loading ? "⏳ Analyzing..." : "🔍 Analyze Document"}
          </button>
        </>
      )}

      {error && <p style={styles.error}>{error}</p>}

      {result && (
        <div style={styles.resultBox}>
          <p style={styles.resultLabel}>AI Result:</p>
          <div style={styles.resultText}>{result}</div>
          {mode === "write" && (
            <button style={styles.insertBtn} onClick={insert}>
              ➕ Insert into Document
            </button>
          )}
        </div>
      )}

      {/* Quick prompts */}
      {mode === "write" && (
        <div style={styles.quickSection}>
          <p style={styles.quickLabel}>QUICK PROMPTS</p>
          {[
            "Write an executive summary",
            "Write a professional conclusion",
            "Generate 5 key bullet points",
            "Write an introduction paragraph",
            "Create a table of contents outline"
          ].map(q => (
            <button key={q} style={styles.quickBtn} onClick={() => setPrompt(q)}>
              {q}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  panel: {
    width: 280, background: "#0a0a0a", borderLeft: "1px solid #1a1a1a",
    padding: 16, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10
  },
  heading: { color: "#c9a84c", margin: 0, fontSize: 14, fontFamily: "Georgia, serif" },
  sub: { color: "#444", fontSize: 10, margin: 0, letterSpacing: 1 },
  tabs: { display: "flex", gap: 6, background: "#161616", borderRadius: 8, padding: 4 },
  tab: {
    flex: 1, padding: "7px 0", border: "none", borderRadius: 6,
    background: "transparent", color: "#666", cursor: "pointer", fontSize: 12
  },
  tabActive: { background: "#c9a84c22", color: "#c9a84c" },
  textarea: {
    background: "#161616", border: "1px solid #2a2a2a", borderRadius: 8,
    color: "#ccc", padding: 10, fontSize: 12, resize: "vertical",
    fontFamily: "inherit", outline: "none"
  },
  formatInfo: { color: "#666", fontSize: 12, margin: 0 },
  runBtn: {
    padding: "10px 0", background: "#c9a84c", border: "none",
    borderRadius: 8, color: "#000", fontWeight: 700, cursor: "pointer", fontSize: 13
  },
  error: { color: "#ff6b6b", fontSize: 12, margin: 0 },
  resultBox: {
    background: "#161616", border: "1px solid #c9a84c33",
    borderRadius: 8, padding: 12
  },
  resultLabel: { color: "#c9a84c", fontSize: 11, margin: "0 0 6px", letterSpacing: 1 },
  resultText: { color: "#ccc", fontSize: 12, lineHeight: 1.6, whiteSpace: "pre-wrap", maxHeight: 200, overflowY: "auto" },
  insertBtn: {
    marginTop: 10, padding: "8px 0", width: "100%",
    background: "#1e2e1e", border: "1px solid #2a4a2a",
    borderRadius: 6, color: "#6fbf6f", cursor: "pointer", fontSize: 12
  },
  quickSection: { marginTop: 4 },
  quickLabel: { color: "#444", fontSize: 10, letterSpacing: 2, margin: "0 0 6px" },
  quickBtn: {
    display: "block", width: "100%", padding: "7px 10px", marginBottom: 5,
    background: "#141414", border: "1px solid #222", borderRadius: 6,
    color: "#888", cursor: "pointer", fontSize: 11, textAlign: "left"
  }
};
