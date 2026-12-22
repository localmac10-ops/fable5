// The main course is a journey across India: one place per unit, and a traveller met at some of
// them. The script course and Kids World have no places.

import type { PersonId, PlaceId } from '@/components/art';
import type { Localized, Unit } from '@/lib/types';

export type Stop = { place: PlaceId; name: Localized; host?: PersonId };

const STOPS: Stop[] = [
  { place: 'varanasi', name: { en: 'Varanasi', hi: 'वाराणसी' }, host: 'kabira' },
  { place: 'jaipur', name: { en: 'Jaipur', hi: 'जयपुर' }, host: 'mira' },
  { place: 'kutch', name: { en: 'Rann of Kutch', hi: 'कच्छ का रण' } },
  { place: 'srinagar', name: { en: 'Srinagar', hi: 'श्रीनगर' } },
  { place: 'punjab', name: { en: 'Punjab', hi: 'पंजाब' }, host: 'arjuna' },
  { place: 'hampi', name: { en: 'Hampi', hi: 'हम्पी' } },
  { place: 'konark', name: { en: 'Konark', hi: 'कोणार्क' } },
  { place: 'kaziranga', name: { en: 'Kaziranga', hi: 'काज़ीरंगा' }, host: 'lata' },
  { place: 'kerala', name: { en: 'Kerala backwaters', hi: 'केरल के बैकवाटर' } },
  { place: 'kanyakumari', name: { en: 'Kanyakumari', hi: 'कन्याकुमारी' }, host: 'ravi' },
];

export function stopOf(unit: Unit): Stop | undefined {
  return unit.course === 'adult' ? STOPS[unit.order - 1] : undefined;
}
