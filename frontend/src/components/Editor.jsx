import { useEditor, EditorContent } from "@tiptap/react";
import Document from "@tiptap/extension-document";
import Paragraph from "@tiptap/extension-paragraph";
import Text from "@tiptap/extension-text";
import Bold from "@tiptap/extension-bold";
import Italic from "@tiptap/extension-italic";
import Underline from "@tiptap/extension-underline";
import Heading from "@tiptap/extension-heading";
import BulletList from "@tiptap/extension-bullet-list";
import OrderedList from "@tiptap/extension-ordered-list";
import ListItem from "@tiptap/extension-list-item";
import Blockquote from "@tiptap/extension-blockquote";
import CodeBlock from "@tiptap/extension-code-block";
import HardBreak from "@tiptap/extension-hard-break";
import HorizontalRule from "@tiptap/extension-horizontal-rule";
import History from "@tiptap/extension-history";
import TextAlign from "@tiptap/extension-text-align";
import { useEffect } from "react";
import Toolbar from "./Toolbar";

export default function Editor({ content, onChange, theme }) {
  const editor = useEditor({
    extensions: [
      Document, Paragraph, Text, Bold, Italic, Underline,
      Heading.configure({ levels: [1, 2, 3] }),
      BulletList, OrderedList, ListItem,
      Blockquote, CodeBlock, HardBreak,
      HorizontalRule, History,
      TextAlign.configure({ types: ["heading", "paragraph"] })
    ],
    content: content || "<p>Start writing your document...</p>",
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    }
  });

  // Sync content when draft loaded
  useEffect(() => {
    if (editor && content && editor.getHTML() !== content) {
      editor.commands.setContent(content);
    }
  }, [content]);

  // Dynamic editor styles from theme
  const editorStyle = {
    backgroundColor: theme.backgroundColor || "#0a0a0a",
    color: theme.textColor || "#e8e8e8",
    fontFamily: theme.fontFamily === "serif" ? "Georgia, serif"
      : theme.fontFamily === "mono" ? "Courier New, monospace"
      : "system-ui, sans-serif",
    fontSize: `${theme.fontSize || 11}pt`,
    textAlign: theme.textAlign || "left"
  };

  return (
    <div style={styles.container}>
      <Toolbar editor={editor} />
      <div style={{ ...styles.editorWrapper, background: editorStyle.backgroundColor }}>
        <div style={{ ...styles.page, ...editorStyle }}>
          <style>{`
            .ProseMirror { outline: none; min-height: 100%; }
            .ProseMirror h1 { color: ${theme.headingColor || "#f0d080"}; font-size: 2em; margin: 0.5em 0 0.3em; }
            .ProseMirror h2 { color: ${theme.headingColor || "#f0d080"}; font-size: 1.5em; margin: 0.5em 0 0.3em; }
            .ProseMirror h3 { color: ${theme.headingColor || "#f0d080"}; font-size: 1.2em; margin: 0.4em 0 0.2em; }
            .ProseMirror p { margin: 0.5em 0; line-height: 1.7; }
            .ProseMirror blockquote {
              border-left: 3px solid ${theme.accentColor || "#c9a84c"};
              color: ${theme.accentColor || "#c9a84c"};
              padding: 8px 16px; margin: 12px 0; font-style: italic;
            }
            .ProseMirror pre {
              background: rgba(128,128,128,0.1); border-radius: 6px;
              padding: 12px; font-family: "Courier New", monospace;
              border: 1px solid rgba(128,128,128,0.2);
            }
            .ProseMirror code { font-family: "Courier New", monospace; }
            .ProseMirror ul, .ProseMirror ol { padding-left: 24px; }
            .ProseMirror li { margin: 4px 0; }
            .ProseMirror hr { border: none; border-top: 1px solid ${theme.accentColor || "#c9a84c"}55; margin: 16px 0; }
            .ProseMirror p.is-editor-empty:first-child::before {
              content: attr(data-placeholder);
              color: #444; pointer-events: none; float: left; height: 0;
            }
          `}</style>
          <EditorContent editor={editor} />
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: { flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" },
  editorWrapper: {
    flex: 1, overflowY: "auto", display: "flex",
    justifyContent: "center", padding: "40px 20px"
  },
  page: {
    width: "100%", maxWidth: 740, minHeight: "calc(297mm * 0.75)",
    padding: "40px 50px", borderRadius: 4,
    boxShadow: "0 4px 40px rgba(0,0,0,0.5)",
    transition: "background 0.3s, color 0.3s"
  }
};
