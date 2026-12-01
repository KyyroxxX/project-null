// Regiones del Capítulo I. Cada una: arte, música, entidades, guiones y puzles.
import { ARCHIVE } from './areas/archive.js';
import { TOWN } from './areas/town.js';
import { FOREST } from './areas/forest.js';
import { KEEP } from './areas/keep.js';
import { TORRE, BUCLE } from './areas/chapter2.js';
import { SALINAS, CAPILLA } from './areas/chapter3.js';
import { MOLDES, FUNDICION } from './areas/chapter4.js';
import { CAMINO, SILENCIO } from './areas/chapter5.js';
import { CRIPTA, TEJADOS, CLARO, ARMERIA, installSecrets } from './areas/secrets.js';
import { HEMI_ATRIO, HEMI_GALERIA, HEMI_MATRICES, HEMI_CLAUSTRO, HEMI_FORJA, HEMI_REGISTRO, HEMI_TRIBUNAL } from './areas/hemiciclo.js';

export const AREAS = {
  archive: ARCHIVE, town: TOWN, forest: FOREST, keep: KEEP,
  // Capítulo II · El Bucle de Vigilia
  torre: TORRE, bucle: BUCLE,
  // Capítulo III · Las Salinas Mudas
  salinas: SALINAS, capilla: CAPILLA,
  // Capítulo IV · Los Moldes
  moldes: MOLDES, fundicion: FUNDICION,
  // Capítulo V · La Declaración
  camino: CAMINO, silencio: SILENCIO,
  // Zonas opcionales y secretos
  cripta: CRIPTA, tejados: TEJADOS, claro: CLARO, armeria: ARMERIA,
  // Desafío I · El Hemiciclo de las Formas
  hemi_atrio: HEMI_ATRIO, hemi_galeria: HEMI_GALERIA, hemi_matrices: HEMI_MATRICES, hemi_claustro: HEMI_CLAUSTRO,
  hemi_forja: HEMI_FORJA, hemi_registro: HEMI_REGISTRO, hemi_tribunal: HEMI_TRIBUNAL,
};
installSecrets(AREAS);
