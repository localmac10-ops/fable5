// Privacy policy (also the public policy URL for the Play Store listing: <web app>/privacy).
// Readable without a profile. Keep it in step with what the app actually does.

import { useState } from 'react';

import { Card, H, Muted, Page, Segmented, TopBar } from '@/components/screens/kit';
import { goBack } from '@/components/screens/nav';
import { size, T } from '@/components/ui';
import { useApp } from '@/lib/progress/store';
import type { Lang } from '@/lib/types';

const UPDATED = '2026-10-23';
const ISSUES = 'https://github.com/localmac10-ops/fable5/issues';

type Section = { h: string; p: string[] };

const POLICY: Record<Lang, { title: string; back: string; updated: string; intro: string; sections: Section[] }> = {
  en: {
    title: 'Privacy policy',
    back: 'Back',
    updated: `Last updated ${UPDATED}`,
    intro:
      'Shuka (शुकः) is a free, nonprofit, open-source app for learning Sanskrit. It has no ads, no in-app purchases, no analytics and no tracking. This policy covers the Android app and the web app.',
    sections: [
      {
        h: 'What stays on your device',
        p: [
          'Profiles (a first name or nickname, an animal or bird avatar, language and learning settings), learning progress, the optional 4-digit parent PIN and any problem reports you write are saved only on your device (in the browser for the web app).',
          'Shuka does not ask for an email, phone number, location, contacts, photos, microphone or camera, and does not create an account.',
        ],
      },
      {
        h: 'Optional cloud sync',
        p: [
          'Cloud sync is off until you turn it on in Settings (or, for children, in the parent area). When it is on, the data above for every profile on the device, including the parent PIN, is uploaded to Shuka’s database so you can back it up and use more than one device.',
          'The database is hosted by Supabase in Mumbai, India. Data is sent over HTTPS. Your copy is opened by a random 20-character sync code made on your device. Only a one-way hash of the code is stored, so we cannot look up your data by name, and anyone who has your code can see and change it: share it only with your family.',
          'To delete the cloud copy, choose "Turn off and delete cloud copy" in the sync settings. It is deleted at once. Uninstalling the app or clearing browser data deletes the copy on that device.',
        ],
      },
      {
        h: 'Children',
        p: [
          'Kids World is designed for children aged 5 to 10 with a parent. A child profile needs only a first name or nickname. Settings, profiles and cloud sync are behind a parent gate. There are no ads, chat, social features or links out of the app for children.',
        ],
      },
      {
        h: 'Sharing',
        p: [
          'We do not sell or share your data, and we do not use it for advertising. The web app is served by Vercel, whose servers keep standard request logs (such as IP addresses) for security and reliability. Fonts and course content are built into the app.',
        ],
      },
      {
        h: 'Contact and changes',
        p: [
          `Questions or requests: open an issue at ${ISSUES}. If this policy changes, the new version will be shown here with a new date.`,
        ],
      },
    ],
  },
  hi: {
    title: 'निजता नीति',
    back: 'वापस',
    updated: `अंतिम अद्यतन ${UPDATED}`,
    intro:
      'शुक (शुकः) संस्कृत सीखने का एक निःशुल्क, गैर-लाभकारी, ओपन-सोर्स ऐप है। इसमें कोई विज्ञापन, इन-ऐप ख़रीद, एनालिटिक्स या ट्रैकिंग नहीं है। यह नीति एंड्रॉइड ऐप और वेब ऐप दोनों पर लागू है।',
    sections: [
      {
        h: 'आपके डिवाइस पर क्या रहता है',
        p: [
          'प्रोफ़ाइल (पहला नाम या उपनाम, पशु-पक्षी अवतार, भाषा और सीखने की सेटिंग्स), सीखने की प्रगति, वैकल्पिक 4-अंकों का अभिभावक पिन और आपकी लिखी समस्या-रिपोर्ट केवल आपके डिवाइस पर सहेजी जाती हैं (वेब ऐप में ब्राउज़र में)।',
          'शुक ईमेल, फ़ोन नंबर, स्थान, संपर्क, फ़ोटो, माइक्रोफ़ोन या कैमरा नहीं माँगता, और कोई खाता नहीं बनाता।',
        ],
      },
      {
        h: 'वैकल्पिक क्लाउड सिंक',
        p: [
          'क्लाउड सिंक तब तक बंद रहता है जब तक आप उसे सेटिंग्स में (बच्चों के लिए अभिभावक क्षेत्र में) चालू न करें। चालू होने पर डिवाइस की हर प्रोफ़ाइल का ऊपर बताया गया डेटा, अभिभावक पिन सहित, शुक के डेटाबेस में अपलोड होता है ताकि आप बैकअप रख सकें और एक से अधिक डिवाइस इस्तेमाल कर सकें।',
          'डेटाबेस Supabase द्वारा मुंबई, भारत में होस्ट किया जाता है। डेटा HTTPS से भेजा जाता है। आपकी प्रति आपके डिवाइस पर बने 20 अक्षरों के एक यादृच्छिक सिंक कोड से खुलती है। कोड का केवल एक-तरफ़ा हैश सहेजा जाता है, इसलिए हम नाम से आपका डेटा नहीं खोज सकते; और जिसके पास आपका कोड है वह उसे देख और बदल सकता है: कोड केवल अपने परिवार को दें।',
          'क्लाउड प्रति मिटाने के लिए सिंक सेटिंग्स में "बंद करें और क्लाउड प्रति मिटाएँ" चुनें। वह तुरंत मिट जाती है। ऐप हटाने या ब्राउज़र डेटा साफ़ करने से उस डिवाइस की प्रति मिट जाती है।',
        ],
      },
      {
        h: 'बच्चे',
        p: [
          'किड्स वर्ल्ड 5 से 10 वर्ष के बच्चों के लिए, अभिभावक के साथ, बनाया गया है। बच्चे की प्रोफ़ाइल के लिए केवल पहला नाम या उपनाम चाहिए। सेटिंग्स, प्रोफ़ाइल और क्लाउड सिंक अभिभावक-द्वार के पीछे हैं। बच्चों के लिए कोई विज्ञापन, चैट, सोशल फ़ीचर या ऐप से बाहर के लिंक नहीं हैं।',
        ],
      },
      {
        h: 'साझा करना',
        p: [
          'हम आपका डेटा न बेचते हैं, न साझा करते हैं, और न विज्ञापन के लिए इस्तेमाल करते हैं। वेब ऐप Vercel से चलता है, जिसके सर्वर सुरक्षा और विश्वसनीयता के लिए सामान्य अनुरोध-लॉग (जैसे IP पता) रखते हैं। फ़ॉन्ट और पाठ्य-सामग्री ऐप में ही शामिल हैं।',
        ],
      },
      {
        h: 'संपर्क और बदलाव',
        p: [`प्रश्न या अनुरोध: ${ISSUES} पर एक issue खोलें। यह नीति बदलने पर नया संस्करण नई तारीख़ के साथ यहीं दिखेगा।`],
      },
    ],
  },
};

export default function Privacy() {
  const { profile } = useApp();
  const [lang, setLang] = useState<Lang>(profile?.lang ?? 'en');
  const t = POLICY[lang];
  return (
    <Page header={<TopBar title={t.title} backLabel={t.back} onBack={() => goBack('/')} />}>
      <Segmented<Lang>
        label="Language / भाषा"
        value={lang}
        onChange={setLang}
        options={[
          { value: 'en', label: 'English' },
          { value: 'hi', label: 'हिन्दी' },
        ]}
      />
      <Muted style={{ fontSize: size.xs }}>{t.updated}</Muted>
      <T>{t.intro}</T>
      {t.sections.map((s) => (
        <Card key={s.h}>
          <H size={size.lg}>{s.h}</H>
          {s.p.map((p) => (
            <T key={p}>{p}</T>
          ))}
        </Card>
      ))}
    </Page>
  );
}
