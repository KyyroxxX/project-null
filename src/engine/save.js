// Persistencia en localStorage. Ajustes separados de la partida.
const SAVE_KEY = 'projectnull.save.v1';
const SETTINGS_KEY = 'projectnull.settings.v1';

export const DEFAULT_SETTINGS = {
  master: 0.9, music: 0.65, sfx: 0.85,
  textSpeed: 1,          // multiplicador de velocidad del texto
  reduceFx: false,       // menos sacudidas y destellos
  fromScratch: true,
  tips: true,             // consejos contextuales     // el Grimorio empieza vacío: se escribe todo a mano
  difficulty: 'errante', // peregrino | errante | veterano | pesadilla | personalizado
  custom: { time: 1.2, damage: 1, hints: 1, penalty: 1 },
  seenIntro: false,
};

export function loadSettings() {
  try { return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') }; }
  catch { return { ...DEFAULT_SETTINGS }; }
}
export function saveSettings(s) { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); }

// Cada modo (Historia, Desafío I…) tiene su propia ranura de guardado
const keyOf = (mode) => !mode || mode === 'story' ? SAVE_KEY : `projectnull.${mode}.v1`;
export function hasSave(mode) { return !!localStorage.getItem(keyOf(mode)); }
export function loadGame(mode) {
  try { const s = JSON.parse(localStorage.getItem(keyOf(mode))); return s && s.version === 1 ? s : null; }
  catch { return null; }
}
export function saveGame(state) {
  state.savedAt = Date.now();
  localStorage.setItem(keyOf(state.mode), JSON.stringify(state));
}
export function deleteGame(mode) { localStorage.removeItem(keyOf(mode)); }
