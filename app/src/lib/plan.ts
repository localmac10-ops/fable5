// How a unit is cut into levels (the nodes on the path). Shared by the path screen and the
// lesson builder so both agree on what "level 3 of unit X" contains.

import type { Course, Item, Unit } from './types.ts';

export const ITEMS_PER_LEVEL = 8;

export function levelCount(unit: Unit): number {
  return Math.max(1, Math.ceil(unit.items.length / ITEMS_PER_LEVEL));
}

/** New items introduced in a level (0-based). */
export function levelItems(unit: Unit, level: number): Item[] {
  return unit.items.slice(level * ITEMS_PER_LEVEL, (level + 1) * ITEMS_PER_LEVEL);
}

export function sectionUnits(units: Unit[], course: Course, section: number): Unit[] {
  return units.filter((u) => u.course === course && u.section === section).sort((a, b) => a.order - b.order);
}

export function sections(units: Unit[], course: Course): number[] {
  return [...new Set(units.filter((u) => u.course === course).map((u) => u.section))].sort((a, b) => a - b);
}
