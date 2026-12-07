// Iconos de trazo (24x24) para categorías y UI
const s = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;

export const CAT_ICON = {
  'zapatillas': s('<path d="M2 16.5c0-1 .4-1.8 1.2-2.3L7 11.5l2-3 3 1.5c1.2.6 2 1.8 2.6 3l.4.8 5 1.2c1.2.3 2 1.3 2 2.5v.5H2.6A.6.6 0 0 1 2 17.4v-.9Z"/><path d="M2 18h20M9.5 11l1.5 1.2M8 12.6l1.6 1"/>'),
  'zapatos-y-botas': s('<path d="M6 3h6v9l6 2.5c1.8.8 3 2 3 3.5v1H4v-3.5L6 13V3Z"/><path d="M4 19h17M6 7h6"/>'),
  'sudaderas': s('<path d="M9 3h6l1 2 4 2 1 6-3 .5V21H6v-7.5L3 13l1-6 4-2 1-2Z"/><path d="M9 3c0 2 1.3 3 3 3s3-1 3-3M10 15h4"/>'),
  'chaquetas-y-abrigos': s('<path d="M8 3h8l4 3 1 8-3 1v6H6v-6l-3-1 1-8 4-3Z"/><path d="M12 6v15M8 3l4 3 4-3M9 13h1M14 13h1"/>'),
  'jerseys-y-punto': s('<path d="M9 3h6l5 3 1 8-3 .5V21H6v-6.5L3 14l1-8 5-3Z"/><path d="M9 3l3 3 3-3M6 18h12M8 9l2 2M14 11l2-2"/>'),
  'camisetas-y-polos': s('<path d="M8 3 3 6l2 4 2-1v12h10V9l2 1 2-4-5-3c0 1.7-1.3 3-3 3S8 4.7 8 3Z"/>'),
  'pantalones': s('<path d="M7 3h10l1 18h-4l-2-11-2 11H6L7 3Z"/><path d="M7 6h10"/>'),
  'chandals-y-conjuntos': s('<path d="M8 2.5h8l3 2.5.5 5-2.5.5V12H7v-1.5L4.5 10 5 5l3-2.5Z"/><path d="M8 13h8l.6 8.5h-3L12 16l-1.6 5.5h-3L8 13Z"/>'),
  'bolsos-y-mochilas': s('<path d="M4 9h16l-1.5 11h-13L4 9Z"/><path d="M8.5 9V7a3.5 3.5 0 0 1 7 0v2"/>'),
  'accesorios': s('<path d="M4 15c0-4.4 3.6-8 8-8s8 3.6 8 8"/><path d="M2 15h20v2H2zM12 7V5"/>'),
  'electronica-y-belleza': s('<path d="M5 13a7 7 0 0 1 14 0"/><rect x="3" y="13" width="4" height="7" rx="1.5"/><rect x="17" y="13" width="4" height="7" rx="1.5"/>'),
  'otros': s('<path d="M20 12 12 20l-8-8V4h8l8 8Z"/><circle cx="8" cy="8" r="1.4"/>'),
};

export const I = {
  search: s('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  heart: s('<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>'),
  ext: s('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
  eye: s('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'),
  copy: s('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>'),
  camera: s('<path d="M4 8h3l2-3h6l2 3h3v11H4V8Z"/><circle cx="12" cy="13" r="3.5"/>'),
  send: s('<path d="m21 3-9 18-2-8-8-2 19-8Z"/>'),
  home: s('<path d="M3 11 12 4l9 7v9h-6v-6H9v6H3v-9Z"/>'),
  bolt: s('<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z"/>'),
  menu: s('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  fire: s('<path d="M12 22c4 0 7-2.7 7-7 0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-4-3 2-5 5-5 8 0 4.3 3 7 7 7Z"/>'),
  wa: s('<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7L4 20Z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2L9 9.5Z"/>'),
};
