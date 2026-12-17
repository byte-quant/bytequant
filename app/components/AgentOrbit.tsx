/** Static vector field with a short entrance animation. No canvas or runtime loop. */
export function AgentOrbit() {
  return <svg className="agent-orbit" viewBox="0 0 540 260" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="bq-thread" x1="0" y1="0" x2="1" y2="0.45">
        <stop stopColor="#669bff"/><stop offset=".36" stopColor="#a497ff"/>
        <stop offset=".63" stopColor="#48dfff"/><stop offset="1" stopColor="#95ffdb"/>
      </linearGradient>
      <radialGradient id="bq-glow">
        <stop stopColor="#5de9ff" stopOpacity=".46"/><stop offset=".58" stopColor="#326dee" stopOpacity=".23"/><stop offset="1" stopColor="#0064c5" stopOpacity="0"/>
      </radialGradient>
      <pattern id="bq-dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".9" fill="#99dbff" opacity=".26"/></pattern>
    </defs>
    <path fill="url(#bq-dots)" d="M0 0h540v260H0z"/>
    <ellipse cx="302" cy="125" rx="223" ry="160" fill="url(#bq-glow)"/>
    <g stroke="url(#bq-thread)" strokeWidth=".8">
      {Array.from({length: 12},(_,i) => <path key={i} opacity={0.12+i*.024} d={`M0 ${177+i*6} Q160 ${162-i*10} 304 ${129+i*3} T560 ${5+i*9}`}/>)}
      <g className="orbit-core">
        {Array.from({length: 40},(_,i) => <ellipse key={i} cx="300" cy="123" rx="100" ry={39+Math.abs(20-i)*1.5} transform={`rotate(${i*4.5} 300 123)`} opacity=".83"/>)}
      </g>
      <ellipse cx="300" cy="123" rx="195" ry="43" transform="rotate(-16 300 123)" opacity=".72"/>
    </g>
    {[[124,156],[205,46],[369,71],[438,110],[464,161],[178,199]].map(([cx,cy]) => <g key={cx} fill="#acffef">
      <circle cx={cx} cy={cy} r="7" opacity=".14"/><circle cx={cx} cy={cy} r="2.6"/>
    </g>)}
    <path d="M300 97 Q303 120 326 123 Q303 126 300 149 Q297 126 274 123 Q297 120 300 97" fill="#dafffa"/>
  </svg>;
}
