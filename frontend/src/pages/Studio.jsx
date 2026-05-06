import { useState, useEffect, useRef } from "react";
import Editor from "../components/Editor";
import ThemePanel from "../components/ThemePanel";
import AIAssistant from "../components/AIAssistant";
import Sidebar from "../components/Sidebar";
import AuthModal from "../components/AuthModal";
import { useAuth } from "../hooks/useAuth";
import { useDrafts } from "../hooks/useDrafts";
import { logout } from "../firebase/config";

const DEFAULT_THEME = {
  backgroundColor: "#0a0a0a", textColor: "#e8e8e8",
  accentColor: "#c9a84c", headingColor: "#f0d080",
  fontFamily: "serif", fontSize: 11, pageMargin: 20, textAlign: "left"
};

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

export default function Studio() {
  const { user, loading } = useAuth();
  const { drafts, save, remove } = useDrafts(user?.uid);

  const [title, setTitle] = useState("Untitled Document");
  const [content, setContent] = useState("<p>Start writing your document here...</p>");
  const [theme, setTheme] = useState(DEFAULT_THEME);
  const [currentDraftId, setCurrentDraftId] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [genError, setGenError] = useState("");
  const [saving, setSaving] = useState(false);
  const [rightPanel, setRightPanel] = useState("theme"); // theme | ai
  const [insertQueue, setInsertQueue] = useState(null);

  const autoSaveTimer = useRef(null);

  // Auto-save debounce
  useEffect(() => {
    if (!user || !content) return;
    clearTimeout(autoSaveTimer.current);
    autoSaveTimer.current = setTimeout(async () => {
      setSaving(true);
      const id = await save(currentDraftId, title, content, theme);
      if (!currentDraftId) setCurrentDraftId(id);
      setSaving(false);
    }, 2000);
    return () => clearTimeout(autoSaveTimer.current);
  }, [content, title, theme, user]);

  const newDoc = () => {
    setTitle("Untitled Document");
    setContent("<p>Start writing your document here...</p>");
    setTheme(DEFAULT_THEME);
    setCurrentDraftId(null);
  };

  const loadDraft = (d) => {
    setTitle(d.title || "Untitled");
    setContent(d.content || "");
    setTheme(d.theme || DEFAULT_THEME);
    setCurrentDraftId(d.id);
  };

  const manualSave = async () => {
    if (!user) { setShowAuth(true); return; }
    setSaving(true);
    const id = await save(currentDraftId, title, content, theme);
    if (!currentDraftId) setCurrentDraftId(id);
    setSaving(false);
  };

  const generatePDF = async () => {
    setGenerating(true);
    setGenError("");
    try {
      const response = await fetch(`${BACKEND_URL}/generate-pdf`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, theme, title })
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || "PDF generation failed");
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${title.replace(/\s+/g, "_")}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setGenError(e.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleAIInsert = (text) => {
    // Append AI text to editor content
    const newContent = content.replace("</p>", `</p><p>${text.replace(/\n/g, "</p><p>")}</p>`);
    setContent(newContent);
  };

  if (loading) {
    return (
      <div style={styles.loadingScreen}>
        <div style={styles.loadingLogo}>🔁</div>
        <p style={styles.loadingText}>MV AROL PDF</p>
      </div>
    );
  }

  return (
    <div style={styles.app}>
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}

      {/* Sidebar */}
      <Sidebar
        drafts={drafts}
        onNewDoc={newDoc}
        onLoadDraft={loadDraft}
        onDeleteDraft={remove}
        currentDraftId={currentDraftId}
        user={user}
        onShowAuth={() => setShowAuth(true)}
        onLogout={logout}
        saving={saving}
      />

      {/* Main */}
      <div style={styles.main}>
        {/* Top bar */}
        <div style={styles.topBar}>
          <input
            style={styles.titleInput}
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="Document title..."
          />
          <div style={styles.topActions}>
            <div style={styles.panelToggle}>
              <button
                style={{ ...styles.toggleBtn, ...(rightPanel === "theme" ? styles.toggleActive : {}) }}
                onClick={() => setRightPanel("theme")}>
                🎨 Theme
              </button>
              <button
                style={{ ...styles.toggleBtn, ...(rightPanel === "ai" ? styles.toggleActive : {}) }}
                onClick={() => setRightPanel("ai")}>
                🤖 AI
              </button>
            </div>
            <button style={styles.saveBtn} onClick={manualSave} disabled={saving}>
              {saving ? "Saving..." : "💾 Save Draft"}
            </button>
            <button style={styles.pdfBtn} onClick={generatePDF} disabled={generating}>
              {generating ? "⏳ Generating..." : "📄 Export PDF"}
            </button>
          </div>
        </div>

        {genError && (
          <div style={styles.errorBar}>
            ⚠️ {genError} — Make sure your backend is running at {BACKEND_URL}
          </div>
        )}

        {/* Editor + Right panel */}
        <div style={styles.workspace}>
          <Editor
            content={content}
            onChange={setContent}
            theme={theme}
          />
          {rightPanel === "theme"
            ? <ThemePanel theme={theme} onChange={setTheme} />
            : <AIAssistant editorContent={content} onInsert={handleAIInsert} />
          }
        </div>
      </div>
    </div>
  );
}

const styles = {
  app: { display: "flex", height: "100vh", background: "#080808", overflow: "hidden" },
  loadingScreen: {
    height: "100vh", display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center", background: "#080808", gap: 12
  },
  loadingLogo: { fontSize: 48, animation: "spin 2s linear infinite" },
  loadingText: { color: "#c9a84c", fontFamily: "Georgia, serif", fontSize: 18 },
  main: { flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" },
  topBar: {
    display: "flex", alignItems: "center", padding: "10px 16px", gap: 12,
    background: "#0a0a0a", borderBottom: "1px solid #1a1a1a", flexWrap: "wrap"
  },
  titleInput: {
    flex: 1, background: "transparent", border: "none", borderBottom: "1px solid #2a2a2a",
    color: "#e8e8e8", fontSize: 16, padding: "4px 0", outline: "none",
    fontFamily: "Georgia, serif", minWidth: 200
  },
  topActions: { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" },
  panelToggle: { display: "flex", background: "#141414", borderRadius: 8, padding: 3, gap: 3 },
  toggleBtn: {
    padding: "6px 12px", background: "transparent", border: "none",
    borderRadius: 6, color: "#666", cursor: "pointer", fontSize: 12
  },
  toggleActive: { background: "#c9a84c22", color: "#c9a84c" },
  saveBtn: {
    padding: "8px 14px", background: "#1a1a1a", border: "1px solid #333",
    borderRadius: 8, color: "#aaa", cursor: "pointer", fontSize: 13
  },
  pdfBtn: {
    padding: "8px 18px", background: "#c9a84c", border: "none",
    borderRadius: 8, color: "#000", fontWeight: 700, cursor: "pointer", fontSize: 13
  },
  errorBar: {
    background: "#1a0a0a", color: "#ff6b6b", padding: "8px 16px",
    fontSize: 12, borderBottom: "1px solid #3a1a1a"
  },
  workspace: { flex: 1, display: "flex", overflow: "hidden" }
};
