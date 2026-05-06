export default function Toolbar({ editor }) {
  if (!editor) return null;

  const btn = (label, action, isActive = false, title = "") => (
    <button
      key={label}
      title={title || label}
      onClick={action}
      style={{
        ...styles.btn,
        ...(isActive ? styles.btnActive : {})
      }}
    >
      {label}
    </button>
  );

  const divider = (key) => <div key={key} style={styles.divider} />;

  return (
    <div style={styles.toolbar}>
      {/* History */}
      {btn("↩", () => editor.chain().focus().undo().run(), false, "Undo")}
      {btn("↪", () => editor.chain().focus().redo().run(), false, "Redo")}
      {divider("d0")}

      {/* Headings */}
      {btn("H1", () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
        editor.isActive("heading", { level: 1 }), "Heading 1")}
      {btn("H2", () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
        editor.isActive("heading", { level: 2 }), "Heading 2")}
      {btn("H3", () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
        editor.isActive("heading", { level: 3 }), "Heading 3")}
      {divider("d1")}

      {/* Inline styles */}
      {btn("B", () => editor.chain().focus().toggleBold().run(),
        editor.isActive("bold"), "Bold")}
      {btn("I", () => editor.chain().focus().toggleItalic().run(),
        editor.isActive("italic"), "Italic")}
      {btn("U", () => editor.chain().focus().toggleUnderline().run(),
        editor.isActive("underline"), "Underline")}
      {divider("d2")}

      {/* Lists */}
      {btn("• List", () => editor.chain().focus().toggleBulletList().run(),
        editor.isActive("bulletList"), "Bullet List")}
      {btn("1. List", () => editor.chain().focus().toggleOrderedList().run(),
        editor.isActive("orderedList"), "Ordered List")}
      {divider("d3")}

      {/* Align */}
      {btn("⬅", () => editor.chain().focus().setTextAlign("left").run(),
        editor.isActive({ textAlign: "left" }), "Align Left")}
      {btn("⬛", () => editor.chain().focus().setTextAlign("center").run(),
        editor.isActive({ textAlign: "center" }), "Align Center")}
      {btn("➡", () => editor.chain().focus().setTextAlign("right").run(),
        editor.isActive({ textAlign: "right" }), "Align Right")}
      {btn("≡", () => editor.chain().focus().setTextAlign("justify").run(),
        editor.isActive({ textAlign: "justify" }), "Justify")}
      {divider("d4")}

      {/* Blocks */}
      {btn("❝ Quote", () => editor.chain().focus().toggleBlockquote().run(),
        editor.isActive("blockquote"), "Blockquote")}
      {btn("</> Code", () => editor.chain().focus().toggleCodeBlock().run(),
        editor.isActive("codeBlock"), "Code Block")}
      {btn("— HR", () => editor.chain().focus().setHorizontalRule().run(),
        false, "Horizontal Rule")}
    </div>
  );
}

const styles = {
  toolbar: {
    display: "flex", flexWrap: "wrap", gap: 4, padding: "10px 12px",
    background: "#111", borderBottom: "1px solid #2a2a2a",
    alignItems: "center"
  },
  btn: {
    padding: "5px 10px", background: "#1e1e1e", border: "1px solid #2a2a2a",
    borderRadius: 6, color: "#bbb", cursor: "pointer", fontSize: 12,
    fontFamily: "monospace", transition: "all 0.15s"
  },
  btnActive: {
    background: "#c9a84c22", color: "#c9a84c", borderColor: "#c9a84c55"
  },
  divider: {
    width: 1, height: 22, background: "#2a2a2a", margin: "0 4px"
  }
};
