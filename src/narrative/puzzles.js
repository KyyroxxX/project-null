// Abre un puzle de código en el mundo y registra el aprendizaje.
import { openGrimoire } from '../editor/grimoire.js';
import { record } from '../learning/mastery.js';
import { diff } from '../world/difficulty.js';

export async function solve(scene, task) {
  const G = scene.G, S = G.state;
  scene.overlay = { puzzle: true };
  G.audio.play('ui_open', { vol: 0.5 });
  const d = diff(G);
  const hints = d.hints === 0 && task.hints ? task.hints.slice(0, Math.max(1, task.hints.length - 1)) : task.hints;
  const res = await openGrimoire(G, { ...task, hints });
  scene.overlay = null;
  S.stats.codeRuns += res.runs || 0;
  S.stats.hintsUsed += res.hintsUsed || 0;
  if (task.concepts && !res.closed) {
    const errorCode = res.result?.error?.code;
    record(S, task.concepts, { ok: res.ok, time: res.time, hintsUsed: res.hintsUsed, errorCode, expectedTime: task.expectedTime || 60 });
  }
  if (res.ok) S.stats.challenges++;
  return res;
}
