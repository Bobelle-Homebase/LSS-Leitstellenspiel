// ==UserScript==
// @name         LSS_Dashboard_AAO_Vorschlag
// @namespace    Bobelle-LSS
// @version      4.7.12
// @author       Design by Bobelle™
// @icon         https://www.leitstellenspiel.de/favicon.ico
// @description  Fahrzeugvorschläge für den geöffneten Einsatz.
// @match        https://www.leitstellenspiel.de/missions/*
// @match        https://leitstellenspiel.de/missions/*
// @match        https://www.leitstellenspiel.de/vehicles/*
// @match        https://leitstellenspiel.de/vehicles/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

/*
  * ==========================================
  * HINWEISE & HAFTUNGSAUSSCHLUSS
  * ==========================================
  *
  * Dieses Script wurde mithilfe künstlicher Intelligenz
  * (OpenAI ChatGPT) auf Grundlage meiner persönlichen
  * Anforderungen und Prompts erstellt.
  *
  * Es handelt sich um ein privates, inoffizielles
  * Fanprojekt ohne kommerzielle Absichten.
  *
  * Das Script wird ohne Gewähr für Richtigkeit,
  * Vollständigkeit, Aktualität, Zuverlässigkeit
  * oder Funktionsfähigkeit bereitgestellt.
  *
  * Insbesondere können fehlerhafte oder unvollständige
  * Statistiken, technische Probleme und Inkompatibilitäten
  * mit zukünftigen Spielversionen nicht ausgeschlossen werden.
  *
  * Die Nutzung erfolgt auf eigene Verantwortung.
  * Eine Haftung für Schäden oder Nachteile wird,
  * soweit gesetzlich zulässig, ausgeschlossen.
  * Gesetzlich zwingende Haftungsansprüche bleiben unberührt.
  *
  * Es besteht kein Anspruch auf Updates, Fehlerbehebung
  * oder technischen Support.
  *
  * ==========================================
  */

(() => {
  'use strict'

  function findVehicleMissionLink(doc, current, missionId) {
    const links = [...doc.querySelectorAll('a[href]')].filter(link => {
      const target = new URL(link.href, current)
      return target.origin === current.origin && (
        target.pathname.replace(/\/$/, '') === '/missions/' + missionId ||
        target.searchParams.get('mission_id') === missionId
      )
    })
    return links.find(link => link.getClientRects().length > 0)
  }

  function showVehicleMission() {
    const missionId = location.hash.match(/^#aao-einsatz-(\d+)$/)?.[1]
    if (!missionId) return
    const current = new URL(location.href)
    const show = () => {
      const link = findVehicleMissionLink(document, current, missionId)
      if (!link) return false
      link.style.outline = '3px solid #197340'
      link.style.outlineOffset = '3px'
      link.scrollIntoView({ block: 'center' })
      return true
    }
    if (show()) return
    const timer = setTimeout(() => {
      observer.disconnect()
      const info = document.createElement('p')
      info.setAttribute('role', 'status')
      info.textContent = 'LSS zeigt auf dieser Fahrzeugseite keinen direkten Link zum offenen Einsatz.'
      const heading = document.querySelector('h1')
      if (heading) heading.after(info)
      else document.body.prepend(info)
    }, 3000)
    const observer = new MutationObserver(() => {
      if (show()) {
        observer.disconnect()
        clearTimeout(timer)
      }
    })
    observer.observe(document.body, { childList: true, subtree: true })
  }

  if (/^\/vehicles\/\d+\/?$/.test(location.pathname)) {
    showVehicleMission()
    return
  }

  const clean = value => String(value ?? '').replace(/\s+/g, ' ').trim()
  const key = value => clean(value).toLocaleLowerCase('de-DE').replace(/[‐‑–—]/g, '-')
  const visible = element => element.getClientRects().length > 0
  const normalize = value => key(value).replace(/[^\p{L}\d]/gu, '')
  const groups = {
    löschfahrzeug: ['LF', 'LF 8', 'LF 8/6', 'LF 10', 'LF 10/6', 'LF 16', 'LF 16/12', 'LF 16-TS', 'LF 20', 'LF 20/16',
      'LF 24', 'LF 10 KatS', 'StLF 20/25', 'HLF', 'HLF 10', 'HLF 20', 'HLF 20/16', 'LF 20 KatS', 'TSF', 'TSF-W', 'MLF', 'KLF', 'Löschfahrzeug'],
    drehleiter: ['DLK', 'DLK 23', 'DLK 23/12', 'DLA(K) 23/12', 'DLAK 23/12', 'DLAK42', 'DLK 18/12', 'DLK 42', 'TMF', 'Drehleiter'],
    rüstwagen: ['RW', 'Rüstwagen', 'RW-K', 'RW-Kran'],
    funkstreifenwagen: ['FuStW', 'Funkstreifenwagen', 'FuStW (DGL)', 'Polizeimotorrad'],
    fustwdgl: ['FuStW (DGL)', 'Funkstreifenwagen (DGL)', 'Funkstreifenwagen (Dienstgruppenleitung)', 'Funkstreifenwagen (Dienstgruppenleiter)'],
    grukw: ['GruKw', 'Gruppenkraftwagen'],
    lebefkw: ['leBefKw', 'Leichter Befehlskraftwagen'],
    polizeimotorrad: ['Polizeimotorrad', 'Polizei-Motorrad'],
    rettungswagen: ['RTW', 'Rettungswagen', 'Rettungstransportwagen'],
    krankentransportwagen: ['KTW', 'Krankentransportwagen', 'Krankentransportwagen Typ A2'],
    notarzteinsatzfahrzeug: ['NEF', 'Notarzteinsatzfahrzeug'],
    einsatzleitwagen1: ['ELW 1', 'Einsatzleitwagen 1'],
    einsatzleitwagen2: ['ELW 2', 'Einsatzleitwagen 2'],
    feuerwehrkran: ['FwK', 'Feuerwehrkran'],
    tlfw: ['TLF-W', 'TLF-Waldbrand', 'TLF 3000 W', 'TLF 5000 W', 'GTLF 10000 W'],
    schlauchwagen: ['Schlauchwagen', 'GW-L2 Wasser', 'SW 1000', 'SW 2000', 'SW 2000-Tr', 'SW KatS'],
  }
  const singular = {
    rtw: 'rettungswagen', rettungstransportwagen: 'rettungswagen',
    ktw: 'krankentransportwagen', krankentransportwagen: 'krankentransportwagen',
    nef: 'notarzteinsatzfahrzeug',
    fustw: 'funkstreifenwagen', gruppenkraftwagen: 'grukw', leichterbefehlskraftwagen: 'lebefkw',
    löschfahrzeuge: 'löschfahrzeug', drehleitern: 'drehleiter', polizeimotorräder: 'polizeimotorrad',
    notarzteinsatzfahrzeuge: 'notarzteinsatzfahrzeug', rüstwagen: 'rüstwagen', feuerwehrkräne: 'feuerwehrkran',
    tlfwaldbrand: 'tlfw', tlfws: 'tlfw',
    tanklöschfahrzeuge: 'tanklöschfahrzeug', wasserrettungsfahrzeuge: 'wasserrettungsfahrzeug',
  }

  const specialTypes = [
    ['MTF Drohne', 'MTF-Drohne', 'Mannschaftstransportfahrzeug Drohne'],
    ['MTW-Tr UL', 'MTW Tr UL', 'Mannschaftstransportwagen Trupp Unbemannte Luftfahrtsysteme'],
    ['ELW Drohne', 'ELW 1 Drohne', 'ELW (Drohne)', 'Einsatzleitwagen 1 (Drohne)'],
    ['ELW 2 Drohne', 'ELW2 Drohne', 'ELW 2 (Drohne)', 'Einsatzleitwagen 2 (Drohne)'],
    ['GW-UAS (SEG)', 'SEG GW-UAS', 'Gerätewagen Drohne (SEG)'],
    ['GW-Bt', 'Gerätewagen Betreuung'],
    ['Bt-Kombi', 'Betreuungskombi'],
    ['Bt LKW', 'Betreuungs-Lastkraftwagen'],
    ['FKH', 'Anhänger Feldkochherd', 'Feldkochherd'],
    ['GefKw', 'Gefangenenkraftwagen'],
    ['WaWe 10', 'Wasserwerfer', 'Wasserwerfer 10'],
    ['DHuFüKw', 'Diensthundeführerkraftwagen', 'Diensthundefahrzeug'],
    ['FüKW (Polizei)', 'Führungskraftwagen (Polizei)'],
    ['Zivilstreifenwagen', 'Zivilfahrzeug', 'Zivilfahrzeuge', 'Zivilstreifenfahrzeug', 'Zivil-Pkw', 'ZPKW'],
    ['Polizeimotorrad', 'Polizeimotorräder', 'Polizeikrad', 'Polizeikräder', 'Polizeimotorad', 'Kraftrad (Polizei)', 'Krad'],
    ['MEK-ZF', 'MEK-Zivilfahrzeug', 'Zivilfahrzeug (MEK)'],
    ['MEK-MTF', 'MEK-Mannschaftstransportfahrzeug', 'Mannschaftstransportfahrzeug (MEK)'],
    ['SEK-ZF', 'SEK-Zivilfahrzeug', 'Zivilfahrzeug (SEK)'],
    ['SEK-MTF', 'SEK-Mannschaftstransportfahrzeug', 'Mannschaftstransportfahrzeug (SEK)'],
    ["GKW", "Gerätekraftwagen", "Gerätekraftwagen (GKW)"],
    ["MzGW (FGr N)", "Mehrzweckgerätewagen (FGr N)", "Mehrzweckgerätewagen Fachgruppe Notversorgung"],
    ["MTW-TZ", "Mannschaftstransportwagen Technischer Zug"],
    ["LKW K 9", "LKW K9"],
    ["LKW 7 Lkr 19 tm", "LKW 7 Lkr 19tm"],
    ["BRmG R", "Bergungsräumgerät Radlader", "Radlader"],
    ["MLW 5", "Mannschaftslastwagen 5"],
    ["FüKW (THW)", "Führungskraftwagen (THW)", "Führungskraftwagen"],
    ["MTW-OV", "Mannschaftstransportwagen Ortsverband"],
    ["GW-Taucher", "Gerätewagen Taucher", "Gerätewagen-Taucher"],
    ["GW-Wasserrettung", "Gerätewagen Wasserrettung", "Gerätewagen-Wasserrettung"],
    ["Tauchkraftwagen", "Tauch-KW"],
    ["MzB", "Mehrzweckboot"],
    ["Anh MzB", "Anhänger Mehrzweckboot"],
    ["Anh SchlB", "Anhänger Schlauchboot"],
    ["Anh MzAB", "Anhänger Mehrzweckarbeitsboot"],
    ["GW-San", "Gerätewagen Sanität", "Gerätewagen-Sanität"],
    ["KTW Typ B", "KTW-B", "Krankentransportwagen Typ B"],
    ["ELW 1 (SEG)", "ELW SEG", "SEG-ELW", "ELW 1 SEG", "Einsatzleitwagen 1 (SEG)", "Einsatzleitwagen 1 SEG"],
    ["GW-UAS", "Gerätewagen Drohne", "Gerätewagen UAS"],
    ["RTH", "Rettungshubschrauber", "Rettungstransporthubschrauber"],
    ["RTH Winde", "RTH mit Winde", "Rettungshubschrauber mit Winde", "Rettungstransporthubschrauber mit Winde"],
    ["Polizeihubschrauber Winde", "Polizeihubschrauber mit Winde", "Polizeihubschrauber mit verbauter Winde"],
    ["Seenotrettungsboot", "SRB"],
    ["Seenotrettungskreuzer", "SRK"],
    ["Hubschrauber (Seenotrettung)", "Seenotrettungshubschrauber", "Hubschrauber Seenotrettung"],
    ["ITW", "Intensivtransportwagen"],
    ["NAW", "Notarztwagen", "Notarzteinsatzwagen"],
    ["GRTW", "Großraumrettungswagen", "Großraumrettungstransportwagen"],
    ["FLF", "Flugfeldlöschfahrzeug", "Flugfeldlöschfahrzeuge"],
    ["Rettungstreppe", "Rettungstreppen", "Rettungstreppenfahrzeug", "Rettungstreppenfahrzeuge", "Rettungs-Treppe"],
    ["RW-Schiene", "Rüstwagen Schiene", "Rüstwagen Bahnrettung"],
    ["HLF Schiene", "Hilfeleistungslöschgruppenfahrzeug Schiene", "HLF Bahnrettung"],
    ["AB-Schiene", "Abrollbehälter Schiene", "Abrollcontainer Schiene"],
    ["RC-Schiene", "Rollcontainer Schiene", "Rollcontainer Bahnrettung"],
    ["AB-Rüst", "AB Rüstmaterial", "Abrollbehälter Rüstmaterial", "Abrollcontainer Rüstmaterial"],
    ["AB-Tank", "Abrollbehälter Tank", "Abrollcontainer Tank"],
    ["AB-Schlauch", "Abrollbehälter Schlauch", "Abrollcontainer Schlauch"],
    ["AB-Gefahrgut", "AB-G", "Abrollbehälter Gefahrgut", "Abrollcontainer Gefahrgut"],
    ["AB-Atemschutz", "AB-A", "Abrollbehälter Atemschutz", "Abrollcontainer Atemschutz"],
    ["AB-Einsatzleitung", "AB-EL", "Abrollbehälter Einsatzleitung"],
    ["GW-Höhenrettung", "GW-H", "Gerätewagen Höhenrettung"],
    ["GW-Messtechnik", "GW-Mess", "Gerätewagen Messtechnik"],
    ["GW-Gefahrgut", "GW-G", "Gerätewagen Gefahrgut"],
    ["GW-Atemschutz", "GW-A", "Gerätewagen Atemschutz"],
    ["ÖWSF", "Ölspurwaschsaugfahrzeug"],
    ["KEF", "Kleineinsatzfahrzeug"],
    ["KdoW", "Kommandowagen"]
  ]
  const specialTypeKeys = new Map(specialTypes.flatMap(aliases =>
    aliases.map(alias => [normalize(alias), normalize(aliases[0])])))

  const supportedCapabilities = [
    { labels: ['Boot', 'Boote'], types: ['MzB', 'Anh MzB', 'Anh SchlB', 'Anh MzAB', 'AB-MzB'] },
    { labels: ['GW-Taucher', 'Gerätewagen Taucher'], types: ['GW-Taucher', 'Tauchkraftwagen'] },
    {
      labels: ['Bahnrettung', 'Bahnrettungsfahrzeug', 'Bahnrettungsfahrzeuge', 'Fahrzeuge der Bahnrettung'],
      types: ['RW-Schiene', 'HLF Schiene', 'AB-Schiene', 'RC-Schiene'],
    },
    {
      labels: ['Drohne', 'Drohnen', 'Drohneneinheit', 'Drohneneinheiten', 'Drohneneinheiten (FW, THW, SEG)', 'Drohnenfahrzeuge', 'Drohnenfahrzeug'],
      types: ['MTW-Tr UL', 'MTF Drohne', 'GW-UAS', 'Gerätewagen Drohne', 'ELW Drohne', 'ELW 2 Drohne', 'GW-UAS (SEG)'],
    },
    {
      labels: ['SEG-Drohne', 'Drohne (SEG)', 'Drohneneinheit (SEG)', 'SEG-Drohnenfahrzeug'],
      types: ['GW-UAS', 'Gerätewagen Drohne', 'GW-UAS (SEG)'],
    },
  ]
  const capabilityTypes = new Map(supportedCapabilities.flatMap(({ labels, types }) => {
    const allowed = new Set(types.map(type => specialTypeKeys.get(normalize(type)) ?? normalize(type)))
    return labels.map(label => [normalize(label), allowed])
  }))

  const mappingKey = 'aao-vorschlag.type-mappings.v1'
  let typeMappings = new Map()
  try {
    const saved = JSON.parse(localStorage.getItem(mappingKey))
    if (Array.isArray(saved)) {
      for (const item of saved) {
        if (Array.isArray(item) && typeof item[0] === 'string' && Array.isArray(item[1])) {
          typeMappings.set(item[0], new Set(item[1].filter(value => typeof value === 'string')))
        }
      }
    }
  } catch {
    // Mapping remains available for this page when browser storage is unavailable.
  }

  function typeIdentity(vehicle) {
    if (vehicle.typeId !== undefined && /^\d+$/.test(String(vehicle.typeId))) return 'id:' + vehicle.typeId
    const name = normalize(vehicle.type)
    return name ? 'name:' + (specialTypeKeys.get(name) ?? name) : ''
  }

  const aircraftRequirements = new Map([
    ['polizeihubschrauber', '61'],
    ['polizeihubschraubern', '61'],
    ['polizeihubschrauberwinde', '156'],
    ['polizeihubschraubermitwinde', '156'],
    ['polizeihubschraubermitverbauterwinde', '156'],
    ['außenlastbehälter', '96'],
    ['außenlastbehälterallgemein', '96'],
    ['aussenlastbehälter', '96'],
    ['aussenlastbehälterallgemein', '96'],
  ])

  function specificAircraftType(label) {
    return aircraftRequirements.get(normalize(label))
  }

  const externalLoadLabel = /(?:außenlast|aussenlast|löschwasser)behälter/

  function matchesAircraft(wanted, vehicle) {
    if (wanted === '61' && vehicle.hasExternalLoad) return false
    const type = specificAircraftType(vehicle.type)
    const name = normalize(vehicle.name)
    const nameType = externalLoadLabel.test(name) ? '96' :
      /polizeihubschrauber.*winde/.test(name) ? '156' : undefined
    const ids = [vehicle.ownedTypeId, vehicle.typeId].map(id => clean(id)).filter(id => /^\d+$/.test(id))
    if (ids.some(id => id !== wanted) || (type && type !== wanted) || (nameType && nameType !== wanted)) return false
    return ids.includes(wanted) || type === wanted
  }

  function compatibleVehicle(need, vehicle) {
    const labels = clean(need.label).split(/\s+(?:oder|bzw\.)\s+|,(?![^()]*\))\s*/i)
    if (labels.some(specificAircraftType)) {
      return labels.some(label => {
        const wanted = specificAircraftType(label)
        return wanted ? matchesAircraft(wanted, vehicle) : accepts(label, vehicle.type)
      })
    }
    const name = normalize(need.label)
    const option = typeIdentity(vehicle)
    return Boolean(option && typeMappings.get(name)?.has(option)) || accepts(need.label, vehicle.type) || (need.acceptedTypes ?? []).some(type => accepts(type, vehicle.type))
  }

  function saveTypeMappings() {
    try {
      localStorage.setItem(mappingKey, JSON.stringify([...typeMappings].map(([label, ids]) => [label, [...ids]])))
      return true
    } catch {
      return false
    }
  }

  function matchesSpecial(need, type) {
    const normalizedNeed = normalize(need)
    const knownType = specialTypeKeys.get(type) ?? type
    const capability = capabilityTypes.get(normalizedNeed)
    if (capability) return capability.has(knownType)
    const unit = normalizedNeed.match(/^(mek|sek)fahrzeuge?$/)?.[1]
    if (unit) return knownType === unit + 'zf' || knownType === unit + 'mtf'
    const wanted = specialTypeKeys.get(normalizedNeed)
    if (!wanted) return normalizedNeed === type ? true : undefined
    return knownType === wanted
  }

  function accepts(label, type) {
    const result = normalize(type)
    if (!result) return false
    const aliases = result.replace(/^hilfeleistungslöschgruppenfahrzeug(?=\d)/, 'hlf')
      .replace(/^löschgruppenfahrzeug(?=\d)/, 'lf')
      .replace(/^tanklöschfahrzeug(?=\d)/, 'tlf')
      .replace(/^drehleiter(?:mitkorb)?(?=\d)/, 'dlk')
    const options = clean(label).replace(/^schlauchwagen\s+\([^()]+\)$/i, 'Schlauchwagen')
    return options.split(/\s+(?:oder|bzw\.)\s+|,(?![^()]*\))\s*/i).some(option => {
      if (/^(?:fustw|funkstreifenwagen)(?:dgl|dienstgruppenleit(?:ung|er))$/.test(normalize(option))) {
        return groups.fustwdgl.some(alias => normalize(alias) === result)
      }
      const special = matchesSpecial(option, result)
      if (special !== undefined) return special
      // Preserve qualifiers that designate a different vehicle variant.
      if (/\([^)]*(?:seg|thw|bergrettung|seenotrettung|winde|fgr|polizei)[^)]*\)/i.test(option)) return false
      const plain = option.replace(/\s+\([^)]*\)$/, '')
      const code = /^(?:\(h\)lf)$/i.test(plain) ? 'lf' : normalize(plain)
      if (code === aliases || normalize(option) === result) return true
      const canonical = code === 'lf' ? 'löschfahrzeug' : singular[code] ?? code
      if (['tanklöschfahrzeug', 'löschfahrzeug'].includes(canonical) && /^tlf(?:\d|$)/.test(aliases)) return true
      if (canonical === 'löschfahrzeug' && /^(?:h?lf\d|tsfw$)/.test(aliases)) return true
      if (canonical === 'drehleiter' && /^(?:dlk|dlak)(?:\d|$)/.test(aliases)) return true
      if (canonical === 'hlf') return /^hlf\d/.test(aliases)
      return (groups[canonical] ?? []).some(alias => normalize(alias) === aliases || normalize(alias) === specialTypeKeys.get(aliases))
    })
  }

  function requirement(label, count) {
    const name = clean(label).replace(/^benötigte[rsn]?:?\s*/i, '')
    const raw = clean(count)
    if (!name || !/^\d+$/.test(raw)) return null
    const quantity = Number(raw)
    return quantity > 0 && quantity <= 300 ? { label: name, quantity } : null
  }

  function isCoupledType(type) {
    return /^(?:ab(?:roll|[\s-])|anh(?:änger|[\s-])|rc[\s-]|rollcontainer|fkh$|mzb$|mehrzweckboot$)/i.test(type)
  }

  function recommend(needs, vehicles) {
    const ordered = [...vehicles].sort((a, b) => Number(b.committed) - Number(a.committed) ||
      (a.distance ?? Infinity) - (b.distance ?? Infinity) || a.order - b.order)
    const results = needs.map(need => ({
      ...need,
      candidates: ordered.filter(vehicle => !need.requiresCoupling && !vehicle.coupled && !isCoupledType(vehicle.type) && compatibleVehicle(need, vehicle)).sort((a, b) => {
        if (!need.prefer) return 0
        return Number(b.committed) - Number(a.committed) ||
          Number(accepts(need.prefer, b.type)) - Number(accepts(need.prefer, a.type))
      }),
      allocated: [],
    }))
    const owner = new Map()
    function fill(slot, seen) {
      for (const vehicle of slot.result.candidates) {
        if (seen.has(vehicle.id)) continue
        seen.add(vehicle.id)
        if (!owner.has(vehicle.id) || fill(owner.get(vehicle.id), seen)) {
          owner.set(vehicle.id, slot)
          return true
        }
      }
      return false
    }
    for (const result of [...results].sort((a,b) => a.candidates.length - b.candidates.length)) {
      for (let i = 0; i < result.quantity; i += 1) {
        if (!fill({ result }, new Set())) break
      }
    }
    for (const vehicle of ordered) owner.get(vehicle.id)?.result.allocated.push(vehicle)
    return results
  }

  async function read(url, format = 'text') {
    const response = await fetch(url, { credentials: 'same-origin', cache: 'no-cache', signal: AbortSignal.timeout(10000) })
    if (!response.ok || response.redirected) throw new Error('Spieldaten konnten nicht geladen werden.')
    return response[format]()
  }

  function isAllianceMission(doc, anchor, missionId) {
    const badge = /^\s*(?:\[(?:verband(?:seinsatz)?|verbandsevent|verbandsgroßeinsatz)\]|verband(?:seinsatz|sevent|sgroßeinsatz)\b)/i
    if (anchor.id === 'missionH1' && badge.test(clean(anchor.textContent))) return true
    const scope = anchor.closest('dialog, [role="dialog"], .modal') ?? doc
    const flags = '[data-alliance-shared], [data-mission-alliance], [data-alliance-mission], [data-mission-source]'
    const declared = element => {
      if (!element) return false
      for (const key of ['data-alliance-shared', 'data-mission-alliance', 'data-alliance-mission']) {
        if (/^(?:true|1)$/i.test(clean(element.getAttribute(key)))) return true
      }
      return /^(?:alliance|verband)(?:[-_ ](?:mission|event))?$/i.test(clean(element.getAttribute('data-mission-source')))
    }
    if (declared(anchor) || declared(anchor.closest(flags))) return true
    for (const marker of scope.querySelectorAll('#mission_general_info, #missionH1 .label, #missionH1 .badge, #mission_alliance_share_btn, #mission_alliance_share')) {
      if (declared(marker) || (visible(marker) &&
          (/^(?:verbandseinsatz|verbandsevent|verbandsgroßeinsatz|im verband freigegeben)$/i.test(clean(marker.textContent)) ||
          /^(?:verbandsfreigabe (?:aufheben|zurücknehmen)|freigabe (?:aufheben|zurücknehmen)|im verband freigegeben)$/i.test(clean(marker.getAttribute('title') || marker.getAttribute('aria-label')))))) return true
    }
    try {
      const shell = doc.defaultView?.parent?.document
      if (shell && shell !== doc) {
        const row = shell.getElementById('mission_panel_' + missionId)
        if (row && (row.closest('#mission_list_alliance') || declared(row))) return true
        const title = row?.querySelector('a[href^="/missions/"]')
        if (title && badge.test(clean(title.textContent))) return true
      }
    } catch {
      // Embedded contexts without same-origin access use the local mission markers.
    }
    return false
  }

  function findMission() {
    const missionId = location.pathname.match(/^\/missions\/(\d+)\/?$/)?.[1]
    if (!missionId) return
    const anchor = document.querySelector('#missionH1') ?? document.querySelector('#mission_general_info') ??
      document.querySelector('#mission_alarm_btn')?.parentElement
    if (anchor && !isAllianceMission(document, anchor, missionId)) return { anchor, id: location.pathname }
  }

  function missionHelp() {
    const direct = document.querySelector('#mission_help[href]')
    for (const anchor of [direct, ...document.querySelectorAll('a[href]')].filter(Boolean)) {
      const url = new URL(anchor.href, location.href)
      const sameGame = url.origin === location.origin ||
        (url.protocol === 'https:' && !url.port &&
          url.hostname.replace(/^www\./, '') === location.hostname.replace(/^www\./, ''))
      if (sameGame && /^\/einsaetze\/\d+(?:-[\w-]+)?\/?$/.test(url.pathname)) {
        return new URL(url.pathname + url.search, location.origin)
      }
    }
  }

  const specialRequirement = /personal|personen|feuerwehrleute[n]?\b|ausbildung|betreuungshelfer|verpflegungshelfer|verpflegungskräfte|betreuungs- und verpflegungsausstattung|verpflegungsausstattung|\d+\s*l(?:iter)?\b|schaummittel|wasserbedarf|pumpen|wassermenge|sonderlöschmittelbedarf|anzahl an.+ersetzt/i
  const noRequirement = /^(?:0(?:\s|$)|nein$|keine?$|[-–—]$)/i

  function lssRequirements(doc) {
    const needs = []
    const manual = []
    const rtwReplacements = new Set()
    const doctorProbabilities = new Set()
    let flfCanReplaceLf = false
    for (const table of doc.querySelectorAll('table')) {
      let vehicleSection = false
      for (const row of table.rows) {
        const [name, count] = row.cells
        if (!name) continue
        const label = clean(name.textContent)
        if (/^(?:nef|notarzt)(?:\s*-?\s*(?:anforderungs|nachforderungs))?\s*-?\s*wahrscheinlichkeit\s*:?$/i.test(label)) {
          const value = clean(count?.textContent)
          if (/^\d{1,3}(?:[.,]\d+)?\s*%?$/.test(value)) {
            const percent = Number(value.replace('%', '').replace(',', '.'))
            if (percent <= 100) doctorProbabilities.add(percent)
          }
          continue
        }
        if (/^flf kann lf ersetzen$/i.test(label) && /^ja$/i.test(clean(count?.textContent))) flfCanReplaceLf = true
        const replacement = label.match(/^(KTW(?: Typ B)?) kann RTW ersetzen$/i)
        if (replacement && /^ja$/i.test(clean(count?.textContent))) {
          rtwReplacements.add(/typ b/i.test(replacement[1]) ? 'KTW Typ B' : 'KTW')
        }
        if (/^benötigte fahrzeuge(?: und personal)?$/i.test(label) && /^wert$/i.test(clean(count?.textContent))) {
          vehicleSection = true
          continue
        }
        if (/^wert$/i.test(clean(count?.textContent)) || (name.tagName === 'TH' && !count)) {
          vehicleSection = false
          continue
        }
        if (!vehicleSection || !label || /anforderungswahrscheinlichkeit/i.test(label)) continue
        const value = clean(count?.textContent)
        if (!value || noRequirement.test(value)) continue
        if (specialRequirement.test(label)) {
          manual.push(label + ' · ' + value)
          continue
        }
        const need = requirement(label, value)
        if (need) {
          if (need.label.split(/\s+(?:oder|bzw\.)\s+|,(?![^()]*\))\s*/i).every(isCoupledType)) need.requiresCoupling = true
          needs.push(need)
        }
        else manual.push(label + ' · ' + value)
      }
    }
    for (const need of needs) {
      if (/^(?:rtw|rettungs(?:transport)?wagen)$/i.test(need.label)) need.acceptedTypes = [...rtwReplacements]
    }
    return { needs, manual, doctorProbability: doctorProbabilities.size === 1 ? [...doctorProbabilities][0] : undefined, rtwReplacements: [...rtwReplacements], flfCanReplaceLf }
  }

  const typesById = new Map(Object.entries({
    0: 'LF 20', 1: 'LF 10', 2: 'DLK 23', 3: 'ELW 1', 4: 'RW', 5: 'GW-A', 6: 'LF 8/6',
    7: 'LF 20/16', 8: 'LF 10/6', 9: 'LF 16-TS', 10: 'GW-Öl', 11: 'GW-L2-Wasser',
    12: 'GW-Messtechnik', 13: 'SW 1000', 14: 'SW 2000', 15: 'SW 2000-Tr', 16: 'SW Kats',
    17: 'TLF 2000', 18: 'TLF 3000', 19: 'TLF 8/8', 20: 'TLF 8/18', 21: 'TLF 16/24-Tr',
    22: 'TLF 16/25', 23: 'TLF 16/45', 24: 'TLF 20/40', 25: 'TLF 20/40-SL', 26: 'TLF 16',
    27: 'GW-Gefahrgut', 28: 'RTW', 29: 'NEF', 30: 'HLF 20', 31: 'RTH', 32: 'FuStW',
    33: 'GW-Höhenrettung', 34: 'ELW 2', 35: 'leBefKw', 36: 'MTW', 37: 'TSF-W', 38: 'KTW', 50: 'GruKw', 103: 'FuStW (DGL)',
    39: "GKW", 40: "MTW-TZ", 41: "MzGW (FGr N)", 42: "LKW K 9", 43: "BRmG R",
    44: "Anh DLE", 45: "MLW 5", 46: "WLF", 47: "AB-Rüst", 48: "AB-Atemschutz",
    49: "AB-Öl", 51: "FüKW (Polizei)", 52: "GefKw", 53: "Dekon-P", 54: "AB-Dekon-P",
    55: "KdoW-LNA", 56: "KdoW-OrgL", 57: "FwK", 58: "KTW Typ B", 59: "ELW 1 (SEG)",
    60: "GW-San", 61: "Polizeihubschrauber", 62: "AB-Schlauch", 63: "GW-Taucher", 64: "GW-Wasserrettung",
    65: "LKW 7 Lkr 19 tm", 66: "Anh MzB", 67: "Anh SchlB", 68: "Anh MzAB", 69: "Tauchkraftwagen",
    70: "MzB", 71: "AB-MzB", 72: "WaWe 10", 73: "GRTW", 74: "NAW",
    75: "FLF", 76: "Rettungstreppe", 77: "AB-Gefahrgut", 78: "AB-Einsatzleitung", 79: "SEK-ZF",
    80: "SEK-MTF", 81: "MEK-ZF", 82: "MEK-MTF", 83: "GW-Werkfeuerwehr", 84: "ULF mit Löscharm",
    85: "TM 50", 86: "Turbolöscher", 87: "TLF 4000", 88: "KLF", 89: "MLF",
    90: "HLF 10", 91: "Rettungshundefahrzeug", 92: "Anh Hund", 93: "MTW-O", 94: "DHuFüKW",
    95: "Polizeimotorrad", 96: "Außenlastbehälter (allgemein)", 97: "ITW", 98: "Zivilstreifenwagen", 100: "MLW 4",
    101: "Anh SwPu", 102: "Anh 7", 104: "GW-L1", 105: "GW-L2", 106: "MTF-L",
    107: "LF-L", 108: "AB-L", 109: "MzGW SB", 110: "NEA50", 111: "NEA50",
    112: "NEA200", 113: "NEA200", 114: "GW-Lüfter", 115: "Anh Lüfter", 116: "AB-Lüfter",
    117: "AB-Tank", 118: "Kleintankwagen", 119: "AB-Lösch", 120: "Tankwagen", 121: "GTLF",
    122: "LKW 7 Lbw (FGr E)", 123: "LKW 7 Lbw (FGr WP)", 124: "MTW-OV", 125: "MTW-Tr UL", 126: "MTF Drohne",
    127: "GW-UAS", 128: "ELW Drohne", 129: "ELW2 Drohne", 130: "GW-Bt", 131: "Bt-Kombi",
    132: "FKH", 133: "Bt LKW", 134: "Pferdetransporter klein", 135: "Pferdetransporter groß", 136: "Anh Pferdetransport",
    137: "Zugfahrzeug Pferdetransport", 138: "GW-Verpflegung", 139: "GW-Küche", 140: "MTW-Verpflegung", 141: "FKH",
    142: "AB-Küche", 143: "Anh Schlauch", 144: "FüKW (THW)", 145: "FüKomKW", 146: "Anh FüLa",
    147: "FmKW", 148: "MTW-FGr K", 149: "GW-Bergrettung (NEF)", 150: "GW-Bergrettung", 151: "ELW Bergrettung",
    152: "ATV", 153: "Hundestaffel (Bergrettung)", 154: "Schneefahrzeug", 155: "Anh Höhenrettung (Bergrettung)", 156: "Polizeihubschrauber Winde",
    157: "RTH Winde", 158: "GW-Höhenrettung (Bergrettung)", 159: "Seenotrettungskreuzer", 160: "Seenotrettungsboot", 161: "Hubschrauber (Seenotrettung)",
    162: "RW-Schiene", 163: "HLF Schiene", 164: "AB-Schiene", 165: "LauKw", 166: "PTLF 4000",
    167: "SLF", 168: "Anh Sonderlöschmittel", 169: "AB-Sonderlöschmittel", 170: "AB-Wasser/Schaum", 171: "GW TeSi",
    172: "LKW Technik (Notstrom)", 173: "MTW TeSi", 174: "Anh TeSi", 175: "NEA50", 176: "LKW 7 Lbw (FGr Log-V)",
    177: "MTW-FGr Log-V", 178: "Anh 12 Lbw (FGr Log-V)", 179: "AB-NEA50", 180: "AB-NEA200", 181: "MzGW (FGr BrB)",
    182: "Mobilkran", 183: "Anh Plattform (FGr BrB)", 184: "FuStW (AP)", 185: "GW-Tierrettung", 186: "Anh Tierrettung",
  }))

  async function readFleet() {
    const vehicles = new Map()
    const visited = new Set()
    let page = new URL('/api/v2/vehicles', location.origin)
    while (page) {
      if (visited.has(page.href)) throw new Error('Die Fahrzeug-API hat eine Seite wiederholt.')
      visited.add(page.href)
      const response = await fetch(page, { credentials: 'same-origin', cache: 'no-store', signal: AbortSignal.timeout(20000) })
      if (!response.ok || response.redirected) throw new Error('Fahrzeugliste konnte nicht geladen werden. Prüfe deine Anmeldung.')
      const data = await response.json()
      if (!Array.isArray(data.result)) throw new Error('Die Fahrzeug-API hat ein unerwartetes Format geliefert.')
      for (const vehicle of data.result) {
        if (vehicle?.id == null) throw new Error('Ein Fahrzeugdatensatz enthält keine ID.')
        vehicles.set(String(vehicle.id), vehicle)
      }
      const next = data.paging?.next_page
      if (!next) {
        const count = data.paging?.count_total
        if (Number.isInteger(count) && count !== vehicles.size) {
          throw new Error('Der Bestand hat sich beim Laden geändert. Bitte aktualisieren.')
        }
        break
      }
      page = new URL(next, page)
      if (page.origin !== location.origin || !/^\/api\/v2\/vehicles\/?$/.test(page.pathname)) {
        throw new Error('Die Fahrzeug-API hat einen unerwarteten Folgelink geliefert.')
      }
    }
    return [...vehicles.values()]
  }

  let fleetMetadata = new Map()
  let fleetRead
  let fleetFetchedAt = 0

  async function refreshOwnedFleet() {
    if (fleetFetchedAt && Date.now() - fleetFetchedAt < 120000) return true
    fleetRead ??= readFleet().then(vehicles => {
      fleetMetadata = new Map(vehicles.map(vehicle => [String(vehicle.id), vehicle]))
      fleetFetchedAt = Date.now()
      return true
    }).catch(() => false).finally(() => { fleetRead = undefined })
    return fleetRead
  }

  function inventoryVehicles() {
    return [...fleetMetadata.values()].map(vehicle => {
      const typeId = vehicle.vehicle_type
      const type = clean(vehicle.vehicle_type_caption) || typesById.get(String(typeId)) || ''
      const id = String(vehicle.id)
      return {
        id, typeId, type, name: clean(vehicle.caption) || 'Fahrzeug #' + id,
        fms: clean(vehicle.fms_real ?? vehicle.fms),
      }
    })
  }

  function lssVehicles(diagnostics, { manual = false } = {}) {
    const found = new Map()
    const seen = new Set()
    const missingMetadata = new Set()
    const excluded = new Map()
    const skip = (id, reason) => excluded.set(id, reason)
    const boxes = document.querySelectorAll('.vehicle_checkbox, input[name="vehicle_ids[]"]')
    const externalLoadIds = new Set()
    const externalLoadCarriers = new Set()
    for (const [id, vehicle] of fleetMetadata) {
      if (String(vehicle.vehicle_type) !== '96') continue
      externalLoadIds.add(id)
      if (Number(vehicle.tractive_vehicle_id) > 0) externalLoadCarriers.add(String(vehicle.tractive_vehicle_id))
    }
    for (const box of boxes) {
      const row = box.closest('.vehicle_select_table_tr, tr, [vehicle_id]')
      const typeId = box.getAttribute('vehicle_type_id') ?? row?.getAttribute('vehicle_type_id') ??
        box.dataset.vehicleTypeId ?? row?.dataset.vehicleTypeId
      const type = row?.getAttribute('vehicle_type') ?? row?.dataset.vehicleType
      if (typeId !== '96' && !externalLoadIds.has(clean(box.value)) && !externalLoadLabel.test(normalize(type))) continue
      externalLoadIds.add(clean(box.value))
      const carrier = clean(box.getAttribute('tractive_vehicle_id') ?? row?.getAttribute('tractive_vehicle_id'))
      if (Number(carrier) > 0) externalLoadCarriers.add(carrier)
    }
    for (const box of boxes) {
      const row = box.closest('.vehicle_select_table_tr, tr, [vehicle_id]')
      const id = clean(box.value)
      if (!row || !/^\d+$/.test(id)) continue
      seen.add(id)
      if (box.matches(':disabled, [aria-disabled="true"]')) {
        skip(id, 'vom Spiel gesperrt')
        continue
      }
      const meta = fleetMetadata.get(id)
      const fms = clean(box.getAttribute('fms') ?? box.dataset.fms ?? row.getAttribute('fms') ??
        row.dataset.fms ?? meta?.fms_real ?? meta?.fms)
      if (!fms) missingMetadata.add(id)
      const ignored = ['ignore_aao', 'vehicle_type_ignore_default_aao'].some(attribute =>
        ['1', 'true'].includes(box.getAttribute(attribute)))
      const coupled = ['tractive_vehicle_id', 'trailer_vehicle_id'].some(attribute => Number(box.getAttribute(attribute)) > 0) ||
        ['tractive_random', 'tractive_building_random'].some(attribute => box.getAttribute(attribute) === '1')
      if (!manual && !['1', '2'].includes(fms)) {
        skip(id, fms ? `Status ${fms}` : 'Status fehlt')
        continue
      }
      if (!manual && (ignored || coupled)) {
        skip(id, ignored ? 'für AAO ignoriert' : 'Zugfahrzeug oder Anhänger gekoppelt')
        continue
      }
      const image = row.querySelector('[vehicle_type_id], img[data-vehicle-type-id]')
      const typeId = box.getAttribute('vehicle_type_id') ?? row.getAttribute('vehicle_type_id') ??
        box.dataset.vehicleTypeId ?? row.dataset.vehicleTypeId ??
        image?.getAttribute('vehicle_type_id') ?? image?.dataset.vehicleTypeId ?? meta?.vehicle_type
      const type = typesById.get(String(typeId)) || [
        row.getAttribute('vehicle_type'), row.dataset.vehicleType, box.getAttribute('vehicle_type'),
        box.dataset.vehicleType, meta?.vehicle_type_caption,
      ].map(clean).find(Boolean) || ''
      if (!type) missingMetadata.add(id)
      const name = clean(row.getAttribute('vehicle_caption') ?? row.querySelector('.mission_vehicle_label')?.textContent) ||
        clean(meta?.caption) || type || `Fahrzeug #${id}`
      const hasExternalLoad = externalLoadCarriers.has(id) ||
        [box.getAttribute('trailer_vehicle_id'), row.getAttribute('trailer_vehicle_id'), meta?.trailer_vehicle_id]
          .some(trailerId => externalLoadIds.has(clean(trailerId))) ||
        [name, meta?.caption, meta?.vehicle_type_caption, row.getAttribute('vehicle_type'), row.dataset.vehicleType,
          box.getAttribute('vehicle_type'), box.dataset.vehicleType].some(label => externalLoadLabel.test(normalize(label)))
      const rawDistance = box.dataset.distance ?? row.dataset.distance
      const distance = rawDistance ? Number(rawDistance.replace(',', '.')) : NaN
      const previous = found.get(id)
      if (previous && (!box.checked || previous.committed)) continue
      found.set(id, { id, type, typeId, ownedTypeId: meta?.vehicle_type, name, coupled, hasExternalLoad, checkbox: box, committed: box.checked, order: found.size,
        distance: Number.isFinite(distance) && distance >= 0 ? distance : undefined })
    }
    if (diagnostics) {
      diagnostics.loaded = seen.size
      diagnostics.loadedIds = seen
      diagnostics.exclusionById = excluded
      diagnostics.missingMetadata = missingMetadata.size
      const reasons = new Map()
      for (const [id, reason] of excluded) {
        if (!found.has(id)) reasons.set(reason, (reasons.get(reason) ?? 0) + 1)
      }
      diagnostics.excluded = [...reasons].map(([reason, count]) => `${count} × ${reason}`).join(', ')
    }
    return [...found.values()]
  }

  function selectionControls() {
    return new Map(lssVehicles(undefined, { manual: true }).map(vehicle => [vehicle.id, vehicle.checkbox]))
  }

  const patientSelector = '.mission_patient, [id^="mission_patients_"]'

  function liveMedicalRequirements(doc) {
    const title = clean(doc.querySelector('#missionH1, h1')?.textContent)
    if (/^krankentransport(?:\s*[:–—-].*)?$/i.test(title)) {
      return { transport: true, needs: [{ label: 'KTW oder RTW', quantity: 1, prefer: 'KTW' }] }
    }
    const patients = new Set()
    for (const node of doc.querySelectorAll(patientSelector)) {
      const patient = node.closest('.mission_patient') ?? node
      if (visible(patient)) patients.add(patient)
    }
    let rtw = 0
    let nef = 0
    let rth = 0
    for (const patient of patients) {
      const status = clean(patient.textContent)
      if (/\b(?:patient (?:entlassen|abtransportiert)|transport abgeschlossen)\b/i.test(status)) continue
      const present = label => new RegExp(label + '\\s*:\\s*ja\\b', 'i').test(status)
      if (!present('RTW beim Patienten')) rtw += 1
      if (present('Notarzt benötigt') && !present('(?:Notarzt|NEF) beim Patienten')) nef += 1
      if (present('RTH benötigt') && !present('RTH beim Patienten')) rth += 1
    }
    return { transport: false, needs: [
      { label: 'RTW', quantity: rtw }, { label: 'NEF', quantity: nef }, { label: 'RTH', quantity: rth },
    ].filter(need => need.quantity) }
  }

  function combineMedicalNeeds(base, actual) {
    const combined = base.map(need => ({ ...need }))
    for (const need of actual) {
      const existing = combined.find(item => !/\boder\b/i.test(item.label) && accepts(item.label, need.label))
      if (existing) existing.quantity = Math.max(existing.quantity, need.quantity)
      else combined.push(need)
    }
    return combined
  }

  const shortageSelector = [
    '.alert', '[role="alert"]', '#mission_missing', '#mission_missing_text',
    '#mission_vehicle_missing', '.mission-missing', '[data-missing-vehicles]',
  ].join(',')
  const shortageHeading = /^\s*(?:es fehl(?:t|en)(?: noch)?|zusätzlich benötigte fahrzeuge|zusätzlich erforderliche fahrzeuge|fehlende fahrzeuge|fahrzeugnachforderung(?:en)?)(?=\s|:|$)\s*:?\s*/i

  function parseShortage(raw) {
    const text = String(raw ?? '').trim()
    const heading = text.match(shortageHeading)
    if (!heading) return null
    const body = text.slice(heading[0].length).trim()
    const needs = new Map()
    const manual = []
    for (const fragment of body.split(/[\r\n;]+|,\s*(?=\d+\s*(?:[×x]\s*)?[^\d,\s])|\s+und\s+(?=\d+\s*(?:[×x]\s*)?[^\d,\s])/i)) {
      const line = clean(fragment).replace(/^[•–-]\s*/, '').replace(/[.!]$/, '')
      if (!line) continue
      const prefix = line.match(/^(\d+|ein(?:e|en)?)(?:\s*[×x]\s*|\s+)(.+)$/i)
      const suffix = line.match(/^(.+?):\s*(\d+)$/)
      const need = prefix ? requirement(prefix[2], /^ein/i.test(prefix[1]) ? '1' : prefix[1]) : suffix ? requirement(suffix[1], suffix[2]) : null
      if (!need || !/^[\p{L}(]/u.test(need.label) ||
          /\b(?:personal|personen|feuerwehrleute|polizisten|einsatzkräfte|rettungskräfte|betroffene|patienten|liter|ausbildung|feuerlöschpumpen|schaummittel|wasser|wasserbedarf)\b/i.test(need.label) ||
          specialRequirement.test(need.label) || /^fahrzeuge?$/i.test(need.label)) {
        manual.push(line)
        continue
      }
      if (need.label.split(/\s+(?:oder|bzw\.)\s+|,(?![^()]*\))\s*/i).every(isCoupledType)) need.requiresCoupling = true
      const k = normalize(need.label)
      if (!needs.has(k) || needs.get(k).quantity < need.quantity) needs.set(k, need)
    }
    return { needs: [...needs.values()], manual, text: clean(body) }
  }

  function liveVehicleShortage(doc) {
    const needs = new Map()
    const manual = new Set()
    const messages = new Set()
    const messagesToParse = []
    for (const node of doc.querySelectorAll(shortageSelector)) {
      if (visible(node)) messagesToParse.push(node.innerText || node.getAttribute('data-missing-vehicles') || node.textContent)
    }
    for (const heading of doc.querySelectorAll('h2,h3,h4,h5,strong,b')) {
      const title = clean(heading.textContent)
      const list = heading.nextElementSibling ?? (heading.parentElement?.childElementCount === 1 ? heading.parentElement.nextElementSibling : null)
      if (!visible(heading) || !list?.matches('ul, ol, table') || !visible(list) || !shortageHeading.test(title)) continue
      if (parseShortage(title)?.text) continue
      messagesToParse.push(title + '\n' + (list.innerText || list.textContent))
    }
    for (const text of messagesToParse) {
      const report = parseShortage(text)
      if (!report?.text) {
        for (const raw of String(text ?? '').split(/[\r\n]+/)) {
          const line = clean(raw)
          if (/^(?:benötigt\w*|fehlend\w*|\d+|(?:betreuungs|verpflegungs)\w*)\b/i.test(line) &&
              /betreuungs- und verpflegungsausstattung|verpflegungsausstattung|betreuungshelfer|verpflegungshelfer|verpflegungspersonal/i.test(line) &&
              !/^(?:benötigt\w*\s+)?[^:]+:\s*0(?:\s|$)|^0\b/i.test(line)) {
            manual.add(line)
          }
        }
        continue
      }
      messages.add(report.text)
      for (const need of report.needs) {
        const k = normalize(need.label)
        if (!needs.has(k) || needs.get(k).quantity < need.quantity) needs.set(k, need)
      }
      for (const item of report.manual) manual.add(item)
    }
    return { signature: [...messages].sort().join('\n'), manualSignature: [...manual].sort().join('\n'), needs: [...needs.values()], manual: [...manual] }
  }

  let seenShortage = false
  let shownShortage = ''
  let shownManual = ''

  let helpCache
  async function getData() {
    const inventoryRead = refreshOwnedFleet()
    const live = liveMedicalRequirements(document)
    const help = live.transport ? undefined : missionHelp()
    let base
    if (help) {
      try {
        if (help.href !== helpCache?.url) {
          const html = await read(help)
          helpCache = { url: help.href, ...lssRequirements(new DOMParser().parseFromString(html, 'text/html')) }
        }
        base = helpCache
      } catch {
        // A live patient or transport hint can still be useful without the help page.
      }
    }
    const inventoryReady = await inventoryRead
    const shortage = liveVehicleShortage(document)
    if (shortage.signature) seenShortage = true
    const followup = Boolean(shortage.signature || seenShortage)
    const diagnostics = {}
    const vehicles = lssVehicles(diagnostics)
    const inventory = inventoryVehicles()
    const medicalReserve = base?.doctorProbability >= 20
      ? [{ label: 'RTW', quantity: 1 }, { label: 'NEF', quantity: 1 }]
      : []
    const catalogNeeds = base ? combineMedicalNeeds(base.needs, medicalReserve) : undefined
    const missionNeeds = followup ? shortage.needs : combineMedicalNeeds(base?.needs ?? [], live.needs)
    const needs = combineMedicalNeeds(missionNeeds, medicalReserve)
    for (const need of [...needs, ...(catalogNeeds ?? [])]) {
      if (medicalReserve.length && !/\boder\b/i.test(need.label) && accepts(need.label, 'RTW')) {
        need.acceptedTypes = []
      } else if (need.label === 'RTW') {
        need.acceptedTypes = base?.rtwReplacements ?? []
      }
      if (base?.flfCanReplaceLf && /^(?:lf|löschfahrzeuge?)$/i.test(need.label)) {
        need.acceptedTypes = [...new Set([...(need.acceptedTypes ?? []), 'FLF'])]
      }
    }
    const sources = [
      followup ? 'Live-Nachforderung' : base ? 'Soll aus der Einsatzhilfe' : '',
      !followup && live.transport ? 'Krankentransport · KTW bevorzugt' : !followup && live.needs.length ? 'Rettungsdienst nach sichtbaren Patienten' : '',
    ].filter(Boolean)
    return { needs, vehicles, inventory, followup, shortage, help, doctorProbability: base?.doctorProbability, catalogNeeds, catalogBase: base?.needs, helpRequirements: base?.manual ?? [], loadedIds: diagnostics.loadedIds, exclusionById: diagnostics.exclusionById, inventoryReady, excluded: diagnostics.excluded,
      shortNote: [...sources, (inventoryReady ? inventory.length + ' im Bestand' : 'Bestand nicht aktuell'), vehicles.length + ' auswählbar'].join(' · '),
      note: [...sources, `${diagnostics.loaded} Fahrzeuge im Spiel geladen, davon ${vehicles.length} für den Vorschlag verfügbar`].join(' · ') +
        '. Bereits alarmierte Fahrzeuge und Sonderanforderungen im Spiel prüfen.' +
        (!inventoryReady ? ' Der vollständige Bestand konnte nicht aktualisiert werden.' : '') +
        (!base && !live.transport && help ? ' Einsatzhilfe konnte nicht geladen werden.' : '') +
        (diagnostics.missingMetadata ? ` ${diagnostics.missingMetadata} mit fehlenden Status- oder Typdaten.` : '') }
  }

  const host = document.createElement('aside')
  const root = host.attachShadow({ mode: 'open' })
  root.innerHTML = `
    <style>
      :host { position: fixed; z-index: 2147483000; inset: auto 12px 12px auto; font: 14px/1.45 system-ui, sans-serif; color-scheme: light; }
      :host([hidden]), [hidden] { display: none; }
      button { font: inherit; cursor: pointer; padding: 5px 10px; }
      section { width: min(510px, calc(100vw - 16px)); max-height: 55vh; overflow: auto; background: #f1f3f5; color: #20252a;
        border: 1px solid GrayText; border-radius: 10px; box-shadow: 0 4px 24px #0005; margin-bottom: 7px; box-sizing: border-box; padding: 12px; }
      section[data-sized] { max-width: calc(100vw - 16px); max-height: calc(100vh - 16px); }
      #resize-grip { position: absolute; right: 3px; bottom: 10px; width: 21px; height: 21px;
        padding: 0; border: 1px solid #aab2bb; border-radius: 4px; background: #f1f3f5; color: #46535d;
        line-height: 1; cursor: nwse-resize; touch-action: none; user-select: none; }
      .actions { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
      #load-more { margin-top: 5px; }
      .actions #close { font-size: 18px; padding: 0 6px; line-height: 1; border: 0; border-radius: 4px; background: transparent; }
      .actions #close:hover { background: #dce4eb; }
      .actions button { white-space: nowrap; border: 1px solid #aab2bb; border-radius: 5px; background: #fff; color: #20252a; padding: 5px 7px; font-size: 13px; }
      #apply, #apply-catalog { background: #197340; border-color: #197340; color: #fff; font-weight: 650; }
      #apply:disabled, #apply-catalog:disabled { background: #cde5d6; color: #365749; border-color: #b4cdbf; cursor: default; }
      .medical-icon { color: #a52431; font-size: 12px; }
      #status { font-size: 12px; color: #46535d; }
      #title { cursor: grab; touch-action: none; user-select: none; }
      #title.dragging { cursor: grabbing; }
      @media (max-width: 470px) {
        header { align-items: flex-start; flex-direction: column; }
        .actions { width: 100%; }
        .actions button { font-size: 12px; white-space: normal; }
      }
      header { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      h2 { font-size: 1.15em; margin: 0; }
      .mission-season { margin-inline-start: .35em; font-size: .85em; }
      p { margin: 5px 0; }
      ol, ul { padding-inline-start: 20px; }
      #vehicle-summary { margin: 8px 0; padding: 9px 10px; color: #654f25; background: #fff7d9;
        border: 1px solid #ead795; border-radius: 5px; }
      #vehicle-summary h3 { margin: 0; font-size: 1.15em; overflow-wrap: anywhere; }
      #results { margin: 6px 0 0; padding: 0; list-style: none; }
      #results > li { margin: 3px 0; }
      .requirement-line { display: grid; grid-template-columns: 3ch minmax(0, 1fr) auto; align-items: baseline; gap: 6px; }
      .requirement-count { text-align: end; font-variant-numeric: tabular-nums; }
      .gap { font-weight: 700; font-size: 12px; }
      section:not(.show-details) [data-secondary] { display: none; }
      #show-details { padding: 3px 6px; font-size: 11px; }
      #followup { padding: 6px 8px; border-inline-start: 3px solid #bd640d; background: #fff2e3; }
      .inventory-reasons { font-size: 12px; color: #46535d; }\n      .inventory-list { max-height: 13rem; overflow: auto; margin: 4px 0; padding-inline-start: 21px; }
      #inventory-search { font: inherit; max-width: 100%; margin-top: 5px; }
      details > summary { cursor: pointer; }
    </style>
    <section hidden aria-labelledby="title">
      <header><h2 id="title" title="Ziehen zum Verschieben">AAO-Vorschlag</h2><div class="actions">
        <button id="apply" type="button" disabled>Fahrzeuge übernehmen</button>
        <button id="refresh" type="button" aria-label="Neu berechnen" title="Neu berechnen">↻</button>
        <button id="close" type="button" aria-label="AAO-Fenster schließen" title="Schließen">×</button>
      </div></header>
      <button id="load-more" type="button" hidden>Mehr Fahrzeuge laden</button>
      <p id="status" role="status" hidden></p>
      <p id="doctor-probability" data-secondary hidden><span class="medical-icon" aria-hidden="true">✚</span> <span id="doctor-probability-value"></span></p>
      <p id="followup" hidden></p>
      <div id="vehicle-summary" hidden>
        <h3 id="mission-name"></h3>
        <p id="vehicle-summary-label">Fahrzeuge</p>
        <ul id="results"></ul>
      </div>
      <div id="catalog-source" data-secondary hidden>
        <a target="_blank" rel="noopener">Einsatzhilfe für diese Variante</a>
        <div id="catalog-base" hidden><strong>Grundbedarf laut Einsatzhilfe</strong><ul></ul><p hidden>Ab 20 % ergänzt der AAO-Vorschlag RTW und NEF.</p>
          <button id="apply-catalog" type="button" disabled>Grundbedarf übernehmen</button></div>
      </div>
      <div id="special-requirements" hidden></div>
      <details id="inventory" data-secondary hidden>
        <summary>Eigener Fahrzeugbestand</summary>
        <input id="inventory-search" type="search" aria-label="Fahrzeugbestand durchsuchen" placeholder="Name, Typ oder ID">
        <p id="inventory-selection" role="status"></p><ul id="inventory-unavailable" class="inventory-list" hidden></ul>
        <p id="inventory-count" role="status"></p><ul id="inventory-list" class="inventory-list"></ul>
        <button id="inventory-next" type="button" hidden>Mehr anzeigen</button>
      </details>
      <button id="show-details" type="button" aria-pressed="false">Details</button>
      <details id="manual" data-secondary hidden>
        <summary>Fahrzeuge manuell ergänzen</summary>
        <p>Wähle Fahrzeuge, die du selbst als passend geprüft hast.</p>
        <div id="manual-list"></div>
      </details>
      <details id="vehicle-types" data-secondary hidden><summary>Erkannte Fahrzeugtypen und Ausschlüsse</summary><p></p><p id="exclusions"></p></details>
    </section>
    <button id="resize-grip" type="button" hidden aria-label="Fenstergröße ändern" title="Ziehen oder Pfeiltasten zum Ändern der Fenstergröße">◢</button>
  `
  host.hidden = true
  document.body.append(host)
  const panel = root.querySelector('section')
  const launcher = document.createElement('span')
  const launcherRoot = launcher.attachShadow({ mode: 'open' })
  launcherRoot.innerHTML = [
    '<style>',
    ':host { display: inline-flex; vertical-align: middle; margin: 0 0.4em; }',
    'button { font: 600 11px/1.2 system-ui, sans-serif; cursor: pointer; border-radius: 5px; border: 1px solid #174566; background: #174566; color: #fff; padding: 4px 7px; white-space: nowrap; }',
    'button:hover { background: #235b80; }',
    'button:focus-visible { outline: 2px solid #2378b1; outline-offset: 2px; }',
    '</style>',
    '<button type="button" aria-expanded="false" title="AAO-Vorschlag öffnen">AAO-Vorschlag</button>',
  ].join('')
  const button = launcherRoot.querySelector('button')
  const close = root.querySelector('#close')

  function mountLauncher(context) {
    if (!context) {
      launcher.remove()
      return
    }
    if (launcher.parentElement !== context.anchor) context.anchor.append(launcher)
  }
  const refresh = root.querySelector('#refresh')
  const apply = root.querySelector('#apply')
  const loadMore = root.querySelector('#load-more')
  const status = root.querySelector('#status')
  const doctorProbabilityLine = root.querySelector('#doctor-probability')
  const detailsButton = root.querySelector('#show-details')
  detailsButton.addEventListener('click', () => {
    const show = panel.classList.toggle('show-details')
    detailsButton.setAttribute('aria-pressed', String(show))
    detailsButton.textContent = show ? 'Details ausblenden' : 'Details'
    if (show) renderInventory()
  })

  function showStatus(message) {
    status.textContent = message
    status.hidden = !message
  }
  const output = root.querySelector('#results')
  const vehicleSummary = root.querySelector('#vehicle-summary')
  // Saisonale Einsätze laut LSS-Wiki und LSS-News.
  const seasonalMissions = [
    ['🎄', 'Winter / Weihnachten', [
      'Brand auf Weihnachtsmarkt', 'Brennender Adventskranz', 'Brennender Tannenbaum',
      'Brennende Weihnachtsmarktbude', 'Rangelei auf Weihnachtsmarkt', 'Diebstahl auf Weihnachtsmarkt',
      'Verkehrsunfall durch Glatteis', 'Weihnachtsmann steckt im Schornstein fest',
      'Weihnachtsmann im Schornstein', 'Weihnachtsmann im Schornstein fest', 'Weihnachtsmann vermisst',
    ]],
    ['🎃', 'Halloween', [
      'Brennende Vogelscheuche', 'Brennendes Kürbisfeld', 'Kürbissuppe übergekocht', 'Hexe hängt in Baum',
      'Zombiebiss', 'Monster ausgebrochen', 'Kürbisse geklaut', 'Frankenstein gesichtet', 'Süßigkeitendiebstahl',
    ]],
    ['🐣', 'Ostern', [
      'Ostereier-Dieb', 'Pinsel aus Werkstatt entwendet', 'Eingestürzter Hasenbau',
      'Angefahrener Osterhase', 'Brennendes Osternest', 'Schokoladenspur auf Strasse',
      'Schokoladenspur auf Straße', 'Eierkocherbrand', 'Hasentreffen in Ostereistedt',
    ]],
    ['☀️', 'Sommer', ['Sonnenstich', 'Hitzschlag', 'Hitzekrampf']],
    ['💐', 'Muttertag', ['Brennender Blumenstrauß']],
    ['🛒', 'Vatertag', ['Brennender Bollerwagen']],
  ]
  const seasonsByMission = new Map(seasonalMissions.flatMap(([icon, season, names]) =>
    names.map(name => [normalize(name), { icon, season }])))

  function renderMissionName(heading, title) {
    heading.textContent = title
    const event = seasonsByMission.get(normalize(title))
    if (!event) return
    const badge = document.createElement('span')
    badge.className = 'mission-season'
    badge.title = event.season
    badge.setAttribute('role', 'img')
    badge.setAttribute('aria-label', event.season)
    badge.textContent = event.icon
    heading.append(badge)
  }

  const missionName = root.querySelector('#mission-name')
  const vehicleSummaryLabel = root.querySelector('#vehicle-summary-label')
  const catalogSource = root.querySelector('#catalog-source')

  const applyCatalog = root.querySelector('#apply-catalog')
  let catalogRequirements = []
  let catalogCanApply = false

  function showCatalogSource(help, catalogNeeds, catalogBase, followup, vehicles) {
    catalogRequirements = followup ? catalogNeeds ?? [] : []
    catalogCanApply = recommend(catalogRequirements, vehicles)
      .some(result => result.allocated.some(vehicle => !vehicle.committed))
    catalogSource.hidden = !help
    if (!help) return
    catalogSource.querySelector('a').href = help.href
    const base = catalogSource.querySelector('#catalog-base')
    base.hidden = !followup || !catalogNeeds?.length
    const list = base.querySelector('ul')
    const reserveNote = base.querySelector('p')
    reserveNote.hidden = catalogNeeds?.every(need => catalogBase?.some(original =>
      original.label === need.label && original.quantity === need.quantity)) ?? true
    list.replaceChildren()
    if (base.hidden) return
    for (const need of catalogBase) {
      const row = document.createElement('li')
      row.textContent = need.quantity + '× ' + need.label
      list.append(row)
    }
  }
  const followupStatus = root.querySelector('#followup')
  const specialRequirements = root.querySelector('#special-requirements')

  function showSpecialRequirements(live, fromHelp) {
    specialRequirements.replaceChildren()
    for (const [title, entries] of [
      ['Weitere Anforderungen im Einsatz', live],
      ['Sonderanforderungen laut Einsatzhilfe', fromHelp],
    ]) {
      if (!entries.length) continue
      const heading = document.createElement('strong')
      heading.textContent = title
      const list = document.createElement('ul')
      for (const entry of new Set(entries)) {
        const item = document.createElement('li')
        item.textContent = entry
        list.append(item)
      }
      specialRequirements.append(heading, list)
    }
    specialRequirements.hidden = !specialRequirements.childElementCount
  }
  const detectedTypes = root.querySelector('#vehicle-types')
  const manual = root.querySelector('#manual')
  const manualList = root.querySelector('#manual-list')
  let manualChoices = new Map()
  const inventoryChoices = new Map()
  let inventoryControls = new Map()

  function updateApplyButton() {
    const canLoad = hasOpenNeeds && !inventoryChoices.size && !manualChoices.size && Boolean(nativeLoadMore())
    const canApplyInventory = [...inventoryChoices.keys()].some(id => inventoryControls.has(id))
    applyCatalog.disabled = refresh.disabled || loadingForApply || !catalogCanApply
    apply.disabled = refresh.disabled || loadingForApply || !(suggestions.length || manualChoices.size || canApplyInventory || canLoad)
    const label = canLoad ? 'Nachladen & übernehmen' : 'Fahrzeuge übernehmen'
    if (apply.textContent !== label) apply.textContent = label
  }

  function showManualChoices(vehicles) {
    const proposed = new Set(suggestions.map(vehicle => vehicle.id))
    const fragment = document.createDocumentFragment()
    for (const vehicle of vehicles) {
      if (vehicle.committed || proposed.has(vehicle.id)) continue
      const row = document.createElement('div')
      const label = document.createElement('label')
      const box = document.createElement('input')
      box.type = 'checkbox'
      box.addEventListener('change', () => {
        if (box.checked) manualChoices.set(vehicle.id, vehicle)
        else manualChoices.delete(vehicle.id)
        updateApplyButton()
      })
      label.append(box, ' ' + vehicle.name + ' · ' + (displayType(vehicle)))
      row.append(label)
      fragment.append(row)
    }
    manual.hidden = !fragment.childElementCount
    manualList.replaceChildren(fragment)
  }
  let active
  let run = 0
  let suggestions = []
  let currentRequirements = []
  let hasOpenNeeds = false
  let loadingForApply = false
  const positionKey = 'aao-vorschlag.window-position'
  const sizeKey = 'aao-vorschlag.lss.window-size'
  const resizeGrip = root.querySelector('#resize-grip')
  function resizePanel(width, height) {
    const maxWidth = Math.max(1, document.documentElement.clientWidth - 16)
    const maxHeight = Math.max(1, document.documentElement.clientHeight - 16)
    const size = {
      width: Math.min(maxWidth, Math.max(320, Math.round(width))),
      height: Math.min(maxHeight, Math.max(180, Math.round(height))),
    }
    panel.dataset.sized = ''
    panel.style.width = size.width + 'px'
    panel.style.height = size.height + 'px'
    return size
  }
  try {
    const saved = JSON.parse(localStorage.getItem(sizeKey))
    if (Number.isFinite(saved?.width) && Number.isFinite(saved?.height)) resizePanel(saved.width, saved.height)
  } catch {
    // The window remains resizable without local storage.
  }
  const titleHandle = root.querySelector('#title')
  let position
  try {
    const saved = JSON.parse(localStorage.getItem(positionKey))
    if (Number.isFinite(saved?.x) && Number.isFinite(saved?.y)) position = saved
  } catch {
    // The window remains movable without local storage.
  }

  function placeButton() {
    if (!position || host.hidden) return
    const width = document.documentElement.clientWidth
    const height = document.documentElement.clientHeight
    const x = Math.max(0, Math.min(position.x, width - host.offsetWidth))
    const y = Math.max(0, Math.min(position.y, height - host.offsetHeight))
    host.style.inset = y + 'px auto auto ' + x + 'px'
  }

  function saveWindowSize(size) {
    try {
      localStorage.setItem(sizeKey, JSON.stringify(size))
      if (position) {
        const box = host.getBoundingClientRect()
        position = { x: box.left, y: box.top }
        localStorage.setItem(positionKey, JSON.stringify(position))
      }
    } catch {
      // The current size remains active for this page.
    }
  }

  let resizing
  resizeGrip.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return
    const box = panel.getBoundingClientRect()
    resizing = { id: event.pointerId, x: event.clientX, y: event.clientY, box }
    resizeGrip.setPointerCapture(event.pointerId)
  })
  resizeGrip.addEventListener('pointermove', event => {
    if (!resizing || resizing.id !== event.pointerId) return
    const { box, x, y } = resizing
    position = { x: box.left, y: box.top }
    resizing.size = resizePanel(box.width + event.clientX - x, box.height + event.clientY - y)
    placeButton()
  })
  resizeGrip.addEventListener('lostpointercapture', event => {
    if (!resizing || resizing.id !== event.pointerId) return
    if (resizing.size) saveWindowSize(resizing.size)
    resizing = undefined
  })
  resizeGrip.addEventListener('keydown', event => {
    const delta = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[event.key]
    if (!delta) return
    event.preventDefault()
    const box = panel.getBoundingClientRect()
    position = { x: box.left, y: box.top }
    const size = resizePanel(box.width + delta[0], box.height + delta[1])
    placeButton()
    saveWindowSize(size)
  })

  let drag
  titleHandle.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return
    const box = host.getBoundingClientRect()
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, left: box.left, top: box.top, moved: false }
    titleHandle.setPointerCapture(event.pointerId)
  })
  titleHandle.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return
    const dx = event.clientX - drag.x
    const dy = event.clientY - drag.y
    if (!drag.moved && Math.hypot(dx, dy) < 5) return
    drag.moved = true
    titleHandle.classList.add('dragging')
    position = { x: drag.left + dx, y: drag.top + dy }
    placeButton()
  })

  function endDrag(event) {
    if (!drag || event.pointerId !== drag.id) return
    if (drag.moved) {
      titleHandle.classList.remove('dragging')
      try {
        const box = host.getBoundingClientRect()
        position = { x: box.left, y: box.top }
        localStorage.setItem(positionKey, JSON.stringify(position))
      } catch {
        // The position remains active until the page is closed.
      }
    }
    drag = undefined
  }
  window.addEventListener('pointerup', endDrag)
  window.addEventListener('pointercancel', endDrag)
  window.addEventListener('resize', placeButton)
  new ResizeObserver(placeButton).observe(host)

  function displayType(vehicle) {
    if (vehicle.type) return vehicle.type
    return typeIdentity(vehicle).startsWith('id:') ? 'Typ #' + vehicle.typeId : 'Typ unbekannt'
  }

  const inventoryPanel = root.querySelector('#inventory')
  const inventorySearch = root.querySelector('#inventory-search')
  const inventoryCount = root.querySelector('#inventory-count')
  const inventoryList = root.querySelector('#inventory-list')
  const inventoryNext = root.querySelector('#inventory-next')
  let listedInventory = []
  let inventoryLimit = 60
  const inventoryCollator = new Intl.Collator('de-DE', { numeric: true, sensitivity: 'base' })

  function appendInventoryRows(list, entries, reasons, choose = false) {
    const fragment = document.createDocumentFragment()
    for (const vehicle of entries) {
      const row = document.createElement('li')
      const suffix = reasons?.has(vehicle.id) ? ' · ' + reasons.get(vehicle.id) : ''
      const description = ' · ' + displayType(vehicle) + ' · #' + vehicle.id +
        (vehicle.fms ? ' · Status ' + vehicle.fms : '') + suffix
      if (choose) {
        const label = document.createElement('label')
        const box = document.createElement('input')
        box.type = 'checkbox'
        box.checked = inventoryChoices.has(vehicle.id)
        box.addEventListener('change', () => {
          if (box.checked) inventoryChoices.set(vehicle.id, vehicle)
          else inventoryChoices.delete(vehicle.id)
          renderInventorySelection()
          updateLoadControl()
        })
        const availability = inventoryControls.has(vehicle.id) ? 'im Einsatz auswählbar' : 'in der Einsatzliste nicht auswählbar'
        label.append(box, ' ' + vehicle.name + description + ' · ' + availability)
        row.append(label)
      } else if (reasons && /^\d+$/.test(vehicle.id)) {
        const link = document.createElement('a')
        const missionId = location.pathname.match(/^\/missions\/(\d+)\/?$/)?.[1]
        link.href = '/vehicles/' + vehicle.id + (missionId ? '#aao-einsatz-' + missionId : '')
        link.target = '_blank'
        link.rel = 'noopener'
        link.textContent = vehicle.name
        link.title = 'Fahrzeug im Spiel öffnen'
        row.append(link, description)
      } else {
        row.textContent = vehicle.name + description
      }
      fragment.append(row)
    }
    list.append(fragment)
  }

  function renderInventorySelection() {
    const unavailable = [...inventoryChoices.values()].filter(vehicle => !inventoryControls.has(vehicle.id))
    root.querySelector('#inventory-selection').textContent = inventoryChoices.size
      ? inventoryChoices.size + ' markiert · ' + (inventoryChoices.size - unavailable.length) + ' im Einsatz übernehmbar'
      : ''
    const list = root.querySelector('#inventory-unavailable')
    list.hidden = !unavailable.length
    list.replaceChildren()
    appendInventoryRows(list, unavailable, new Map(unavailable.map(vehicle =>
      [vehicle.id, 'in der Einsatzliste nicht auswählbar'])))
  }

  function renderInventory() {
    if (!inventoryPanel.open || inventoryPanel.hidden) return
    renderInventorySelection()
    const query = key(inventorySearch.value)
    const matches = listedInventory.filter(vehicle => key([vehicle.name, displayType(vehicle), vehicle.id].join(' ')).includes(query))
    inventoryList.replaceChildren()
    appendInventoryRows(inventoryList, matches.slice(0, inventoryLimit), undefined, true)
    inventoryCount.textContent = Math.min(matches.length, inventoryLimit) + ' von ' + matches.length + ' Treffern'
    inventoryNext.hidden = matches.length <= inventoryLimit
  }

  inventoryPanel.addEventListener('toggle', renderInventory)
  inventorySearch.addEventListener('input', () => { inventoryLimit = 60; renderInventory() })
  inventoryNext.addEventListener('click', () => { inventoryLimit += 60; renderInventory() })

  function inventoryReason(vehicle, loadedIds, exclusionById) {
    if (exclusionById.has(vehicle.id)) return exclusionById.get(vehicle.id)
    if (!loadedIds.has(vehicle.id)) {
      return vehicle.fms && !['1', '2'].includes(vehicle.fms)
        ? 'Status ' + vehicle.fms + ', nicht in der Einsatzliste'
        : 'nicht in der geladenen Einsatzliste'
    }
    return 'geladen, derzeit nicht auswählbar'
  }

  function relatedInventory(matches, loadedIds, exclusionById, showLinks) {
    if (!matches.length) return null
    const details = document.createElement('details')
    const summary = document.createElement('summary')
    summary.textContent = matches.length + ' weitere passende Fahrzeuge im Bestand'
    matches = [...matches].sort((a, b) => Number(!['1', '2'].includes(a.fms)) - Number(!['1', '2'].includes(b.fms)))
    const reasons = new Map(matches.map(vehicle => [vehicle.id, inventoryReason(vehicle, loadedIds, exclusionById)]))
    const totals = new Map()
    for (const reason of reasons.values()) totals.set(reason, (totals.get(reason) ?? 0) + 1)
    const statusLine = document.createElement('p')
    statusLine.className = 'inventory-reasons'
    statusLine.textContent = [...totals].sort(([, a], [, b]) => b - a)
      .map(([reason, count]) => count + ' × ' + reason).join(' · ')
    const list = document.createElement('ul')
    list.className = 'inventory-list'
    const more = document.createElement('button')
    more.type = 'button'
    more.textContent = 'Mehr Fahrzeuglinks anzeigen'
    const pageSize = showLinks ? 1 : 60
    let shown = 0
    function appendNext() {
      appendInventoryRows(list, matches.slice(shown, shown + pageSize), reasons)
      shown += pageSize
      more.hidden = shown >= matches.length
    }
    details.addEventListener('toggle', () => {
      if (details.open && !shown) appendNext()
    })
    more.addEventListener('click', appendNext)
    if (showLinks) {
      const block = document.createElement('div')
      const label = document.createElement('p')
      label.className = 'inventory-reasons'
      label.textContent = 'Passendes Fahrzeug öffnen'
      appendNext()
      block.append(statusLine, label, list, more)
      return block
    }
    details.append(summary, list, more)
    details.insertBefore(statusLine, list)
    return details
  }

  function mappingEditor(result, vehicles) {
    const label = normalize(result.label)
    const configured = typeMappings.get(label)
    if (specificAircraftType(result.label) || result.requiresCoupling || (result.allocated.length >= result.quantity && !configured?.size)) return null
    const types = new Map()
    for (const vehicle of vehicles) {
      const id = typeIdentity(vehicle)
      if (id && !vehicle.coupled && !isCoupledType(vehicle.type)) types.set(id, displayType(vehicle))
    }
    for (const id of configured ?? []) {
      if (!types.has(id)) types.set(id, id.startsWith('id:') ? 'Typ #' + id.slice(3) : id.slice(5))
    }
    if (!types.size) return null

    const details = document.createElement('details')
    const summary = document.createElement('summary')
    summary.textContent = configured?.size ? 'Eigene Typzuordnung bearbeiten' : 'Fahrzeugtyp zuordnen'
    const select = document.createElement('select')
    select.setAttribute('aria-label', 'Passender Fahrzeugtyp für ' + result.label)
    select.append(new Option('Typ auswählen', ''))
    for (const [id, name] of [...types].sort((a, b) => a[1].localeCompare(b[1], 'de-DE'))) {
      const suffix = id.startsWith('id:') && !name.startsWith('Typ #') ? ' · #' + id.slice(3) : ''
      select.append(new Option(name + suffix + (configured?.has(id) ? ' ✓' : ''), id))
    }

    const save = document.createElement('button')
    save.type = 'button'
    save.textContent = 'Zuordnung speichern'
    save.disabled = true
    select.addEventListener('change', () => {
      save.disabled = !select.value
      save.textContent = configured?.has(select.value) ? 'Zuordnung entfernen' : 'Zuordnung speichern'
    })
    save.addEventListener('click', () => {
      if (!types.has(select.value)) return
      const current = new Set(typeMappings.get(label))
      if (current.has(select.value)) current.delete(select.value)
      else current.add(select.value)
      if (current.size) typeMappings.set(label, current)
      else typeMappings.delete(label)
      const stored = saveTypeMappings()
      update().then(() => {
        if (!stored) showStatus('Zuordnung nur für diese Seite gespeichert.')
      })
    })
    details.append(summary, select, save)
    return details
  }

  function setOpen(open) {
    panel.hidden = !open
    resizeGrip.hidden = !open
    button.setAttribute('aria-expanded', String(open))
    placeButton()
  }

  async function update() {
    if (!active) return
    const id = ++run
    output.replaceChildren()
    doctorProbabilityLine.hidden = true
    const missionTitle = clean(document.querySelector('#missionH1')?.textContent)
    renderMissionName(missionName, missionTitle || 'Fahrzeugbedarf')
    vehicleSummary.hidden = !missionTitle
    vehicleSummaryLabel.hidden = true
    catalogSource.hidden = true
    catalogRequirements = []
    catalogCanApply = false
    applyCatalog.disabled = true
    specialRequirements.hidden = true
    detectedTypes.hidden = true
    inventoryPanel.hidden = true
    manual.hidden = true
    manual.dataset.secondary = ''
    manual.querySelector('summary').textContent = 'Fahrzeuge manuell ergänzen'
    manualChoices = new Map()
    suggestions = []
    currentRequirements = []
    hasOpenNeeds = false
    updateLoadControl()
    apply.disabled = true
    refresh.disabled = true
    status.title = ''
    showStatus('Fahrzeuge werden geprüft …')
    try {
      const { needs, vehicles, inventory, loadedIds, exclusionById, inventoryReady, excluded, note, shortNote, followup, shortage, help, doctorProbability, catalogNeeds, catalogBase, helpRequirements } = await getData(active)
      if (id !== run) return
      if (doctorProbability !== undefined) {
        doctorProbabilityLine.querySelector('#doctor-probability-value').textContent =
          'Notarztwahrscheinlichkeit · ' + doctorProbability.toLocaleString('de-DE') + ' %'
        doctorProbabilityLine.hidden = false
      }
      shownShortage = shortage.signature
      shownManual = shortage.manualSignature
      followupStatus.hidden = !followup || needs.length > 0
      followupStatus.textContent = shortage.signature
        ? 'Aktuelle Nachforderung von LSS'
        : 'LSS zeigt derzeit keine offene Fahrzeugnachforderung.'
      showCatalogSource(help, catalogNeeds, catalogBase, followup, vehicles)
      showSpecialRequirements(shortage.manual, helpRequirements)
      listedInventory = inventory.sort((a, b) => inventoryCollator.compare(displayType(a), displayType(b)) ||
        inventoryCollator.compare(a.name, b.name))
      inventoryControls = selectionControls()
      inventoryPanel.hidden = !inventoryReady && !inventory.length
      inventoryPanel.querySelector('summary').textContent = 'Alle eigenen Fahrzeuge auswählen · ' + inventory.length +
        (inventoryReady ? '' : ' · letzter geladener Stand')
      renderInventory()
      if (!needs.length) {
        showManualChoices(lssVehicles(undefined, { manual: true }))
        showStatus(help && !catalogNeeds
          ? 'Die Einsatzhilfe konnte nicht geladen werden.'
          : followup || shortage.manual.length || helpRequirements.length ? '' : 'Keine passenden Fahrzeuganforderungen gefunden.')
        status.title = note
        return
      }
      const types = [...new Set(vehicles.map(vehicle => displayType(vehicle)))].sort((a, b) => a.localeCompare(b, 'de-DE'))
      detectedTypes.hidden = !types.length && !excluded
      root.querySelector('#exclusions').textContent = excluded ? 'Vom Vorschlag ausgeschlossen · ' + excluded : ''
      detectedTypes.querySelector('p').textContent = types.join(', ')
      showStatus('')
      detailsButton.title = shortNote ?? note
      status.title = note
      currentRequirements = needs
      const results = recommend(currentRequirements, vehicles)
      vehicleSummaryLabel.hidden = false
      vehicleSummaryLabel.textContent = followup
        ? 'Aktuell fehlende Fahrzeuge'
        : catalogNeeds?.length ? 'Grundbedarf laut Einsatzhilfe' : 'Fahrzeuge'
      vehicleSummary.hidden = false
      hasOpenNeeds = results.some(result => !result.requiresCoupling && result.allocated.length < result.quantity)
      updateLoadControl()
      const selectableIds = new Set(vehicles.map(vehicle => vehicle.id))
      const mappingVehicles = [...vehicles, ...inventory]
      suggestions = results.flatMap(result => result.allocated.filter(vehicle => !vehicle.committed)
        .map(vehicle => ({ ...vehicle, requirement: result })))
      const manualVehicles = lssVehicles(undefined, { manual: true })
      const assignedIds = new Set(results.flatMap(result => result.allocated.map(vehicle => vehicle.id)))
      const manualMatches = manualVehicles.filter(vehicle => !assignedIds.has(vehicle.id) && !vehicle.committed &&
        results.some(result => result.allocated.length < result.quantity && compatibleVehicle(result, vehicle)))
      showManualChoices(manualMatches.length ? manualMatches : manualVehicles)
      if (manualMatches.length) {
        manual.removeAttribute('data-secondary')
        manual.querySelector('summary').textContent = 'Passende Fahrzeuge manuell auswählen'
      } else {
        manual.dataset.secondary = ''
        manual.querySelector('summary').textContent = 'Fahrzeuge manuell ergänzen'
      }
      updateApplyButton()
      for (const result of results) {
        const item = document.createElement('li')
        const line = document.createElement('div')
        line.className = 'requirement-line'
        const count = document.createElement('span')
        count.className = 'requirement-count'
        count.textContent = result.quantity + '×'
        const name = document.createElement('span')
        name.textContent = result.label
        line.append(count, name)
        if (result.allocated.length === result.quantity) {
          const ready = document.createElement('span')
          ready.className = 'gap'
          ready.textContent = result.allocated.some(vehicle => !vehicle.committed) ? 'bereit' : 'markiert'
          line.append(ready)
        }
        item.append(line)
        const list = document.createElement('ul')
        for (const vehicle of result.allocated) {
          const row = document.createElement('li')
          const distance = vehicle.distance === undefined ? '' : ` · ${vehicle.distance.toLocaleString('de-DE')} km`
          row.textContent = vehicle.name + ' · ' + displayType(vehicle) + (vehicle.committed ? ' · bereits ausgewählt' : '')
          row.title = distance ? distance.slice(3) : ''
          list.append(row)
        }
        if (list.childElementCount) {
          list.dataset.secondary = ''
          item.append(list)
        }
        if (result.allocated.length < result.quantity) {
          const missing = document.createElement('span')
          missing.className = 'gap'
          const remaining = result.quantity - result.allocated.length
          missing.textContent = remaining + ' offen'
          if (result.requiresCoupling || /^(?:boot|boote)$/.test(normalize(result.label))) {
            missing.textContent = remaining + ' offen · manuell koppeln'
            missing.title = 'Boot, Anhänger oder Abrollbehälter mit passendem Zug- oder Trägerfahrzeug im Spiel auswählen.'
          }
          const allocatedElsewhere = result.candidates.length - result.allocated.length
          if (allocatedElsewhere > 0) {
            missing.title = allocatedElsewhere + ' passende Fahrzeuge für andere Anforderungen eingeplant.'
          }
          line.append(missing)
        }
        const matchingStock = listedInventory.filter(vehicle => !selectableIds.has(vehicle.id) && compatibleVehicle(result, vehicle))
        const open = result.allocated.length < result.quantity
        const related = relatedInventory(matchingStock, loadedIds, exclusionById, open)
        if (related) {
          related.dataset.secondary = ''
          item.append(related)
        } else if (inventoryReady && !result.candidates.length &&
            !manualMatches.some(vehicle => compatibleVehicle(result, vehicle))) {
          const noStock = document.createElement('p')
          noStock.dataset.secondary = ''
          noStock.textContent = 'Kein passender Typ im eigenen Bestand erkannt.'
          item.append(noStock)
        }
        const editor = mappingEditor(result, mappingVehicles)
        if (editor) { editor.dataset.secondary = ''; item.append(editor) }
        output.append(item)
      }
    } catch (error) {
      if (id === run) showStatus(error.message)
    } finally {
      if (id === run) {
        refresh.disabled = false
        updateApplyButton()
        placeButton()
      }
    }
  }

  function detect() {
    const context = findMission()
    mountLauncher(context)
    if (context?.anchor === active?.anchor && context?.id === active?.id) return
    run += 1
    if (context?.id !== active?.id) {
      inventoryChoices.clear()
      inventoryControls = new Map()
      inventorySearch.value = ''
      inventoryLimit = 60
    }
    active = context
    updateLoadControl()
    seenShortage = false
    shownShortage = ''
    shownManual = ''
    followupStatus.hidden = true
    host.hidden = !active
    placeButton()
    refresh.disabled = false
    setOpen(Boolean(active))
    if (active) update()
  }

  button.addEventListener('click', () => {
    setOpen(panel.hidden)
    if (!panel.hidden) update()
  })
  close.addEventListener('click', () => {
    setOpen(false)
    button.focus()
  })
  function isVehicleLoadLabel(value) {
    const label = key(value)
    return /^(?:(?:(?:mehr|weitere|alle|fehlende|\d+) )?fahrzeuge (?:nachladen|laden)|(?:die )?fahrzeugliste (?:vollständig )?(?:nachladen|laden))(?:\s*\(\d+\))?[.!]?$/.test(label) ||
      /^fahrzeuganzeige begrenzt\b.{0,200}\b(?:weitere |mehr |alle |fehlende |\d+ )?fahrzeuge (?:nachladen|laden)\b/.test(label)
  }

  function nativeLoadMore() {
    const controls = document.querySelectorAll('button, a, input[type="button"], [role="button"], .alert[onclick]')
    return [...controls].find(control => {
      if (control.matches(':disabled, [aria-disabled="true"]') || !visible(control)) return false
      return [control.value, control.textContent, control.getAttribute('title'), control.getAttribute('aria-label')]
        .some(isVehicleLoadLabel)
    })
  }

  function updateLoadControl() {
    const control = active && nativeLoadMore()
    const hidden = !control || (hasOpenNeeds && !inventoryChoices.size && !manualChoices.size)
    if (loadMore.hidden !== hidden) loadMore.hidden = hidden
    if (!refresh.disabled) updateApplyButton()
  }

  const vehicleControlSelector = '.vehicle_checkbox, input[name="vehicle_ids[]"], ' + patientSelector

  loadMore.addEventListener('click', () => {
    if (!active) return
    const control = nativeLoadMore()
    if (control) control.click()
    else updateLoadControl()
  })

  refresh.addEventListener('click', () => {
    fleetFetchedAt = 0
    update()
  })
  function waitForVehicleRows(context, previous) {
    return new Promise(resolve => {
      let checks = 0
      const timer = setInterval(() => {
        if (active !== context || ++checks >= 20 ||
            [...document.querySelectorAll('.vehicle_checkbox, input[name="vehicle_ids[]"]')]
              .some(box => !previous.has(box.value))) {
          clearInterval(timer)
          resolve()
        }
      }, 200)
    })
  }

  async function applyVehicles(fromCatalog) {
    const context = findMission()
    if (!context || context.anchor !== active?.anchor || context.id !== active?.id) {
      detect()
      return
    }
    if (!fromCatalog && liveVehicleShortage(document).signature !== shownShortage) {
      update()
      return
    }
    const requirements = fromCatalog ? catalogRequirements : currentRequirements
    const hasMissingVehicle = result => !result.requiresCoupling && result.allocated.length < result.quantity
    const needsMore = !fromCatalog && recommend(requirements, lssVehicles()).some(hasMissingVehicle)
    const native = needsMore && nativeLoadMore()
    if (native && !manualChoices.size && !inventoryChoices.size) {
      const current = active
      const shortageAtStart = shownShortage
      loadingForApply = true
      refresh.disabled = true
      updateApplyButton()
      try {
        for (let control = native; control; control = nativeLoadMore()) {
          const rows = new Set([...document.querySelectorAll('.vehicle_checkbox, input[name="vehicle_ids[]"]')].map(box => box.value))
          showStatus('LSS lädt weitere Fahrzeuge …')
          control.click()
          await waitForVehicleRows(current, rows)
          if (active !== current) return
          const hasNewRows = [...document.querySelectorAll('.vehicle_checkbox, input[name="vehicle_ids[]"]')]
            .some(box => !rows.has(box.value))
          await update()
          if (active !== current || shownShortage !== shortageAtStart ||
              liveVehicleShortage(document).signature !== shortageAtStart) return
          if (!hasNewRows || !hasOpenNeeds) break
        }
      } finally {
        loadingForApply = false
        if (active === current) {
          refresh.disabled = false
          updateApplyButton()
        }
      }
    }
    const controls = selectionControls()
    const currentVehicles = lssVehicles()
    const results = recommend(fromCatalog ? requirements : currentRequirements, currentVehicles)
    const proposals = results.flatMap(result => result.allocated.map(vehicle => ({ ...vehicle, requirement: result })))
    const explicit = fromCatalog ? new Map() : new Map([...manualChoices, ...inventoryChoices])
    const selection = new Map(proposals.map(vehicle => [vehicle.id, vehicle]))
    for (const [id, vehicle] of explicit) selection.set(id, vehicle)
    const currentAutomatic = new Map(currentVehicles.map(vehicle => [vehicle.id, vehicle]))
    let selected = 0
    let alreadySelected = 0
    for (const vehicle of selection.values()) {
      if (!explicit.has(vehicle.id)) {
        const current = currentAutomatic.get(vehicle.id)
        if (!current || !compatibleVehicle(vehicle.requirement, current)) continue
      }
      const checkbox = controls.get(vehicle.id)
      if (!checkbox?.isConnected || checkbox.matches(':disabled')) continue
      if (checkbox.checked) {
        alreadySelected += 1
        continue
      }
      checkbox.click()
      if (checkbox.checked) selected += 1
    }
    const missing = selection.size - selected - alreadySelected
    const open = results.filter(hasMissingVehicle).reduce((total, result) => total + result.quantity - result.allocated.length, 0)
    showStatus((fromCatalog ? 'Grundbedarf · ' : '') + selected + ' neu markiert' +
      (alreadySelected ? ' · ' + alreadySelected + ' bereits markiert' : '') +
      (missing ? ' · ' + missing + ' nicht übernommen' : '') + (open ? ' · ' + open + ' offen' : ''))
    if (fromCatalog) {
      catalogCanApply = recommend(catalogRequirements, lssVehicles())
        .some(result => result.allocated.some(vehicle => !vehicle.committed))
      updateApplyButton()
    }
  }
  apply.addEventListener('click', () => applyVehicles(false))
  applyCatalog.addEventListener('click', () => applyVehicles(true))
  let scheduled
  let vehiclesChanged = false
  const observer = new MutationObserver(records => {
    vehiclesChanged ||= records.some(record => [...record.addedNodes, ...record.removedNodes].some(node =>
      node.nodeType === Node.ELEMENT_NODE && (node.matches(vehicleControlSelector) || node.querySelector(vehicleControlSelector))))
    if (scheduled) return
    scheduled = setTimeout(() => {
      scheduled = undefined
      const previous = active
      detect()
      updateLoadControl()
      if (active && active === previous && !panel.hidden && !refresh.disabled && !loadingForApply) {
        const currentShortage = liveVehicleShortage(document)
        if (currentShortage.signature !== shownShortage || currentShortage.manualSignature !== shownManual || (vehiclesChanged && !manualChoices.size)) update()
      }
      vehiclesChanged = false
    }, 180)
  })
  observer.observe(document.body, { childList: true, subtree: true, attributes: true,
    attributeFilter: ['hidden', 'class', 'style', 'title', 'aria-label', 'data-alliance-shared', 'data-mission-alliance', 'data-alliance-mission', 'data-mission-source'], characterData: true })
  window.addEventListener('popstate', detect)
  detect()
})()