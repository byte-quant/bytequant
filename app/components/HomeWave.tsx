// Static SVG contours keep the artwork independent of hydration and frame rate.
function ridge(i: number) {
  return `M-65 ${295+i*2} C90 ${190+i*5} 150 ${460-i*4} 337 ${198+i*2}
    S508 ${126+i*5} 760 ${126-i*3}`;
}

export function HomeWave() {
  return <svg className="home-wave" viewBox="0 0 690 460" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="bq-sea">
        <stop stopColor="#0082ff" stopOpacity="0"/>
        <stop offset=".29" stopColor="#3678ff"/>
        <stop offset=".55" stopColor="#4af7f3"/>
        <stop offset=".78" stopColor="#8fffd0"/>
        <stop offset="1" stopColor="#24bac9"/>
      </linearGradient>
      <linearGradient id="bq-violet">
        <stop stopColor="#3149e7" stopOpacity="0"/>
        <stop offset=".4" stopColor="#5367f9"/>
        <stop offset=".68" stopColor="#62bfff"/>
        <stop offset="1" stopColor="#494afb"/>
      </linearGradient>
      <pattern id="bq-dots" width="25" height="25" patternUnits="userSpaceOnUse">
        <circle cx="2" cy="2" r=".9" fill="#bafcfb" opacity=".27"/>
      </pattern>
      <radialGradient id="bq-aura">
        <stop stopColor="#26e7cd" stopOpacity=".25"/>
        <stop offset="1" stopColor="#26e7cd" stopOpacity="0"/>
      </radialGradient>
      <path id="bq-star" d="M0-9 Q.7-.7 9 0 Q.7.7 0 9 Q-.7.7-9 0 Q-.7-.7 0-9" fill="#dcfffb"/>
    </defs>
    <rect width="690" height="460" fill="url(#bq-dots)"/>
    <ellipse cx="455" cy="185" rx="290" ry="180" fill="url(#bq-aura)"/>
    <g fill="none" stroke="url(#bq-violet)">
      {Array.from({length:38}, (_,i) => <path key={i} opacity={.72-i*.016} strokeWidth="1.2"
        d={`M-60 ${256+i*4} C220 ${414-i*5} 210 ${68+i*2} 406 ${282+i*3} S632 ${260-i*5} 745 ${225+i*3}`}/>)}
    </g>
    <g fill="none" stroke="url(#bq-sea)">
      {Array.from({length:52}, (_,i) => <path key={i} d={ridge(i)} opacity={.92-i*.014} strokeWidth={i ? 1 : 2}/>)}
    </g>
    <g className="wave-glints">
      <use href="#bq-star" transform="translate(192 153) scale(.75)"/>
      <use href="#bq-star" transform="translate(340 195) scale(1.6)"/>
      <use href="#bq-star" transform="translate(523 325)"/>
      <use href="#bq-star" transform="translate(560 91) scale(.8)"/>
      <use href="#bq-star" transform="translate(265 362) scale(.7)"/>
    </g>
  </svg>;
}
