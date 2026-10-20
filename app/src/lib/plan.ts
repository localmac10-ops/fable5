// How a unit is cut into levels (the nodes on the path). Shared by the path screen and the
// lesson builder so both agree on what "level 3 of unit X" contains.

import type { Course, Item, Unit } from './types.ts';

export const ITEMS_PER_LEVEL = 8;

export function levelCount(unit: Unit): number {
  return Math.max(1, Math.ceil(unit.items.length / ITEMS_PER_LEVEL));
}

/** New items introduced in a level (0-based). Items are spread evenly, so no level is tiny
 * (33 items → 7, 7, 7, 6, 6 rather than 8, 8, 8, 8, 1). */
export function levelItems(unit: Unit, level: number): Item[] {
  return unit.items.slice(levelStart(unit, level), levelStart(unit, level + 1));
}

/** Index of the first item of a level (items before it were introduced in earlier levels). */
export function levelStart(unit: Unit, level: number): number {
  return Math.floor((Math.max(0, level) * unit.items.length) / levelCount(unit));
}

export function sectionUnits(units: Unit[], course: Course, section: number): Unit[] {
  return units.filter((u) => u.course === course && u.section === section).sort((a, b) => a.order - b.order);
}

export function sections(units: Unit[], course: Course): number[] {
  return [...new Set(units.filter((u) => u.course === course).map((u) => u.section))].sort((a, b) => a - b);
}
