// Content and navigation shared by the kids, parent and profile screens.

import { router, type Href } from 'expo-router';

import pack from '@/content/pack.json';
import { courseUnits } from '@/lib/progress/engine';
import type { Profile } from '@/lib/progress/model';
import type { Pack } from '@/lib/types';

import { itemIndex } from './logic';

export const UNITS = (pack as Pack).units;
export const KIDS_UNITS = courseUnits(UNITS, 'kids');
export const ITEM_INDEX = itemIndex(UNITS);

/** Where a profile lives: Kids World for children, the learner app (index decides) otherwise. */
export function homeFor(profile: Pick<Profile, 'kind'> | null | undefined): '/kids' | '/' {
  return profile?.kind === 'kid' ? '/kids' : '/';
}

/**
 * Leave for `href` with a clean history, so the back button cannot return to screens of the
 * previous profile (e.g. the parent area after handing the device to a child).
 */
export function resetTo(href: Href) {
  if (router.canDismiss()) router.dismissAll();
  router.replace(href);
}

/** Back if there is somewhere to go back to, else `href`. */
export function backOr(href: Href) {
  if (router.canGoBack()) router.back();
  else router.replace(href);
}
