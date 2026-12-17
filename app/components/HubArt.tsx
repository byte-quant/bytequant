import "./HubArt.css";

// Small original illustrations. No external asset fetch or client-side animation.
export function HubArt({ kind }: { kind: "flow" | "tools" | "news" | "guides" }) {
  return <svg viewBox="0 0 100 88" width="100" height="88" className={"hub-art art-" + kind} aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round">
    <ellipse cx="50" cy="44" rx="46" ry="36" transform="rotate(-24 50 44)" fill="currentColor" opacity=".09" stroke="none"/>
    {kind === "news" && <g transform="rotate(17 48 44)">
      <circle cx="48" cy="44" r="30" fill="var(--surface)"/>
      <ellipse cx="48" cy="44" rx="14" ry="30"/><path d="M18 44h60M23 28q25 10 50 0M23 60q25-10 50 0"/>
      <path d="M17 50C-9 78 90 45 87 23q-1-4-11-2" stroke="var(--pop)" strokeWidth="4"/>
      <circle cx="74" cy="39" r="5" fill="var(--pop)" stroke="var(--surface)"/>
    </g>}
    {kind === "guides" && <g transform="rotate(-9 50 44)">
      <path d="M16 25q18-6 34 4 16-10 34-4v44q-18-5-34 4-16-9-34-4Z" fill="currentColor"/>
      <path d="M19 18q16-5 31 6 15-11 31-6v44q-17-4-31 6-14-10-31-6zM50 24v44" fill="var(--surface)"/>
      <path d="M29 32l12 3m-12 7 12 3m18 6 12-3"/><path d="M61 17v23l6-6 5 3V15" fill="var(--pop)" stroke="var(--pop)"/>
    </g>}
    {kind === "tools" && <g transform="rotate(-9 50 44)">
      <rect x="18" y="14" width="25" height="25" rx="6" fill="var(--surface)"/>
      <path d="M30 57v17M22 65h16M59 53h22v21H59z" strokeWidth="4"/>
      <path d="M70 9l16 16-16 16-16-16z" fill="var(--pop)" stroke="var(--pop)"/>
    </g>}
    {kind === "flow" && <>
      <path d="M25 28h43q15 0 15 15v3q0 15-15 15H28q-12 0-12-10" strokeDasharray="5 6"/>
      <rect x="9" y="13" width="30" height="30" rx="10" fill="var(--surface)"/>
      <circle cx="76" cy="29" r="9" fill="var(--pop)" stroke="var(--pop)"/>
      <circle cx="51" cy="61" r="17" fill="currentColor"/><path d="M44 61l5 5 10-11" stroke="var(--surface)" strokeWidth="3"/>
    </>}
  </svg>;
}
