import { Color, DoubleSide, MeshStandardMaterial, Texture } from 'three';
import { asphaltTexture, brickTexture, concreteTexture, glowTexture, signTexture, tileTexture } from './textures';

/** Textures shared by every material set. Created once, disposed with the scene. */
export class SharedTextures {
  floor: Texture = tileTexture('#d9cdb5', '#b9aa8c', 2, 7);
  paving: Texture = tileTexture('#cdc4b2', '#a99e8a', 2, 10);
  concrete: Texture = concreteTexture();
  brick: Texture = brickTexture();
  crown: Texture = signTexture('SHRINEVA', 4.4);
  board: Texture = signTexture('SHRINEVA', 5);
  asphalt: Texture = asphaltTexture();
  glow: Texture = glowTexture();

  constructor() {
    // one tile cell is about 1.2 m, the way large-format stone is laid
    for (const t of [this.floor, this.paving, this.concrete]) t.repeat.set(1 / 2.4, 1 / 2.4);
    this.asphalt.repeat.set(10, 10);
  }

  dispose(): void {
    [this.floor, this.paving, this.concrete, this.brick, this.crown, this.board, this.asphalt, this.glow].forEach((t) => t.dispose());
  }
}

const std = (o: ConstructorParameters<typeof MeshStandardMaterial>[0]): MeshStandardMaterial => new MeshStandardMaterial(o);

/**
 * Every material one part of the building uses. Each level gets its own sets so its parts can fade independently when the level is
 * lifted away (fade 1 = solid, 0 = gone). Colours follow the renders of the chosen design: red brick, cream bands, bronze and glass.
 */
export class MatSet {
  floor: MeshStandardMaterial;
  slabEdge = std({ color: '#d5c9b2', roughness: 0.95, metalness: 0 });
  band = std({ color: '#ded2ba', roughness: 0.95, metalness: 0 });
  wall: MeshStandardMaterial;
  wallInner = std({ color: '#e9e0cd', roughness: 0.92, metalness: 0 });
  cladding = std({ color: '#d8c19b', roughness: 0.9, metalness: 0 });
  column = std({ color: '#a39a8a', roughness: 0.85, metalness: 0.02 });
  step = std({ color: '#c4bba9', roughness: 0.9, metalness: 0 });
  charcoal = std({ color: '#33261d', roughness: 0.5, metalness: 0.35 });
  frame = std({ color: '#3a2a1f', roughness: 0.45, metalness: 0.6 });
  fin = std({ color: '#7a5537', roughness: 0.42, metalness: 0.55 });
  bronze = std({ color: '#9a6b40', roughness: 0.42, metalness: 0.6 });
  brass = std({ color: '#c9a15a', roughness: 0.32, metalness: 0.85 });
  glass = std({ color: '#9ec2d8', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.3, depthWrite: false, emissive: new Color('#ffcf85'), emissiveIntensity: 0.2 });
  liftGlass = std({ color: '#b3d9e8', roughness: 0.04, metalness: 0.15, transparent: true, opacity: 0.24, depthWrite: false, side: DoubleSide });
  exit = std({ color: '#15934f', roughness: 0.5, metalness: 0.1, emissive: new Color('#15934f'), emissiveIntensity: 0.7 });
  crown: MeshStandardMaterial;
  board: MeshStandardMaterial;
  paving: MeshStandardMaterial;
  structure: MeshStandardMaterial;
  coping = std({ color: '#d9cfbb', roughness: 0.85, metalness: 0 });
  roofTop = std({ color: '#b9b2a5', roughness: 1, metalness: 0 });

  private base = new Map<MeshStandardMaterial, { o: number; t: boolean; d: boolean }>();

  constructor(tex: SharedTextures) {
    this.floor = std({ map: tex.floor, roughness: 0.72, metalness: 0.02 });
    this.wall = std({ map: tex.brick, roughness: 0.92, metalness: 0 });
    this.wall.userData = { metres: 0.96 };
    this.crown = std({ map: tex.crown, roughness: 0.5, metalness: 0.25, emissive: new Color('#fff0d6'), emissiveMap: tex.crown, emissiveIntensity: 0.6 });
    this.board = std({ map: tex.board, roughness: 0.5, metalness: 0.25, emissive: new Color('#fff0d6'), emissiveMap: tex.board, emissiveIntensity: 0.55 });
    this.paving = std({ map: tex.paving, roughness: 0.85, metalness: 0 });
    this.structure = std({ map: tex.concrete, roughness: 0.8, metalness: 0.02 });
    this.all().forEach((m) => this.base.set(m, { o: m.opacity, t: m.transparent, d: m.depthWrite }));
  }

  all(): MeshStandardMaterial[] {
    return Object.values(this).filter((v): v is MeshStandardMaterial => v instanceof MeshStandardMaterial);
  }

  /** 1 = as designed, 0 = invisible. Opacity is multiplied into each material's own, and depth writing stops while it is see-through. */
  setFade(v: number): void {
    const solid = v > 0.995;
    this.base.forEach((b, m) => {
      m.opacity = b.o * v;
      m.transparent = b.t || !solid;
      m.depthWrite = b.d && solid;
    });
  }

  dispose(): void { this.all().forEach((m) => m.dispose()); }
}
