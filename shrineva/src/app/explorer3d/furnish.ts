import { BufferGeometry, ConeGeometry, CylinderGeometry, DoubleSide, Group, Mesh, MeshStandardMaterial } from 'three';
import { Batcher } from './batch';
import { FITOUTS, FitId } from './fitouts';
import { DIM, FT, wx, wz } from './plan-dims';

/** The furniture of one example fit-out as a few merged meshes, standing on a floor at height y0 (metres). */
export interface Furniture { group: Group; dispose(): void }

const COLOURS: Record<string, [string, number, number]> = {
  wood: ['#7d4a28', 0.55, 0], white: ['#f3f1ec', 0.5, 0], teal: ['#214a48', 0.8, 0], brick: ['#964a1c', 0.65, 0], dark: ['#2a2725', 0.6, 0.1], sand: ['#c3ad84', 0.95, 0],
  sofa: ['#6f5f4c', 0.95, 0], stone: ['#d3ccbd', 0.6, 0], steel: ['#b9bec1', 0.35, 0.6], bronze: ['#4b3a2a', 0.45, 0.5], leaf: ['#35602b', 0.8, 0], pot: ['#3a3330', 0.8, 0], wall: ['#ece5d8', 0.95, 0], frame: ['#25211e', 0.5, 0.4],
};
/** Partitions are cut at the same height as the outer walls, so the whole plan stays readable. */
const CUT = 1.02;

export function furnish(id: FitId, y0: number): Furniture {
  const group = new Group();
  const mats: Record<string, MeshStandardMaterial> = {};
  for (const [k, [color, roughness, metalness]] of Object.entries(COLOURS)) mats[k] = new MeshStandardMaterial({ color, roughness, metalness });
  mats['leaf'].side = DoubleSide;
  mats['pane'] = new MeshStandardMaterial({ color: '#a9cfcb', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.34, depthWrite: false });
  const m = (k: string | number): MeshStandardMaterial => mats[String(k)] ?? mats['white'];
  const B = new Batcher();
  const X = (u: number): number => wx(DIM.plate.x0 + u), Z = (v: number): number => wz(DIM.plate.zGlass + v);
  /** A box in feet: plan corners, height off the floor, height of the box. */
  const box = (mat: MeshStandardMaterial, u0: number, v0: number, u1: number, v1: number, y: number, h: number): void =>
    B.span(mat, X(Math.min(u0, u1)), y0 + y * FT, Z(Math.min(v0, v1)), X(Math.max(u0, u1)), y0 + (y + h) * FT, Z(Math.max(v0, v1)));

  const chair = (u: number, v: number, mat: MeshStandardMaterial, d: number, side: number): void => {
    box(mat, u - 0.75, v - 0.75, u + 0.75, v + 0.75, 1.35, 0.22);
    if (side) box(mat, u + side * 0.62, v - 0.72, u + side * 0.8, v + 0.72, 1.5, 1.35);
    else box(mat, u - 0.72, v + d * 0.62, u + 0.72, v + d * 0.8, 1.5, 1.35);
    for (const a of [-0.62, 0.62]) for (const b of [-0.62, 0.62]) box(mats['dark'], u + a - 0.05, v + b - 0.05, u + a + 0.05, v + b + 0.05, 0, 1.35);
  };

  for (const it of FITOUTS[id]) {
    const n = it.map((x) => (typeof x === 'number' ? x : 0));
    switch (it[0]) {
      case 'b': box(m(it[6]), n[1], n[2], n[3], n[4], n[7], n[5]); break;
      case 'c': chair(n[1], n[2], m(it[3]), n[4], n[5]); break;
      case 'w':
        for (let i = 0; i < n[3]; i++) {
          const u = n[1] + i * 1.95 + 0.95, mat = m(it[4]), d = n[5];
          box(mat, u - 0.86, n[2] - 0.8, u + 0.86, n[2] + 0.8, 1.25, 0.25);
          box(mat, u - 0.86, n[2] + d * 0.7, u + 0.86, n[2] + d * 0.92, 1.5, 1.4);
        }
        box(mats['dark'], n[1], n[2] - 0.12, n[1] + n[3] * 1.95, n[2] + 0.12, 1.05, 0.2);
        for (const u of [n[1] + 1, n[1] + n[3] * 1.95 - 1]) box(mats['dark'], u - 0.1, n[2] - 0.7, u + 0.1, n[2] + 0.7, 0, 1.05);
        break;
      case 'd':
        box(m(it[5]), n[1], n[2], n[3], n[4], 2.38, 0.13);
        for (const u of [n[1] + 0.12, n[3] - 0.24]) for (const v of [n[2] + 0.12, n[4] - 0.24]) box(mats['dark'], u, v, u + 0.12, v + 0.12, 0, 2.38);
        break;
      case 'g': {
        const h = CUT / FT, long = Math.max(n[3] - n[1], n[4] - n[2]), alongU = n[3] - n[1] > n[4] - n[2];
        box(mats['pane'], n[1], n[2], n[3], n[4], 0.1, h - 0.1);
        box(mats['frame'], n[1], n[2], n[3], n[4], 0, 0.1);
        const k = Math.max(1, Math.round(long / 4.2));
        for (let i = 0; i <= k; i++) {
          const t = (i / k) * (long - 0.16);
          if (alongU) box(mats['frame'], n[1] + t, n[2] - 0.02, n[1] + t + 0.16, n[4] + 0.02, 0, h);
          else box(mats['frame'], n[1] - 0.02, n[2] + t, n[3] + 0.02, n[2] + t + 0.16, 0, h);
        }
        break;
      }
      case 's': box(mats['wall'], n[1], n[2], n[3], n[4], 0, 0.95 / FT); break;
      case 'r': box(m(it[5]), n[1], n[2], n[3], n[4], 0.02, 0.05); break;
      case 'x': box(n[6] > 4.2 ? mats['white'] : mats['frame'], n[1], n[2], n[3], n[4], n[5], n[6]); break;
      case 'p': {
        const s = n[3] * 0.3048, x = X(n[1]), z = Z(n[2]);
        const pot = new CylinderGeometry(0.62 * s, 0.46 * s, 1.25 * s, 14);
        pot.translate(x, y0 + 0.625 * s, z);
        B.geo(mats['pot'], pot);
        for (let i = 0; i < 13; i++) {
          const g: BufferGeometry = new ConeGeometry(0.2 * s, (2.1 + (i % 3) * 0.5) * s, 4);
          g.scale(1, 1, 0.25);
          g.translate(0, 1.1 * s, 0);
          g.rotateX(0.25 + (i % 4) * 0.2);
          g.rotateY(i * 2.4);
          g.translate(x, y0 + 1.15 * s, z);
          B.geo(mats['leaf'], g);
        }
        break;
      }
    }
  }
  B.build(group);
  return {
    group,
    dispose: () => {
      group.traverse((o) => { const g = (o as Mesh).geometry; if (g) g.dispose(); });
      Object.values(mats).forEach((x) => x.dispose());
      group.removeFromParent();
    },
  };
}
