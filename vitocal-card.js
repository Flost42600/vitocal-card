/*!
 * Vitocal Card — carte Lovelace animée pour pompe à chaleur Viessmann Vitocal (intégration ViCare)
 * Version 1.3.0
 *
 * Installation :
 *   1. Copier ce fichier dans /config/www/vitocal-card.js
 *   2. Paramètres > Tableaux de bord > ⋮ > Ressources > Ajouter : /local/vitocal-card.js  (Module JavaScript)
 *   3. Ajouter une carte :  type: custom:vitocal-card   (ou custom:vitocal-mini-card)
 *
 * Toutes les entités sont détectées automatiquement (plateforme "vicare"), et peuvent être
 * surchargées via la clé `entities:` (voir README).
 */

const VC_VERSION = "1.3.0";

/* ------------------------------------------------------------------------------------------ */
/*  Entités : valeurs par défaut (ton installation) + clés de traduction ViCare pour l'auto-détection */
/* ------------------------------------------------------------------------------------------ */
const VC_DEFAULTS = {
  climate: "climate.e3_vitocal_chauffage",
  water_heater: "water_heater.e3_vitocal_domestic_hot_water",
  compressor: "binary_sensor.e3_vitocal_compresseur",
  compressor_phase: "sensor.e3_vitocal_compressor_phase",
  circulation_pump: "binary_sensor.e3_vitocal_pompe_de_circulation",
  frost_protection: "binary_sensor.e3_vitocal_protection_contre_le_gel",
  one_time_charge: "binary_sensor.e3_vitocal_one_time_charge",
  outside_temp: "sensor.e3_vitocal_temperature_exterieure",
  primary_supply: "sensor.e3_vitocal_temperature_d_alimentation_du_circuit_primaire",
  secondary_supply: "sensor.e3_vitocal_secondary_circuit_supply_temperature",
  supply_temp: "sensor.e3_vitocal_supply_temperature",
  return_temp: "sensor.e3_vitocal_temperature_de_retour",
  dhw_temp: "sensor.e3_vitocal_dhw_storage_temperature",
  dhw_target: "number.e3_vitocal_dhw_temperature",
  dhw_mode: "select.e3_vitocal_16_dhw_operating_mode",
  flow: "sensor.e3_vitocal_volumetric_flow",
  pressure: "sensor.e3_vitocal_supply_pressure",
  power: "sensor.e3_vitocal_16_inverter_power",
  thermal_power: "sensor.puissance_thermique_instantanee",
  cop: "sensor.cop",
  spf_total: "sensor.e3_vitocal_seasonal_performance_factor",
  spf_heating: "sensor.e3_vitocal_seasonal_performance_factor_heating",
  spf_dhw: "sensor.e3_vitocal_seasonal_performance_factor_domestic_hot_water",
  energy_today: "sensor.e3_vitocal_consommation_d_energie_aujourd_hui",
  energy_heating_today: "sensor.e3_vitocal_heating_energy_consumption_today",
  energy_dhw_today: "sensor.e3_vitocal_dhw_energy_consumption_today",
  energy_cooling_today: "sensor.e3_vitocal_cooling_electricity_consumption_today",
  compressor_hours: "sensor.e3_vitocal_compressor_hours",
  compressor_starts: "sensor.e3_vitocal_compressor_starts",
  heating_rod_hours: "sensor.e3_vitocal_heating_rod_hours",
  room_temp: "sensor.sonde_de_temperature_chauffage",
  condensation_protection: "input_boolean.protection_condensation_plancher",
  // Entités ViCare désactivées par défaut — détectées automatiquement dès qu'elles sont activées
  compressor_modulation: null,
  compressor_inlet_temp: null,
  compressor_outlet_temp: null,
  compressor_outlet_pressure: null,
  compressor_inlet_pressure: null,
  liquid_temp: "sensor.e3_vitocal_condenser_liquid_temperature",
  evaporator_liquid_temp: "sensor.e3_vitocal_evaporator_liquid_temperature",
  overheat: "sensor.e3_vitocal_evaporator_overheat_temperature",
  subcooling: "sensor.e3_vitocal_condenser_subcooling_temperature",
  pump_rotation: null,
  dhw_charging: null,
  dhw_active: null, // capteur optionnel (template) qui force la détection "production ECS"
};

// clé carte -> [domaine, [translation_key ViCare par ordre de préférence]]
const VC_DISCOVERY = {
  climate: ["climate", null],
  water_heater: ["water_heater", null],
  compressor: ["binary_sensor", ["compressor"]],
  compressor_phase: ["sensor", ["compressor_phase"]],
  circulation_pump: ["binary_sensor", ["circulation_pump"]],
  frost_protection: ["binary_sensor", ["frost_protection"]],
  one_time_charge: ["binary_sensor", ["one_time_charge"]],
  dhw_charging: ["binary_sensor", ["domestic_hot_water_charging"]],
  outside_temp: ["sensor", ["outside_temperature"]],
  primary_supply: ["sensor", ["primary_circuit_supply_temperature"]],
  secondary_supply: ["sensor", ["secondary_circuit_supply_temperature"]],
  supply_temp: ["sensor", ["supply_temperature", "boiler_supply_temperature"]],
  return_temp: ["sensor", ["return_temperature"]],
  dhw_temp: ["sensor", ["dhw_storage_temperature", "dhw_storage_top_temperature"]],
  dhw_target: ["number", ["dhw_temperature"]],
  dhw_mode: ["select", ["dhw_operating_mode"]],
  pressure: ["sensor", ["supply_pressure"]],
  power: ["sensor", ["inverter_power"]],
  spf_total: ["sensor", ["spf_total"]],
  spf_heating: ["sensor", ["spf_heating"]],
  spf_dhw: ["sensor", ["spf_dhw"]],
  energy_today: ["sensor", ["power_consumption_today"]],
  energy_heating_today: ["sensor", ["energy_summary_consumption_heating_currentday"]],
  energy_dhw_today: ["sensor", ["energy_dhw_summary_consumption_heating_currentday"]],
  energy_cooling_today: ["sensor", ["energy_consumption_cooling_today"]],
  compressor_hours: ["sensor", ["compressor_hours"]],
  compressor_starts: ["sensor", ["compressor_starts"]],
  heating_rod_hours: ["sensor", ["heating_rod_hours"]],
  compressor_modulation: ["sensor", ["compressor_modulation"]],
  compressor_inlet_temp: ["sensor", ["compressor_inlet_temperature", "suction_gas_temperature"]],
  compressor_outlet_temp: ["sensor", ["compressor_outlet_temperature", "hot_gas_temperature"]],
  compressor_outlet_pressure: ["sensor", ["compressor_outlet_pressure", "hot_gas_pressure"]],
  compressor_inlet_pressure: ["sensor", ["compressor_inlet_pressure", "suction_gas_pressure"]],
  liquid_temp: ["sensor", ["condenser_liquid_temperature", "liquid_gas_temperature"]],
  evaporator_liquid_temp: ["sensor", ["evaporator_liquid_temperature"]],
  overheat: ["sensor", ["evaporator_overheat_temperature"]],
  subcooling: ["sensor", ["condenser_subcooling_temperature"]],
  pump_rotation: ["sensor", ["primary_circuit_pump_rotation"]],
};

const VC_PHASES = {
  off: "Arrêt", ready: "Prêt", preparing: "Préparation", heating: "Chauffage", cooling: "Refroidissement",
  defrost: "Dégivrage", passive_defrost: "Dégivrage passif", preparing_defrost: "Prépa. dégivrage", pause: "Pause",
};
const VC_PROGRAMS = {
  normalHeating: "Normal", normalEnergySaving: "Normal · éco", reducedHeating: "Réduit", reducedEnergySaving: "Réduit · éco",
  comfortHeating: "Confort", comfortEnergySaving: "Confort · éco", normalCooling: "Froid normal", normalCoolingEnergySaving: "Froid normal · éco",
  reducedCooling: "Froid réduit", reducedCoolingEnergySaving: "Froid réduit · éco", comfortCooling: "Froid confort",
  comfortCoolingEnergySaving: "Froid confort · éco", fixed: "Fixe", forcedLastFromSchedule: "Prolongé", frostprotection: "Hors-gel", standby: "Veille",
};
const VC_DHW_MODES = { efficient: "Éco", efficient_with_min_comfort: "Éco + confort", off: "Arrêt", comfort: "Confort", eco: "Éco" };

const VC_MODES = {
  heating:     { label: "Chauffage plancher", color: "#ff8a3d" },
  dhw:         { label: "Production ECS",     color: "#ff5252" },
  cooling:     { label: "Rafraîchissement",   color: "#3ddcff" },
  defrost:     { label: "Dégivrage",          color: "#cfe8ff" },
  circulation: { label: "Circulation",        color: "#8ea4bd" },
  standby:     { label: "Veille",             color: "#7d8794" },
  off:         { label: "Arrêt",              color: "#5d6570" },
};

const C = {
  suction: "#5ac8fa", hot: "#ff6b3d", liquid: "#ffad42", exp: "#3f8cff",
  floorSup: "#ff8a3d", floorRet: "#ffc46b", tankSup: "#ff4d4d", tankRet: "#ff9f80",
  coolSup: "#3ddcff", coolRet: "#8fd0ff", neuSup: "#93a9c2", neuRet: "#71859b", defSup: "#a9cdf2", defRet: "#7fa7d1",
  airCold: "#64b5f6", airWarm: "#ffa36b", airNeutral: "#c9d6e3",
};

/* ------------------------------------------------------------------------------------------ */
/*  Helpers SVG                                                                                */
/* ------------------------------------------------------------------------------------------ */
const pipe = (id, d, cls = "") =>
  `<g class="pipe ${cls}" id="${id}"><path class="pb" d="${d}"/><path class="pg" d="${d}"/><path class="pc" d="${d}"/><path class="pf" d="${d}"/></g>`;

function serpV(cx, x1, x2, y0, y1, n, topY, botY) {
  // serpentin vertical (runs horizontaux) pour échangeurs
  const sp = (y1 - y0) / n, r = sp / 2;
  let d = `M${cx} ${topY} V${y0} H${x2}`;
  let right = true;
  for (let i = 0; i < n; i++) {
    d += right ? ` a${r} ${r} 0 0 1 0 ${sp}` : ` a${r} ${r} 0 0 0 0 ${sp}`;
    d += i < n - 1 ? ` H${right ? x1 : x2}` : ` H${cx}`;
    right = !right;
  }
  return d + ` V${botY}`;
}

function flake(x, y, s = 1) {
  const l = 7 * s;
  let p = "";
  for (let a = 0; a < 180; a += 60) {
    const r = (a * Math.PI) / 180, dx = Math.cos(r) * l, dy = Math.sin(r) * l;
    p += `M${(x - dx).toFixed(1)} ${(y - dy).toFixed(1)}L${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}`;
  }
  return p;
}

function lerpColor(a, b, t) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const r = Math.round(((pa >> 16) & 255) + ((((pb >> 16) & 255) - ((pa >> 16) & 255)) * t));
  const g = Math.round(((pa >> 8) & 255) + ((((pb >> 8) & 255) - ((pa >> 8) & 255)) * t));
  const bl = Math.round((pa & 255) + (((pb & 255) - (pa & 255)) * t));
  return "#" + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
}
function tempColor(t) {
  const st = [[15, "#3d7bff"], [30, "#8f6bff"], [40, "#e0609a"], [48, "#ff7a45"], [58, "#ff4b2b"]];
  if (t == null || isNaN(t)) return "#8f6bff";
  if (t <= st[0][0]) return st[0][1];
  for (let i = 1; i < st.length; i++) {
    if (t <= st[i][0]) return lerpColor(st[i - 1][1], st[i][1], (t - st[i - 1][0]) / (st[i][0] - st[i - 1][0]));
  }
  return st[st.length - 1][1];
}
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* Courbes de saturation (pression absolue en bar) — CoolProp, pas de 5 K, interpolation en ln(P) */
const VC_REFRIGERANTS = {
  R290: [[-40, 1.111], [-35, 1.372], [-30, 1.678], [-25, 2.034], [-20, 2.445], [-15, 2.916], [-10, 3.453], [-5, 4.06], [0, 4.745],
    [5, 5.511], [10, 6.366], [15, 7.315], [20, 8.365], [25, 9.521], [30, 10.79], [35, 12.179], [40, 13.694], [45, 15.343],
    [50, 17.133], [55, 19.072], [60, 21.168], [65, 23.43], [70, 25.868], [75, 28.493], [80, 31.319]],
};
function satT(table, pAbs) { // pression absolue -> température de saturation
  if (pAbs == null || !(pAbs > 0)) return null;
  const lp = Math.log(pAbs);
  let i = 1;
  while (i < table.length - 1 && pAbs > table[i][1]) i++;
  const [t0, p0] = table[i - 1], [t1, p1] = table[i];
  return t0 + ((lp - Math.log(p0)) * (t1 - t0)) / (Math.log(p1) - Math.log(p0));
}
function satP(table, t) { // température -> pression absolue de saturation
  if (t == null || isNaN(t)) return null;
  let i = 1;
  while (i < table.length - 1 && t > table[i][0]) i++;
  const [t0, p0] = table[i - 1], [t1, p1] = table[i];
  return Math.exp(Math.log(p0) + ((t - t0) * (Math.log(p1) - Math.log(p0))) / (t1 - t0));
}

/* ------------------------------------------------------------------------------------------ */
/*  SVG statique                                                                               */
/* ------------------------------------------------------------------------------------------ */
function buildSVG() {
  const evapCoil = serpV(395, 384, 406, 216, 354, 10, 205, 365);
  const condCoil = serpV(640, 629, 651, 216, 354, 10, 205, 365);
  const tankCoil = "M990 195 H1085 a12.5 12.5 0 0 1 0 25 H1015 a12.5 12.5 0 0 0 0 25 H1085 a12.5 12.5 0 0 1 0 25 H1015 a12.5 12.5 0 0 0 0 25 H1085 a12.5 12.5 0 0 1 0 25 H990";
  const floorCoil = "M985 540 H1130 a10 10 0 0 1 0 20 H1010 a10 10 0 0 0 0 20 H1130 a10 10 0 0 1 0 20 H985";

  let blades = "";
  for (let i = 0; i < 5; i++) {
    blades += `<path transform="rotate(${i * 72})" d="M0 -6 C10 -14 22 -40 8 -52 C-6 -58 -14 -34 -6 -10 Z"/>`;
  }
  let grille = "";
  for (let y = 222; y <= 350; y += 8) grille += `<line x1="241" y1="${y}" x2="255" y2="${y}"/>`;

  const bubbles = [[1025, 0], [1048, 0.7], [1072, 1.3], [1092, 0.4], [1036, 1.9], [1082, 2.4], [1058, 1.6]]
    .map(([x, d], i) => `<circle class="bub" cx="${x}" cy="${330 - (i % 3) * 6}" r="${2.2 + (i % 3) * 0.8}" style="animation-delay:${d}s"/>`).join("");

  const waves = [0, 1, 2].map((i) =>
    `<path class="wave" style="animation-delay:${i * 0.8}s" d="M1012 ${512} q10 -7 20 0 t20 0 t20 0 t20 0 t20 0 t20 0"/>`).join("");

  const flakesFloor = [[1030, 0], [1070, 1.1], [1110, 0.5], [1050, 1.7], [1095, 2.2]]
    .map(([x, d]) => `<path class="cf" style="animation-delay:${d}s" d="${flake(x, 488, 0.7)}"/>`).join("");

  const ice = [[115, 218, 1], [250, 226, 0.8], [118, 352, 0.9], [246, 350, 1.1], [180, 212, 0.7], [210, 360, 0.6], [140, 286, 0.6]]
    .map(([x, y, s], i) => `<path class="ice" style="animation-delay:${i * 0.35}s" d="${flake(x, y, s)}"/>`).join("");

  const arrows = [255, 285, 315].map((y, i) =>
    `<g class="arr" style="animation-delay:${i * 0.25}s"><path d="M46 ${y} H78"/><path d="M70 ${y - 7} L80 ${y} L70 ${y + 7}"/></g>`).join("");

  return `
<svg viewBox="0 0 1240 660" xmlns="http://www.w3.org/2000/svg" id="svg" role="img" aria-label="Schéma pompe à chaleur">
  <defs>
    <linearGradient id="gUnit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b5462"/><stop offset="1" stop-color="#2a3039"/></linearGradient>
    <radialGradient id="gFan" cx="0.5" cy="0.5" r="0.5"><stop offset="0.55" stop-color="#14171c"/><stop offset="1" stop-color="#232830"/></radialGradient>
    <linearGradient id="gTank" x1="0" y1="0" x2="0" y2="1">
      <stop id="ts1" offset="0" stop-color="#ff5a3c"/><stop id="ts2" offset="0.45" stop-color="#ff7a45"/>
      <stop id="ts3" offset="0.72" stop-color="#9a5cff"/><stop id="ts4" offset="1" stop-color="#3d7bff"/>
    </linearGradient>
    <linearGradient id="gGloss" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.18" stop-color="#fff" stop-opacity="0.22"/>
      <stop offset="0.32" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.25"/>
    </linearGradient>
    <linearGradient id="gHx" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#20252c"/><stop offset="1" stop-color="#2b313a"/></linearGradient>
    <clipPath id="cTank"><rect x="998" y="78" width="114" height="334" rx="57"/></clipPath>
  </defs>

  <!-- ===== Unité extérieure ===== -->
  <g id="air" class="clickable" data-e="outside_temp">
    <path class="thermo" d="M62 170 v22 a7 7 0 1 0 8 0 v-22 a4 4 0 0 0 -8 0z"/>
    <circle class="thermo-bulb" cx="66" cy="198" r="4"/>
    <text id="t_out" class="lbl" x="66" y="232" text-anchor="middle">—</text>
    <g id="arrows">${arrows}</g>
  </g>

  <g id="unit" class="clickable" data-e="power">
    <rect x="95" y="200" width="170" height="170" rx="16" fill="url(#gUnit)" stroke="#5d6775" stroke-width="2"/>
    <rect x="101" y="204" width="158" height="6" rx="3" fill="#ffffff" opacity=".08"/>
    <circle cx="166" cy="285" r="64" fill="url(#gFan)" stroke="#5d6775" stroke-width="2"/>
    <circle id="fanring" cx="166" cy="285" r="64" fill="none" stroke-width="3"/>
    <g transform="translate(166 285)">
      <g id="fan" class="fan">
        <circle r="58" fill="transparent"/>
        ${blades}
        <circle r="11" class="hub"/>
      </g>
    </g>
    <rect x="236" y="214" width="24" height="142" rx="5" fill="#1f242b" stroke="#5d6775" stroke-width="1.5"/>
    <g class="grille">${grille}</g>
    <rect x="112" y="370" width="30" height="8" rx="2" fill="#3a414b"/><rect x="218" y="370" width="30" height="8" rx="2" fill="#3a414b"/>
    <rect id="frost" x="95" y="200" width="170" height="170" rx="16" fill="#dff1ff"/>
    <g id="iceg">${ice}</g>
    <text id="t_power" class="lbl" x="180" y="410" text-anchor="middle">—</text>
    <text id="t_fan" class="sub" x="180" y="434" text-anchor="middle"></text>
  </g>

  <!-- ===== Circuit primaire (air / évaporateur) ===== -->
  ${pipe("a_in", "M265 265 H372")}
  ${pipe("a_out", "M372 305 H265")}
  <text id="t_prim" class="sub clickable" data-e="primary_supply" x="318" y="250" text-anchor="middle"></text>

  <!-- ===== Circuit frigorifique ===== -->
  ${pipe("r_suc", "M395 205 V130 H489")}
  ${pipe("r_hot", "M545 130 H640 V205")}
  ${pipe("r_liq", "M640 365 V440 H532")}
  ${pipe("r_exp", "M502 440 H395 V365")}

  <g id="evap" class="hx clickable" data-e="primary_supply">
    <rect x="372" y="205" width="46" height="160" rx="12" fill="url(#gHx)" stroke="#3f8cff" stroke-width="2.5" class="hxr"/>
    ${pipe("c_evap", evapCoil, "coil")}
  </g>
  <g id="cond" class="hx clickable" data-e="secondary_supply">
    <rect x="617" y="205" width="46" height="160" rx="12" fill="url(#gHx)" stroke="#ff6b3d" stroke-width="2.5" class="hxr"/>
    ${pipe("c_cond", condCoil, "coil")}
  </g>

  <g id="comp" class="clickable" data-e="compressor_phase">
    <circle id="compglow" cx="517" cy="130" r="34"/>
    <circle cx="517" cy="130" r="28" fill="#1d2228" stroke="#68727f" stroke-width="2.5" id="compring"/>
    <g id="compbody">
      <rect x="504" y="114" width="26" height="32" rx="8" fill="#3b434e" stroke="#9aa5b1" stroke-width="1.6"/>
      <path d="M504 124 H530 M504 136 H530" stroke="#9aa5b1" stroke-width="1.4"/>
    </g>
  </g>
  <text id="t_cin" class="sub" x="470" y="112" text-anchor="end"></text>
  <text id="t_cout" class="sub" x="566" y="112" text-anchor="start"></text>
  <text id="t_cp" class="sub" x="566" y="90" text-anchor="start"></text>
  <text id="t_mod" class="lbl" x="517" y="194" text-anchor="middle"></text>
  <text id="t_phase" class="sub" x="517" y="216" text-anchor="middle"></text>

  <g id="expv">
    <rect id="expbox" x="502" y="425" width="30" height="30" rx="5" fill="#1d2228" stroke="#68727f" stroke-width="2.2"/>
    <path d="M508 431 L526 449 M526 431 L508 449" stroke="#9aa5b1" stroke-width="2.2" stroke-linecap="round"/>
  </g>
  <text id="t_liq" class="sub" x="517" y="484" text-anchor="middle"></text>
  <g class="xp">${["suc", "dis", "liq", "exp"].map((k) => `
    <g id="tag_${k}" class="tag clickable"><path class="ld"/><circle class="ldot" r="4.5"/><rect class="tb" rx="9"/>
      <text class="tt"></text><text class="tv1"></text><text class="tv2"></text><text class="tv3"></text></g>`).join("")}
  </g>

  <!-- ===== Circuit eau ===== -->
  ${pipe("w_ret", "M740 320 H663")}
  ${pipe("w_tret", "M990 320 H740")}
  ${pipe("w_fret", "M985 600 H740 V320")}
  ${pipe("w_out", "M663 250 H738")}
  ${pipe("w_pv", "M782 250 H836")}
  ${pipe("w_tsup", "M850 236 V195 H990")}
  ${pipe("w_fsup", "M850 264 V540 H985")}

  <text id="t_sec" class="sub clickable" data-e="secondary_supply" x="701" y="285" text-anchor="middle"></text>
  <text id="t_dt" class="sub" x="701" y="350" text-anchor="middle"></text>

  <g id="pump" class="clickable" data-e="circulation_pump">
    <rect x="752" y="219" width="16" height="9" rx="2" fill="#3b434e" stroke="#68727f" stroke-width="1.5"/>
    <circle cx="760" cy="250" r="22" fill="#1d2228" stroke="#68727f" stroke-width="2.5" id="pumpring"/>
    <g transform="translate(760 250)"><g id="imp" class="fan"><circle r="17" fill="transparent"/><circle r="17" fill="none" class="impring"/></g></g>
    <path d="M753 240 L771 250 L753 260 Z" id="pumptri"/>
  </g>
  <text id="t_flow" class="sub clickable" data-e="flow" x="760" y="206" text-anchor="middle"></text>

  <g id="valve">
    <path id="v_top" d="M838 236 H862 L850 250 Z"/>
    <path id="v_bot" d="M838 264 H862 L850 250 Z"/>
    <path id="v_in" d="M836 239 V261 L850 250 Z"/>
    <path d="M850 250 H872" stroke="#68727f" stroke-width="2"/>
    <rect x="872" y="240" width="20" height="20" rx="4" fill="#1d2228" stroke="#68727f" stroke-width="2"/>
    <circle id="v_led" cx="882" cy="250" r="4"/>
  </g>

  <!-- ===== Ballon ECS ===== -->
  <g id="tank" class="clickable" data-e="water_heater">
    <path d="M1055 70 V48" stroke="#5d6775" stroke-width="5"/>
    <rect x="1043" y="12" width="24" height="38" rx="12" fill="#3f8cff" stroke="#8fb8ff" stroke-width="1.5" id="vessel"/>
    <path d="M1120 140 H1180" class="dhwpipe hotp"/><path d="M1168 133 L1178 140 L1168 147" class="dhwarrow hotp"/>
    <path d="M1180 380 H1120" class="dhwpipe coldp"/><path d="M1132 373 L1122 380 L1132 387" class="dhwarrow coldp"/>
    <rect x="990" y="70" width="130" height="350" rx="65" fill="#20252c" stroke="#76808d" stroke-width="4" id="tankshell"/>
    <rect x="998" y="78" width="114" height="334" rx="57" fill="url(#gTank)" id="tankfill"/>
    <g clip-path="url(#cTank)" id="bubbles">${bubbles}</g>
    ${pipe("c_tank", tankCoil, "coil tankcoil")}
    <rect x="998" y="78" width="114" height="334" rx="57" fill="url(#gGloss)" pointer-events="none"/>
    <rect x="1012" y="420" width="16" height="12" rx="2" fill="#3a414b"/><rect x="1082" y="420" width="16" height="12" rx="2" fill="#3a414b"/>
    <circle cx="1120" cy="258" r="5" fill="#e6e9ee"/><path d="M1125 258 H1142" stroke="#9aa3ad" stroke-width="1.5"/>
  </g>
  <text id="t_press" class="sub clickable" data-e="pressure" x="1076" y="37" text-anchor="start"></text>
  <text id="t_dhw" class="big clickable" data-e="dhw_temp" x="1190" y="264" text-anchor="middle">—</text>
  <text id="t_dhwt" class="sub clickable" data-e="dhw_target" x="1190" y="288" text-anchor="middle"></text>
  <text id="t_dhwm" class="sub clickable" data-e="dhw_mode" x="1055" y="454" text-anchor="middle"></text>

  <!-- ===== Plancher chauffant ===== -->
  <g id="floor" class="clickable" data-e="climate">
    <g id="waves">${waves}</g>
    <g id="cflakes">${flakesFloor}</g>
    <rect x="985" y="522" width="165" height="96" rx="14" fill="#1b1f25" stroke="#5d6775" stroke-width="2" id="floorbox"/>
    ${pipe("c_floor", floorCoil, "coil floorcoil")}
  </g>
  <text id="t_sup" class="sub clickable" data-e="supply_temp" x="918" y="530" text-anchor="middle"></text>
  <text id="t_ret" class="sub clickable" data-e="return_temp" x="918" y="626" text-anchor="middle"></text>

  <g id="room" class="clickable" data-e="climate">
    <path class="house" d="M872 400 l10 -9 l10 9 v10 h-20z"/>
    <text id="t_room" class="lbl" x="898" y="408">—</text>
    <text id="t_roomt" class="sub" x="872" y="432"></text>
    <text id="t_prog" class="sub" x="872" y="454"></text>
  </g>
</svg>`;
}

/* ------------------------------------------------------------------------------------------ */
/*  Styles                                                                                     */
/* ------------------------------------------------------------------------------------------ */
const VC_CSS = `
:host{display:block}
ha-card{display:block;overflow:hidden;background:var(--vc-bg,radial-gradient(120% 90% at 30% 0%,#1f232a 0%,#15181c 60%,#121417 100%));
  color:#e6e9ee;border-radius:var(--ha-card-border-radius,16px);border:1px solid rgba(255,255,255,.06);
  font-family:var(--ha-font-family-body,var(--paper-font-body1_-_font-family,Roboto,system-ui,sans-serif))}
.hdr{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 18px 4px;flex-wrap:wrap}
.name{font-size:17px;font-weight:600;letter-spacing:.2px}
.subt{font-size:12.5px;color:#9aa3ad;margin-top:2px}
.chips{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.pill{display:inline-flex;align-items:center;gap:8px;padding:6px 12px 6px 10px;border-radius:999px;font-size:13px;font-weight:600;
  background:color-mix(in srgb,var(--mc,#7d8794) 16%,transparent);color:var(--mc,#7d8794);border:1px solid color-mix(in srgb,var(--mc) 35%,transparent);transition:all .5s}
.pill .dot{width:8px;height:8px;border-radius:50%;background:var(--mc);box-shadow:0 0 0 0 var(--mc)}
.pill.live .dot{animation:ping 1.8s ease-out infinite}
@keyframes ping{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--mc) 70%,transparent)}100%{box-shadow:0 0 0 9px transparent}}
.badge{font-size:11.5px;font-weight:600;padding:4px 9px;border-radius:999px;background:rgba(255,255,255,.06);color:#c9d1da;border:1px solid rgba(255,255,255,.08);display:none}
.badge.show{display:inline-block}
.xbtn{font:600 11.5px inherit;font-family:inherit;padding:4px 10px;border-radius:999px;cursor:pointer;background:transparent;color:#9aa3ad;border:1px dashed rgba(255,255,255,.18);transition:all .2s}
.xbtn:hover{color:#e6e9ee}.xbtn[aria-pressed="true"]{color:#c9b3ff;border:1px solid rgba(201,179,255,.45);background:rgba(201,179,255,.1)}
.xbtn:focus-visible{outline:2px solid #c9b3ff;outline-offset:2px}
.xp{display:none}.expert .xp{display:inline}
.narrow .xp{display:none}
.expert:not(.narrow) #t_cin,.expert:not(.narrow) #t_cout,.expert:not(.narrow) #t_cp,.expert:not(.narrow) #t_liq{display:none}
.tag .tb{fill:rgba(20,22,28,.94);stroke:rgba(201,179,255,.42);stroke-width:1.3}
.tag .ld{stroke:#c9b3ff;stroke-width:1.6;stroke-dasharray:3 3;fill:none;opacity:.8}
.tag .ldot{fill:#16191d;stroke:#c9b3ff;stroke-width:2}
.tag text{stroke-width:0;paint-order:normal}
.tag .tt{fill:#c9b3ff;font-size:11.5px;font-weight:600;letter-spacing:1px}
.tag .tv1,.tag .tv2,.tag .tv3{fill:#e6e9ee;font-size:14.5px}
.tag .dim{fill:#9aa3ad}
.tag.hide{display:none}
.xpanel{display:none;padding:0 14px 14px}.expert .xpanel{display:block}
.xph{font-size:11.5px;color:#c9b3ff;text-transform:uppercase;letter-spacing:.8px;margin:2px 2px 8px;display:flex;align-items:center;gap:8px}
.xph::after{content:"";flex:1;height:1px;background:rgba(201,179,255,.18)}
.xpanel .tiles{padding:0}
.xpanel .ts{white-space:normal;line-height:1.3}
.xpanel .tile{border-color:rgba(201,179,255,.14);background:rgba(201,179,255,.04)}
.tile.hide{display:none}
.st-ok{color:#6fdc8c}.st-warn{color:#ffcf70}.st-bad{color:#ff7a6b}
.badge.warn{color:#ffcf70;border-color:rgba(255,207,112,.3);background:rgba(255,207,112,.08)}
.badge.ice{color:#bfe3ff;border-color:rgba(191,227,255,.3);background:rgba(191,227,255,.08)}
.badge.hot{color:#ff9f80;border-color:rgba(255,120,90,.3);background:rgba(255,120,90,.08)}
.wrap{padding:0 6px}
svg{width:100%;height:auto;display:block}
.lbl{fill:#e6e9ee;font-size:19px;font-weight:500}
.big{fill:#fff;font-size:23px;font-weight:600}
.sub{fill:#9aa3ad;font-size:14.5px}
.narrow .lbl{font-size:calc(10.5px * var(--k,2))}.narrow .big{font-size:calc(12px * var(--k,2))}.narrow .sub{font-size:calc(9.5px * var(--k,2))}
.narrow text{stroke-width:calc(1.6px * var(--k,2))}
.narrow #t_prim,.narrow #t_sec,.narrow #t_dt,.narrow #t_cin,.narrow #t_cout,.narrow #t_cp,.narrow #t_liq,.narrow #t_phase,.narrow #t_fan,
.narrow #t_dhwt,.narrow #t_dhwm,.narrow #t_press,.narrow #t_roomt,.narrow #t_prog,.narrow #room .house{visibility:hidden}
.narrow #t_room{font-size:calc(9.5px * var(--k,2))}
.narrow #room{transform:translate(-26px,34px)}
.narrow #t_dhw{transform:translateX(-4px)}
.narrow #t_out{transform:translate(22px,-36px)}.narrow .thermo,.narrow .thermo-bulb{visibility:hidden}
.narrow .tiles{grid-template-columns:repeat(3,1fr);padding:4px 10px 12px}.narrow .tv{font-size:18px}.narrow .tile{padding:8px 10px}
.vnarrow .tiles{grid-template-columns:repeat(2,1fr)}
text{paint-order:stroke;stroke:#16191d;stroke-width:4px;stroke-linejoin:round;font-variant-numeric:tabular-nums}
.clickable{cursor:pointer}
.clickable:hover{filter:brightness(1.18)}

/* tuyaux */
.pipe path{fill:none;stroke-linecap:round;stroke-linejoin:round}
.pipe .pb{stroke:#0f1215;stroke-width:13}
.pipe .pg{stroke:var(--c,transparent);stroke-width:15;opacity:0;transition:opacity .6s,stroke .6s}
.pipe .pc{stroke:#4a525d;stroke-width:7;transition:stroke .6s}
.pipe .pf{stroke:rgba(255,255,255,.9);stroke-width:3;stroke-dasharray:2 18;opacity:0}
.pipe.on .pc{stroke:var(--c)}
.pipe.on .pg{opacity:.22}
.pipe.on .pf{opacity:1;animation:flow var(--spd,1.3s) linear infinite}
.pipe.rev .pf{animation-direction:reverse}
.coil .pb{stroke-width:8}.coil .pg{stroke-width:10}.coil .pc{stroke-width:4;stroke:var(--ci,#4a525d)}.coil .pf{stroke-width:2;stroke-dasharray:1.5 11}
.coil.on .pf{animation-name:flowc}
@keyframes flow{to{stroke-dashoffset:-20}}
@keyframes flowc{to{stroke-dashoffset:-12.5}}
#c_evap{--ci:#3f7fd6}#c_cond{--ci:#d6603b}#c_tank{--ci:#5b6470}#c_floor{--ci:#5b6470}
#c_tank .pb{stroke:#2b2f36}

/* échangeurs */
.hx .hxr{transition:stroke .6s,filter .6s}
.hx.on .hxr{filter:drop-shadow(0 0 6px var(--hc))}

/* unité ext */
.thermo{fill:none;stroke:#9aa3ad;stroke-width:1.8}.thermo-bulb{fill:var(--oc,#64b5f6)}
.arr path{fill:none;stroke:var(--ac,#64b5f6);stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round}
.arr{opacity:.35}
#arrows.on .arr{animation:air 1.4s ease-in-out infinite;opacity:1}
#arrows.out{transform:scaleX(-1);transform-box:fill-box;transform-origin:center}
@keyframes air{0%{transform:translateX(-8px);opacity:0}35%{opacity:1}100%{transform:translateX(10px);opacity:0}}
.fan{transform-box:fill-box;transform-origin:center}
#fan path{fill:#59636f;transition:fill .6s}
#fan .hub{fill:#7b8693;transition:fill .6s}
#fan.on{animation:spin var(--fspd,1.4s) linear infinite}
#fan.on path{fill:var(--fc,#6fbf73)}
#fan.on .hub{fill:#e8f5e9}
#fanring{stroke:var(--fc,transparent);opacity:0;transition:opacity .6s}
#unit.on #fanring{opacity:.55}
@keyframes spin{to{transform:rotate(360deg)}}
.grille line{stroke:#5d6775;stroke-width:2}
#frost,#iceg{opacity:0;transition:opacity .8s}
#unit.defrost #frost{opacity:.18}
#unit.defrost #iceg{opacity:1}
.ice{fill:none;stroke:#e8f6ff;stroke-width:2;stroke-linecap:round}
#unit.defrost .ice{animation:twinkle 2.4s ease-in-out infinite}
@keyframes twinkle{0%,100%{opacity:.35}50%{opacity:1}}

/* compresseur */
#compglow{fill:var(--cc,transparent);opacity:0;transform-box:fill-box;transform-origin:center}
#comp.on #compglow{animation:pulse 1.6s ease-in-out infinite}
#comp.on #compring{stroke:var(--cc)}
#comp.on #compbody{animation:vib .18s linear infinite}
@keyframes pulse{0%,100%{opacity:.12;transform:scale(.92)}50%{opacity:.38;transform:scale(1.12)}}
@keyframes vib{0%,100%{transform:translate(0,0)}25%{transform:translate(.7px,-.5px)}75%{transform:translate(-.7px,.5px)}}
#expv.on #expbox{stroke:var(--xc,#ffad42)}

/* pompe & vanne */
#pumptri{fill:#9aa5b1;transition:fill .6s}
#pump.on #pumptri{fill:#fff}
#pump.on #pumpring{stroke:var(--wc)}
.impring{stroke:var(--wc,#68727f);stroke-width:2.5;stroke-dasharray:6 7;opacity:0}
#pump.on .impring{opacity:.9}
#imp.on{animation:spin var(--pspd,1s) linear infinite}
#valve path[id]{fill:#3b434e;stroke:#68727f;stroke-width:1.5;transition:fill .5s,stroke .5s}
#valve.top #v_top,#valve.top #v_in,#valve.bot #v_bot,#valve.bot #v_in{fill:var(--wc);stroke:var(--wc)}
#v_led{fill:#4a525d}#valve.top #v_led,#valve.bot #v_led{fill:var(--wc)}

/* ballon */
#tankshell{transition:stroke .6s,filter .6s}
#tank.charging #tankshell{stroke:#ff8a65;filter:drop-shadow(0 0 10px rgba(255,90,60,.55))}
#tankfill{opacity:.92}
.bub{fill:#fff;opacity:0}
#tank.charging.live .bub{animation:bub 2.8s ease-in infinite}
@keyframes bub{0%{transform:translateY(0);opacity:0}15%{opacity:.7}100%{transform:translateY(-215px);opacity:0}}
.dhwpipe{fill:none;stroke-width:6;stroke-linecap:round}.dhwarrow{fill:none;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
.hotp{stroke:#ff5b4a}.coldp{stroke:#4a8dff}
#vessel{transition:fill .5s}

/* plancher */
.house{fill:none;stroke:#9aa3ad;stroke-width:1.8;stroke-linejoin:round}
#floorbox{transition:stroke .6s,filter .6s}
#floor.on #floorbox{stroke:var(--flc);filter:drop-shadow(0 0 8px color-mix(in srgb,var(--flc) 55%,transparent))}
.wave{fill:none;stroke:var(--wvc,#ff8a3d);stroke-width:3;stroke-linecap:round;opacity:0}
#floor.heat .wave{animation:rise 2.4s ease-out infinite}
#floor.cool .wave{animation:sink 2.4s ease-in infinite}
@keyframes rise{0%{transform:translateY(0);opacity:0}25%{opacity:.85}100%{transform:translateY(-44px);opacity:0}}
@keyframes sink{0%{transform:translateY(-34px);opacity:0}70%{opacity:.85}100%{transform:translateY(0);opacity:0}}
.cf{fill:none;stroke:#bfefff;stroke-width:1.8;stroke-linecap:round;opacity:0}
#floor.cool .cf{animation:fall 3s linear infinite}
@keyframes fall{0%{transform:translateY(-6px);opacity:0}30%{opacity:.9}100%{transform:translateY(26px);opacity:0}}

/* tuiles */
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:8px;padding:4px 14px 14px}
.tile{background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.06);border-radius:12px;padding:10px 12px;cursor:pointer;transition:background .2s;min-width:0}
.tile:hover{background:rgba(255,255,255,.07)}
.tl{font-size:11.5px;color:#9aa3ad;text-transform:uppercase;letter-spacing:.6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tv{font-size:21px;font-weight:600;margin-top:3px;font-variant-numeric:tabular-nums;white-space:nowrap}
.tv small{font-size:12.5px;font-weight:500;color:#9aa3ad;margin-left:2px}
.ts{font-size:11.5px;color:#7f8994;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cop-bar{height:4px;border-radius:2px;background:rgba(255,255,255,.08);margin-top:6px;overflow:hidden}
.cop-bar i{display:block;height:100%;width:0;border-radius:2px;background:linear-gradient(90deg,#ff6b3d,#ffd54f,#6fdc8c);transition:width .8s}
@media (prefers-reduced-motion: reduce){*{animation-duration:0s!important;animation-iteration-count:1!important}}
`;

/* ------------------------------------------------------------------------------------------ */
/*  Carte                                                                                      */
/* ------------------------------------------------------------------------------------------ */
class VitocalCard extends HTMLElement {
  static getStubConfig() { return {}; }

  setConfig(config) {
    this._config = Object.assign(
      { title: "Pompe à chaleur", dhw_threshold: 40, max_power: 4500, show_header: true, show_stats: true, entities: {} },
      config || {}
    );
    this._map = null;
    this._dhwLatch = false;
    if (this.shadowRoot) this._applyLayout();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (!this.shadowRoot) this._build();
    if (first || hass.entities !== this._entsRef) { this._map = null; this._entsRef = hass.entities; }
    this._update();
  }

  getCardSize() { return 9; }
  getGridOptions() { return { columns: 12, min_columns: 6 }; }

  /* ---------- construction ---------- */
  _build() {
    const root = this.attachShadow({ mode: "open" });
    root.innerHTML = `
      <style>${VC_CSS}</style>
      <ha-card>
        <div class="hdr" id="hdr">
          <div><div class="name" id="h_name"></div><div class="subt" id="h_sub"></div></div>
          <div class="chips">
            <span class="badge ice" id="b_frost">Hors-gel</span>
            <span class="badge warn" id="b_cond">Anti-condensation</span>
            <span class="badge hot" id="b_otc">Charge unique ECS</span>
            <button class="xbtn" id="b_xp" aria-pressed="false" title="Afficher les données du circuit frigorifique">Expert</button>
            <span class="pill" id="h_mode"><span class="dot"></span><span id="h_mode_t">—</span></span>
          </div>
        </div>
        <div class="wrap">${buildSVG()}</div>
        <div class="tiles" id="tiles">
          <div class="tile" data-e="power"><div class="tl">Électrique</div><div class="tv" id="k_pow">—</div><div class="ts" id="k_pow_s">Onduleur</div></div>
          <div class="tile" data-e="thermal_power"><div class="tl">Thermique</div><div class="tv" id="k_th">—</div><div class="ts" id="k_th_s"></div></div>
          <div class="tile" data-e="cop"><div class="tl">COP instantané</div><div class="tv" id="k_cop">—</div><div class="cop-bar"><i id="k_cop_b"></i></div></div>
          <div class="tile" data-e="spf_total"><div class="tl">SCOP</div><div class="tv" id="k_spf">—</div><div class="ts" id="k_spf_s"></div></div>
          <div class="tile" data-e="energy_today"><div class="tl">Aujourd'hui</div><div class="tv" id="k_en">—</div><div class="ts" id="k_en_s"></div></div>
          <div class="tile" data-e="compressor_hours"><div class="tl">Compresseur</div><div class="tv" id="k_comp">—</div><div class="ts" id="k_comp_s"></div></div>
        </div>
        <div class="xpanel">
          <div class="xph" id="x_head">Circuit frigorifique</div>
          <div class="tiles">
            <div class="tile" data-e="overheat" id="x_sh_w"><div class="tl">Surchauffe</div><div class="tv" id="x_sh">—</div><div class="ts" id="x_sh_s"></div></div>
            <div class="tile" data-e="subcooling" id="x_sc_w"><div class="tl">Sous-refroid.</div><div class="tv" id="x_sc">—</div><div class="ts" id="x_sc_s"></div></div>
            <div class="tile" data-e="compressor_inlet_pressure" id="x_te_w"><div class="tl">T. évaporation</div><div class="tv" id="x_te">—</div><div class="ts" id="x_te_s"></div></div>
            <div class="tile" data-e="compressor_outlet_pressure" id="x_tc_w"><div class="tl">T. condensation</div><div class="tv" id="x_tc">—</div><div class="ts" id="x_tc_s"></div></div>
            <div class="tile" data-e="compressor_outlet_temp" id="x_dsh_w"><div class="tl">Surch. refoul.</div><div class="tv" id="x_dsh">—</div><div class="ts" id="x_dsh_s"></div></div>
            <div class="tile" data-e="compressor_outlet_pressure" id="x_lift_w"><div class="tl">Écart cond./évap.</div><div class="tv" id="x_lift">—</div><div class="ts" id="x_lift_s"></div></div>
          </div>
        </div>
      </ha-card>`;
    const xbtn = root.getElementById("b_xp");
    let stored = null;
    try { stored = localStorage.getItem("vitocal-card-expert"); } catch (e) { /* stockage indisponible */ }
    this._expert = stored != null ? stored === "1" : !!this._config.expert_mode;
    xbtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      this._expert = !this._expert;
      try { localStorage.setItem("vitocal-card-expert", this._expert ? "1" : "0"); } catch (e) { /* ignore */ }
      this._applyLayout(); this._update();
    });
    root.addEventListener("click", (ev) => {
      const el = ev.composedPath().find((n) => n.dataset && n.dataset.e);
      if (!el) return;
      const id = this._eid(el.dataset.e);
      if (!id) return;
      this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: id }, bubbles: true, composed: true }));
    });
    this._applyLayout();
    const card = root.querySelector("ha-card");
    if (window.ResizeObserver) {
      this._ro = new ResizeObserver((ent) => {
        const w = ent[0].contentRect.width;
        const narrow = w > 0 && w < 640;
        card.classList.toggle("narrow", narrow);
        card.classList.toggle("vnarrow", w > 0 && w < 360);
        card.style.setProperty("--k", (1240 / Math.max(w - 12, 200)).toFixed(3));
        if (narrow !== this._narrow) { this._narrow = narrow; this._update(); }
      });
      this._ro.observe(card);
    }
  }

  _applyLayout() {
    const r = this.shadowRoot;
    r.getElementById("hdr").style.display = this._config.show_header === false ? "none" : "";
    r.getElementById("tiles").style.display = this._config.show_stats === false ? "none" : "";
    r.getElementById("h_name").textContent = this._config.title || "";
    const xb = r.getElementById("b_xp");
    if (xb) {
      xb.style.display = this._config.show_expert_toggle === false ? "none" : "";
      if (this._config.show_expert_toggle === false) this._expert = !!this._config.expert_mode;
      xb.setAttribute("aria-pressed", this._expert ? "true" : "false");
      r.querySelector("ha-card").classList.toggle("expert", !!this._expert);
    }
  }

  /* ---------- résolution des entités ---------- */
  _resolveAll() {
    const hass = this._hass, cfg = this._config.entities || {}, map = {};
    let disc = {};
    if (hass.entities) {
      const devFilter = this._config.device_id;
      for (const [eid, e] of Object.entries(hass.entities)) {
        if (e.platform !== "vicare") continue;
        if (devFilter && e.device_id !== devFilter) continue;
        const dom = eid.split(".")[0];
        if (dom === "climate" || dom === "water_heater") { (disc[dom] = disc[dom] || []).push(eid); continue; }
        if (e.translation_key) (disc[dom + ":" + e.translation_key] = disc[dom + ":" + e.translation_key] || []).push(eid);
      }
    }
    const exists = (id) => id && hass.states[id] !== undefined;
    const keys = new Set([...Object.keys(VC_DEFAULTS), ...Object.keys(cfg)]);
    for (const k of keys) {
      if (k in cfg) { map[k] = cfg[k] || null; continue; }           // surcharge explicite (null/false = masqué)
      if (exists(VC_DEFAULTS[k])) { map[k] = VC_DEFAULTS[k]; continue; }
      const d = VC_DISCOVERY[k];
      if (d) {
        let found = null;
        if (!d[1]) found = (disc[d[0]] || []).find(exists);
        else for (const tk of d[1]) { found = (disc[d[0] + ":" + tk] || []).find(exists); if (found) break; }
        map[k] = found || null;
      } else map[k] = null;
    }
    this._map = map;
  }
  _eid(k) { if (!this._map) this._resolveAll(); return this._map[k] || null; }
  _st(k) { const id = this._eid(k); return id ? this._hass.states[id] : undefined; }
  _s(k) { const s = this._st(k); return s && s.state !== "unavailable" && s.state !== "unknown" ? s.state : null; }
  _n(k) { const v = parseFloat(this._s(k)); return isNaN(v) ? null : v; }
  _on(k) { return this._s(k) === "on"; }
  _unit(k) { const s = this._st(k); return (s && s.attributes.unit_of_measurement) || ""; }

  _f(v, d = 1) {
    if (v == null || isNaN(v)) return null;
    const lang = (this._hass.locale && this._hass.locale.language) || this._hass.language || "fr";
    const key = lang + d;
    this._fmts = this._fmts || {};
    if (!this._fmts[key]) this._fmts[key] = new Intl.NumberFormat(lang, { minimumFractionDigits: d, maximumFractionDigits: d });
    return this._fmts[key].format(v);
  }
  _deg() { return this._narrow ? "°" : " °C"; }
  _T(k, d = 1) { const v = this._n(k); return v == null ? null : `${this._f(v, d)}${this._deg()}`; }

  /* ---------- helpers DOM ---------- */
  _$(id) { return this.shadowRoot.getElementById(id); }
  _txt(id, t) { const el = this._$(id); if (!el) return; if (t == null || t === "") { el.style.display = "none"; } else { el.style.display = ""; if (el.textContent !== t) el.textContent = t; } }
  _html(id, h) { const el = this._$(id); if (el && el.innerHTML !== h) el.innerHTML = h; }
  _cls(id, cls, on) { const el = this._$(id); if (el) el.classList.toggle(cls, !!on); }
  _var(id, name, val) { const el = this._$(id); if (el) el.style.setProperty(name, val); }
  _pipe(id, on, color, rev = false, spd) {
    const el = this._$(id); if (!el) return;
    el.classList.toggle("on", !!on); el.classList.toggle("rev", !!rev);
    if (color) el.style.setProperty("--c", color);
    if (spd) el.style.setProperty("--spd", spd);
  }

  /* ---------- état calculé (partagé grande carte / mini) ---------- */
  _computeState() {
    const cfg = this._config;
    const phase = (this._s("compressor_phase") || "").toLowerCase();
    let power = this._n("power");
    if (power == null) { const cpw = this._n("compressor_power"); if (cpw != null) power = cpw * 1000; }
    const climate = this._st("climate");
    const ca = (climate && climate.attributes) || {};
    const hvacAction = ca.hvac_action, vMode = ca.active_vicare_mode, prog = ca.active_vicare_program;
    const flow = this._n("flow");
    const sup = this._n("supply_temp"), ret = this._n("return_temp");
    const mod = this._n("compressor_modulation");

    const defrostActive = phase === "defrost";
    const defrostPassive = phase === "passive_defrost";
    const defrostPrep = phase === "preparing_defrost";
    const defrost = defrostActive || defrostPassive || defrostPrep;

    const idlePhases = ["off", "ready", "pause", "passive_defrost", "preparing", "preparing_defrost"];
    const compOn = this._on("compressor") || ["heating", "cooling", "defrost"].includes(phase) ||
      (power != null && power > 150 && !idlePhases.includes(phase));

    const cooling = !defrost && (phase === "cooling" || hvacAction === "cooling" ||
      (compOn && phase !== "heating" && (vMode === "cooling" || (climate && climate.state === "cool"))));

    const pumpOn = this._on("circulation_pump") || (flow != null && flow > 0.02) || this._on("dhw_charging") ||
      compOn || phase === "preparing" || defrostActive;

    // --- détection production ECS (ViCare n'expose pas la vanne 3 voies) ---
    let dhw = false;
    if (this._eid("dhw_active") && this._st("dhw_active")) dhw = this._on("dhw_active");
    else if (this._eid("dhw_charging") && this._st("dhw_charging")) dhw = this._on("dhw_charging");
    else {
      const thr = Number(cfg.dhw_threshold) || 40;
      if (sup != null) this._dhwLatch = this._dhwLatch ? sup >= thr - 3 : sup >= thr;
      dhw = (this._on("one_time_charge") && (compOn || pumpOn)) || this._dhwLatch;
    }
    dhw = dhw && !cooling && !defrost && (compOn || pumpOn);

    const climateOff = climate && climate.state === "off";
    let mode;
    if (defrost) mode = "defrost";
    else if (compOn) mode = cooling ? "cooling" : dhw ? "dhw" : "heating";
    else if (pumpOn) mode = dhw ? "dhw" : "circulation";
    else mode = climateOff && this._s("water_heater") === "off" ? "off" : "standby";

    // --- couleurs eau ---
    const target = dhw ? "tank" : "floor";
    let wSup, wRet;
    if (defrost) { wSup = C.defSup; wRet = C.defRet; }
    else if (!compOn) { wSup = C.neuSup; wRet = C.neuRet; }
    else if (cooling) { wSup = C.coolSup; wRet = C.coolRet; }
    else if (dhw) { wSup = C.tankSup; wRet = C.tankRet; }
    else { wSup = C.floorSup; wRet = C.floorRet; }

    const wSpd = flow != null && flow > 0 ? `${clamp(2.4 - flow * 0.9, 0.55, 2.4).toFixed(2)}s` : compOn ? "1.2s" : "2s";

    let modeLabel = VC_MODES[mode].label;
    if (mode === "defrost") modeLabel = VC_PHASES[phase] || modeLabel;
    if (mode === "circulation" && phase === "preparing") modeLabel = "Préparation";
    if (mode === "dhw" && !compOn) modeLabel = "ECS · circulation";
    let ratio = mod != null ? mod / 100 : power != null ? power / (Number(cfg.max_power) || 4500) : 0.5;
    ratio = clamp(ratio, 0.05, 1);
    const fanOn = (compOn && !defrostActive) || defrostPassive;
    let th = this._n("thermal_power"), thCalc = false;
    if (th != null && this._unit("thermal_power") === "W") th = th / 1000;
    if ((th == null || th <= 0) && compOn && flow != null && flow > 0 && sup != null && ret != null) { th = flow * 1.163 * Math.abs(sup - ret); thCalc = true; }
    let cop = null;
    if (power != null && power > 100 && th != null && th > 0) cop = clamp((th * 1000) / power, 0, 9.9);
    else { const c = this._n("cop"); if (c != null && c > 0) cop = c; }
    return { phase, power, climate, ca, hvacAction, vMode, prog, flow, sup, ret, mod, defrostActive, defrostPassive, defrostPrep, defrost,
      compOn, cooling, pumpOn, dhw, mode, modeLabel, target, wSup, wRet, wSpd, ratio, fanOn, th, thCalc, cop };
  }

  /* ---------- mise à jour ---------- */
  _update() {
    if (!this._hass || !this.shadowRoot) return;
    if (!this._map) this._resolveAll();
    const cfg = this._config;
    const S = this._computeState();
    const { phase, climate, ca, hvacAction, vMode, prog, flow, sup, ret, mod, defrostActive, defrostPassive, defrostPrep, defrost,
      compOn, cooling, pumpOn, dhw, mode, target, wSup, wRet, wSpd } = S;
    let power = S.power;

    // --- en-tête ---
    const m = VC_MODES[mode];
    const pill = this._$("h_mode");
    pill.style.setProperty("--mc", m.color);
    pill.classList.toggle("live", mode !== "standby" && mode !== "off");
    let modeLabel = m.label;
    if (mode === "defrost") modeLabel = VC_PHASES[phase] || m.label;
    if (mode === "circulation" && phase === "preparing") modeLabel = "Préparation";
    if (mode === "dhw" && !compOn) modeLabel = "ECS · circulation";
    this._txt("h_mode_t", modeLabel);
    const progTxt = prog ? (VC_PROGRAMS[prog] || prog) : null;
    const tgt = ca.temperature;
    const subParts = [];
    if (vMode) subParts.push({ heating: "Mode chauffage", cooling: "Mode froid", heatingCooling: "Chauffage + froid", standby: "Veille" }[vMode] || vMode);
    if (progTxt) subParts.push(progTxt);
    this._txt("h_sub", subParts.join(" · "));
    this._cls("b_frost", "show", this._on("frost_protection"));
    this._cls("b_cond", "show", this._on("condensation_protection") && (cooling || vMode === "cooling" || vMode === "heatingCooling"));
    this._cls("b_otc", "show", this._on("one_time_charge"));

    // --- extérieur & ventilateur ---
    const tOut = this._n("outside_temp");
    this._txt("t_out", this._T("outside_temp"));
    this._var("air", "--oc", tOut != null && tOut < 3 ? "#9fd4ff" : tOut != null && tOut > 25 ? "#ff8a3d" : "#64b5f6");
    const fanOn = (compOn && !defrostActive) || defrostPassive;
    const airCol = defrostPassive ? C.airNeutral : cooling ? C.airWarm : C.airCold;
    const arrows = this._$("arrows");
    arrows.classList.toggle("on", fanOn);
    arrows.classList.toggle("out", cooling);
    arrows.style.setProperty("--ac", fanOn ? airCol : "#4f5b68");
    let ratio = mod != null ? mod / 100 : power != null ? power / (Number(cfg.max_power) || 4500) : 0.5;
    ratio = clamp(ratio, 0.05, 1);
    const fan = this._$("fan");
    fan.classList.toggle("on", fanOn);
    fan.style.setProperty("--fspd", `${defrostPassive ? 1.8 : (2.4 - 1.9 * ratio).toFixed(2)}s`);
    const fanCol = defrostPassive ? "#bfe3ff" : cooling ? "#ff9f6b" : "#6fdc8c";
    const unit = this._$("unit");
    unit.style.setProperty("--fc", fanCol);
    unit.classList.toggle("on", fanOn);
    unit.classList.toggle("defrost", defrost);
    if (power == null) { const cp = this._n("compressor_power"); if (cp != null) power = cp * 1000; }
    this._txt("t_power", power != null ? `${this._f(power, 0)}${this._narrow ? "" : " "}W` : null);
    this._txt("t_fan", mod != null ? `Modulation ${this._f(mod, 0)} %` : fanOn ? "Ventilateur actif" : "Ventilateur arrêté");

    // --- circuit primaire ---
    this._pipe("a_in", fanOn, airCol, false, `${(1.9 - 1.2 * ratio).toFixed(2)}s`);
    this._pipe("a_out", fanOn, airCol, false, `${(1.9 - 1.2 * ratio).toFixed(2)}s`);
    this._txt("t_prim", this._T("primary_supply"));

    // --- circuit frigorifique ---
    const rev = cooling || defrostActive;
    const rOn = compOn;
    const rSpd = `${(1.5 - 0.9 * ratio).toFixed(2)}s`;
    this._pipe("r_suc", rOn, rev ? C.hot : C.suction, rev, rSpd);
    this._pipe("r_hot", rOn, rev ? C.suction : C.hot, rev, rSpd);
    this._pipe("r_liq", rOn, rev ? C.exp : C.liquid, rev, rSpd);
    this._pipe("r_exp", rOn, rev ? C.liquid : C.exp, rev, rSpd);
    const evapCol = rev ? C.hot : C.exp, condCol = rev ? C.exp : C.hot;
    this._pipe("c_evap", rOn, evapCol, !rev, rSpd);
    this._pipe("c_cond", rOn, condCol, rev, rSpd);
    this._var("c_evap", "--ci", rev && rOn ? "#d6603b" : "#3f7fd6");
    this._var("c_cond", "--ci", rev && rOn ? "#3f7fd6" : "#d6603b");
    const evap = this._$("evap"), cond = this._$("cond");
    evap.classList.toggle("on", rOn); cond.classList.toggle("on", rOn);
    evap.style.setProperty("--hc", evapCol); cond.style.setProperty("--hc", condCol);
    evap.querySelector(".hxr").setAttribute("stroke", rOn ? evapCol : "#3f7fd6");
    cond.querySelector(".hxr").setAttribute("stroke", rOn ? condCol : "#d6603b");

    const comp = this._$("comp");
    comp.classList.toggle("on", compOn);
    comp.style.setProperty("--cc", cooling ? C.coolSup : defrost ? "#cfe8ff" : dhw ? C.tankSup : "#6fdc8c");
    this._cls("expv", "on", compOn);
    this._var("expv", "--xc", rev ? C.hot : C.liquid);

    this._txt("t_cin", this._T("compressor_inlet_temp"));
    this._txt("t_cout", this._T("compressor_outlet_temp"));
    const cp = this._n("compressor_outlet_pressure");
    this._txt("t_cp", cp != null ? `${this._f(cp, 2)} bar` : null);
    this._txt("t_mod", mod != null ? `${this._f(mod, 0)} %` : compOn && power != null ? `≈${this._f(clamp(ratio * 100, 0, 100), 0)} %` : null);
    this._txt("t_phase", phase ? (VC_PHASES[phase] || phase) : null);
    const xp = !!this._expert;
    this._txt("t_liq", this._T("liquid_temp"));

    // --- circuit eau ---
    const wOn = pumpOn;
    const toTank = target === "tank";
    this._pipe("w_out", wOn, wSup, false, wSpd);
    this._pipe("w_pv", wOn, wSup, false, wSpd);
    this._pipe("w_tsup", wOn && toTank, wSup, false, wSpd);
    this._pipe("w_fsup", wOn && !toTank, wSup, false, wSpd);
    this._pipe("w_tret", wOn && toTank, wRet, false, wSpd);
    this._pipe("w_fret", wOn && !toTank, wRet, false, wSpd);
    this._pipe("w_ret", wOn, wRet, false, wSpd);
    this._pipe("c_tank", wOn && toTank, wSup, false, wSpd);
    this._pipe("c_floor", wOn && !toTank, wSup, false, wSpd);
    this._var("c_floor", "--ci", "#5b6470");

    const pump = this._$("pump");
    pump.classList.toggle("on", wOn);
    pump.style.setProperty("--wc", wSup);
    const rot = this._n("pump_rotation");
    const imp = this._$("imp");
    imp.classList.toggle("on", wOn);
    imp.style.setProperty("--pspd", rot != null ? `${clamp(2.2 - rot / 55, 0.35, 2.2).toFixed(2)}s` : flow ? `${clamp(1.6 - flow * 0.6, 0.4, 1.6).toFixed(2)}s` : "1s");
    const fu = this._unit("flow") || "m³/h";
    const flowTxt = flow != null ? `${this._f(flow, flow < 10 ? 2 : 0)} ${fu}` : null;
    this._txt("t_flow", rot != null && flowTxt ? `${flowTxt} · ${this._f(rot, 0)} %` : flowTxt);

    const valve = this._$("valve");
    valve.classList.toggle("top", wOn && toTank);
    valve.classList.toggle("bot", wOn && !toTank);
    valve.style.setProperty("--wc", wSup);

    this._txt("t_sec", this._T("secondary_supply"));
    this._txt("t_dt", sup != null && ret != null && wOn ? `ΔT ${this._f(Math.abs(sup - ret), 1)} K` : null);

    // --- ballon ---
    const tDhw = this._n("dhw_temp");
    const tTgt = this._n("dhw_target") ?? (this._st("water_heater") ? parseFloat(this._st("water_heater").attributes.temperature) : null);
    this._txt("t_dhw", tDhw != null ? `${this._f(tDhw, 1)}${this._deg()}` : "—");
    this._txt("t_dhwt", tTgt != null && !isNaN(tTgt) ? `cible ${this._f(tTgt, 0)} °C` : null);
    const dm = this._s("dhw_mode");
    this._txt("t_dhwm", dm ? `ECS · ${VC_DHW_MODES[dm] || dm}` : null);
    const hot = tempColor(tDhw);
    const frac = tDhw != null ? clamp((tDhw - 25) / ((tTgt || 55) - 25), 0, 1) : 0.5;
    this._$("ts1").setAttribute("stop-color", hot);
    this._$("ts2").setAttribute("stop-color", hot);
    this._$("ts2").setAttribute("offset", (0.12 + 0.42 * frac).toFixed(2));
    this._$("ts3").setAttribute("offset", (0.42 + 0.4 * frac).toFixed(2));
    this._$("ts3").setAttribute("stop-color", lerpColor("#9a5cff", hot, 0.25));
    const tank = this._$("tank");
    tank.classList.toggle("charging", wOn && toTank);
    tank.classList.toggle("live", compOn);
    const pr = this._n("pressure");
    this._txt("t_press", pr != null ? `${this._f(pr, 1)} bar` : null);
    this._$("vessel").setAttribute("fill", pr != null && (pr < 0.8 || pr > 2.5) ? "#ff9f43" : "#3f8cff");

    // --- plancher ---
    const floor = this._$("floor");
    const fOn = wOn && !toTank;
    floor.classList.toggle("on", fOn);
    floor.classList.toggle("heat", fOn && compOn && !cooling && !defrost);
    floor.classList.toggle("cool", fOn && compOn && cooling);
    floor.style.setProperty("--flc", wSup);
    floor.style.setProperty("--wvc", cooling ? "#7fe3ff" : "#ff9a4d");
    this._txt("t_sup", sup != null ? `${this._f(sup, 1)}${this._deg()}` : null);
    this._txt("t_ret", ret != null ? `${this._f(ret, 1)}${this._deg()}` : null);

    const room = this._n("room_temp") ?? (ca.current_temperature != null ? Number(ca.current_temperature) : null);
    this._txt("t_room", room != null ? `${this._f(room, 1)}${this._deg()}` : "—");
    this._txt("t_roomt", tgt != null ? `Consigne ${this._f(Number(tgt), tgt % 1 ? 1 : 0)} °C` : null);
    this._txt("t_prog", progTxt);

    // --- tuiles ---
    if (this._config.show_stats !== false) {
      this._html("k_pow", power != null ? `${this._f(power, 0)}<small>W</small>` : "—");
            this._txt("k_pow_s", compOn ? (VC_PHASES[phase] || "Compresseur actif") : "Compresseur arrêté");

      let th = this._n("thermal_power"), thCalc = false;
      if (th != null) { const u = this._unit("thermal_power"); if (u === "W") th = th / 1000; }
      if ((th == null || th <= 0) && compOn && flow != null && flow > 0 && sup != null && ret != null) { th = flow * 1.163 * Math.abs(sup - ret); thCalc = true; }
      this._html("k_th", th != null ? `${thCalc ? "≈" : ""}${this._f(th, 2)}<small>kW</small>` : "—");
      this._txt("k_th_s", thCalc ? "débit × ΔT" : mode === "dhw" ? "vers ballon" : mode === "cooling" ? "froid plancher" : "vers plancher");

      let cop = null;
      if (power != null && power > 100 && th != null && th > 0) cop = clamp((th * 1000) / power, 0, 9.9);
      else { const c = this._n("cop"); if (c != null && c > 0) cop = c; }
      this._html("k_cop", cop != null ? this._f(cop, 1) : `—`);
      this._$("k_cop_b").style.width = cop != null ? `${clamp(cop / 6, 0, 1) * 100}%` : "0%";

      const spf = this._n("spf_total"), sh = this._n("spf_heating"), sd = this._n("spf_dhw");
      this._html("k_spf", spf != null ? this._f(spf, 1) : "—");
      this._txt("k_spf_s", [sh != null ? `Ch ${this._f(sh, 1)}` : null, sd != null ? `ECS ${this._f(sd, 1)}` : null].filter(Boolean).join(" · "));

      const kwh = this._n("energy_today");
      const eh = this._n("energy_heating_today"), ed = this._n("energy_dhw_today"), ec = this._n("energy_cooling_today");
      this._html("k_en", kwh != null ? `${this._f(kwh, 1)}<small>kWh</small>` : "—");
      this._txt("k_en_s", [eh != null ? `Ch ${this._f(eh, 1)}` : null, ed != null ? `ECS ${this._f(ed, 1)}` : null, ec ? `Froid ${this._f(ec, 1)}` : null].filter(Boolean).join(" · "));

      const hrs = this._n("compressor_hours"), starts = this._n("compressor_starts");
      this._html("k_comp", hrs != null ? `${this._f(hrs, 0)}<small>h</small>` : "—");
      this._txt("k_comp_s", starts != null ? `${this._f(starts, 0)} dém.${hrs && starts ? ` · ${this._f(hrs / starts, 1)} h/dém.` : ""}` : "");
    }
    if (xp) this._updateExpert(compOn, cooling || defrostActive);
  }

  /* ---------- calculs frigorifiques (R290 par défaut) ---------- */
  _refrig() {
    const cfg = this._config;
    const fluid = String(cfg.refrigerant || "R290").toUpperCase();
    const table = VC_REFRIGERANTS[fluid] || VC_REFRIGERANTS.R290;
    const off = cfg.pressure_type === "relative" ? 1.013 : 0; // capteurs en bar relatif -> +1 atm
    const hp = this._n("compressor_outlet_pressure"), bp = this._n("compressor_inlet_pressure");
    const tSucM = this._n("compressor_inlet_temp"), tDis = this._n("compressor_outlet_temp");
    const tLiq = this._n("liquid_temp"), tEl = this._n("evaporator_liquid_temp");
    const shS = this._n("overheat"), scS = this._n("subcooling");
    const R = { fluid, hp, bp, tDis, tLiq, tEl, shS, scS };
    // évaporation : depuis BP, sinon température liquide évaporateur (mélange diphasique après détente)
    if (bp != null) { R.tEvap = satT(table, bp + off); R.tEvapSrc = "bp"; }
    else if (tEl != null) { R.tEvap = tEl; R.tEvapSrc = "liq"; }
    R.bpCalc = bp == null && R.tEvap != null ? satP(table, R.tEvap) - off : null;
    // condensation : depuis HP, sinon liquide condenseur + sous-refroidissement ViCare
    if (hp != null) { R.tCond = satT(table, hp + off); R.tCondSrc = "hp"; }
    else if (tLiq != null && scS != null) { R.tCond = tLiq + scS; R.tCondSrc = "sc"; }
    R.hpCalc = hp == null && R.tCond != null ? satP(table, R.tCond) - off : null;
    // aspiration
    R.tSuc = tSucM != null ? tSucM : R.tEvap != null && shS != null ? R.tEvap + shS : null;
    R.tSucCalc = tSucM == null && R.tSuc != null;
    R.shCalc = tSucM != null && R.tEvap != null ? tSucM - R.tEvap : null;
    R.sh = shS != null ? shS : R.shCalc;
    R.scCalc = R.tCond != null && R.tCondSrc === "hp" && tLiq != null ? R.tCond - tLiq : null;
    R.sc = scS != null ? scS : R.scCalc;
    R.dsh = tDis != null && R.tCond != null ? tDis - R.tCond : null;
    R.lift = R.tCond != null && R.tEvap != null ? R.tCond - R.tEvap : null;
    const hA = hp != null ? hp + off : R.hpCalc != null ? R.hpCalc + off : null;
    const bA = bp != null ? bp + off : R.bpCalc != null ? R.bpCalc + off : null;
    R.ratio = hA && bA ? hA / bA : null;
    R.ratioCalc = hp == null || bp == null;
    return R;
  }

  _tag(key, slot, title, lines, entity) {
    const g = this._$("tag_" + key);
    if (!g) return;
    lines = lines.filter(Boolean);
    if (!lines.length) { g.classList.add("hide"); return; }
    g.classList.remove("hide");
    const S = { TL: [282, 186, true, 440, 130], TR: [566, 186, true, 592, 130], BL: [284, 186, false, 440, 440], BR: [560, 172, false, 596, 440] }[slot];
    const [bx, w, top, lx, py] = S;
    const h = 26 + 19 * lines.length;
    const by = top ? 112 - h : 458;
    const r = g.querySelector(".tb");
    r.setAttribute("x", bx); r.setAttribute("y", by); r.setAttribute("width", w); r.setAttribute("height", h);
    g.querySelector(".ld").setAttribute("d", top ? `M${lx} ${by + h} V${py}` : `M${lx} ${py} V${by}`);
    const d = g.querySelector(".ldot"); d.setAttribute("cx", lx); d.setAttribute("cy", py);
    const tt = g.querySelector(".tt"); tt.setAttribute("x", bx + 11); tt.setAttribute("y", by + 18); tt.textContent = title;
    ["tv1", "tv2", "tv3"].forEach((c, i) => {
      const t = g.querySelector("." + c);
      const ln = lines[i];
      t.setAttribute("x", bx + 11); t.setAttribute("y", by + 38 + 19 * i);
      if (!ln) { t.textContent = ""; return; }
      t.textContent = ln.t; t.classList.toggle("dim", !!ln.dim);
    });
    if (entity) g.dataset.e = entity; else delete g.dataset.e;
  }

  _updateExpert(compOn, rev) {
    const R = this._refrig();
    const f1 = (v) => this._f(v, 1);
    const L = (t, dim) => ({ t, dim });
    const has = (k) => this._eid(k) && this._st(k);

    // --- étiquettes positionnées sur le cycle ---
    const suc = [
      R.bp != null ? L(`BP ${f1(R.bp)} bar`) : R.bpCalc != null ? L(`BP ≈ ${f1(R.bpCalc)} bar`, true) : null,
      R.tEvap != null ? L(`T. évap. ${f1(R.tEvap)} °C`, R.tEvapSrc !== "bp") : null,
      R.tSuc != null || R.sh != null ? L([R.tSuc != null ? `Asp. ${R.tSucCalc ? "≈ " : ""}${f1(R.tSuc)} °C` : null, R.sh != null ? `SH ${f1(R.sh)} K` : null].filter(Boolean).join(" · ")) : null,
    ];
    const dis = [
      R.hp != null ? L(`HP ${f1(R.hp)} bar`) : R.hpCalc != null ? L(`HP ≈ ${f1(R.hpCalc)} bar`, true) : null,
      R.tCond != null ? L(`T. cond. ${f1(R.tCond)} °C`, R.tCondSrc !== "hp") : null,
      R.tDis != null ? L([`Ref. ${f1(R.tDis)} °C`, R.dsh != null ? `DSH ${f1(R.dsh)} K` : null].filter(Boolean).join(" · ")) : null,
    ];
    const liq = [
      R.tLiq != null ? L(`${f1(R.tLiq)} °C`) : null,
      R.sc != null ? L(`SR ${f1(R.sc)} K${R.scS == null ? " (calc.)" : ""}`) : null,
    ];
    const outT = this._n("outside_temp");
    const expL = [
      R.tEl != null ? L(`${f1(R.tEl)} °C`) : null,
      !compOn || R.tEl == null ? null
        : rev ? (this._n("return_temp") != null ? L(`${f1(this._n("return_temp") - R.tEl)} K sous le retour eau`, true) : null)
        : outT != null ? L(`${f1(outT - R.tEl)} K sous l'air ext.`, true) : null,
    ];
    const sl = rev ? { suc: "TR", dis: "TL", liq: "BL", exp: "BR" } : { suc: "TL", dis: "TR", liq: "BR", exp: "BL" };
    this._tag("suc", sl.suc, "ASPIRATION", suc, has("compressor_inlet_pressure") ? this._eid("compressor_inlet_pressure") : this._eid("overheat"));
    this._tag("dis", sl.dis, "REFOULEMENT", dis, this._eid("compressor_outlet_pressure") || this._eid("compressor_outlet_temp"));
    this._tag("liq", sl.liq, "LIQUIDE", liq, this._eid("liquid_temp"));
    this._tag("exp", sl.exp, "APRÈS DÉTENTE", expL, this._eid("evaporator_liquid_temp"));

    // --- tuiles ---
    const show = (id, v) => this._cls(id, "hide", v == null);
    this._txt("x_head", `Circuit frigorifique · ${R.fluid}`);
    show("x_sh_w", R.sh); show("x_sc_w", R.sc); show("x_te_w", R.tEvap); show("x_tc_w", R.tCond);
    show("x_dsh_w", R.dsh); show("x_lift_w", R.lift);

    if (R.sh != null) {
      this._html("x_sh", `${f1(R.sh)}<small>K</small>`);
      let cls = "", txt = R.shS != null && R.shCalc != null ? `calc. ${f1(R.shCalc)} K` : R.shS == null ? "calculée" : "compresseur arrêté";
      if (compOn) {
        if (R.sh < 2) { cls = "st-bad"; txt = "faible · risque retour liquide"; }
        else if (R.sh <= 10) { cls = "st-ok"; txt = "normale (2–10 K)"; }
        else { cls = "st-warn"; txt = "élevée · manque de fluide ?"; }
        if (R.shS != null && R.shCalc != null) txt += ` · calc. ${f1(R.shCalc)} K`;
      }
      const el = this._$("x_sh_s"); el.className = "ts " + cls; el.textContent = txt;
    }
    if (R.sc != null) {
      this._html("x_sc", `${f1(R.sc)}<small>K</small>`);
      this._txt("x_sc_s", R.scS != null ? (R.scCalc != null ? `calc. ${f1(R.scCalc)} K` : "sortie condenseur") : `T. cond. − liquide ${f1(R.tLiq)} °C`);
    }
    if (R.tEvap != null) {
      this._html("x_te", `${f1(R.tEvap)}<small>°C</small>`);
      this._txt("x_te_s", R.tEvapSrc === "bp" ? `saturation à ${f1(R.bp)} bar` : `≈ liquide évap. · BP ≈ ${f1(R.bpCalc)} bar`);
    }
    if (R.tCond != null) {
      this._html("x_tc", `${f1(R.tCond)}<small>°C</small>`);
      this._txt("x_tc_s", R.tCondSrc === "hp" ? `saturation à ${f1(R.hp)} bar` : `liquide + SR · HP ≈ ${f1(R.hpCalc)} bar`);
    }
    if (R.dsh != null) {
      this._html("x_dsh", `${f1(R.dsh)}<small>K</small>`);
      this._txt("x_dsh_s", `refoulement ${f1(R.tDis)} °C`);
    }
    if (R.lift != null) {
      this._html("x_lift", `${f1(R.lift)}<small>K</small>`);
      this._txt("x_lift_s", R.ratio != null ? `rapport ${R.ratioCalc ? "≈ " : ""}${f1(R.ratio)}` : "");
    }
  }
}


/* ------------------------------------------------------------------------------------------ */
/*  Mini carte                                                                                 */
/* ------------------------------------------------------------------------------------------ */
const VC_MINI_CSS = `
.mwrap{container-type:inline-size}
.mini{display:grid;grid-template-columns:minmax(110px,150px) 1fr;gap:6px 14px;align-items:center;padding:12px 14px 12px 10px}
.mini svg{width:100%;height:auto;display:block}
.mini .pipe .pb{stroke-width:7}.mini .pipe .pg{stroke-width:9}.mini .pipe .pc{stroke-width:3.6}
.mini .pipe .pf{stroke-width:1.8;stroke-dasharray:1.5 9}.mini .pipe.on .pf{animation-name:flowm}
@keyframes flowm{to{stroke-dashoffset:-10.5}}
.mtop{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;min-width:0}
.mname{font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mini .pill{padding:4px 10px 4px 8px;font-size:12px}
.mstats{display:grid;grid-template-columns:repeat(auto-fit,minmax(46px,1fr));gap:4px 8px;margin-top:8px}
.ms{cursor:pointer;min-width:0}
.ms .l{font-size:10.5px;color:#9aa3ad;text-transform:uppercase;letter-spacing:.5px;white-space:nowrap}
.ms .v{font-size:16px;font-weight:600;font-variant-numeric:tabular-nums;white-space:nowrap}
.ms .v small{font-size:11px;color:#9aa3ad;font-weight:500;margin-left:1px}
.ms.hide{display:none}
#mfan path{fill:#59636f;transition:fill .6s}#mfan .hub{fill:#7b8693}
#mfan.on{animation:spin var(--fspd,1.4s) linear infinite}#mfan.on path{fill:var(--fc,#6fdc8c)}#mfan.on .hub{fill:#fff}
#munit .frost,#munit .ice{opacity:0;transition:opacity .6s}
#munit.defrost .frost{opacity:.2}#munit.defrost .ice{opacity:1;animation:twinkle 2.4s ease-in-out infinite}
.ice{fill:none;stroke:#e8f6ff;stroke-width:1.4;stroke-linecap:round}
#mtank .shell{transition:stroke .6s,filter .6s}
#mtank.charging .shell{stroke:#ff8a65;filter:drop-shadow(0 0 5px rgba(255,90,60,.6))}
#mfloor .box{transition:stroke .6s,filter .6s}
#mfloor.on .box{stroke:var(--flc);filter:drop-shadow(0 0 4px color-mix(in srgb,var(--flc) 60%,transparent))}
#mfloor .wave{stroke-width:2}
@keyframes risem{0%{transform:translateY(0);opacity:0}30%{opacity:.9}100%{transform:translateY(-14px);opacity:0}}
@keyframes sinkm{0%{transform:translateY(-14px);opacity:0}70%{opacity:.9}100%{transform:translateY(0);opacity:0}}
#mfloor.heat .wave{animation:risem 2.2s ease-out infinite}
#mfloor.cool .wave{animation:sinkm 2.2s ease-in infinite}
.mclick{cursor:pointer}
@container (max-width:400px){.mini{grid-template-columns:92px 1fr;gap:4px 10px;padding:10px 12px 10px 8px}.mname{display:none}
  .mtop{justify-content:flex-start}.ms .v{font-size:15px}.mstats{grid-template-columns:repeat(auto-fit,minmax(42px,1fr));gap:3px 6px}}
@container (max-width:260px){.mini{grid-template-columns:1fr}.mini svg{max-width:160px;margin:0 auto}}
`;

function buildMiniSVG() {
  let blades = "";
  for (let i = 0; i < 5; i++) blades += `<path transform="rotate(${i * 72})" d="M0 -2.5 C4 -6 9 -16 3 -21 C-3 -23 -6 -13 -2.5 -4 Z"/>`;
  let grille = "";
  for (let y = 38; y <= 84; y += 5) grille += `<line x1="58" y1="${y}" x2="64" y2="${y}" stroke="#5d6775" stroke-width="1.2"/>`;
  const ice = [[14, 36, .6], [50, 40, .5], [16, 86, .55], [48, 84, .6]].map(([x, y, sc]) => `<path class="ice" d="${flake(x, y, sc)}"/>`).join("");
  const waves = [0, 1].map((i) => `<path class="wave" style="animation-delay:${i * 1.1}s" d="M150 76 q4 -3 8 0 t8 0 t8 0 t8 0 t8 0"/>`).join("");
  const floorCoil = "M140 89 H183 a4 4 0 0 1 0 8 H151 a4 4 0 0 0 0 8 H183 a4 4 0 0 1 0 8 H140";
  return `
<svg viewBox="0 0 200 122" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="mgUnit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b5462"/><stop offset="1" stop-color="#2a3039"/></linearGradient>
    <linearGradient id="mgTank" x1="0" y1="0" x2="0" y2="1">
      <stop id="mts1" offset="0" stop-color="#ff5a3c"/><stop id="mts2" offset="0.45" stop-color="#ff7a45"/><stop offset="1" stop-color="#3d7bff"/>
    </linearGradient>
  </defs>
  ${pipe("mp_main", "M68 61 H106")}
  ${pipe("mp_tank", "M106 61 V31 H141")}
  ${pipe("mp_floor", "M106 61 V89 H140")}
  <g id="munit" class="mclick" data-e="power">
    <rect x="4" y="28" width="64" height="66" rx="9" fill="url(#mgUnit)" stroke="#5d6775" stroke-width="1.5"/>
    <circle cx="31" cy="61" r="24" fill="#16191e" stroke="#5d6775" stroke-width="1.2"/>
    <g transform="translate(31 61)"><g id="mfan" class="fan"><circle r="22" fill="transparent"/>${blades}<circle r="4.5" class="hub"/></g></g>
    <rect x="56" y="34" width="10" height="54" rx="3" fill="#1f242b"/>${grille}
    <rect class="frost" x="4" y="28" width="64" height="66" rx="9" fill="#dff1ff"/>${ice}
  </g>
  <g id="mtank" class="mclick" data-e="water_heater">
    <rect class="shell" x="141" y="4" width="30" height="58" rx="15" fill="#20252c" stroke="#76808d" stroke-width="2.2"/>
    <rect x="144.5" y="7.5" width="23" height="51" rx="11.5" fill="url(#mgTank)"/>
  </g>
  <g id="mfloor" class="mclick" data-e="climate">
    ${waves}
    <rect class="box" x="140" y="83" width="56" height="36" rx="7" fill="#1b1f25" stroke="#5d6775" stroke-width="1.5"/>
    ${pipe("mc_floor", floorCoil, "coil")}
  </g>
</svg>`;
}

class VitocalMiniCard extends VitocalCard {
  static getStubConfig() { return {}; }
  setConfig(config) {
    super.setConfig(Object.assign({ title: "PAC" }, config || {}));
  }
  getCardSize() { return 2; }
  getGridOptions() { return { columns: 6, min_columns: 4, rows: 2 }; }

  _build() {
    const root = this.attachShadow({ mode: "open" });
    root.innerHTML = `
      <style>${VC_CSS}${VC_MINI_CSS}</style>
      <ha-card class="mwrap">
        <div class="mini">
          <div class="mclick" id="msvg">${buildMiniSVG()}</div>
          <div style="min-width:0">
            <div class="mtop">
              <div class="mname" id="m_name"></div>
              <span class="pill" id="m_mode"><span class="dot"></span><span id="m_mode_t">—</span></span>
            </div>
            <div class="mstats">
              <div class="ms" data-e="outside_temp"><div class="l">Ext.</div><div class="v" id="m_out">—</div></div>
              <div class="ms" data-e="supply_temp"><div class="l">Départ</div><div class="v" id="m_sup">—</div></div>
              <div class="ms" data-e="dhw_temp"><div class="l">Ballon</div><div class="v" id="m_dhw">—</div></div>
              <div class="ms" data-e="power" id="m_pow_w"><div class="l">Élec.</div><div class="v" id="m_pow">—</div></div>
              <div class="ms" data-e="cop" id="m_cop_w"><div class="l">COP</div><div class="v" id="m_cop">—</div></div>
            </div>
          </div>
        </div>
      </ha-card>`;
    root.addEventListener("click", (ev) => {
      const path = ev.composedPath();
      const nav = this._config.navigation_path;
      if (nav && path.some((n) => n.id === "msvg")) {
        history.pushState(null, "", nav);
        window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
        return;
      }
      const el = path.find((n) => n.dataset && n.dataset.e);
      const id = el ? this._eid(el.dataset.e) : this._eid("climate");
      if (id) this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId: id }, bubbles: true, composed: true }));
    });
    this._applyLayout();
  }

  _applyLayout() {
    const n = this.shadowRoot && this.shadowRoot.getElementById("m_name");
    if (n) n.textContent = this._config.title || "";
  }

  _update() {
    if (!this._hass || !this.shadowRoot) return;
    if (!this._map) this._resolveAll();
    const S = this._computeState();
    const { mode, modeLabel, compOn, cooling, defrost, fanOn, ratio, pumpOn, target, wSup, wSpd, sup, power, cop, defrostPassive } = S;

    const pill = this._$("m_mode");
    pill.style.setProperty("--mc", VC_MODES[mode].color);
    pill.classList.toggle("live", mode !== "standby" && mode !== "off");
    const short = { heating: "Chauffage", dhw: compOn ? "ECS" : "ECS · circ.", cooling: "Froid", circulation: modeLabel };
    this._txt("m_mode_t", short[mode] || modeLabel);

    const fan = this._$("mfan");
    fan.classList.toggle("on", fanOn);
    fan.style.setProperty("--fspd", `${defrostPassive ? 1.8 : (2.4 - 1.9 * ratio).toFixed(2)}s`);
    fan.style.setProperty("--fc", defrostPassive ? "#bfe3ff" : cooling ? "#ff9f6b" : "#6fdc8c");
    this._cls("munit", "defrost", defrost);

    const toTank = target === "tank";
    this._pipe("mp_main", pumpOn, wSup, false, wSpd);
    this._pipe("mp_tank", pumpOn && toTank, wSup, false, wSpd);
    this._pipe("mp_floor", pumpOn && !toTank, wSup, false, wSpd);
    this._pipe("mc_floor", pumpOn && !toTank, wSup, false, wSpd);

    const tDhw = this._n("dhw_temp");
    const hot = tempColor(tDhw);
    this._$("mts1").setAttribute("stop-color", hot);
    this._$("mts2").setAttribute("stop-color", hot);
    this._$("mts2").setAttribute("offset", tDhw != null ? clamp(0.15 + (tDhw - 25) / 60, 0.15, 0.6).toFixed(2) : "0.4");
    this._cls("mtank", "charging", pumpOn && toTank);

    const floor = this._$("mfloor");
    floor.classList.toggle("on", pumpOn && !toTank);
    floor.classList.toggle("heat", pumpOn && !toTank && compOn && !cooling && !defrost);
    floor.classList.toggle("cool", pumpOn && !toTank && compOn && cooling);
    floor.style.setProperty("--flc", wSup);
    floor.style.setProperty("--wvc", cooling ? "#7fe3ff" : "#ff9a4d");

    const deg = (v) => (v == null ? "—" : `${this._f(v, 1)}<small>°</small>`);
    this._html("m_out", deg(this._n("outside_temp")));
    this._html("m_sup", deg(sup));
    this._html("m_dhw", deg(tDhw));
    this._html("m_pow", power != null ? `${this._f(power, 0)}<small>W</small>` : "—");
    this._html("m_cop", cop != null ? this._f(cop, 1) : "—");
    this._cls("m_cop_w", "hide", !(compOn && cop != null));
  }
}

if (!customElements.get("vitocal-card")) customElements.define("vitocal-card", VitocalCard);
if (!customElements.get("vitocal-mini-card")) customElements.define("vitocal-mini-card", VitocalMiniCard);
window.customCards = window.customCards || [];
if (!window.customCards.find((c) => c.type === "vitocal-card")) {
  window.customCards.push({
    type: "vitocal-card",
    name: "Vitocal — Pompe à chaleur animée",
    description: "Schéma animé Viessmann Vitocal (ViCare) : chauffage plancher, ECS, rafraîchissement, dégivrage.",
    preview: true,
  });
}
if (!window.customCards.find((c) => c.type === "vitocal-mini-card")) {
  window.customCards.push({
    type: "vitocal-mini-card",
    name: "Vitocal — Mini",
    description: "Version compacte animée : mode, températures, puissance et COP.",
    preview: true,
  });
}
console.info(`%c VITOCAL-CARD %c v${VC_VERSION} `, "background:#ff6b3d;color:#fff;font-weight:700;border-radius:4px 0 0 4px", "background:#22262c;color:#fff;border-radius:0 4px 4px 0");
