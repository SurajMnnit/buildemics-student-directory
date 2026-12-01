import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

export function ogImage(opts: { title: string; subtitle?: string; meta?: string; chips?: string[]; badge?: boolean }) {
  const initials = opts.title.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#F1F5F6", padding: 64, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, color: "#252829", fontSize: 28, fontWeight: 700 }}>
          <div style={{ display: "flex", width: 48, height: 48, borderRadius: 12, alignItems: "center", justifyContent: "center", color: "white", background: "linear-gradient(135deg,#BA8CEE,#5C1FD0 55%,#2F1AA3)" }}>B</div>
          Buildemics <span style={{ color: "#25282980", fontWeight: 500, marginLeft: 8 }}>Student Directory</span>
        </div>
        <div style={{ display: "flex", flex: 1, alignItems: "center", gap: 48, marginTop: 24 }}>
          <div style={{ display: "flex", width: 200, height: 200, borderRadius: 40, alignItems: "center", justifyContent: "center", color: "white", fontSize: 88, fontWeight: 800, background: "linear-gradient(135deg,#BA8CEE,#5C1FD0 55%,#2F1AA3)" }}>{initials || "B"}</div>
          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            {opts.badge && (
              <div style={{ display: "flex", alignSelf: "flex-start", background: "#5C1FD0", color: "white", fontSize: 24, fontWeight: 700, padding: "8px 20px", borderRadius: 999, marginBottom: 16 }}>Buildemics Researcher</div>
            )}
            <div style={{ display: "flex", fontSize: 68, fontWeight: 800, color: "#252829", lineHeight: 1.05 }}>{opts.title}</div>
            {opts.subtitle && <div style={{ display: "flex", fontSize: 32, color: "#252829cc", marginTop: 16, lineHeight: 1.3 }}>{opts.subtitle.slice(0, 110)}</div>}
            {opts.meta && <div style={{ display: "flex", fontSize: 26, color: "#25282999", marginTop: 12 }}>{opts.meta}</div>}
          </div>
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {(opts.chips ?? []).slice(0, 5).map((c) => (
            <div key={c} style={{ display: "flex", background: "#F4F2FF", color: "#2F1AA3", fontSize: 24, fontWeight: 600, padding: "8px 18px", borderRadius: 999 }}>{c}</div>
          ))}
        </div>
      </div>
    ),
    ogSize,
  );
}
