// ==UserScript==
// @name         LSS_Dashboard_Statistik
// @namespace    Bobelle-LSS
// @version      4.7.12
// @author       Design by Bobelle™
// @icon         https://www.leitstellenspiel.de/favicon.ico
// @description  Statistik für Fahrzeuge, Funkstatus, Leitstellen, Gebäude und Personal
// @match        https://www.leitstellenspiel.de/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(() => {
  'use strict';
  if (window.top !== window || location.pathname !== '/' ||
      document.getElementById('bobelle-lss-statistik')) return;
  const navbar = document.querySelector('#navbar-main-collapse ul.navbar-nav, .navbar ul.navbar-nav');
  if (!navbar) return;

  const number = new Intl.NumberFormat('de-DE');
  const compare = new Intl.Collator('de', { numeric: true, sensitivity: 'base' }).compare;
  const missing = '—';
  const buildingTypes = {
    0: 'Feuerwache', 1: 'Feuerwehrschule', 2: 'Rettungswache', 3: 'Rettungsschule',
    4: 'Krankenhaus', 5: 'Rettungshubschrauberstation', 6: 'Polizeiwache', 7: 'Leitstelle',
    8: 'Polizeischule', 9: 'THW-Ortsverband', 10: 'THW-Bundesschule', 11: 'Bereitschaftspolizei',
    12: 'Schnelleinsatzgruppe (SEG)', 13: 'Polizeihubschrauberstation', 14: 'Bereitstellungsraum',
    15: 'Wasserrettung', 16: 'Verbandszellen', 17: 'Polizei-Sondereinheiten',
    18: 'Feuerwache (Kleinwache)', 19: 'Polizeiwache (Kleinwache)', 20: 'Rettungswache (Kleinwache)',
    21: 'Rettungshundestaffel', 22: 'Großer Komplex', 23: 'Kleiner Komplex', 24: 'Reiterstaffel',
    25: 'Bergrettungswache', 26: 'Seenotrettungswache', 27: 'Schule für Seefahrt und Seenotrettung',
    28: 'Hubschrauberstation (Seenotrettung)', 29: 'Autobahnpolizei'
  };
  const specialties = [
    'Allgemeine Innere', 'Allgemeine Chirurgie', 'Gynäkologie', 'Urologie',
    'Unfallchirurgie', 'Neurologie', 'Neurochirurgie', 'Kardiologie',
    'Kardiochirurgie', 'Allgemeine HNO', 'Herzkatheterzentrum', 'Koronarangiografie'
  ];
  const categories = {
    Feuerwehr: [0, 18], Landespolizei: [6, 11, 13, 17, 19, 24, 29],
    Bundespolizei: [], Rettungsdienst: [2, 20], THW: [9], SEG: [12],
    Wasserrettung: [15, 26], Luftrettung: [5, 28], Bergrettung: [25], Bahnrettung: []
  };
  const views = ['Übersicht', 'Handlungsbedarf', 'Fahrzeuge', 'Fahrzeugtypen', 'Im Einsatz', 'Leitstellen',
    'Wachen', 'Gebäude', 'Krankenhäuser', 'Personal', 'Erweiterungen', 'Baukalender', 'Verfügbarkeitsverlauf', 'Einsatzverlauf', 'Lehrgänge'];

  function node(tag, label, parent) {
    const element = document.createElement(tag);
    if (label != null) element.textContent = label;
    parent?.append(element);
    return element;
  }

  const item = node('li', null, navbar);
  item.id = 'bobelle-lss-nav';
  const launcher = node('a', null, item);
  launcher.href = '#';
  launcher.className = 'bobelle-lss-launcher';
  node('style', `
    #bobelle-lss-nav,
    #bobelle-lss-nav > a.bobelle-lss-launcher {
      border: 0 !important;
      outline: 0 !important;
      box-shadow: none !important;
      background: transparent !important;
    }
    #bobelle-lss-nav > a.bobelle-lss-launcher > .glyphicon {
      color: #fff !important;
      text-shadow: none !important;
    }
    #bobelle-lss-nav > a.bobelle-lss-launcher:focus-visible > .glyphicon {
      text-decoration: underline;
      text-underline-offset: 4px;
    }
  `, document.head);
  launcher.title = 'LSS-Statistik';
  launcher.setAttribute('aria-label', 'LSS-Statistik');
  launcher.setAttribute('aria-haspopup', 'dialog');
  const icon = node('span', null, launcher);
  icon.className = 'glyphicon glyphicon-stats';
  icon.setAttribute('aria-hidden', 'true');
  const host = node('div', null, document.body);
  host.id = 'bobelle-lss-statistik';
  const root = host.attachShadow({ mode: 'open' });
  node('style', `
    :host { font: 14px/1.5 system-ui, sans-serif; }
    * { box-sizing: border-box; }
    dialog {
      color-scheme: light dark;
      --surface: light-dark(#fff, #20262f);
      --muted: light-dark(#f2f5f8, #181d25);
      --text: light-dark(#202c39, #e9edf4);
      --subtle: light-dark(#4a5d70, #b3c0cf);
      --line: light-dark(#dce4ec, #384453);
      --accent: light-dark(#175a85, #9bd6ff);
      --selected: light-dark(#e0eff9, #2c4357);
      width: min(96vw, 1440px); height: min(92dvh, 1050px);
      max-width: none; max-height: none; padding: 0;
      border: 1px solid var(--line); border-radius: 18px;
      background: var(--surface); color: var(--text); box-shadow: 0 24px 80px #0f172a65;
    }
    dialog[open] { display: flex; flex-direction: column; }
    dialog::backdrop { background: #10131880; }
    header, .tools, nav { display: flex; align-items: center; gap: 8px; padding: 9px 18px; }
    header, .tools { flex-wrap: wrap; }
    header {
      justify-content: space-between; background: light-dark(#fff, #20262f);
      border-bottom: 3px solid #b8242e; padding-block: 12px;
    }
    .header-info { display: flex; flex: 1; align-items: center; flex-wrap: wrap; gap: 8px 14px; }
    .header-title { display: grid; gap: 3px; inline-size: max-content; }
    .header-title p { font-size: 11px; line-height: 1.2; color: var(--subtle); }
    .close-icon { font-size: 24px; line-height: 1; min-width: 38px; min-height: 38px; padding: 3px; align-self: flex-start; }
    .update-status { color: var(--subtle); }
    .update-time { color: var(--subtle); }
    .data-freshness { font-weight: 400; color: light-dark(#a32c36, #ffa1a6); }
    .data-freshness[data-state="ok"] { color: light-dark(#176041, #9ce8bd); }
    .update-status:empty { display: none; }
    button.primary[data-state="ok"], button.primary[data-state="ok"]:hover {
      background: #176041; border-color: #176041; color: #fff; }
    .update-status[data-state="error"] { color: light-dark(#922629, #ffaeaf); }
    .section-panel { margin-bottom: 20px; }
    .section-panel ul { margin: 0; padding-inline-start: 22px; }
    .history-chart { display: grid; gap: 6px; list-style: none; padding: 0; margin: 14px 0; }
    .history-chart li { display: grid; grid-template-columns: minmax(4rem, auto) minmax(2rem, 1fr) minmax(5rem, auto);
      align-items: center; gap: 8px; padding: 5px 8px; background: var(--surface); border-radius: 6px; }
    .history-chart meter { width: 100%; accent-color: var(--accent); }
    .history-chart .chart-value { text-align: right; font-variant-numeric: tabular-nums; }
    @media (max-width: 640px) {
      .history-chart li { grid-template-columns: 3.5rem minmax(0, 1fr); }
      .history-chart .chart-value { grid-column: 2; text-align: left; }
    }
    .mission-history > li { display: block; padding: 0; }
    .mission-history summary {
      display: grid; grid-template-columns: max-content minmax(0, 1fr) max-content;
      align-items: center; gap: clamp(5px, 2vw, 14px); padding: 8px 10px;
      cursor: pointer; font-variant-numeric: tabular-nums;
    }
    .mission-history summary time::before { content: '▸ '; }
    .mission-history details[open] summary time::before { content: '▾ '; }
    .mission-history .chart-value {
      grid-column: auto; min-width: 3ch; max-width: min(42vw, 18rem);
      overflow-wrap: anywhere; text-align: right; font-weight: 650;
    }
    .mission-breakdown { display: block; color: var(--subtle); font-size: .85em; font-weight: 400; }
    .mission-history-bar {
      display: flex; height: 12px; min-width: 0; overflow: hidden; border-radius: 999px;
      background: var(--muted); box-shadow: inset 0 0 0 1px var(--line);
    }
    .mission-history-bar span { height: 100%; background: var(--mission-color, var(--accent)); }
    [data-mission-group="own"] { --mission-color: light-dark(#326b9e, #78b9f1); }
    [data-mission-group="transport"] { --mission-color: light-dark(#23765c, #78cdb0); }
    [data-mission-group="intensive"] { --mission-color: light-dark(#a55225, #f8b483); }
    [data-mission-group="alliance"] { --mission-color: light-dark(#7150a0, #c2a8eb); }
    [data-mission-group="event"] { --mission-color: light-dark(#a13152, #f299b1); }
    .mission-day-list { display: grid; gap: 6px; padding: 8px 12px 12px 28px; margin: 0; }
    .mission-history .mission-day-list li { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 0; }
    .mission-day-list small { color: var(--subtle); }
    .urgency { font-weight: 650; }
    .urgency[data-level="1"] { color: light-dark(#a32c36, #ffa1a6); }
    .urgency[data-level="2"] { color: light-dark(#80520c, #ffcf77); }
    .station-light { display: inline-flex; gap: 6px; align-items: center; color: var(--subtle); }
    .station-light::before { content: ''; width: 9px; height: 9px; flex: 0 0 9px; border-radius: 50%; background: currentColor; }
    .station-light[data-tone="green"] { color: light-dark(#176041, #9ce8bd); }
    .station-light[data-tone="amber"] { color: light-dark(#8a580a, #ffcf77); }
    .station-light[data-tone="red"] { color: light-dark(#a32c36, #ffa1a6); }
    .station-order { display: inline-flex; gap: 4px; margin-top: 6px; }
    .station-card-wrap > .station-order { padding-left: 12px; }
    .station-order button { min-width: 34px; padding: 4px 8px; }
    .station-order button:disabled { cursor: default; }
    h2, p { margin: 0; }
    h2 { font-size: 19px; font-weight: 650; }
    main h3 { margin: 0 0 16px; font-size: 21px; font-weight: 650; }
    main table + h3, main p + h3 { margin-top: 24px; }
    nav { flex: 0 1 auto; flex-wrap: wrap; max-height: 32%; overflow: auto;
      border-bottom: 1px solid var(--line); }
    .tools { border-bottom: 1px solid var(--line); }
    .tools p { color: var(--subtle); }
    .tools input { min-width: 0; width: min(100%, 300px); }
    button, input, select {
      font: inherit; color: var(--text); background: var(--surface);
      border: 1px solid var(--line); border-radius: 8px; padding: 7px 12px;
    }
    button { cursor: pointer; font-weight: 550; }
    nav button { max-width: 100%; overflow-wrap: anywhere; }
    button[aria-pressed=true] { border-color: #b8242e; background: #b8242e; color: white; }
    button:not([aria-pressed=true]):not(:disabled):hover { background: var(--muted); border-color: var(--line); }
    nav button:not([aria-pressed=true]):not(:disabled):hover { background: var(--surface); }
    button:focus-visible, a:focus-visible, input:focus-visible, select:focus-visible {
      outline: 2px solid var(--accent); outline-offset: 2px;
    }
    button:disabled { opacity: .65; cursor: wait; }
    button.primary { background: #b8242e; border-color: #b8242e; color: white; }
    button.primary:not(:disabled):hover { background: #99202a; border-color: #99202a; }
    main { flex: 1; min-height: 0; overflow: auto; padding: 0 20px 20px; background: var(--muted); }
    .section-heading {
      position: sticky; left: 0; padding-top: 18px;
    }
    .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; margin-bottom: 22px; }
    .cards p { display: flex; flex-direction: column-reverse; gap: 3px; padding: 12px 16px;
      color: var(--subtle); background: var(--muted); border: 1px solid var(--line); border-radius: 10px; }
    strong { font-size: 1.65rem; color: var(--text); font-variant-numeric: tabular-nums; }
    table { border-collapse: separate; border-spacing: 0; width: 100%; }
    th, td { padding: 9px 10px; text-align: left; border-bottom: 1px solid var(--line); }
    table { background: var(--surface); }
    th { position: sticky; top: 0; background: var(--selected); z-index: 1; }
    th button { background: transparent; padding: 2px 0; border: 0; font-weight: 650; text-align: left; }
    th[aria-sort=ascending] button::after { content: ' ↑'; }
    th[aria-sort=descending] button::after { content: ' ↓'; }
    td { vertical-align: top; }
    td ul { margin: 0; padding-inline-start: 1.25em; }
    tbody tr:hover { background: var(--muted); }
    table + button { margin-top: 14px; }
    .link-button {
      display: inline-flex; gap: .45em; align-items: baseline; padding: 3px 8px;
      border-radius: 6px; border: 1px solid var(--line); background: var(--surface);
      color: var(--accent); text-decoration: none; font-weight: 550;
    }
    .link-button:hover { background: var(--selected); border-color: var(--accent); }
    .view-options { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
    .view-options + p { color: var(--subtle); margin-bottom: 12px; }
    .station-categories { display: flex; flex-wrap: wrap; gap: 5px; margin: 0 0 12px; }
    .station-categories button { font-size: .95rem; min-height: 36px; padding: 6px 12px; border-radius: 999px; }
    .station-favorite { display: inline-grid; place-items: center; min-width: 36px; min-height: 36px;
      padding: 0 6px; font-size: 1.25rem; line-height: 1; }
    button.station-favorite[aria-pressed=true] {
      color: light-dark(#6f4700, #ffdb86); background: light-dark(#fff0cc, #463819);
      border-color: light-dark(#d5a649, #a78540); }
    .station-card-wrap { position: relative; min-width: 0; }
    .station-card-wrap > .station-favorite { position: absolute; inset-block-start: 9px; inset-inline-end: 9px; }
    .station-card summary { padding-inline-end: 44px; }
    .station-categories + p { color: var(--subtle); }
    .station-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
      gap: 12px; align-items: start; margin: 12px 0; }
    .station-card { --station-color: var(--accent); position: relative; min-width: 0; background: var(--surface);
      border: 1px solid var(--line); border-inline-start: 4px solid var(--station-color);
      border-radius: 10px; padding: 12px; }
    .station-card[data-category="Feuerwehr"] { --station-color: light-dark(#a82a32, #ffa1a6); }
    .station-card[data-category="Landespolizei"], .station-card[data-category="Bundespolizei"] {
      --station-color: light-dark(#205ba3, #91bfff); }
    .station-card[data-category="Rettungsdienst"], .station-card[data-category="SEG"] {
      --station-color: light-dark(#18704e, #79dfaa); }
    .station-card[data-category="THW"] { --station-color: light-dark(#694199, #ceaaff); }
    .station-card summary { cursor: pointer; overflow-wrap: anywhere; font-weight: 650; }
    .station-meta { display: block; font-size: .88rem; font-weight: 400; color: var(--subtle); }
    .station-meta strong { font: inherit; font-weight: 650; color: var(--station-color); }
    .station-body { margin-top: 10px; }
    .station-fleet { display: grid; gap: 5px; list-style: none; padding: 0; margin: 10px 0 0; }
    .station-fleet li { display: flex; flex-wrap: wrap; align-items: center; gap: 6px;
      padding: 5px 7px; background: var(--muted); border-radius: 6px; overflow-wrap: anywhere; }
    .status-chip {
      display: inline-flex; align-items: center; gap: 7px;
      padding: 3px 9px; border-radius: 6px; white-space: nowrap;
      font-size: inherit; font-weight: 550; line-height: 1.35;
      background: var(--status-bg, var(--muted)); color: var(--status-ink, var(--subtle));
    }
    .status-chip::before {
      content: ''; width: .62em; height: .62em; flex: 0 0 .62em;
      border-radius: 50%; background: currentColor;
    }
    .status-chip[data-status="0"] { --status-bg: light-dark(#fce2ee, #562b44); --status-ink: light-dark(#842047, #ffc4df); }
    .status-chip[data-status="1"] { --status-bg: light-dark(#e7edcc, #3c4226); --status-ink: light-dark(#4e601d, #dce8a5); }
    .status-chip[data-status="2"] { --status-bg: light-dark(#dff4e9, #204739); --status-ink: light-dark(#176044, #a5e9c9); }
    .status-chip[data-status="3"] { --status-bg: light-dark(#e0efff, #213e59); --status-ink: light-dark(#174d83, #b5d9ff); }
    .status-chip[data-status="4"] { --status-bg: light-dark(#e9e9ff, #35345f); --status-ink: light-dark(#393d89, #d2d3ff); }
    .status-chip[data-status="5"] { --status-bg: light-dark(#fff0cc, #51401d); --status-ink: light-dark(#765000, #ffdb87); }
    .status-chip[data-status="6"] { --status-bg: light-dark(#fbe4e6, #552e34); --status-ink: light-dark(#952334, #ffc1c8); }
    .status-chip[data-status="7"] { --status-bg: light-dark(#ffead9, #563621); --status-ink: light-dark(#8a4019, #ffd1af); }
    .status-chip[data-status="8"] { --status-bg: light-dark(#f0e5fa, #482d5d); --status-ink: light-dark(#65378a, #edc9ff); }
    .status-chip[data-status="9"] { --status-bg: light-dark(#dcf3f5, #22444a); --status-ink: light-dark(#185d65, #aee8ed); }
    .cards button { display: flex; flex-direction: column-reverse; gap: 3px; align-items: flex-start;
      padding: 12px 16px; background: var(--surface); color: var(--subtle); text-align: left; }
    .cards button:not(:disabled):hover { background: var(--selected); }
    @media (max-width: 740px) {
      dialog { width: 100%; height: 100dvh; border-radius: 0; }
      main, header, .tools, nav { padding-inline: 12px; }
    }
  `, root);

  const dialog = node('dialog', null, root);
  dialog.setAttribute('aria-labelledby', 'title');
  const header = node('header', null, dialog);
  const headerInfo = node('div', null, header);
  headerInfo.className = 'header-info';
  const titleBlock = node('div', null, headerInfo);
  titleBlock.className = 'header-title';
  node('h2', 'LSS-Statistik', titleBlock).id = 'title';
  node('p', 'Leitstelle Bielefeld', titleBlock);
  const refresh = node('button', 'Daten aktualisieren', headerInfo);
  refresh.className = 'primary';
  const timing = node('div', null, headerInfo);
  const updatedTime = node('p', 'Aktualisiert um —', timing);
  updatedTime.className = 'update-time';
  const freshness = node('p', 'Daten nicht aktuell', timing);
  freshness.className = 'data-freshness';
  freshness.setAttribute('role', 'status');
  const message = node('p', null, headerInfo);
  message.className = 'update-status';
  message.setAttribute('role', 'status');
  const close = node('button', '×', header);
  close.className = 'close-icon';
  close.setAttribute('aria-label', 'Schließen');
  close.title = 'Schließen';
  close.addEventListener('click', () => dialog.close());
  const navigation = node('nav', null, dialog);
  navigation.setAttribute('aria-label', 'Statistikansichten');
  const filters = node('div', null, dialog);
  filters.className = 'tools filter-bar';
  const search = node('input', null, filters);
  search.type = 'search';
  search.placeholder = 'Tabelle durchsuchen';
  search.setAttribute('aria-label', search.placeholder);
  const statusFilter = node('select', null, filters);
  statusFilter.setAttribute('aria-label', 'Funkstatus');
  const categoryFilter = node('select', null, filters);
  categoryFilter.setAttribute('aria-label', 'Fahrzeugkategorie');
  for (const category of ['', ...Object.keys(categories), 'Sonstige']) {
    categoryFilter.add(new Option(category || 'Alle Kategorien', category));
  }
  const content = node('main', null, dialog);

  let view = views[0];
  const favoriteStorageKey = 'bobelle-lss:favorite-stations';
  let favoriteStations = readFavorites();
  const snapshotStorageKey = 'bobelle-lss:station-snapshot';
  let lastSnapshot = readSnapshot();
  let openingSnapshot = null;
  let currentSnapshot = null;
  let comparisonSnapshot = null;
  let stationLayout = 'Karten';
  const historyStorageKey = 'bobelle-lss:daily-history';
  let dailyHistory = readHistory();
  const missionStorageKey = 'bobelle-lss:mission-history';
  const missionGroups = [
    ['own', 'Eigene Einsätze'], ['transport', 'Krankentransporte'], ['intensive', 'Intensivverlegungen'],
    ['alliance', 'Verbandseinsätze'], ['event', 'Events']
  ];
  let missionHistory = readMissionHistory();
  let missionGroupFilter = 'own';
  let historyDays = 7;
  let availabilityScope = 'Eigene Fahrzeuge';
  let calendarFilter = 'Alle Termine';
  let urgencyFilter = 0;
  let stationCenter = '';
  let stationFilter = '';
  let allStationsOpen = false;
  const stationOpen = new Map();
  let extensionFilter = 'Im Bau';
  let vehicles = null;
  let buildings = null;
  let courses = null;
  let cacheRestored = null;
  let sortColumn = null;
  let sortDirection = 1;
  let shown = 200;

  const buttons = views.map(label => {
    const button = node('button', label, navigation);
    button.addEventListener('click', () => {
      view = label;
      if (view === 'Einsatzverlauf') missionGroupFilter = 'own';
      stationCenter = '';
      stationFilter = '';
      extensionFilter = 'Im Bau';
      search.value = '';
      statusFilter.value = '';
      categoryFilter.value = '';
      sortColumn = null;
      shown = 200;
      render();
    });
    return button;
  });

  function id(value) {
    return /^\d+$/.test(String(value)) ? String(value) : '';
  }

  function readFavorites() {
    try {
      const keys = JSON.parse(localStorage.getItem(favoriteStorageKey) ?? '[]');
      return Array.isArray(keys) ? [...new Set(keys.map(id).filter(Boolean))] : [];
    } catch {
      return [];
    }
  }

  function favoriteButton(site, parent) {
    const key = id(site.id);
    const starred = favoriteStations.includes(key);
    const button = node('button', starred ? '★' : '☆', parent);
    button.className = 'station-favorite';
    button.setAttribute('aria-pressed', String(starred));
    button.dataset.station = key;
    const label = (starred ? 'Aus Eigenen Wachen entfernen: ' : 'Zu Eigenen Wachen hinzufügen: ')
      + (site.caption ?? 'Wache #' + key);
    button.setAttribute('aria-label', label);
    button.title = label;
    button.addEventListener('click', () => {
      favoriteStations = starred ? favoriteStations.filter(favorite => favorite !== key) : [key, ...favoriteStations];
      saveFavorites();
      render();
      const next = content.querySelector('.station-favorite[data-station="' + key + '"]')
        ?? content.querySelector('.station-favorite')
        ?? content.querySelector('.view-options button');
      next?.focus();
    });
    return button;
  }

  function saveFavorites() {
    try {
      localStorage.setItem(favoriteStorageKey, JSON.stringify(favoriteStations));
    } catch {
      message.dataset.state = 'error';
      message.textContent = 'Sterne konnten für diesen Browser nicht dauerhaft gespeichert werden.';
    }
  }

  function orderButtons(site, parent) {
    const key = id(site.id);
    const index = favoriteStations.indexOf(key);
    if (index < 0) return;
    const controls = node('span', null, parent);
    controls.className = 'station-order';
    controls.dataset.station = key;
    for (const [direction, icon, caption] of [[-1, '↑', 'Nach oben'], [1, '↓', 'Nach unten']]) {
      const button = node('button', icon, controls);
      button.title = caption;
      button.setAttribute('aria-label', caption + ': ' + (site.caption ?? key));
      const next = index + direction;
      button.disabled = next < 0 || next >= favoriteStations.length;
      button.addEventListener('click', () => {
        [favoriteStations[index], favoriteStations[next]] = [favoriteStations[next], favoriteStations[index]];
        saveFavorites();
        render();
        const moved = content.querySelector('.station-order[data-station="' + key + '"]');
        const indexOfButton = direction < 0 ? 0 : 1;
        const same = moved?.children[indexOfButton];
        if (same && !same.disabled) same.focus();
        else moved?.querySelector('button:not(:disabled)')?.focus();
      });
    }
  }

  function dayKey(date, offset = 0) {
    const day = new Date(date.getTime());
    day.setDate(day.getDate() + offset);
    return [day.getFullYear(), day.getMonth() + 1, day.getDate()]
      .map(value => String(value).padStart(2, '0')).join('-');
  }

  function readMissionHistory() {
    try {
      const records = JSON.parse(localStorage.getItem(missionStorageKey) ?? '{}');
      if (!records || typeof records !== 'object' || Array.isArray(records)) return {};
      return Object.fromEntries(Object.entries(records).filter(([date, entries]) =>
        /^\d{4}-\d{2}-\d{2}$/.test(date) && entries && typeof entries === 'object' && !Array.isArray(entries)
      ));
    } catch {
      return {};
    }
  }

  function observedMissions(page = document) {
    const lists = [
      ['mission_list_alliance_event_missions', 'event'], ['mission_list_alliance_event', 'event'],
      ['mission_list_krankentransporte', 'transport'], ['mission_list_alliance', 'alliance'],
      ['mission_list_sicherheitswache', 'own'], ['mission_list', 'own']
    ];
    const entries = new Map();
    const priority = { own: 1, alliance: 2, transport: 3, intensive: 4, event: 5 };
    for (const [list, fallback] of lists) {
      const root = page.getElementById(list);
      if (!root) continue;
      for (const row of root.querySelectorAll('[mission_id], [data-mission-id], [id^="mission_panel_"]')) {
        const panelId = row.id?.match(/^mission_panel_(\d+)$/)?.[1];
        const key = id(row.getAttribute('mission_id') ?? row.getAttribute('data-mission-id') ?? panelId);
        if (!key || key === '0') continue;
        const closestList = row.closest('[id^="mission_list"]')?.id;
        if (lists.some(([name]) => name === closestList) && closestList !== list) continue;
        const title = page.getElementById('mission_caption_' + key);
        const caption = (title?.childNodes?.[0]?.textContent?.trim() || title?.textContent
          || row.querySelector('a[href^="/missions/"]')?.textContent || '').replace(/\s+/g, ' ').trim();
        const group = /intensiv[\s-]*(verlegung|transport)/i.test(caption) ? 'intensive'
          : /krankentransport/i.test(caption) ? 'transport' : fallback;
        const existing = entries.get(key);
        if (!existing || priority[group] > priority[existing.group] || (!existing.caption && group === existing.group)) {
          entries.set(key, { group, caption: caption || existing?.caption || '' });
        }
      }
    }
    return Object.fromEntries(entries);
  }

  function rememberMissions(now = new Date()) {
    const entries = observedMissions();
    if (!Object.keys(entries).length) return;
    const today = dayKey(now);
    const cutoff = dayKey(now, -29);
    const saved = readMissionHistory();
    const merged = {};
    for (const history of [saved, missionHistory, { [today]: entries }]) {
      for (const [key, values] of Object.entries(history)) {
        if (key >= cutoff && key <= today) merged[key] = { ...merged[key], ...values };
      }
    }
    missionHistory = merged;
    try {
      localStorage.setItem(missionStorageKey, JSON.stringify(missionHistory));
    } catch {
      // The records remain available in the current tab.
    }
  }

  function missionSummary(keys, history, group = '') {
    const latest = new Map();
    for (const key of keys) {
      for (const [mission, value] of Object.entries(history[key] ?? {})) {
        const category = typeof value === 'string' ? value : value?.group;
        if (!id(mission) || !missionGroups.some(([known]) => known === category)) continue;
        const caption = (typeof value?.caption === 'string' && value.caption) || latest.get(mission)?.caption || '';
        latest.set(mission, { id: mission, group: category, caption });
      }
    }
    const counted = new Set();
    const daily = [];
    for (const key of keys) {
      const entries = [];
      for (const mission of Object.keys(history[key] ?? {})) {
        const entry = latest.get(mission);
        if (!entry || counted.has(mission) || (group && entry.group !== group)) continue;
        counted.add(mission);
        entries.push(entry);
      }
      if (entries.length) daily.push([key, entries.length, entries]);
    }
    return { daily, total: counted.size, groups: [...latest.values()].map(entry => entry.group) };
  }

  function missionGroupName(group) {
    return missionGroups.find(([key]) => key === group)?.[1] ?? 'Einsätze insgesamt';
  }

  function csvField(value) {
    const plain = String(value ?? '');
    const safe = /^[\s]*[=+@-]|^[\t\r\n]/.test(plain) ? "'" + plain : plain;
    return '"' + safe.replace(/"/g, '""') + '"';
  }

  function exportMissions(daily) {
    const rows = [['Datum', 'Einsatz-ID', 'Einsatzart', 'Einsatzmeldung']];
    for (const [date, , entries] of daily) {
      for (const entry of entries) rows.push([date, entry.id, missionGroupName(entry.group), entry.caption]);
    }
    const csv = '\uFEFF' + rows.map(row => row.map(csvField).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const anchor = node('a', null, content);
    anchor.href = url;
    anchor.download = 'LSS-Einsatzverlauf-' + daily[0][0] + '-bis-' + daily.at(-1)[0] + '.csv';
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function renderMissionHistory() {
    segmentedOptions([[1, 'Heute'], [7, '7 Tage'], [30, '30 Tage']], historyDays,
      value => { historyDays = value; }, 'Zeitraum');
    const now = new Date();
    const keys = Array.from({ length: historyDays }, (_, index) => dayKey(now, index + 1 - historyDays));
    const { daily, total, groups } = missionSummary(keys, missionHistory, missionGroupFilter);
    const counts = new Map(countBy(groups, group => group));
    segmentedOptions([['', 'Alle Einsätze (' + displayCount(groups.length) + ')'], ...missionGroups.map(([key, label]) =>
      [key, label + ' (' + displayCount(counts.get(key) ?? 0) + ')'])], missionGroupFilter,
      value => { missionGroupFilter = value; }, 'Einsatzart');
    node('p', daily.length ? displayCount(total) + ' unterschiedliche Einsätze im Zeitraum, erfasst in den Einsatzlisten der Spielseite.'
      : 'Für diese Auswahl sind noch keine Einsätze erfasst.', content);
    if (!daily.length) return;
    const actions = node('div', null, content);
    actions.className = 'view-options';
    node('button', 'CSV exportieren', actions).addEventListener('click', () => exportMissions(daily));
    const chart = node('ul', null, content);
    chart.className = 'history-chart mission-history';
    const category = missionGroupName(missionGroupFilter);
    const maximum = Math.max(...daily.map(([, count]) => count));
    for (const [key, count, entries] of daily) {
      const item = node('li', null, chart);
      const disclosure = node('details', null, item);
      const heading = node('summary', null, disclosure);
      const [year, month, day] = key.split('-');
      const date = node('time', day + '.' + month + '.' + year, heading);
      date.dateTime = key;
      const bar = node('span', null, heading);
      bar.className = 'mission-history-bar';
      bar.setAttribute('aria-hidden', 'true');
      const byGroup = new Map(countBy(entries, entry => entry.group));
      const breakdown = [];
      for (const [group, label] of missionGroups) {
        const amount = byGroup.get(group);
        if (!amount) continue;
        const segment = node('span', null, bar);
        segment.dataset.missionGroup = group;
        segment.style.width = (amount / maximum * 100) + '%';
        breakdown.push(displayCount(amount) + ' ' + label);
      }
      const value = node('span', displayCount(count) + ' ' + category, heading);
      value.className = 'chart-value';
      if (!missionGroupFilter) node('small', breakdown.join(' · '), value).className = 'mission-breakdown';
      disclosure.addEventListener('toggle', () => {
        if (!disclosure.open || disclosure.children.length > 1) return;
        const list = node('ul', null, disclosure);
        list.className = 'mission-day-list';
        for (const entry of entries) {
          const line = node('li', null, list);
          tabLink(entry.caption || 'Einsatz #' + entry.id, '/missions/' + entry.id, line);
          node('small', missionGroupName(entry.group), line);
        }
      });
    }
    if (historyDays === 7 || historyDays === 30) {
      node('h3', 'Häufigste Einsatzmeldungen', content);
      const named = daily.flatMap(([, , entries]) => entries).filter(entry => entry.caption);
      if (!named.length) {
        node('p', 'Für diesen Zeitraum sind noch keine Einsatzmeldungen mit Namen gespeichert.', content);
      } else {
        const ranking = countBy(named, entry => entry.caption)
          .sort((a, b) => b[1] - a[1] || compare(a[0], b[0])).slice(0, 10);
        const list = node('ol', null, content);
        for (const [caption, count] of ranking) node('li', caption + ' · ' + displayCount(count), list);
      }
    }
  }

  function readHistory() {
    try {
      const records = JSON.parse(localStorage.getItem(historyStorageKey) ?? '{}');
      if (!records || typeof records !== 'object' || Array.isArray(records)) return {};
      return Object.fromEntries(Object.entries(records).filter(([date, value]) =>
        /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(value?.ready)
        && Number.isFinite(value?.total) && Array.isArray(value?.missions)
      ));
    } catch {
      return {};
    }
  }

  function rememberHistory(fleet, now = new Date(), sites = null) {
    const today = dayKey(now);
    const cutoff = dayKey(now, -29);
    const previous = { ...readHistory(), ...dailyHistory };
    const missions = new Set(previous[today]?.missions ?? []);
    for (const vehicle of fleet) {
      const mission = vehicleMissionId(vehicle);
      if (mission) missions.add(mission);
    }
    dailyHistory = Object.fromEntries(Object.entries(previous).filter(([key]) => key >= cutoff && key <= today));
    const record = { ready: fleet.filter(isAvailable).length, total: fleet.length, missions: [...missions] };
    if (sites) {
      const byStation = new Map(sites.filter(isStation).map(site => [
        id(site.id), { ready: 0, total: 0 }
      ]));
      for (const vehicle of fleet) {
        const station = byStation.get(id(vehicle.building_id));
        if (!station) continue;
        station.total += 1;
        if (isAvailable(vehicle)) station.ready += 1;
      }
      record.stations = Object.fromEntries(byStation);
    } else if (previous[today]?.stations) {
      record.stations = previous[today].stations;
    }
    dailyHistory[today] = record;
    try {
      localStorage.setItem(historyStorageKey, JSON.stringify(dailyHistory));
    } catch {
      // The records remain available in the current tab.
    }
  }

  function segmentedOptions(options, selected, select, label) {
    const group = node('div', null, content);
    group.className = 'view-options';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', label);
    const groupIndex = content.querySelectorAll('.view-options').length - 1;
    for (const [index, [value, caption]] of options.entries()) {
      const button = node('button', caption, group);
      button.setAttribute('aria-pressed', String(value === selected));
      button.addEventListener('click', () => {
        select(value);
        shown = 200;
        render();
        content.querySelectorAll('.view-options')[groupIndex]?.children[index]?.focus();
      });
    }
  }

  function favoriteStationAvailability(record, favorites) {
    if (!record?.stations) return null;
    const stations = favorites.map(key => record.stations[key]).filter(Boolean);
    if (!stations.length) return null;
    return {
      ready: stations.reduce((sum, station) => sum + station.ready, 0),
      total: stations.reduce((sum, station) => sum + station.total, 0),
      readyStations: stations.filter(station => station.ready > 0).length,
      stationCount: stations.length
    };
  }

  function renderAvailabilityHistory() {
    segmentedOptions([[1, 'Heute'], [7, '7 Tage'], [30, '30 Tage']], historyDays,
      value => { historyDays = value; }, 'Zeitraum');
    segmentedOptions(['Eigene Fahrzeuge', 'Eigene Wachen ★'].map(label => [label, label]), availabilityScope,
      value => { availabilityScope = value; }, 'Fahrzeugbestand');
    const favoritesOnly = availabilityScope === 'Eigene Wachen ★';
    if (favoritesOnly && !favoriteStations.length) {
      node('p', 'Markiere unter Wachen mindestens eine Wache mit dem Stern.', content);
      return;
    }
    const now = new Date();
    const keys = Array.from({ length: historyDays }, (_, index) => dayKey(now, index + 1 - historyDays));
    const recordFor = key => favoritesOnly ? favoriteStationAvailability(dailyHistory[key], favoriteStations)
      : dailyHistory[key];
    const records = keys.map(recordFor).filter(Boolean);
    if (!records.length) {
      node('p', favoritesOnly ? 'Für deine markierten Wachen fehlen noch Messpunkte. Aktualisiere die Daten, um den ersten Messpunkt zu erfassen.'
        : 'Für diesen Zeitraum sind noch keine Abrufe gespeichert.', content);
      return;
    }
    node('p', (favoritesOnly ? 'Es zählen die aktuell markierten eigenen Wachen. ' : 'Es zählen nur eigene Fahrzeuge. ')
      + 'Pro Tag gilt der letzte passende Abruf. Erfasst an '
      + displayCount(records.length) + ' von ' + displayCount(historyDays) + ' Tagen.', content);
    const maximum = Math.max(1, ...records.map(record => record.total));
    const chart = node('ul', null, content);
    chart.className = 'history-chart';
    for (const key of keys) {
      const record = recordFor(key);
      if (!record) continue;
      const item = node('li', null, chart);
      const [, month, day] = key.split('-');
      const date = day + '.' + month + '.';
      node('span', date, item);
      const value = record.ready;
      const label = displayCount(value) + ' / ' + displayCount(record.total);
      const bar = node('meter', null, item);
      bar.max = maximum;
      bar.value = value;
      bar.setAttribute('aria-label', date + ' ' + label + ' Fahrzeuge verfügbar');
      const display = favoritesOnly ? label + ' Fahrzeuge · ' + displayCount(record.readyStations)
        + ' / ' + displayCount(record.stationCount) + ' Wachen mit verfügbarem Fahrzeug' : label;
      node('span', display, item).className = 'chart-value';
    }
  }

  function readSnapshot() {
    try {
      const data = JSON.parse(localStorage.getItem(snapshotStorageKey) ?? 'null');
      return Number.isFinite(data?.at) && Array.isArray(data.vehicles) && Array.isArray(data.stations)
        && Array.isArray(data.construction) ? data : null;
    } catch {
      return null;
    }
  }

  function constructionKey(site, extension) {
    const key = extensionType(extension);
    return key == null ? null : id(site.id) + ':' + key;
  }

  function rememberSnapshot(fleet, sites) {
    comparisonSnapshot = openingSnapshot;
    currentSnapshot = {
      at: Date.now(),
      vehicles: fleet.map(vehicle => id(vehicle.id)),
      stations: sites.filter(isStation).map(site => id(site.id)),
      construction: sites.flatMap(site => (Array.isArray(site.extensions) ? site.extensions : [])
        .filter(extensionInProgress).map(extension => constructionKey(site, extension)).filter(Boolean))
    };
    lastSnapshot = currentSnapshot;
    try {
      localStorage.setItem(snapshotStorageKey, JSON.stringify(currentSnapshot));
    } catch {
      // Keep the comparison available in this tab when browser storage is unavailable.
    }
  }

  function renderChanges(sites) {
    const panel = node('section', null, content);
    panel.className = 'section-panel';
    node('h3', 'Seit dem letzten Öffnen', panel);
    if (!currentSnapshot) {
      node('p', 'Klicke auf „Daten aktualisieren“, um Fahrzeuge und Gebäude für den Vergleich zu laden.', panel);
      return;
    }
    if (!comparisonSnapshot) {
      node('p', 'Der erste Stand wurde erfasst. Beim nächsten Öffnen siehst du die Änderungen.', panel);
      return;
    }
    const beforeVehicles = new Set(comparisonSnapshot.vehicles);
    const beforeStations = new Set(comparisonSnapshot.stations);
    const beforeConstruction = new Set(comparisonSnapshot.construction);
    const afterVehicles = new Set(currentSnapshot.vehicles);
    const afterStations = new Set(currentSnapshot.stations);
    const completed = sites.reduce((count, site) => count + (Array.isArray(site.extensions) ? site.extensions : [])
      .filter(extension => extension.available === true && beforeConstruction.has(constructionKey(site, extension))).length, 0);
    const changes = [
      ['Fahrzeuge hinzugekommen', currentSnapshot.vehicles.filter(key => !beforeVehicles.has(key)).length],
      ['Fahrzeuge weggefallen', comparisonSnapshot.vehicles.filter(key => !afterVehicles.has(key)).length],
      ['Wachen hinzugekommen', currentSnapshot.stations.filter(key => !beforeStations.has(key)).length],
      ['Wachen weggefallen', comparisonSnapshot.stations.filter(key => !afterStations.has(key)).length],
      ['Ausbauten fertiggestellt', completed]
    ].filter(([, count]) => count > 0);
    if (!changes.length) {
      node('p', 'Keine Änderungen bei Fahrzeugen, Wachen oder fertiggestellten Ausbauten.', panel);
      return;
    }
    const list = node('ul', null, panel);
    for (const [label, count] of changes) node('li', displayCount(count) + ' · ' + label, list);
  }

  function displayCount(value) {
    return value == null ? missing : number.format(value);
  }

  function personnel(building) {
    const value = building.personal_count;
    return value != null && value !== '' && Number.isFinite(Number(value)) ? Number(value) : null;
  }

  function fms(vehicle) {
    const value = vehicle.fms_real ?? vehicle.fms;
    return id(value) || missing;
  }

  function vehicleMissionId(vehicle) {
    const direct = id(vehicle.mission_id);
    if (Number(direct) > 0) return direct;
    const target = id(vehicle.target_id);
    return /^mission$/i.test(vehicle.target_type ?? '') && Number(target) > 0 ? target : '';
  }

  function isInService(vehicle) {
    return Boolean(vehicleMissionId(vehicle)) || ['3', '4', '7'].includes(fms(vehicle));
  }

  function vehicleType(vehicle) {
    return vehicle.vehicle_type_caption || (id(vehicle.vehicle_type) ? 'Typ ' + vehicle.vehicle_type : missing);
  }

  function personnelTarget(vehicle) {
    return vehicle.max_personnel_override ?? vehicle.max_personnel;
  }

  function isAvailable(vehicle) {
    return ['1', '2'].includes(fms(vehicle)) && !vehicleMissionId(vehicle);
  }

  function fleetAvailability(fleet) {
    if (!fleet) return { label: 'Fahrzeugdaten fehlen', tone: 'neutral' };
    if (!fleet.length) return { label: 'Keine Fahrzeuge', tone: 'neutral' };
    const ready = fleet.filter(isAvailable).length;
    const unknown = fleet.filter(vehicle => fms(vehicle) === missing && !vehicleMissionId(vehicle)).length;
    if (unknown === fleet.length) return { label: 'Funkstatus unbekannt', tone: 'neutral' };
    return {
      label: displayCount(ready) + ' von ' + displayCount(fleet.length) + ' verfügbar'
        + (unknown ? ' · ' + displayCount(unknown) + ' unbekannt' : ''),
      tone: ready === fleet.length ? 'green' : ready ? 'amber' : unknown ? 'neutral' : 'red'
    };
  }

  function stationLight(value, parent) {
    const light = node('span', value.label, parent);
    light.className = 'station-light';
    light.dataset.tone = value.tone;
  }

  function statusCell(vehicle) {
    return statusValue(fms(vehicle));
  }

  function statusValue(status) {
    return { label: status === missing ? missing : 'Status ' + status, status };
  }

  function statusChip(value, parent) {
    const chip = node('span', value.label, parent);
    chip.className = 'status-chip';
    chip.dataset.status = value.status;
  }

  function vehicleCategory(vehicle, station) {
    const type = Number(vehicle.vehicle_type);
    const description = vehicle.vehicle_type_caption ?? '';
    if ([162, 163, 164].includes(type) || /bahnrettung|schiene/i.test(description)) return 'Bahnrettung';
    if (/bundespolizei/i.test(description) || /bundespolizei/i.test(station?.caption ?? '')) {
      return 'Bundespolizei';
    }
    const base = Object.keys(categories).find(category => categories[category].includes(Number(station?.building_type)));
    if (base === 'Feuerwehr') {
      if (/wasserrettung|taucher|rettungsboot/i.test(description)) return 'Wasserrettung';
      if (/\b(?:RTW|NEF|KTW|NAW|ITW)\b|rettungswagen/i.test(description)) return 'Rettungsdienst';
    }
    return base ?? 'Sonstige';
  }

  function hospitalSpecialties(site) {
    const extensions = Array.isArray(site.extensions) ? site.extensions : null;
    const reported = new Map((extensions ?? []).map(extension => {
      const type = extensionType(extension);
      const name = extension.caption || extension.extension_type_caption
        || (id(type) && Number(type) < 9 ? specialties[Number(type)] : '');
      const status = extensionInProgress(extension) ? 'im Ausbau'
        : extension.enabled === false ? 'deaktiviert' : 'vorhanden';
      return [name.toLocaleLowerCase('de-DE'), status];
    }));
    return specialties.map(name => {
      const key = name.toLocaleLowerCase('de-DE');
      const known = specialties.indexOf(name) < 9;
      return name + ' (' + (reported.get(key) ?? (extensions && known ? 'nicht ausgebaut' : 'kein Status')) + ')';
    }).join(' · ');
  }

  function typeName(building) {
    return buildingTypes[building.building_type] ?? ('Gebäudetyp ' + (building.building_type ?? '?'));
  }

  function extensionType(extension) {
    return extension.type_id ?? extension.type ?? extension.extension_type;
  }

  function extensionName(extension) {
    return extension.caption || extension.extension_type_caption || 'Erweiterung ' + (extensionType(extension) ?? missing);
  }

  function extensionDate(extension) {
    const value = extension.available_at;
    if (!value) return null;
    const time = id(value) ? Number(value) : value;
    const date = new Date(typeof time === 'number' && time < 1e12 ? time * 1000 : time);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  function extensionInProgress(extension) {
    return extension.available === false || (extension.available == null && extensionDate(extension) > new Date());
  }

  function extensionOverview(site) {
    if (!Array.isArray(site.extensions)) return null;
    const inProgress = [];
    const completed = [];
    for (const extension of site.extensions) {
      const caption = extensionName(extension);
      if (extensionInProgress(extension)) {
        const date = extensionDate(extension);
        inProgress.push(date ? caption + ' · ' + date.toLocaleString('de-DE') : caption);
      } else {
        completed.push(extension.enabled === false ? caption + ' (deaktiviert)' : caption);
      }
    }
    return { inProgress, completed };
  }

  function listCell(items) {
    return items?.length ? { label: items.join(' · '), items } : missing;
  }

  function tabLink(label, href, parent) {
    const anchor = node('a', label, parent);
    anchor.href = href;
    anchor.className = 'link-button';
    anchor.target = '_blank';
    anchor.rel = 'noopener';
    anchor.setAttribute('aria-label', label + ' (neuer Tab)');
    const icon = node('span', '↗', anchor);
    icon.setAttribute('aria-hidden', 'true');
    return anchor;
  }

  function isStation(site) {
    const type = Number(site.building_type);
    return type === 21 || Object.values(categories).some(types => types.includes(type))
      || /wache|hubschrauber.?station|stützpunkt|bundespolizei/i.test(typeName(site));
  }

  function countBy(items, key) {
    const counts = new Map();
    for (const item of items) {
      const label = key(item);
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    return [...counts].sort(([a], [b]) => compare(a, b));
  }

  function link(label, path, key) {
    return { label: label || missing, href: id(key) ? path + '/' + key : null };
  }

  function cellText(value) {
    return value?.label ?? value ?? missing;
  }

  function table(columns, rows, applySearch = true, priority = null) {
    const terms = search.value.toLocaleLowerCase('de-DE').trim().split(/\s+/).filter(Boolean);
    const results = applySearch && terms.length ? rows.filter(row => {
      const text = row.map(cellText).join(' ').toLocaleLowerCase('de-DE');
      return terms.every(term => text.includes(term));
    }) : rows;
    if (sortColumn !== null) {
      results.sort((a, b) => priority?.(a, b) || sortDirection * compare(
        String(cellText(a[sortColumn])), String(cellText(b[sortColumn]))
      ));
    }
    if (!results.length) {
      node('p', 'Keine passenden Einträge.', content);
      return;
    }
    const grid = node('table', null, content);
    const heading = node('tr', null, node('thead', null, grid));
    columns.forEach((column, index) => {
      const cell = node('th', null, heading);
      cell.scope = 'col';
      if (sortColumn === index) cell.setAttribute('aria-sort', sortDirection === 1 ? 'ascending' : 'descending');
      node('button', column, cell).addEventListener('click', () => {
        sortDirection = sortColumn === index ? -sortDirection : 1;
        sortColumn = index;
        const tableIndex = [...content.querySelectorAll('table')].indexOf(grid);
        render();
        content.querySelectorAll('table')[tableIndex]?.querySelectorAll('th button')[index]?.focus();
      });
    });
    const body = node('tbody', null, grid);
    for (const row of results.slice(0, shown)) {
      const tr = node('tr', null, body);
      for (const value of row) {
        const cell = node('td', null, tr);
        if (value?.favoriteSite) {
          favoriteButton(value.favoriteSite, cell);
          if (value.reorder) orderButtons(value.favoriteSite, cell);
        } else if (value?.action) {
          node('button', value.label, cell).addEventListener('click', value.action);
        } else if (value?.urgency) {
          const badge = node('span', value.label, cell);
          badge.className = 'urgency';
          badge.dataset.level = value.urgency;
        } else if (value?.tone) {
          stationLight(value, cell);
        } else if (value?.href) {
          tabLink(value.label, value.href, cell);
        } else if (value?.status) {
          statusChip(value, cell);
        } else if (value?.items) {
          const list = node('ul', null, cell);
          for (const item of value.items) node('li', item, list);
        } else {
          cell.textContent = cellText(value);
        }
      }
    }
    showMore(results.length);
  }

  function showMore(total) {
    if (total > shown) {
      node('button', `Weitere anzeigen (${displayCount(total - shown)})`, content)
        .addEventListener('click', () => { shown += 200; render(); });
    }
  }

  function render() {
    content.replaceChildren();
    node('h3', view, content).className = 'section-heading';
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.textContent === view)));
    const stationView = view === 'Wachen';
    search.placeholder = stationView ? 'Wachen oder Fahrzeuge suchen' : 'Tabelle durchsuchen';
    search.setAttribute('aria-label', search.placeholder);
    search.hidden = ['Übersicht', 'Verfügbarkeitsverlauf', 'Einsatzverlauf'].includes(view);
    const fleetView = view === 'Fahrzeuge' || view === 'Im Einsatz';
    statusFilter.hidden = !fleetView;
    categoryFilter.hidden = !fleetView && view !== 'Fahrzeugtypen';
    filters.hidden = !fleetView && search.hidden;
    filters.style.display = filters.hidden ? 'none' : '';
    const fleet = vehicles ?? [];
    const sites = buildings ?? [];
    const sitesById = new Map(sites.map(site => [id(site.id), site]));
    const categoryOf = vehicle => vehicleCategory(vehicle, sitesById.get(id(vehicle.building_id)));
    const inCategory = vehicle => !categoryFilter.value || categoryOf(vehicle) === categoryFilter.value;
    const fleetByStation = new Map();
    if (stationView || view === 'Handlungsbedarf' || view === 'Leitstellen') {
      for (const vehicle of fleet) {
        const key = id(vehicle.building_id);
        if (!fleetByStation.has(key)) fleetByStation.set(key, []);
        fleetByStation.get(key).push(vehicle);
      }
    }
    const stationCounts = new Map(countBy(fleet, vehicle => id(vehicle.building_id)));
    const assignment = vehicle => link(
      sitesById.get(id(vehicle.building_id))?.caption, '/buildings', vehicle.building_id
    );
    const name = site => link(site.caption, '/buildings', site.id);
    const siteCenter = site => link(
      sitesById.get(id(site.leitstelle_building_id))?.caption, '/buildings', site.leitstelle_building_id
    );
    const active = fleet.filter(isInService);
    const vehicleCenter = vehicle => {
      const station = sitesById.get(id(vehicle.building_id));
      return station ? siteCenter(station) : missing;
    };
    const personnelSites = sites.filter(site => personnel(site) !== null);

    if (view === 'Übersicht') {
      const cards = node('div', null, content);
      cards.className = 'cards';
      const totals = [
        ['Wachen', buildings && sites.filter(isStation).length, 'Wachen'],
        ['Fahrzeuge', vehicles?.length, 'Fahrzeuge'], ['Gebäude', buildings?.length, 'Gebäude'],
        ['Leitstellen', buildings && sites.filter(site => Number(site.building_type) === 7).length, 'Leitstellen'],
        ['Personal', personnelSites.length ? personnelSites.reduce((sum, site) => sum + personnel(site), 0) : null, 'Personal']
      ];
      for (const [label, value, destination] of totals) {
        const card = node('button', label, cards);
        node('strong', displayCount(value), card);
        card.addEventListener('click', () => buttons[views.indexOf(destination)].click());
      }
      renderChanges(sites);
      if (vehicles) table(['Funkstatus', 'Anzahl', 'Anteil'], countBy(fleet, fms).map(([status, count]) => [
        statusValue(status), count, new Intl.NumberFormat('de-DE', { style: 'percent', maximumFractionDigits: 1 }).format(count / fleet.length)
      ]));
    } else if (view === 'Handlungsbedarf') {
      const issues = [];
      const levels = ['Alle', 'Hoch', 'Mittel', 'Niedrig'];
      const urgency = level => ({ urgency: level, label: levels[level] });
      for (const vehicle of fleet) {
        const actual = vehicle.assigned_personnel_count;
        const target = personnelTarget(vehicle);
        if (id(actual) && id(target) && Number(actual) < Number(target)) {
          issues.push([urgency(Number(actual) === 0 ? 1 : 2), 'Personal unter Soll', link(vehicle.caption, '/vehicles', vehicle.id), assignment(vehicle),
            'Ist ' + displayCount(actual) + ' · Soll ' + displayCount(target)]);
        }
      }
      for (const site of sites) {
        if (vehicles && isStation(site)) {
          const availability = fleetAvailability(fleetByStation.get(id(site.id)) ?? []);
          if (availability.tone === 'red') issues.push([urgency(1), 'Kein Fahrzeug verfügbar', name(site), siteCenter(site), availability]);
        }
        for (const extension of Array.isArray(site.extensions) ? site.extensions : []) {
          if (extension.available !== true || extension.enabled !== false) continue;
          const title = extensionName(extension);
          issues.push([urgency(3), 'Ausbau fertig, aber deaktiviert', name(site), siteCenter(site), title]);
        }
      }
      if (!vehicles || !buildings) node('p', 'Die Hinweise können unvollständig sein, solange Spieldaten fehlen.', content);
      const counts = [issues.length, 0, 0, 0];
      for (const [level] of issues) counts[level.urgency] += 1;
      segmentedOptions(levels.map((label, index) => [index, label + ' (' + displayCount(counts[index]) + ')']),
        urgencyFilter, value => { urgencyFilter = value; }, 'Dringlichkeit');
      table(['Dringlichkeit', 'Hinweis', 'Betroffen', 'Wache / Leitstelle', 'Details'],
        issues.filter(([level]) => !urgencyFilter || level.urgency === urgencyFilter)
          .sort((a, b) => a[0].urgency - b[0].urgency), true,
        (a, b) => a[0].urgency - b[0].urgency);
    } else if (view === 'Verfügbarkeitsverlauf') {
      renderAvailabilityHistory();
    } else if (view === 'Einsatzverlauf') {
      renderMissionHistory();
    } else if (fleetView) {
      const selected = statusFilter.value;
      const source = view === 'Im Einsatz' ? active : fleet;
      statusFilter.replaceChildren(new Option('Alle Funkstatus', ''));
      for (const [status] of countBy(source, fms)) statusFilter.add(new Option('Status ' + status, status));
      statusFilter.value = [...statusFilter.options].some(option => option.value === selected) ? selected : '';
      if (!vehicles) node('p', 'Klicke auf „Daten aktualisieren“, um die Fahrzeuge zu laden.', content);
      else if (view === 'Im Einsatz' && !active.length) node('p', 'Der Datenstand enthält keine Fahrzeuge im Einsatz.', content);
      else table(['Fahrzeug', 'Typ', 'Kategorie', 'Funkstatus', 'Personal Ist', 'Personal Soll', 'Wache', 'Leitstelle', 'Einsatz'],
        source.filter(vehicle => inCategory(vehicle) && (!statusFilter.value || fms(vehicle) === statusFilter.value)).map(vehicle => {
          const mission = vehicleMissionId(vehicle);
          return [
            link(vehicle.caption, '/vehicles', vehicle.id), vehicleType(vehicle), categoryOf(vehicle), statusCell(vehicle),
            displayCount(vehicle.assigned_personnel_count), displayCount(personnelTarget(vehicle)), assignment(vehicle),
            vehicleCenter(vehicle), mission ? link('#' + mission, '/missions', mission) : missing
          ];
        }));
    } else if (view === 'Fahrzeugtypen') {
      const groups = new Map();
      for (const vehicle of fleet.filter(inCategory)) {
        const category = categoryOf(vehicle);
        if (!groups.has(category)) groups.set(category, []);
        groups.get(category).push(vehicle);
      }
      table(['Kategorie', 'Fahrzeugtyp', 'Anzahl'], [...groups].flatMap(([category, group]) =>
        countBy(group, vehicleType).map(([type, count]) => [category, type, count])
      ));
    } else if (view === 'Personal') {
      table(['Gebäude', 'Typ', 'Leitstelle', 'Personal'],
        personnelSites.map(site => [name(site), typeName(site), siteCenter(site), personnel(site)]));
    } else if (view === 'Leitstellen') {
      const centers = sites.filter(site => Number(site.building_type) === 7);
      const byCenter = new Map();
      for (const site of sites) {
        const key = id(site.leitstelle_building_id);
        if (!key || key === '0') continue;
        if (!byCenter.has(key)) byCenter.set(key, []);
        byCenter.get(key).push(site);
      }
      table(['Leitstelle', 'Gebäude', 'Wachen', 'Fahrzeuge', 'Verfügbarkeit', 'Wachen ohne verfügbare Fahrzeuge'],
        centers.map(center => {
          const key = id(center.id);
          const assigned = byCenter.get(key) ?? [];
          const stations = assigned.filter(isStation);
          const assignedFleet = assigned.flatMap(site => fleetByStation.get(id(site.id)) ?? []);
          const withoutReady = vehicles ? stations.filter(site =>
            fleetAvailability(fleetByStation.get(id(site.id)) ?? []).tone === 'red').length : missing;
          const stationAction = {
            label: displayCount(stations.length) + ' Wachen anzeigen',
            action() {
              view = 'Wachen';
              stationCenter = key;
              stationFilter = '';
              search.value = '';
              sortColumn = null;
              shown = 200;
              render();
              content.querySelector('.view-options button')?.focus();
            }
          };
          return [name(center), assigned.length, stationAction, vehicles ? assignedFleet.length : missing,
            fleetAvailability(vehicles ? assignedFleet : null), withoutReady];
        }));
    } else if (view === 'Baukalender') {
      const now = new Date();
      const periods = ['Alle Termine', 'Heute', 'Morgen', 'Nächste 7 Tage'];
      segmentedOptions(periods.map(period => [period, period]), calendarFilter,
        value => { calendarFilter = value; }, 'Bautermine');
      const projects = sites.flatMap(site => (Array.isArray(site.extensions) ? site.extensions : [])
        .filter(extensionInProgress).map(extension => {
          const date = extensionDate(extension);
          const title = extensionName(extension);
          return { site, title, date, day: date ? dayKey(date) : '' };
        }));
      const today = dayKey(now);
      const tomorrow = dayKey(now, 1);
      const end = dayKey(now, 6);
      const rows = projects.filter(project => calendarFilter === 'Alle Termine'
        || (calendarFilter === 'Heute' && project.day === today)
        || (calendarFilter === 'Morgen' && project.day === tomorrow)
        || (calendarFilter === 'Nächste 7 Tage' && project.day >= today && project.day <= end))
        .sort((a, b) => (a.date?.getTime() ?? Number.MAX_SAFE_INTEGER) - (b.date?.getTime() ?? Number.MAX_SAFE_INTEGER))
        .map(({ site, title, date, day }) => [
          day === today ? 'Heute' : day === tomorrow ? 'Morgen' : date?.toLocaleDateString('de-DE') ?? 'Termin offen',
          date?.toLocaleTimeString('de-DE', { timeStyle: 'short' }) ?? missing, name(site), title
        ]);
      table(['Fertigstellung', 'Uhrzeit', 'Gebäude', 'Ausbau'], rows);
    } else if (view === 'Erweiterungen') {
      const extensionSites = sites.map(site => [site, extensionOverview(site)]);
      const options = node('div', null, content);
      options.className = 'view-options';
      const modes = [
        ['Im Bau', 'inProgress', 'Im Bau und voraussichtliche Fertigstellung'],
        ['Fertig', 'completed', 'Fertige Erweiterungen']
      ];
      for (const [label, key] of modes) {
        const counts = extensionSites.map(([, summary]) => summary?.[key]?.length);
        const total = counts.reduce((sum, count) => sum + (count ?? 0), 0);
        const countLabel = counts.some(count => count !== undefined) ? displayCount(total) : missing;
        const button = node('button', label + ' (' + countLabel + ')', options);
        button.setAttribute('aria-pressed', String(extensionFilter === label));
        button.addEventListener('click', () => {
          extensionFilter = label;
          shown = 200;
          render();
          const index = modes.findIndex(([mode]) => mode === label);
          content.querySelectorAll('.view-options button')[index]?.focus();
        });
      }
      const [, selected, description] = modes.find(([label]) => label === extensionFilter);
      node('p', 'Noch nicht begonnene Ausbauten siehst du auf der jeweiligen Gebäudeseite.', content);
      table(['Gebäude', 'Typ', 'Anzahl', description], extensionSites
        .filter(([, summary]) => summary?.[selected]?.length)
        .map(([site, summary]) => [name(site), typeName(site), summary[selected].length, listCell(summary[selected])]));
    } else if (stationView) {
      const own = stationFilter === 'Eigene Wachen';
      const favoriteRanks = new Map(favoriteStations.map((key, index) => [key, index]));
      const stationRank = site => favoriteRanks.get(id(site.id)) ?? Number.MAX_SAFE_INTEGER;
      const stations = sites.filter(site => isStation(site) && (!own || favoriteRanks.has(id(site.id)))
        && (!stationCenter || id(site.leitstelle_building_id) === stationCenter))
        .sort((a, b) => stationRank(a) - stationRank(b) || compare(a.caption ?? '', b.caption ?? ''));
      const terms = search.value.toLocaleLowerCase('de-DE').trim().split(/\s+/).filter(Boolean);
      const matches = text => terms.every(term => text.toLocaleLowerCase('de-DE').includes(term));
      const rows = stations.flatMap(site => {
        const assigned = fleetByStation.get(id(site.id)) ?? [];
        const base = vehicleCategory({}, site);
        const groups = new Set([base, ...assigned.map(vehicle => vehicleCategory(vehicle, site))]);
        const railExtension = Number(site.building_type) === 0 ? 25
          : Number(site.building_type) === 18 ? 12 : null;
        if (railExtension !== null && Array.isArray(site.extensions) && site.extensions.some(extension =>
          String(extensionType(extension)) === String(railExtension)
        )) groups.add('Bahnrettung');
        if (!own && stationFilter && !groups.has(stationFilter)) return [];
        const siteText = [site.caption, typeName(site), siteCenter(site).label].join(' ');
        const matchingFleet = matches(siteText) ? assigned : assigned.filter(vehicle =>
          matches([siteText, vehicle.caption, vehicleType(vehicle), statusCell(vehicle).label].join(' '))
        );
        return matches(siteText) || matchingFleet.length ? [{ site, assigned, matchingFleet }] : [];
      });
      const options = node('div', null, content);
      options.className = 'view-options';
      function redrawFrom(control) {
        const index = [...options.children].indexOf(control);
        render();
        content.querySelector('.view-options')?.children[index]?.focus();
      }
      for (const label of ['Karten', 'Tabelle']) {
        const button = node('button', label, options);
        button.setAttribute('aria-pressed', String(stationLayout === label));
        button.addEventListener('click', () => {
          stationLayout = label;
          sortColumn = null;
          redrawFrom(button);
        });
      }
      if (stationLayout === 'Karten') {
        const expand = node('button', 'Alle ausklappen', options);
        const collapse = node('button', 'Alle einklappen', options);
        for (const [button, open] of [[expand, true], [collapse, false]]) {
          button.disabled = !rows.length;
          button.addEventListener('click', () => {
            allStationsOpen = open;
            stationOpen.clear();
            redrawFrom(button);
          });
        }
      }
      const categoryBar = node('div', null, content);
      categoryBar.className = 'station-categories';
      categoryBar.setAttribute('role', 'group');
      categoryBar.setAttribute('aria-label', 'Wachenkategorien');
      const stationCategories = ['', 'Eigene Wachen', ...Object.keys(categories), 'Sonstige'];
      for (const [index, category] of stationCategories.entries()) {
        const button = node('button', category || 'Alle Wachen', categoryBar);
        button.setAttribute('aria-pressed', String(stationFilter === category));
        button.addEventListener('click', () => {
          stationFilter = category;
          shown = 200;
          render();
          content.querySelector('.station-categories')?.children[index]?.focus();
        });
      }
      if (stationCenter) {
        const clear = node('button', 'Leitstelle: ' + (sitesById.get(stationCenter)?.caption ?? stationCenter) + ' ×', options);
        clear.title = 'Leitstellenfilter entfernen';
        clear.addEventListener('click', () => {
          stationCenter = '';
          shown = 200;
          render();
          content.querySelector('.view-options button')?.focus();
        });
      }
      node('p', buildings ? displayCount(rows.length) + ' von ' + displayCount(stations.length) + ' Wachen'
        : 'Wachendaten werden geladen oder sind gerade nicht verfügbar.', content);
      if (own && buildings && !stations.length) {
        node('p', 'Markiere in der Wachenübersicht eine Wache mit dem Stern.', content);
      } else if (stationLayout === 'Tabelle') {
        table(['Wache', 'Wachentyp', 'Leitstelle', 'Fahrzeuge', 'Personal', 'Einsatzbereit', 'Verfügbarkeit', 'Stern'], rows.map(({ site, assigned }) => [
          name(site), typeName(site), siteCenter(site), vehicles ? assigned.length : missing,
          personnel(site) ?? missing, typeof site.enabled === 'boolean' ? (site.enabled ? 'Ja' : 'Nein') : missing,
          fleetAvailability(vehicles ? assigned : null),
          { favoriteSite: site, label: favoriteRanks.has(id(site.id)) ? '★' : '☆', reorder: own }
        ]), false, (a, b) => stationRank(a[7].favoriteSite) - stationRank(b[7].favoriteSite));
      } else {
        const grid = node('div', null, content);
        grid.className = 'station-grid';
        for (const { site, assigned, matchingFleet } of rows.slice(0, shown)) {
          const key = id(site.id);
          const wrapper = node('div', null, grid);
          wrapper.className = 'station-card-wrap';
          const card = node('details', null, wrapper);
          card.className = 'station-card';
          card.dataset.category = vehicleCategory({}, site);
          card.open = stationOpen.get(key) ?? (allStationsOpen || (terms.length > 0 && matchingFleet.length > 0));
          const heading = node('summary', site.caption ?? 'Wache #' + key, card);
          // Keep the star outside the disclosure so clicking it only changes the favorite.
          favoriteButton(site, wrapper);
          if (own) orderButtons(site, wrapper);
          const meta = node('span', null, heading);
          meta.className = 'station-meta';
          node('strong', typeName(site), meta);
          const center = siteCenter(site);
          const counts = [center.href ? center.label : '', vehicles ? displayCount(assigned.length) + ' Fahrzeuge' : '',
            personnel(site) != null ? displayCount(personnel(site)) + ' Personal' : '',
            typeof site.enabled === 'boolean' ? (site.enabled ? 'Einsatzbereit' : 'Außer Dienst') : ''];
          node('span', counts.filter(Boolean).map(value => ' · ' + value).join(''), meta);
          stationLight(fleetAvailability(vehicles ? assigned : null), heading);
          let rendered = false;
          function renderFleet() {
            if (rendered) return;
            rendered = true;
            const body = node('div', null, card);
            body.className = 'station-body';
            const destination = name(site);
            if (destination.href) tabLink('Wache öffnen', destination.href, body);
            if (center.href) tabLink(center.label, center.href, body);
            if (!matchingFleet.length) {
              node('p', vehicles ? 'Keine passenden Fahrzeuge.' : 'Fahrzeugdaten fehlen.', body);
              return;
            }
            const list = node('ul', null, body);
            list.className = 'station-fleet';
            for (const vehicle of matchingFleet) {
              const item = node('li', null, list);
              statusChip(statusCell(vehicle), item);
              const destination = link(vehicle.caption, '/vehicles', vehicle.id);
              if (destination.href) tabLink(destination.label, destination.href, item);
              node('small', 'Personal ' + displayCount(vehicle.assigned_personnel_count) + ' / '
                + displayCount(personnelTarget(vehicle)), item);
              const mission = vehicleMissionId(vehicle);
              if (mission) tabLink('Einsatz #' + mission, '/missions/' + mission, item);
            }
          }
          if (card.open) renderFleet();
          card.addEventListener('toggle', () => {
            if (!card.isConnected) return;
            stationOpen.set(key, card.open);
            if (card.open) renderFleet();
          });
        }
        showMore(rows.length);
      }
    } else if (view === 'Lehrgänge') {
      node('h3', 'Laufende Lehrgänge an eigenen Schulen', content);
      table(['Lehrgang', 'Schule'], (courses ?? []).map(course => [
        course.education_title ?? course.caption ?? course.name ?? course.education ?? missing,
        link(sitesById.get(id(course.building_id))?.caption, '/buildings', course.building_id)
      ]));
      node('h3', 'Lehrgangskatalog', content);
      tabLink('Lehrgangsübersicht im Leitstellenspiel-Wiki',
        'https://wiki.leitstellenspiel.de/index.php?title=Lehrg%C3%A4nge', content);
    } else if (view === 'Krankenhäuser') {
      const hospitals = sites.filter(site => Number(site.building_type) === 4 || /krankenhaus|klinik/i.test(typeName(site)));
      table(['Krankenhaus / Klinik', 'Leitstelle', 'Fachrichtungen'], hospitals.map(site => [
        name(site), siteCenter(site), hospitalSpecialties(site)
      ]));
    } else {
      const source = sites;
      table(['Gebäude', 'Typ', 'Leitstelle', 'Fahrzeuge', 'Personal'], source.map(site => [
        name(site), typeName(site), siteCenter(site), vehicles ? stationCounts.get(id(site.id)) ?? 0 : missing,
        personnel(site) ?? missing
      ]));
    }
  }

  async function loadJson(path) {
    const url = new URL(path, location.origin);
    if (url.origin !== location.origin) throw new Error('Ungültige Spieladresse');
    const response = await fetch(url.href, {
      mode: 'same-origin', redirect: 'manual', credentials: 'same-origin', cache: 'no-store',
      headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(20000)
    });
    if (response.type === 'opaqueredirect' || response.status === 401 || response.status === 403) {
      throw new Error('Spielanmeldung erforderlich');
    }
    if (!response.ok) throw new Error('HTTP ' + response.status);
    return response.json();
  }

  async function loadList(path) {
    const data = await loadJson(path);
    const list = data.result ?? data;
    if (!Array.isArray(list)) throw new Error('Unerwartetes Datenformat');
    return list;
  }

  async function loadPages(endpoint) {
    let path = endpoint;
    const visited = new Set();
    const records = new Map();
    while (path) {
      const url = new URL(path, location.origin);
      if (url.origin !== location.origin || url.pathname !== endpoint || visited.has(url.href)) {
        throw new Error('Ungültiger Link zur nächsten Datenseite');
      }
      visited.add(url.href);
      const data = await loadJson(url.href);
      if (!Array.isArray(data.result) || data.result.some(vehicle => !id(vehicle?.id))) {
        throw new Error('Unerwartetes Datenformat');
      }
      for (const record of data.result) records.set(id(record.id), record);
      path = data.paging?.next_page;
    }
    return [...records.values()];
  }

  function cachedData(mode, entries = []) {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('Bobelle-LSS-Statistik', 1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore('Spieldaten', { keyPath: 'kind' });
      };
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error('Browser-Speicher belegt'));
      request.onsuccess = () => {
        const db = request.result;
        try {
          const transaction = db.transaction('Spieldaten', mode);
          const store = transaction.objectStore('Spieldaten');
          let read;
          if (mode === 'readonly') read = store.getAll();
          else for (const entry of entries) store.put(entry);
          transaction.oncomplete = () => {
            db.close();
            resolve(read?.result);
          };
          transaction.onabort = () => {
            db.close();
            reject(transaction.error);
          };
        } catch (error) {
          db.close();
          reject(error);
        }
      };
    });
  }

  function showUpdatedTime(value) {
    const date = new Date(value);
    const time = date.toLocaleTimeString('de-DE', { timeStyle: 'short' });
    updatedTime.textContent = 'Aktualisiert um ' + time + (dayKey(date) === dayKey(new Date()) ? ''
      : ' · ' + date.toLocaleDateString('de-DE'));
  }

  function showFreshness(current) {
    const state = current ? 'ok' : '';
    refresh.dataset.state = state;
    freshness.dataset.state = state;
    freshness.textContent = current ? 'Daten aktuell' : 'Daten nicht aktuell';
  }

  async function restoreCache() {
    try {
      const entries = (await cachedData('readonly')).filter(entry =>
        Array.isArray(entry?.data) && Number.isFinite(entry.at));
      const data = new Map(entries.map(entry => [entry.kind, entry.data]));
      if (data.has('vehicles')) vehicles = data.get('vehicles');
      if (data.has('buildings')) buildings = data.get('buildings');
      if (data.has('courses')) courses = data.get('courses');
      const comparison = data.get('comparison');
      if (comparison?.[1]) {
        [comparisonSnapshot, currentSnapshot] = comparison;
        if (!openingSnapshot) openingSnapshot = currentSnapshot;
      }
      const complete = entries.find(entry => entry.kind === 'complete');
      const restored = entries.filter(entry => ['vehicles', 'buildings', 'courses'].includes(entry.kind));
      if (complete) showUpdatedTime(complete.at);
      else if (restored.length) showUpdatedTime(Math.max(...restored.map(entry => entry.at)));
      if (dialog.open) render();
    } catch {
      if (!refresh.disabled) message.textContent = 'Browser-Speicher nicht verfügbar. Daten manuell aktualisieren.';
    }
  }

  function ensureCacheRestored() {
    cacheRestored ??= restoreCache();
    return cacheRestored;
  }

  async function update() {
    if (refresh.disabled) return;
    refresh.disabled = true;
    showFreshness(false);
    message.dataset.state = '';
    message.textContent = 'Spieldaten werden geladen …';
    try {
      await ensureCacheRestored();
      rememberMissions();
      const [fleet, sites, training] = await Promise.allSettled([
        loadPages('/api/v2/vehicles'), loadPages('/api/v2/buildings'), loadList('/api/schoolings')
      ]);
      if (fleet.status === 'fulfilled') {
        vehicles = fleet.value;
        rememberHistory(fleet.value, new Date(), sites.status === 'fulfilled' ? sites.value : null);
      }
      if (sites.status === 'fulfilled') buildings = sites.value;
      if (training.status === 'fulfilled') courses = training.value;
      const failures = [[fleet, 'Fahrzeuge'], [sites, 'Gebäude'], [training, 'Laufende Lehrgänge']]
        .filter(([result]) => result.status === 'rejected')
        .map(([result, label]) => label + ' (' + result.reason.message + ')');
      if (fleet.status === 'fulfilled' && sites.status === 'fulfilled') rememberSnapshot(fleet.value, sites.value);
      const now = new Date();
      const entries = [['vehicles', fleet], ['buildings', sites], ['courses', training]]
        .filter(([, result]) => result.status === 'fulfilled')
        .map(([kind, result]) => ({ kind, data: result.value, at: now.getTime() }));
      if (fleet.status === 'fulfilled' && sites.status === 'fulfilled') {
        entries.push({ kind: 'comparison', data: [comparisonSnapshot, currentSnapshot], at: now.getTime() });
      }
      if (!failures.length) {
        entries.push({ kind: 'complete', data: [], at: now.getTime() });
        showUpdatedTime(now.getTime());
      }
      showFreshness(!failures.length);
      message.dataset.state = failures.length ? 'error' : '';
      message.textContent = failures.length
        ? 'Abruf fehlgeschlagen: ' + failures.join(', ') + '. Vorhandene Daten bleiben sichtbar.'
        : '';
      render();
      if (entries.length) {
        try {
          await cachedData('readwrite', entries);
        } catch {
          message.textContent = [message.textContent, 'Speichern im Browser fehlgeschlagen.'].filter(Boolean).join(' ');
        }
      }
    } finally {
      refresh.disabled = false;
    }
  }

  launcher.addEventListener('click', event => {
    event.preventDefault();
    if (dialog.open) return;
    if (view === 'Einsatzverlauf') missionGroupFilter = 'own';
    openingSnapshot = lastSnapshot;
    showFreshness(false);
    dialog.showModal();
    render();
    ensureCacheRestored();
  });
  search.addEventListener('input', () => { shown = 200; render(); });
  statusFilter.addEventListener('change', () => { shown = 200; render(); });
  categoryFilter.addEventListener('change', () => { shown = 200; render(); });
  refresh.addEventListener('click', update);
})();