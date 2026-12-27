const glyphs = {
  expand: '<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>',
  camera:
    '<path d="M3 6.7h4l2-3h6l2 3h4q1.5 0 1.5 1.6v10.2Q22.5 20 21 20H3q-1.5 0-1.5-1.5V8.3Q1.5 6.7 3 6.7Z"/><circle cx="12" cy="13" r="4.3"/><path d="M19.1 9.6h.2"/>',
  audio: '<path d="M3 9h4l5-4v14l-5-4H3ZM16 8q3.5 4 0 8m3-11q6 7 0 14"/>',
  mute: '<path d="M3 9h4l5-4v14l-5-4H3Zm13 .3 5 5m0-5-5 5"/>',
  album:
    '<rect x="5.6" y="4.6" width="15.7" height="16.4" rx="1.6"/><path d="M6 17l5-5 4 4 2.8-2.9 3.2 3.3M17 1.6H3.8Q2 1.6 2 3.4v13.2"/><circle cx="16" cy="9" r="1.2"/>',
  help: '<path d="M7.2 8a5 5 0 0 1 10-.1c0 4-5.1 4.3-5.1 7.3M12.1 19.4v.6" stroke-width="3"/>',
  settings:
    '<path d="M3 6h4m5 0h9M3 12h10m5 0h3M3 18h2m5 0h11"/><circle cx="9.5" cy="6" r="2.3"/><circle cx="15.5" cy="12" r="2.3"/><circle cx="7.5" cy="18" r="2.3"/>',
  pause: '<path d="M8.5 5v14M15.5 5v14" stroke-width="4.5"/>',
  play: '<path d="M6 3.5v17l14-8.5Z" fill="currentColor" stroke-width="1.6"/>',
  close: '<path d="M5 5l14 14M5 19 19 5"/>',
  download: '<path d="M12 2.5V16m-5-5 5 5 5-5M3.4 16v5h17.2v-5"/>',
  back: '<path d="M20 12H4M11 5l-7 7 7 7"/>',
  arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  retry: '<path d="M4 11A8 8 0 1 1 7 18M3 5v6h6"/>',
  pad: '<path d="M8 6h8c3 0 4 2 5 7s-.5 7-3 5l-3-3H9l-3 3c-2.5 2-4 0-3-5S5 6 8 6Zm0 3v4m-2-2h4m5 0h.1m2.2-2h.1"/>',
  plane:
    '<path fill="currentColor" stroke-width=".8" d="m2 10 8.6.3L7 1h2.4l6.3 9.3h4.6q4 1.6 0 3.4h-4.6L9.4 23H7l3.6-9.3L2 14 .6 17H0l1-5-1-5h.6Z"/>',
  check: '<path d="m4 13 5 5L20 6" stroke-width="3.2"/>',
  light: '<path d="M8 16c0-3-3-4-3-8a7 7 0 0 1 14 0c0 4-3 5-3 8H8Zm1 3h6m-5 2.5h4"/>',
  key: '<rect x="1.5" y="5" width="21" height="14" rx="2"/><path d="M5 9h.1m3.4 0h.1m3.4 0h.1m3.4 0h.1m3.4 0h.1M5 12h.1m3.4 0h.1m3.4 0h.1m3.4 0h.1m3.4 0h.1M8 15h8"/>',
  source: '<path d="M8 6.4 2.4 12 8 17.6M16 6.4l5.6 5.6-5.6 5.6M13.76 4 10.24 20" />',
};
export function icon(key) {
  return (
    '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
    glyphs[key] +
    '</svg>'
  );
}
export function icons(node = document) {
  for (const el of node.querySelectorAll('[data-icon]')) el.innerHTML = icon(el.dataset.icon);
}
