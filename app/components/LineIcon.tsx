const paths = {
  document: "M5 3h9l5 5v13H5zM14 3v5h5M9 12h6M9 16h6",
  exchange: "M3 8h17l-4-4M21 16H4l4 4",
  shield: "M12 3l8 3v5q0 6-8 10-8-4-8-10V6zM8 12l3 3 5-6",
  calculator: "M5 3h14v18H5zM8 7h8M9 11h.2m2.8 0h.2m2.8 0h.2M9 14h.2m2.8 0h.2m2.8 0v3M9 17h.2m2.8 0h.2",
  home:"M3 11l9-8 9 8v10h-6v-7H9v7H3z",
  more:"M4 12h1m6 0h2m6 0h1",
  panel:"M3 4h18v16H3zM9 4v16M5.5 8h1m-1 4h1",
  book: "M3 5q5-2 9 1 4-3 9-1v14q-5-2-9 1-4-3-9-1zM12 6v14",
  news: "M3 4h18v16H3zM7 8h4v4H7zM15 8h2M15 12h2M7 16h10",
  chat: "M4 4h16v13H9l-5 4zM8 9h8M8 13h4",
  studio:"M3 5h18v15H3zM3 16l5-5 5 5 3-3 5 5M14 9a1 1 0 1 0 2 0 1 1 0 0 0-2 0",
  tools: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  spark: "M12 3q1 8 9 9-8 1-9 9-1-8-9-9 8-1 9-9zM19 3v4M17 5h4",
  flow: "M3 3h7v6H3zM14 15h7v6h-7zM10 6h7v5M14 18H7v-5",
  text: "M5 8V5h14v3M12 5v14M9 19h6",
  lab: "M9 3h6M10 3v7L4 20h16l-6-10V3M8 14h8",
  code: "M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0zm-2 5 6 6",
  save: "M6 4h12v17l-6-4-6 4z",
  install: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
};

export function LineIcon({ name }: { name: keyof typeof paths }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}
