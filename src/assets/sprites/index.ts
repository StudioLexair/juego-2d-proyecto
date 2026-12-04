import renIdle from "./ren_idle.webp";
import renAttack from "./ren_attack.webp";
import renKo from "./ren_ko.webp";

import liamIdle from "./liam_idle.webp";
import liamAttack from "./liam_attack.webp";
import liamKo from "./liam_ko.webp";

import ariaIdle from "./aria_idle.webp";
import ariaAttack from "./aria_attack.webp";
import ariaKo from "./aria_ko.webp";

import yukiIdle from "./yuki_idle.webp";
import yukiAttack from "./yuki_attack.webp";
import yukiKo from "./yuki_ko.webp";

import wolfIdle from "./wolf_idle.webp";
import wolfKo from "./wolf_ko.webp";

import skHelios from "./sk_helios.webp";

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
  ren: { idle: renIdle, attack: renAttack, ko: renKo },
  liam: { idle: liamIdle, attack: liamAttack, ko: liamKo },
  aria: { idle: ariaIdle, attack: ariaAttack, ko: ariaKo },
  yuki: { idle: yukiIdle, attack: yukiAttack, ko: yukiKo },
};

export const MONSTER_SPRITES: Record<string, MonsterSpriteSet> = {
  wolf: { idle: wolfIdle, ko: wolfKo },
};

export const SKILL_ICON_SPRITES: Record<string, string> = {
  sk_helios: skHelios,
};
