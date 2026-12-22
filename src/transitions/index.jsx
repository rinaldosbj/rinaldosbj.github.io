// Transições de entrada dos projetos. Para usar uma, coloque o nome dela
// no campo "transition" do JSON do projeto (ex.: "transition": "leaves").
// Para criar uma nova: faça o componente nesta pasta e registre aqui.
import { createPortal } from 'react-dom';
import { asset } from '../content.js';
import LeavesTransition, { LEAF_ASSETS } from './Leaves.jsx';
import GrauTransition, { GRAU_ASSETS } from './Grau.jsx';
import RocketTransition, { ROCKET_ASSETS } from './Rocket.jsx';
import WaveTransition, { WAVE_ASSETS } from './Wave.jsx';
import BatsTransition, { BATS_ASSETS } from './Bats.jsx';
import VignetteTransition, { VIGNETTE_ASSETS } from './Vignette.jsx';
import SoulTransition, { SOUL_ASSETS } from './Soul.jsx';
import FlameTransition, { FLAME_ASSETS } from './Flame.jsx';

export const TRANSITIONS = {
  leaves: { Component: LeavesTransition, assets: LEAF_ASSETS },
  grau: { Component: GrauTransition, assets: GRAU_ASSETS },
  rocket: { Component: RocketTransition, assets: ROCKET_ASSETS },
  wave: { Component: WaveTransition, assets: WAVE_ASSETS },
  bats: { Component: BatsTransition, assets: BATS_ASSETS },
  vignette: { Component: VignetteTransition, assets: VIGNETTE_ASSETS },
  soul: { Component: SoulTransition, assets: SOUL_ASSETS },
  flame: { Component: FlameTransition, assets: FLAME_ASSETS },
};

// Baixa as imagens das transições com antecedência, para a animação
// começar sem espera quando a pessoa entra no projeto.
export function preloadTransitions(names) {
  const seen = new Set();
  names.forEach((name) => {
    const tr = TRANSITIONS[name];
    if (!tr || seen.has(name)) return;
    seen.add(name);
    tr.assets.forEach((u) => {
      const img = new Image();
      img.src = asset(u);
    });
  });
}

export default function ProjectTransition({ name }) {
  const tr = name && TRANSITIONS[name];
  if (!tr) return null;
  // Renderiza direto no <body>, para cobrir a tela inteira mesmo durante a
  // animação de entrada da página.
  return createPortal(<tr.Component />, document.body);
}
