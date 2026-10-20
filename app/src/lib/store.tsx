// App-wide learner state. Prototype: kept in memory (no account, no sync).

import { createContext, useContext, useState, type ReactNode } from 'react';

import pack from '../content/pack.json';
import { strings, type Strings } from './i18n.ts';
import type { Lang, Pack } from './types.ts';

export const content = pack as Pack;

type State = {
  lang: Lang;
  setLang: (l: Lang) => void;
  romanize: boolean;
  setRomanize: (r: boolean) => void;
  xp: number;
  done: Set<string>;
  finishLesson: (unit: string, xp: number) => void;
  t: Strings;
};

const Ctx = createContext<State | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>('en');
  const [romanize, setRomanize] = useState(true);
  const [xp, setXp] = useState(0);
  const [done, setDone] = useState<Set<string>>(new Set());
  const finishLesson = (unit: string, gained: number) => {
    setXp((x) => x + gained);
    setDone((d) => new Set(d).add(unit));
  };
  return (
    <Ctx.Provider value={{ lang, setLang, romanize, setRomanize, xp, done, finishLesson, t: strings[lang] }}>
      {children}
    </Ctx.Provider>
  );
}

export function useStore(): State {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore outside StoreProvider');
  return s;
}
