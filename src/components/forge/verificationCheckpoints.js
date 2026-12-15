export const VERIFICATION_CHECKPOINTS = [
  {
    id: 'gate1',
    label: 'GATE 01',
    name: 'LIGAND PREP',
    angle: -65,
    status: 'PREPARATION',
    detail:
      'Standardizes molecular ligand structures and protonation states via RDKit & Meeko prior to docking execution.'
  },
  {
    id: 'gate2',
    label: 'GATE 02',
    name: 'VINA DOCKING',
    angle: -15,
    status: 'EXECUTION',
    detail:
      'Executes reproducible CPU batch molecular docking runs with AutoDock Vina against target binding pockets.'
  },
  {
    id: 'gate3',
    label: 'GATE 03',
    name: '1IEP RMSD CHECK',
    angle: 35,
    status: 'VERIFICATION',
    detail:
      'Evaluates docked poses against experimental 1IEP crystal structure redocking benchmarks for verified RMSD accuracy.'
  },
  {
    id: 'loop',
    label: 'ITERATION',
    name: 'REFINE STAGE 02 / 03',
    angle: 135,
    status: 'CORRECTIVE LOOP',
    detail:
      'Failed verification checks route parameters and schema constraints back to Stage 02 / 03 for deterministic refinement.'
  }
];
