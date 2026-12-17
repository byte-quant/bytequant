export function CommunityArt() {
  return <svg viewBox="0 0 330 210" className="community-art" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="bubble-a" x2=".8" y2="1"><stop stopColor="#6899fa"/><stop offset="1" stopColor="#4841b0"/></linearGradient>
      <linearGradient id="bubble-b" x2=".85" y2="1"><stop stopColor="#5de1cb"/><stop offset="1" stopColor="#057c89"/></linearGradient>
    </defs>
    <g stroke="currentColor" opacity=".27">
      <ellipse cx="160" cy="110" rx="154" ry="68" transform="rotate(-19 160 110)" strokeDasharray="3 6"/>
      <path d="M12 82Q165-28 317 140M40 166Q131 216 290 116"/>
    </g>
    <g transform="rotate(10 220 90)">
      <path d="M167 47h88a25 25 0 0 1 25 25v44a25 25 0 0 1-25 25h-4v23l-33-23h-51a25 25 0 0 1-25-25V72a25 25 0 0 1 25-25" fill="url(#bubble-a)"/>
      <path d="M208 78h44m-48 16h29" stroke="white" strokeWidth="6" strokeLinecap="round"/>
    </g>
    <g transform="rotate(-9 128 112)">
      <path d="M79 61h88a27 27 0 0 1 27 27v44a27 27 0 0 1-27 27h-47l-36 25v-25h-5a27 27 0 0 1-27-27V88a27 27 0 0 1 27-27" fill="url(#bubble-b)" stroke="white" strokeOpacity=".65" strokeWidth="3"/>
      {[96,123,150].map(cx=><circle key={cx} cx={cx} cy="111" r="7" fill="white"/>)}
    </g>
    <path d="M116 8q1 17 16 17-15 0-16 17-1-17-16-17 15 0 16-17" fill="#7665ce"/>
    <circle cx="32" cy="99" r="6" fill="#15b5a7"/><circle cx="300" cy="140" r="8" fill="#fdaf61"/>
  </svg>;
}
