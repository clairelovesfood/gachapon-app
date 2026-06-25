import { useState, useEffect, useRef, useCallback } from "react";

// ---------- Palette / tokens ----------
// Capsule red #E8483C, capsule yellow #FFC93C, capsule blue #4A9DE0,
// deep navy body #1A1A2E, cream backdrop #FFF8EE

const CAPSULE_COLORS = [
  { body: "#E8483C", cap: "#FF6B5E" },
  { body: "#FFC93C", cap: "#FFE08A" },
  { body: "#4A9DE0", cap: "#7FC0F0" },
  { body: "#4CAF7D", cap: "#7ED4A3" },
  { body: "#B673D6", cap: "#D6A8EC" },
];

function encodeMessages(messages) {
  const json = JSON.stringify(messages);
  return btoa(encodeURIComponent(json));
}

function decodeMessages(hash) {
  try {
    const json = decodeURIComponent(atob(hash));
    const parsed = JSON.parse(json);
    if (Array.isArray(parsed) && parsed.every((m) => typeof m === "string")) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function getHashData() {
  const hash = window.location.hash.replace(/^#/, "");
  if (!hash) return null;
  return decodeMessages(hash);
}

// ---------- Capsule (visual) ----------
function Capsule({ colorIdx, size = 1, style, popped }) {
  const c = CAPSULE_COLORS[colorIdx % CAPSULE_COLORS.length];
  const px = 64 * size;
  return (
    <div
      style={{
        width: px,
        height: px,
        position: "relative",
        ...style,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: px,
          height: px / 2 + 4,
          borderRadius: `${px}px ${px}px 0 0`,
          background: `linear-gradient(180deg, ${c.cap} 0%, ${c.body} 100%)`,
          boxShadow: "inset 0 -3px 6px rgba(0,0,0,0.15), inset 0 3px 4px rgba(255,255,255,0.35)",
          transform: popped ? "translateY(-14px) rotate(-8deg)" : "none",
          transition: "transform 0.4s cubic-bezier(.34,1.56,.64,1)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          width: px,
          height: px / 2 + 4,
          borderRadius: `0 0 ${px}px ${px}px`,
          background: `linear-gradient(180deg, #fff 0%, #f1f1f1 100%)`,
          boxShadow: "inset 0 3px 6px rgba(0,0,0,0.06)",
          transform: popped ? "translateY(14px) rotate(6deg)" : "none",
          transition: "transform 0.4s cubic-bezier(.34,1.56,.64,1)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: px / 2 - 2,
          left: 0,
          width: px,
          height: 4,
          background: "rgba(0,0,0,0.12)",
          opacity: popped ? 0 : 1,
        }}
      />
    </div>
  );
}

// ---------- Machine ----------
function Machine({ onSpin, spinning, disabled }) {
  const [crankAngle, setCrankAngle] = useState(0);

  const handleCrank = () => {
    if (spinning || disabled) return;
    setCrankAngle((a) => a + 360);
    onSpin();
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div
        style={{
          width: 260,
          height: 280,
          borderRadius: "130px 130px 28px 28px",
          background: "linear-gradient(180deg, #FF6B5E 0%, #E8483C 55%, #D33A2F 100%)",
          boxShadow: "0 18px 40px rgba(26,26,46,0.35), inset 0 -10px 20px rgba(0,0,0,0.15)",
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* glass dome window */}
        <div
          style={{
            width: 170,
            height: 170,
            borderRadius: "50%",
            background:
              "radial-gradient(circle at 35% 30%, rgba(255,255,255,0.9), rgba(255,255,255,0.25) 40%, rgba(255,255,255,0.08) 70%)",
            border: "6px solid rgba(255,255,255,0.55)",
            position: "absolute",
            top: 28,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "center",
            gap: 2,
            overflow: "hidden",
            padding: 10,
          }}
        >
          {Array.from({ length: 9 }).map((_, i) => (
            <Capsule key={i} colorIdx={i} size={0.34} />
          ))}
        </div>

        {/* coin slot label */}
        <div
          style={{
            position: "absolute",
            bottom: 60,
            background: "#1A1A2E",
            color: "#FFF8EE",
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.08em",
            padding: "4px 12px",
            borderRadius: 6,
            fontFamily: "system-ui, sans-serif",
          }}
        >
          PULL FOR A NOTE
        </div>

        {/* dispenser slot */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            width: 70,
            height: 26,
            background: "#1A1A2E",
            borderRadius: "4px 4px 0 0",
          }}
        />
      </div>

      {/* crank */}
      <button
        onClick={handleCrank}
        disabled={spinning || disabled}
        aria-label="Turn the crank to get a message"
        style={{
          marginTop: -18,
          width: 64,
          height: 64,
          borderRadius: "50%",
          background: "#FFC93C",
          border: "4px solid #1A1A2E",
          cursor: disabled ? "default" : "pointer",
          position: "relative",
          zIndex: 2,
          boxShadow: "0 6px 0 #C99A1F",
          opacity: disabled ? 0.5 : 1,
        }}
      >
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            width: 30,
            height: 6,
            background: "#1A1A2E",
            borderRadius: 3,
            transform: `translate(-50%,-50%) rotate(${crankAngle}deg)`,
            transition: spinning ? "transform 0.9s cubic-bezier(.5,0,.3,1)" : "none",
          }}
        />
      </button>
    </div>
  );
}

// ---------- Creator view ----------
function CreatorView({ onGenerate }) {
  const [messages, setMessages] = useState(["", "", ""]);
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);

  const updateMessage = (i, val) => {
    const next = [...messages];
    next[i] = val;
    setMessages(next);
  };

  const addField = () => setMessages((m) => [...m, ""]);
  const removeField = (i) =>
    setMessages((m) => (m.length > 1 ? m.filter((_, idx) => idx !== i) : m));

  const generate = () => {
    const cleaned = messages.map((m) => m.trim()).filter(Boolean);
    if (cleaned.length === 0) return;
    const hash = encodeMessages(cleaned);
    const url = `${window.location.origin}${window.location.pathname}#${hash}`;
    setLink(url);
    setCopied(false);
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard may be unavailable; selection fallback
    }
  };

  return (
    <div
      style={{
        maxWidth: 480,
        margin: "0 auto",
        padding: "32px 20px 60px",
        fontFamily: "'Nunito', system-ui, sans-serif",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&family=Nunito:wght@400;600;700&display=swap');
        .gacha-title { font-family: 'Baloo 2', system-ui, sans-serif; }
      `}</style>

      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <h1
          className="gacha-title"
          style={{
            fontSize: 38,
            fontWeight: 800,
            color: "#1A1A2E",
            margin: 0,
            letterSpacing: "-0.01em",
          }}
        >
          Capsule Notes
        </h1>
        <p style={{ color: "#5C5C70", marginTop: 6, fontSize: 15 }}>
          Write a few messages. Friends pull the crank and get one at random.
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: "50%",
                background: CAPSULE_COLORS[i % CAPSULE_COLORS.length].body,
                flexShrink: 0,
                marginTop: 6,
              }}
            />
            <textarea
              value={m}
              onChange={(e) => updateMessage(i, e.target.value)}
              placeholder={`Message ${i + 1}`}
              rows={2}
              style={{
                flex: 1,
                resize: "vertical",
                padding: "10px 12px",
                borderRadius: 12,
                border: "2px solid #E5E1D8",
                fontSize: 15,
                fontFamily: "inherit",
                outline: "none",
                background: "#FFFDF9",
              }}
              onFocus={(e) => (e.target.style.borderColor = "#FFC93C")}
              onBlur={(e) => (e.target.style.borderColor = "#E5E1D8")}
            />
            {messages.length > 1 && (
              <button
                onClick={() => removeField(i)}
                aria-label="Remove message"
                style={{
                  background: "none",
                  border: "none",
                  color: "#B3B3C0",
                  fontSize: 18,
                  cursor: "pointer",
                  marginTop: 6,
                  lineHeight: 1,
                }}
              >
                ×
              </button>
            )}
          </div>
        ))}
      </div>

      <button
        onClick={addField}
        style={{
          marginTop: 12,
          background: "none",
          border: "2px dashed #D8D3C5",
          borderRadius: 10,
          padding: "8px 14px",
          fontSize: 14,
          color: "#5C5C70",
          cursor: "pointer",
          width: "100%",
        }}
      >
        + Add another message
      </button>

      <button
        onClick={generate}
        style={{
          marginTop: 20,
          width: "100%",
          padding: "14px",
          borderRadius: 14,
          border: "none",
          background: "#1A1A2E",
          color: "#FFF8EE",
          fontSize: 16,
          fontWeight: 700,
          cursor: "pointer",
          boxShadow: "0 4px 0 #0E0E1A",
        }}
      >
        Create link
      </button>

      {link && (
        <div
          style={{
            marginTop: 20,
            padding: 14,
            borderRadius: 12,
            background: "#FFF3DC",
            border: "1px solid #FFE3A8",
          }}
        >
          <div style={{ fontSize: 13, color: "#7A5C1E", marginBottom: 6, fontWeight: 700 }}>
            Share this link
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              readOnly
              value={link}
              onFocus={(e) => e.target.select()}
              style={{
                flex: 1,
                padding: "8px 10px",
                borderRadius: 8,
                border: "1px solid #E5D9B8",
                fontSize: 13,
                fontFamily: "monospace",
                background: "#fff",
              }}
            />
            <button
              onClick={copyLink}
              style={{
                padding: "8px 14px",
                borderRadius: 8,
                border: "none",
                background: copied ? "#4CAF7D" : "#FFC93C",
                color: "#1A1A2E",
                fontWeight: 700,
                fontSize: 13,
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------- Viewer view ----------
function ViewerView({ messages, onMakeOwn }) {
  const [spinning, setSpinning] = useState(false);
  const [revealed, setRevealed] = useState(null);
  const [popped, setPopped] = useState(false);
  const [colorIdx, setColorIdx] = useState(0);

  const spin = useCallback(() => {
    setSpinning(true);
    setRevealed(null);
    setPopped(false);
    const idx = Math.floor(Math.random() * messages.length);
    setColorIdx(idx % CAPSULE_COLORS.length);
    setTimeout(() => {
      setSpinning(false);
      setRevealed(messages[idx]);
      setTimeout(() => setPopped(true), 250);
    }, 950);
  }, [messages]);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#FFF8EE",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        paddingTop: 48,
        paddingBottom: 40,
        fontFamily: "'Nunito', system-ui, sans-serif",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&family=Nunito:wght@400;600;700&display=swap');
        @keyframes dropIn {
          0% { transform: translateY(-40px) scale(0.8); opacity: 0; }
          60% { transform: translateY(6px) scale(1.05); opacity: 1; }
          100% { transform: translateY(0) scale(1); opacity: 1; }
        }
        @keyframes cardIn {
          0% { transform: translateY(16px) scale(0.92); opacity: 0; }
          100% { transform: translateY(0) scale(1); opacity: 1; }
        }
      `}</style>

      <h1
        className="gacha-title"
        style={{ fontSize: 32, fontWeight: 800, color: "#1A1A2E", margin: "0 0 4px" }}
      >
        Capsule Notes
      </h1>
      <p style={{ color: "#5C5C70", fontSize: 14, marginBottom: 28 }}>
        Turn the crank for your message
      </p>

      <Machine onSpin={spin} spinning={spinning} disabled={revealed !== null && !spinning} />

      <div style={{ marginTop: 36, minHeight: 140, width: "100%", maxWidth: 360, padding: "0 20px" }}>
        {spinning && (
          <div style={{ display: "flex", justifyContent: "center", animation: "dropIn 0.9s ease-out" }}>
            <Capsule colorIdx={colorIdx} size={1.1} popped={false} />
          </div>
        )}

        {!spinning && revealed && (
          <div
            style={{
              animation: "cardIn 0.35s cubic-bezier(.34,1.56,.64,1)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 16,
            }}
          >
            <Capsule colorIdx={colorIdx} size={0.85} popped={popped} />
            <div
              style={{
                background: "#fff",
                borderRadius: 16,
                padding: "20px 22px",
                boxShadow: "0 10px 24px rgba(26,26,46,0.12)",
                border: `2px solid ${CAPSULE_COLORS[colorIdx].body}`,
                textAlign: "center",
                fontSize: 17,
                color: "#1A1A2E",
                lineHeight: 1.5,
              }}
            >
              {revealed}
            </div>
            <button
              onClick={spin}
              style={{
                background: "none",
                border: "none",
                color: "#5C5C70",
                fontSize: 14,
                textDecoration: "underline",
                cursor: "pointer",
              }}
            >
              Pull again
            </button>
          </div>
        )}
      </div>

      <button
        onClick={onMakeOwn}
        style={{
          marginTop: 32,
          background: "none",
          border: "none",
          color: "#B3B3C0",
          fontSize: 13,
          cursor: "pointer",
        }}
      >
        Make your own →
      </button>
    </div>
  );
}

// ---------- Root ----------
export default function App() {
  const [mode, setMode] = useState("loading"); // 'create' | 'view'
  const [viewMessages, setViewMessages] = useState(null);

  useEffect(() => {
    const data = getHashData();
    if (data && data.length > 0) {
      setViewMessages(data);
      setMode("view");
    } else {
      setMode("create");
    }
  }, []);

  if (mode === "loading") return null;

  if (mode === "view" && viewMessages) {
    return (
      <ViewerView
        messages={viewMessages}
        onMakeOwn={() => {
          window.location.hash = "";
          setMode("create");
        }}
      />
    );
  }

  return (
    <div style={{ minHeight: "100vh", background: "#FFF8EE" }}>
      <CreatorView />
    </div>
  );
}