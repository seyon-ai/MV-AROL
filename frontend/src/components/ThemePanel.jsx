const PRESET_THEMES = [
  {
    name: "Dark Gold",
    backgroundColor: "#0a0a0a", textColor: "#e8e8e8",
    accentColor: "#c9a84c", headingColor: "#f0d080",
    fontFamily: "serif", fontSize: 11, pageMargin: 20, textAlign: "left"
  },
  {
    name: "Clean White",
    backgroundColor: "#ffffff", textColor: "#1a1a1a",
    accentColor: "#2563eb", headingColor: "#111111",
    fontFamily: "sans", fontSize: 11, pageMargin: 20, textAlign: "left"
  },
  {
    name: "Cyber Blue",
    backgroundColor: "#050b14", textColor: "#c8e6ff",
    accentColor: "#00cfff", headingColor: "#7ddfff",
    fontFamily: "mono", fontSize: 11, pageMargin: 20, textAlign: "left"
  },
  {
    name: "Terminal",
    backgroundColor: "#0d1117", textColor: "#39ff14",
    accentColor: "#00ff88", headingColor: "#7fff00",
    fontFamily: "mono", fontSize: 10, pageMargin: 18, textAlign: "left"
  },
  {
    name: "Red Report",
    backgroundColor: "#fff8f8", textColor: "#1a0000",
    accentColor: "#cc0000", headingColor: "#880000",
    fontFamily: "serif", fontSize: 11, pageMargin: 22, textAlign: "justify"
  },
  {
    name: "Midnight Purple",
    backgroundColor: "#0d0914", textColor: "#e2d6ff",
    accentColor: "#a855f7", headingColor: "#c084fc",
    fontFamily: "sans", fontSize: 11, pageMargin: 20, textAlign: "left"
  }
];

const ColorRow = ({ label, value, onChange }) => (
  <div style={styles.colorRow}>
    <span style={styles.colorLabel}>{label}</span>
    <div style={styles.colorRight}>
      <input type="color" value={value} onChange={e => onChange(e.target.value)} style={styles.colorPicker} />
      <span style={styles.colorHex}>{value}</span>
    </div>
  </div>
);

export default function ThemePanel({ theme, onChange }) {
  const set = (key, val) => onChange({ ...theme, [key]: val });

  return (
    <div style={styles.panel}>
      <h3 style={styles.heading}>🎨 Theme Engine</h3>

      {/* Presets */}
      <div style={styles.section}>
        <p style={styles.sectionLabel}>PRESETS</p>
        <div style={styles.presetGrid}>
          {PRESET_THEMES.map(p => (
            <button key={p.name} style={{
              ...styles.presetBtn,
              background: p.backgroundColor,
              color: p.accentColor,
              border: `1px solid ${p.accentColor}55`
            }} onClick={() => onChange(p)}>
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* Colors */}
      <div style={styles.section}>
        <p style={styles.sectionLabel}>COLORS</p>
        <ColorRow label="Background" value={theme.backgroundColor} onChange={v => set("backgroundColor", v)} />
        <ColorRow label="Body Text" value={theme.textColor} onChange={v => set("textColor", v)} />
        <ColorRow label="Headings" value={theme.headingColor} onChange={v => set("headingColor", v)} />
        <ColorRow label="Accent" value={theme.accentColor} onChange={v => set("accentColor", v)} />
      </div>

      {/* Typography */}
      <div style={styles.section}>
        <p style={styles.sectionLabel}>TYPOGRAPHY</p>

        <div style={styles.row}>
          <span style={styles.label}>Font</span>
          <select value={theme.fontFamily} onChange={e => set("fontFamily", e.target.value)} style={styles.select}>
            <option value="sans">Sans-serif</option>
            <option value="serif">Serif</option>
            <option value="mono">Monospace</option>
          </select>
        </div>

        <div style={styles.row}>
          <span style={styles.label}>Size ({theme.fontSize}pt)</span>
          <input type="range" min={8} max={16} value={theme.fontSize}
            onChange={e => set("fontSize", Number(e.target.value))} style={styles.range} />
        </div>

        <div style={styles.row}>
          <span style={styles.label}>Align</span>
          <select value={theme.textAlign} onChange={e => set("textAlign", e.target.value)} style={styles.select}>
            <option value="left">Left</option>
            <option value="center">Center</option>
            <option value="right">Right</option>
            <option value="justify">Justify</option>
          </select>
        </div>
      </div>

      {/* Page */}
      <div style={styles.section}>
        <p style={styles.sectionLabel}>PAGE</p>
        <div style={styles.row}>
          <span style={styles.label}>Margin ({theme.pageMargin}mm)</span>
          <input type="range" min={10} max={40} value={theme.pageMargin}
            onChange={e => set("pageMargin", Number(e.target.value))} style={styles.range} />
        </div>
      </div>

      {/* Live Preview Swatch */}
      <div style={{
        ...styles.swatch,
        background: theme.backgroundColor,
        borderColor: theme.accentColor + "55"
      }}>
        <p style={{ color: theme.headingColor, fontWeight: 700, margin: "0 0 4px", fontSize: 14 }}>
          Document Preview
        </p>
        <p style={{ color: theme.textColor, margin: 0, fontSize: 12 }}>
          Body text looks like this in your PDF.
        </p>
        <span style={{ color: theme.accentColor, fontSize: 11 }}>— accent color</span>
      </div>
    </div>
  );
}

const styles = {
  panel: {
    width: 260, background: "#0e0e0e", borderLeft: "1px solid #1e1e1e",
    overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 8
  },
  heading: { color: "#c9a84c", margin: "0 0 8px", fontSize: 14, fontFamily: "Georgia, serif" },
  section: { marginBottom: 12 },
  sectionLabel: {
    color: "#555", fontSize: 10, letterSpacing: 2,
    margin: "0 0 8px", textTransform: "uppercase"
  },
  presetGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 },
  presetBtn: {
    padding: "7px 4px", borderRadius: 6, cursor: "pointer",
    fontSize: 11, fontWeight: 600, transition: "all 0.15s"
  },
  colorRow: {
    display: "flex", justifyContent: "space-between",
    alignItems: "center", marginBottom: 8
  },
  colorLabel: { color: "#aaa", fontSize: 12 },
  colorRight: { display: "flex", alignItems: "center", gap: 8 },
  colorPicker: { width: 32, height: 24, border: "none", borderRadius: 4, cursor: "pointer", background: "none" },
  colorHex: { color: "#666", fontSize: 11, fontFamily: "monospace" },
  row: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  label: { color: "#aaa", fontSize: 12 },
  select: {
    background: "#1a1a1a", border: "1px solid #333", borderRadius: 6,
    color: "#ccc", padding: "4px 8px", fontSize: 12
  },
  range: { width: 100, accentColor: "#c9a84c" },
  swatch: {
    borderRadius: 8, padding: 14, border: "1px solid",
    marginTop: 8
  }
};
