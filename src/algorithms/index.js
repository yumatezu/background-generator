import { poisson, flowfield, mitchell, rejection } from './organic.js';
import { hilbert, phyllotaxis, spiral } from './curves.js';
import { hexgrid, honeycomb, squaregrid, concentric } from './grids.js';

/** Register a generator here to make it available in both the engine and UI. */
export const ALGORITHM_GROUPS = [
  { label: 'Random & Organic Sampling', algorithms: [
    { id: 'poisson', label: 'Poisson Disc Sampling (Even)', generate: poisson },
    { id: 'hilbert', label: 'Hilbert Space-Filling Curve', generate: hilbert },
    { id: 'phyllotaxis', label: 'Golden Spiral (Phyllotaxis)', generate: phyllotaxis },
    { id: 'spiral', label: 'Archimedean Vortex Spiral', generate: spiral },
    { id: 'flowfield', label: 'Organic Flow Field Streamlines', generate: flowfield },
    { id: 'mitchell', label: "Mitchell's Best-Candidate", generate: mitchell },
    { id: 'rejection', label: 'Random Rejection Sampling', generate: rejection },
  ] },
  { label: 'Structured & Grid Layouts', algorithms: [
    { id: 'hexgrid', label: 'Hexagonal Grid (Triangular Lattice)', generate: hexgrid },
    { id: 'honeycomb', label: 'Honeycomb Rings (Hex Vertices)', generate: honeycomb },
    { id: 'squaregrid', label: 'Square Lattice Grid', generate: squaregrid },
    { id: 'concentric', label: 'Concentric Rings', generate: concentric },
  ] },
];

const registry = new Map(ALGORITHM_GROUPS.flatMap(group => group.algorithms.map(a => [a.id, a.generate])));

export function createAlgorithm(id, sampler) {
  const generate = registry.get(id);
  if (!generate) throw new RangeError(`Unknown sampling algorithm: ${id}`);
  return generate(sampler);
}
