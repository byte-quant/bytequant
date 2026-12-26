/** Original vector mark, drawn at the display resolution. */
export function AgentOrbit() {
  return <svg className="agent-orbit" viewBox="0 0 100 100" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="agent-wave" x1=".05" y1=".9" x2=".85" y2=".12">
        <stop stopColor="#3835cf"/><stop offset=".35" stopColor="#5b77ff"/>
        <stop offset=".7" stopColor="#10c6d3"/><stop offset="1" stopColor="#78f5c2"/>
      </linearGradient>
      <linearGradient id="agent-turn" x1="0" y1=".25" x2=".86" y2=".75">
        <stop stopColor="#9162ee"/><stop offset=".52" stopColor="#5852e9"/><stop offset="1" stopColor="#146bc9"/>
      </linearGradient>
    </defs>
    <path fill="url(#agent-turn)" d="M50 4c16 0 18 17 35 22 18 5 15 28 5 40C75 83 65 97 43 93 19 88 2 67 7 42 10 21 29 4 50 4Z"/>
    <path fill="url(#agent-wave)" d="M5 55C-1 22 44 0 72 14c27 13 30 50 8 68C68 92 56 96 41 92 65 84 83 60 76 42 68 24 37 36 30 56 26 70 39 80 50 73 31 94 9 75 5 55Z"/>
    <path fill="white" d="M51 30C53 44 56 48 69 50 56 52 53 56 51 70 49 56 46 52 33 50 46 48 49 44 51 30Z"/>
  </svg>;
}
