import { useState } from "react";

export default function Sidebar({
  drafts, onNewDoc, onLoadDraft, onDeleteDraft,
  currentDraftId, user, onShowAuth, onLogout, saving
}) {
  const [collapsed, setCollapsed] = useState(false);

  if (collapsed) {
    return (
      <div style={{ ...styles.sidebar, width: 48, alignItems: "center" }}>
        <button style={styles.collapseBtn} onClick={() => setCollapsed(false)} title="Expand">▶</button>
      </div>
    );
  }

  return (
    <div style={styles.sidebar}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <div style={styles.logo}>🔁</div>
          <h1 style={styles.title}>MV AROL</h1>
          <p style={styles.titleSub}>PDF Studio</p>
        </div>
        <button style={styles.collapseBtn} onClick={() => setCollapsed(true)} title="Collapse">◀</button>
      </div>

      {/* User */}
      <div style={styles.userBox}>
        {user ? (
          <>
            <div style={styles.userInfo}>
              <div style={styles.avatar}>
                {user.isAnonymous ? "👤" : (user.displayName?.[0] || user.email?.[0] || "U").toUpperCase()}
              </div>
              <div>
                <p style={styles.userName}>
                  {user.isAnonymous ? "Guest User" : (user.displayName || user.email?.split("@")[0])}
                </p>
                <p style={styles.userRole}>{user.isAnonymous ? "Guest mode" : "Signed in"}</p>
              </div>
            </div>
            <button style={styles.logoutBtn} onClick={onLogout}>Sign Out</button>
          </>
        ) : (
          <button style={styles.signInBtn} onClick={onShowAuth}>Sign In to Save Drafts</button>
        )}
      </div>

      {/* New Doc */}
      <button style={styles.newDocBtn} onClick={onNewDoc}>
        + New Document
      </button>

      {saving && <p style={styles.saving}>💾 Saving...</p>}

      {/* Drafts */}
      <div style={styles.draftsSection}>
        <p style={styles.draftsLabel}>MY DRAFTS</p>
        {!user && (
          <p style={styles.noDrafts}>Sign in to save & load drafts</p>
        )}
        {user && drafts.length === 0 && (
          <p style={styles.noDrafts}>No drafts yet. Start writing!</p>
        )}
        {drafts.map(d => (
          <div key={d.id} style={{
            ...styles.draftItem,
            ...(d.id === currentDraftId ? styles.draftItemActive : {})
          }}>
            <button style={styles.draftTitle} onClick={() => onLoadDraft(d)}>
              <span style={styles.draftIcon}>📄</span>
              <span style={styles.draftName}>{d.title || "Untitled"}</span>
            </button>
            <button style={styles.draftDelete} onClick={() => onDeleteDraft(d.id)} title="Delete">✕</button>
          </div>
        ))}
      </div>

      <div style={styles.footer}>
        <p style={styles.footerText}>MV AROL PDF v1.0</p>
        <p style={styles.footerSub}>My Version At Real Oriented Loop</p>
      </div>
    </div>
  );
}

const styles = {
  sidebar: {
    width: 220, background: "#080808", borderRight: "1px solid #1a1a1a",
    display: "flex", flexDirection: "column", gap: 12, padding: 14,
    overflowY: "auto", flexShrink: 0
  },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-start" },
  logo: { fontSize: 24 },
  title: { color: "#c9a84c", margin: "4px 0 0", fontSize: 15, fontFamily: "Georgia, serif" },
  titleSub: { color: "#444", margin: 0, fontSize: 10, letterSpacing: 1 },
  collapseBtn: {
    background: "none", border: "none", color: "#444",
    cursor: "pointer", fontSize: 12, padding: 4
  },
  userBox: { background: "#0e0e0e", borderRadius: 8, padding: 10, border: "1px solid #1a1a1a" },
  userInfo: { display: "flex", gap: 8, alignItems: "center", marginBottom: 8 },
  avatar: {
    width: 30, height: 30, borderRadius: "50%", background: "#c9a84c22",
    display: "flex", alignItems: "center", justifyContent: "center",
    color: "#c9a84c", fontSize: 14, fontWeight: 700, flexShrink: 0
  },
  userName: { color: "#ccc", margin: 0, fontSize: 12, fontWeight: 600 },
  userRole: { color: "#555", margin: 0, fontSize: 10 },
  logoutBtn: {
    width: "100%", padding: "5px 0", background: "transparent",
    border: "1px solid #2a2a2a", borderRadius: 6, color: "#666",
    cursor: "pointer", fontSize: 11
  },
  signInBtn: {
    width: "100%", padding: "8px 0", background: "#c9a84c22",
    border: "1px solid #c9a84c44", borderRadius: 6, color: "#c9a84c",
    cursor: "pointer", fontSize: 12
  },
  newDocBtn: {
    padding: "10px 0", background: "#c9a84c", border: "none",
    borderRadius: 8, color: "#000", fontWeight: 700, cursor: "pointer", fontSize: 13
  },
  saving: { color: "#888", fontSize: 11, margin: 0, textAlign: "center" },
  draftsSection: { flex: 1 },
  draftsLabel: { color: "#444", fontSize: 10, letterSpacing: 2, margin: "0 0 8px" },
  noDrafts: { color: "#444", fontSize: 12, margin: 0 },
  draftItem: {
    display: "flex", alignItems: "center", borderRadius: 6,
    marginBottom: 4, overflow: "hidden", border: "1px solid transparent"
  },
  draftItemActive: { border: "1px solid #c9a84c44", background: "#c9a84c0a" },
  draftTitle: {
    flex: 1, display: "flex", alignItems: "center", gap: 6,
    background: "none", border: "none", cursor: "pointer", padding: "6px 8px", textAlign: "left"
  },
  draftIcon: { fontSize: 12 },
  draftName: { color: "#aaa", fontSize: 12, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  draftDelete: {
    background: "none", border: "none", color: "#444",
    cursor: "pointer", padding: "6px 8px", fontSize: 11,
    flexShrink: 0
  },
  footer: { marginTop: "auto", paddingTop: 12, borderTop: "1px solid #1a1a1a" },
  footerText: { color: "#333", fontSize: 10, margin: 0 },
  footerSub: { color: "#252525", fontSize: 9, margin: "2px 0 0", letterSpacing: 0.5 }
};
