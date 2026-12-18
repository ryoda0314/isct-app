const glyph = {
  porch:"M3 21V10a9 9 0 0 1 18 0v11M12 2v6m-6 0h12m-10 1a4 4 0 1 0 8 0M8 12h8m-4-3v6",
  foyer:"M2 21h20M3 21V5h18v16M3 13a3 3 0 0 1 6 0v8m0-8a3 3 0 0 1 6 0v8m0-8a3 3 0 0 1 6 0",
  lecture:"M3 4h18v12H3ZM6 8h6m-6 4h4m5 1h3m-6 3v5m-4 0h8",
  dining:"M4 3v6a3 3 0 0 0 6 0V3M7 3v18m12 0V3q-5 2-5 11h5",
  tsubame:"M3 21h18M4 17h16M5 17v-6h14v6M3 8h18M6 8V5m6 3V5m6 3V5M5 5h2m4 0h2m4 0h2M9 11v6m6-6v6",
  auditorium:"M2 20h20M3 20V8q9-8 18 0v12M6 20v-8h12v8M6 9h12M9 17h6",
  lobby:"M2 21h20M3 19V4h18v15M4 18h16M9 4v14m6-14v14M3 9h18M3 14h18",
  campus: "m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3Z M9 3v6m0 6v3m6-12v4m0 6v5M5 15l4-3 5 1 5-4",
  main: "M2 21h20M4 21V9h16v12M3 9h18M9 9V3h6v6M12 5v1l1 1M6 12h1m2 0h1m4 0h1m2 0h1M6 21v-4a2 2 0 014 0v4m0-4a2 2 0 014 0v4m0-4a2 2 0 014 0v4",
  sakura: "M12 13C2 13 2 8 4 6l3 .7L6 4q3-3 6 1 3-4 6-1l-1 2.7L20 6c2 2 2 7-8 7Zm0 0-3-4m3 4 3-4m-3 4v8m0-3q-5 .5-7-3m7 3q5 .5 7-3",
  taki: "M2 18 19 4h3l-4 4 3 1-4 3 3 1-4 3 4 1-4 3H2Zm3-2h11M10 12h7M14 8h4",
  library:"M2 6 21 3v9l-8 5L2 14Zm3 9v5m13-6v6m-15 0h17M6 6v8m4-9v10m4-10v10m4-11v9",
  gate:"M2 20h20M3 20V9h4v11M17 20V9h4v11M2 9h6m8 0h6M6 7l6-4 6 4M10 20v-6a2 2 0 014 0v6",
  west:"M2 20h20M4 17V6l16-2v13ZM5 10l14-2M5 14l14-2M9 6v11m6-12v12",
  pond:"M2 15q3-3 6 0t6 0 6 0l2 .7M2 20q3-3 6 0t6 0 6 0l2 .7M7 11V8m0 0L3 10l4-7 4 7Zm8 2V7l2-3 3 4",
  green:"M2 12h20M2 9h20M4 6v6m4-6v6m4-6v6m4-6v6m4-6v6M5 12v5m14-5v5M3 20q3-2 6 0t6 0 6 0",
  greenSchool:"M2 20h20M3 20V9l6-4 4 3v12M6 11h1m2 0h1m-4 4h1m2 0h1m3 5V12q2-4 4 0q2-4 4 0v8m-4-8v8",
  northMain:"M2 21h20M3 21V7h6v14m6 0V3h6v18M9 12h6m-6 3h6M6 10v1m0 4v1m12-9v1m0 3v1m0 3v1",
  eastOne:"M2 21h20M4 21V5h10v16M7 9h1m2 0h1m-4 4h1m2 0h1m3-5h6v13m-3-9h.5m-.5 4h.5M8 21v-4h3v4",
  officeLane:"M2 21h20M4 21V9m16 12V9M2 3h20v6H2zM6 3v6m4-6v6m4-6v6m4-6v6M8 21v-7h8v7m-4-7v7",
  south:"M4 21 10 13h4l6 8M5 6v9m14-9v9M5 3C2 3 1 9 5 9S8 3 5 3Zm14 0c-3 0-4 6 0 6s3-6 0-6ZM12 17v3",
  ishikawadai:"M2 21h20M4 21V8l10-5v18m0-13 6 3v10M7 10h1m2 0h1M7 14h1m2 0h1M7 18h1m2 0h1m6-4h1m-1 4h1",
  station:"M5 14V6q0-3 3-3h8q3 0 3 3v8q0 3-3 3H8q-3 0-3-3ZM5 6h14M5 11h14M12 6v5M8 14h1m6 0h1m-8 3-3 4m11-4 3 4M8 20h8",
  close:"m6 6 12 12M6 18 18 6",prev:"m15 6-6 6 6 6",next:"m9 6 6 6-6 6",up:"m6 15 6-6 6 6",
  list:"M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h6v6h-6Z",
  share:"M9 15l6-6M10 6l1.5-1.5a5.7 5.7 0 018 8L18 14M6 10l-1.5 1.5a5.7 5.7 0 008 8L14 18",
  go:"M12 2 22 12 12 22 2 12ZM9 15v-3q0-1.5 1.5-1.5H16m-2.5-2.7 2.7 2.7-2.7 2.7",
  feet:"M14 2a1.5 1.5 0 1 1-.01 3A1.5 1.5 0 0 1 14 2ZM5.5 12 8 8l4-1 3 4 4 2M12 7l-2 7 4 2 1 5M10 14l-2 4-3 3",
  clock:"M12 3a9 9 0 1 0 .01 0M12 7v5l4 2",tick:"M4 12 9 17 20 6",
  compass:"M12 2a10 10 0 1 1-.01 0Z M16 7l-2.6 6.4L7 16l2.6-6.4Z",
};
export function TourGlyph({ name, size=20 }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"
    strokeWidth={size>24 ? 1.48 : 1.8} style={{flex:"none"}}><path d={glyph[name]} /></svg>;
}
