import { examinerFighter } from '../../src/game/actions';
import { RANKS, rankNeedLevel, rankNeedRep } from '../../src/game/core';
const rangos = RANKS.map((r, i) => ({ id:r.id, name:r.name, nivel:rankNeedLevel(i), rep:rankNeedRep(i), fighter:i<11?examinerFighter(rankNeedLevel(i)):null }));
console.log(JSON.stringify(rangos));
