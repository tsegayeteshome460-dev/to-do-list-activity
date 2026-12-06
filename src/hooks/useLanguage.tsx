import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

export type Lang = 'en' | 'am';

const strings = {
  en: {
    title: 'To-Do List',
    subtitle: 'Plan • Organize • Get Things Done',
    placeholder: 'Add a new task...',
    add: 'Add',
    progress: '{done} of {total} tasks completed',
    clearAll: 'Clear All',
    empty: 'No tasks yet. Add your first one above.',
    tabHome: 'Home',
    tabExplore: 'Explore',
    tabSettings: 'Settings',
    exploreTitle: 'Your progress',
    statTotal: 'Total tasks',
    statDone: 'Completed',
    statLeft: 'Remaining',
    settingsTitle: 'Settings',
    language: 'Language',
    english: 'English',
    amharic: 'አማርኛ',
  },
  am: {
    title: 'የተግባር ዝርዝር',
    subtitle: 'ያቅዱ • ያደራጁ • ይጨርሱ',
    placeholder: 'አዲስ ተግባር ጨምር...',
    add: 'ጨምር',
    progress: '{done} ከ {total} ተግባራት ተጠናቅቀዋል',
    clearAll: 'ሁሉንም አጥፋ',
    empty: 'እስካሁን ምንም ተግባር የለም። የመጀመሪያውን ከላይ ጨምር።',
    tabHome: 'ዋና',
    tabExplore: 'ዳሰሳ',
    tabSettings: 'ቅንብሮች',
    exploreTitle: 'የእርስዎ እድገት',
    statTotal: 'ጠቅላላ ተግባራት',
    statDone: 'የተጠናቀቁ',
    statLeft: 'የቀሩ',
    settingsTitle: 'ቅንብሮች',
    language: 'ቋንቋ',
    english: 'English',
    amharic: 'አማርኛ',
  },
} as const;

export type StringKey = keyof (typeof strings)['en'];

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: StringKey, vars?: Record<string, string | number>) => string;
};

const LanguageContext = createContext<Ctx | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>('en');

  const t = useCallback<Ctx['t']>(
    (key, vars) => {
      let text: string = strings[lang][key];
      if (vars) {
        for (const k of Object.keys(vars)) {
          text = text.replace(`{${k}}`, String(vars[k]));
        }
      }
      return text;
    },
    [lang]
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, t]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used inside <LanguageProvider>');
  return ctx;
}