const icons={
  new:"M14 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-8M17 3l4 4-9 9-5 1 1-5z",
  examples:"M3 4h18v13H9l-5 4v-4H3zM8 9h8M8 13h4",
  tools:"M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  model:"M3 7h4m4 0h10M3 17h10m4 0h4M7 7a2 2 0 1 1 4 0 2 2 0 1 1-4 0M13 17a2 2 0 1 1 4 0 2 2 0 1 1-4 0",
  image:"M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM3 18l6-6 4 4 4-5 4 5M7 8a1 1 0 1 0 2 0 1 1 0 1 0-2 0",
  guide:"M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1Zm0 0v14",
  privacy:"M12 2 4 5v6q0 7 8 11 8-4 8-11V5zM8 12l3 3 5-6",
  research:"M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-2 5 6 6",
  math:"M4 7h6M7 4v6M14 7h6M4 15l6 6M4 21l6-6M14 16h6M14 20h6",
  files:"M6 3h8l5 5v13H6zM14 3v6h5M10 13h5M10 17h3",
  copy:"M9 8h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2ZM3 15V4a2 2 0 0 1 2-2h10",
  check:"M4 12l5 5L20 6",
  voice:"M3 9h4l5-4v14l-5-4H3ZM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14",
  close:"M6 6l12 12M6 18 18 6",
  down:"M6 9l6 6 6-6",
  send:"M12 20V4M5 11l7-7 7 7",
  sparkle:"M11 4c-1 7-2 8-9 9 7 1 8 2 9 9 1-7 2-8 9-9-7-1-8-2-9-9ZM19 2v6m-3-3h6",
  menu:"M3 6h18M3 12h13M3 18h18"
};
export function AgentIcon({name}:{name:keyof typeof icons}){
  return <svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" fill="none"><path d={icons[name]}/></svg>;
}
