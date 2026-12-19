/* Iconos SVG de trazo (24x24) dibujados para la demo. Uso: icon('chat') */
const ICONS = {
  chat: '<rect x="3" y="4.5" width="18" height="13" rx="3.5"/><path d="M8 17.5 6.5 21l5-3.5"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01" stroke-width="2.6"/>',
  chatPlus: '<path d="M14 4.5H6.5A3.5 3.5 0 0 0 3 8v6a3.5 3.5 0 0 0 3.5 3.5H8L6.5 21l5-3.5h3A3.5 3.5 0 0 0 18 14v-1"/><path d="M8 11h.01M11.5 11h.01" stroke-width="2.6"/><path d="M19 3v6M16 6h6"/>',
  clipboard: '<rect x="5" y="4.5" width="14" height="16.5" rx="2.5"/><path d="M9 4.5V3h6v1.5"/><path d="m8.3 10.5 1.2 1.2 2-2M8.3 15.5l1.2 1.2 2-2M13.5 11h2.5M13.5 16h2.5"/>',
  school: '<path d="M4 20.5V11l8-5 8 5v9.5z"/><path d="M2.5 20.5h19"/><path d="M10 20.5v-4h4v4M8 11.5h.01M16 11.5h.01M12 11v.01" stroke-width="2"/><path d="M12 6V2.5h3"/>',
  phone: '<path d="M5.5 3.5H9l1.5 4.5-2.2 1.6a11.5 11.5 0 0 0 6.1 6.1l1.6-2.2 4.5 1.5v3.5a2 2 0 0 1-2 2C10 20.5 3.5 14 3.5 5.5a2 2 0 0 1 2-2z"/>',
  mail: '<rect x="3" y="5.5" width="18" height="13" rx="1.5"/><path d="m3.5 6.5 8.5 7 8.5-7M3.5 18l6.5-6M20.5 18l-6.5-6"/>',
  people: '<circle cx="12" cy="7" r="2.6"/><circle cx="5.5" cy="9" r="2.1"/><circle cx="18.5" cy="9" r="2.1"/><path d="M7.5 18.5c0-2.8 2-4.5 4.5-4.5s4.5 1.7 4.5 4.5M1.8 17.5c0-2.2 1.5-3.6 3.7-3.6M22.2 17.5c0-2.2-1.5-3.6-3.7-3.6"/>',
  agenda: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v3.5M16 3v3.5"/><path d="M8 13h.01M12 13h.01M16 13h.01M8 16.5h.01M12 16.5h.01M16 16.5h.01" stroke-width="2.4"/>',
  calX: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v3.5M16 3v3.5"/><path d="m9.5 12.5 5 5M14.5 12.5l-5 5"/>',
  tutor: '<circle cx="12" cy="5.5" r="2.3"/><path d="M8 11.5c0-2 1.8-3.3 4-3.3s4 1.3 4 3.3"/><path d="M2.5 12.5h19v2.5h-19z"/><path d="M5 15v4.5M19 15v4.5M9 15c0 2.5 6 2.5 6 0"/>',
  horario: '<rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M3 9h18M7.5 2.5v4M16.5 2.5v4M6.5 12.5h3M10.5 12.5h3M14.5 12.5h3M6.5 16h3M10.5 16h3M14.5 16h3"/>',
  key: '<circle cx="12" cy="7" r="4.5"/><path d="M12 11.5v10M12 15.5h3M12 18.5h2.5"/><path d="M11 6h2"/>',
  faltas: '<rect x="3" y="4.5" width="15" height="15" rx="2"/><path d="M3 9h15M7 2.5v4M14 2.5v4"/><path d="m14.5 21 .6-3 6.4-6.4a1.7 1.7 0 0 1 2.4 2.4L17.5 20.4z" transform="translate(-1.5 -0.5)"/>',
  actividades: '<path d="M2.5 5.5h3v3h-3zM2.5 12h3v3h-3z"/><path d="m2.5 19.3 1 1 2-2M8 6.5h6M8 13.5h5M8 20h3"/><path d="m13 21 .7-3.2 6.8-6.8a1.7 1.7 0 0 1 2.4 2.4l-6.8 6.8z"/>',
  califs: '<path d="M5 2.5h10l4 4V13"/><path d="M5 2.5v19h7"/><path d="M8 8h7M8 11.5h7M8 15h3"/><circle cx="17" cy="16.5" r="3"/><path d="m15.5 19 -.8 3 2.3-1.2 2.3 1.2-.8-3"/>',
  lupa: '<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6M10 7v6M7 10h6"/>',
  conductas: '<circle cx="12" cy="9" r="3"/><path d="M6.5 20c0-3.3 2.4-5.5 5.5-5.5s5.5 2.2 5.5 5.5"/><path d="M1.5 9h4.5m-2-2 2 2-2 2M22.5 6h-4.5m2-2-2 2 2 2"/>',
  firma: '<path d="m14.5 3.5 5 5L9 19H4v-5z"/><path d="M12 6l5 5"/><path d="M3 22c2-1.5 3.5-1.5 5 0s3 1.5 5 0 3.5-1.5 5 0"/>',
  bandeja: '<path d="M3 13v7.5h18V13"/><path d="M3 13h5l1 2.5h6l1-2.5h5"/><path d="m15.5 2.5 3 3-6.5 6.5H9V9z"/>',
  recogida: '<circle cx="7" cy="7.5" r="2.5"/><circle cx="15" cy="9" r="2"/><path d="M2.5 19c0-3 2-5 4.5-5s4.5 2 4.5 5M12.5 18.5c0-2.4 1.1-4 2.5-4.3"/><path d="m16.5 17.5 2 2 3.5-4"/>',
  fingerprint: '<path d="M12 11.5v3.5c0 2.5 1 4.5 2 6"/><path d="M8.5 11.5a3.5 3.5 0 0 1 7 0v2.5c0 1.5.3 3 .8 4.2"/><path d="M5.3 16.5C5 15 5 13.5 5 11.5a7 7 0 0 1 14 0v1.2"/><path d="M9 21c-1-1.8-1.5-3.6-1.5-5.5"/><path d="M4 6.5A9.5 9.5 0 0 1 20 6.5"/><path d="M6.5 3.5a10.5 10.5 0 0 1 11 0"/><path d="M19 16.5c.2.8.5 1.6.8 2.3"/>',
  sliders: '<path d="M6 3v6M6 13v8M12 3v2M12 9v12M18 3v10M18 17v4"/><circle cx="6" cy="11" r="2"/><circle cx="12" cy="7" r="2"/><circle cx="18" cy="15" r="2"/>',
  bell: '<path d="M6 16.5v-5a6 6 0 0 1 12 0v5l1.8 2H4.2z"/><path d="M10 21a2 2 0 0 0 4 0"/>',
  hoy: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 9.5h17M8 3v3.5M16 3v3.5"/><path d="M12 18.5v-6M9.5 15l2.5-2.5 2.5 2.5"/>',
  user: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c0-4 3.3-6.5 7.5-6.5s7.5 2.5 7.5 6.5"/>',
  back: '<path d="M15 4.5 7.5 12l7.5 7.5"/>',
  chevR: '<path d="m9 4.5 7.5 7.5L9 19.5"/>',
  chevD: '<path d="m5 9 7 7 7-7"/>',
  chevU: '<path d="m5 15 7-7 7 7"/>',
  plus: '<path d="M12 4.5v15M4.5 12h15"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
  send: '<path d="M4 12 20 4l-5 16-3-7z"/><path d="m12 13 8-9"/>',
  clip: '<path d="M20 11.5 12 19.5a5 5 0 0 1-7-7l8-8a3.5 3.5 0 0 1 5 5l-8 8a2 2 0 0 1-3-3l7-7"/>',
  logout: '<path d="M15 4h4v16h-4"/><path d="M10 8l-4 4 4 4M6 12h10"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  doc: '<path d="M6 2.5h8l4 4v15H6z"/><path d="M14 2.5v4h4M9 12h6M9 15.5h6"/>',
  gorro: '<path d="M2 9.5 12 5l10 4.5-10 4.5z"/><path d="M6 11.3v4.2c0 1.4 2.7 2.8 6 2.8s6-1.4 6-2.8v-4.2M22 9.5v5"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 9.5h16M8.5 3v4M15.5 3v4"/>',
  inbox: '<path d="M3 13h5l1.5 3h5L16 13h5"/><path d="M5 5h14l2 8v6H3v-6z"/>'
};

function icon(name, cls) {
  return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
}

/* Icono de borrar del teclado del PIN (relleno) */
const BACKSPACE_SVG = '<svg viewBox="0 0 32 22" width="34" height="23" aria-hidden="true"><path d="M9 1h20a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H9L1 11z" fill="currentColor"/><path d="m14 7 8 8M22 7l-8 8" stroke="#121212" stroke-width="2.4" stroke-linecap="round"/></svg>';
