/** Three transparent plates and their registration lines. */
export function WorkshopLayers() {
  return <svg className="workshop-layers" viewBox="0 0 340 218" fill="none" aria-hidden="true">
    <defs>
      <pattern id="plate-grid" width="14" height="14" patternUnits="userSpaceOnUse">
        <circle cx="7" cy="7" r="1" fill="currentColor" opacity=".28" />
      </pattern>
      <linearGradient id="plate-tint" x1="0" y1="0" x2="1" y2=".6">
        <stop stopColor="#7496fa"/><stop offset="1" stopColor="#2dd7bb"/>
      </linearGradient>
      <path id="bq-plate" d="M55 66Q46 61 55 56L156 9Q163 6 170 9L271 56Q280 61 271 66L170 114Q163 117 156 114Z" />
    </defs>
    <rect y="16" width="336" height="188" rx="40" fill="url(#plate-grid)" />
    <g stroke="currentColor" strokeWidth="1.3">
      <path strokeDasharray="3 5" opacity=".55" d="M52 61v82m222-82v82M163 9v80M163 115v84" />
      {[82,41,0].map(y => <g key={y} transform={`translate(0 ${y})`}>
        <use href="#bq-plate" fill="var(--surface)" fillOpacity=".88" />
        <use href="#bq-plate" fill="url(#plate-tint)" fillOpacity={y ? ".23" : ".56"}/>
        <path d="M76 69l80 38q7 3 14 0l80-38" opacity=".6" />
      </g>)}
      <path d="M121 57l-16 7 16 8m81-15 16 7-16 8m-26-27-29 36" stroke="#0e4162" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M52 143H24l-12-12m262-29h27l20-20" strokeLinecap="round"/>
      <circle cx="12" cy="131" r="4" fill="currentColor"/><circle cx="321" cy="82" r="4" fill="currentColor"/>
    </g>
  </svg>;
}
