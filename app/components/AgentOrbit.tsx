/** Original, scalable line mark. No external image or animation runtime. */
export function AgentOrbit() {
  return <svg className="agent-orbit" viewBox="0 0 88 88" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="thread" x1="0" y1="0" x2="1" y2=".6">
        <stop stopColor="#00ac95"/><stop offset=".52" stopColor="#2383db"/><stop offset="1" stopColor="#8054df"/>
      </linearGradient>
    </defs>
    <g stroke="url(#thread)" strokeWidth="1.6">
      {Array.from({length:16},(_,i)=><ellipse key={i} cx="44" cy="44" rx="38" ry="18" transform={`rotate(${i*11.25} 44 44)`}/>)}
    </g>
    <path fill="url(#thread)" d="M44 30Q46 42 58 44Q46 46 44 58Q42 46 30 44Q42 42 44 30"/>
  </svg>;
}
