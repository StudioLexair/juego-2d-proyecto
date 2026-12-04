import renIdle from "./ren_idle.webp";
import renAttack from "./ren_attack.webp";
import renKo from "./ren_ko.webp";
import wolfIdle from "./wolf_idle.webp";
import wolfKo from "./wolf_ko.webp";

export interface HeroSpriteSet {
  idle: string;
  attack?: string;
  ko?: string;
}

export interface MonsterSpriteSet {
  idle: string;
  ko?: string;
}

export const HERO_SPRITES: Record<string, HeroSpriteSet> = {
  ren: {
    idle: renIdle,
    attack: renAttack,
    ko: renKo,
  },
};

export const MONSTER_SPRITES: Record<string, MonsterSpriteSet> = {
  wolf: {
    idle: wolfIdle,
    ko: wolfKo,
  },
};
