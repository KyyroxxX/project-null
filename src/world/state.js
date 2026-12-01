// Estado de la partida: todo lo que se guarda.
export function newState(difficulty) {
  return {
    version: 1,
    created: Date.now(),
    playtime: 0,
    chapter: 1,
    difficulty,
    area: 'archive', x: 70, areaName: 'El Archivo Hundido',
    player: {
      name: '???', look: 'espadachin', level: 1, xp: 0,
      hp: 60, hpMax: 60, foco: 20, focoMax: 20,
      atk: 8, def: 3, ecos: 0, oath: null,
    },
    lantern: { area: 'archive', x: 70 },  // último farol del Índice
    lostEcos: null,                        // { area, x, amount } tras morir
    flags: {},
    quests: {},                            // id → { stage, done }
    inventory: { tonico: 2 },              // id → cantidad
    equipment: { weapon: 'hoja_ceniza', shield: null, head: null, chest: null, hands: null, feet: null, ring: null, amulet: null, relic: null, seal: null },
    techniques: ['tajo'],                  // técnicas conocidas
    inscribed: [],                         // técnicas dominadas (lanzamiento instantáneo)
    codex: [],                             // entradas de conocimiento desbloqueadas
    lore: [],                              // fragmentos de lore encontrados
    bestiary: {},                          // enemigo → { seen, defeated, weaknessKnown }
    defeated: {},                          // enemigos únicos derrotados (id de escena)
    mastery: {},                           // concepto → registro de aprendizaje
    stats: { battles: 0, wins: 0, deaths: 0, codeRuns: 0, codeErrors: 0, perfects: 0, hintsUsed: 0, challenges: 0 },
    history: [],                           // historial de combates (últimos 30)
  };
}

export const XP_CURVE = (lvl) => Math.round(40 * Math.pow(lvl, 1.45));
