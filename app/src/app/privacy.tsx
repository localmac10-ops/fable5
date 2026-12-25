// Privacy policy (also the public policy URL for the Play Store listing: <web app>/privacy).
// Readable without a profile. Keep it in step with what the app actually does.

import { useState } from 'react';

import { Card, H, Muted, Page, Segmented, TopBar } from '@/components/screens/kit';
import { goBack } from '@/components/screens/nav';
import { size, T } from '@/components/ui';
import { LANG_OPTIONS } from '@/lib/langs';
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
  mr: {
    title: 'गोपनीयता धोरण',
    back: 'मागे',
    updated: `शेवटचा बदल ${UPDATED}`,
    intro:
      'शुक (शुकः) हे संस्कृत शिकण्याचे मोफत, ना-नफा, ओपन-सोर्स ॲप आहे. यात जाहिराती, ॲपमधली खरेदी, ॲनालिटिक्स किंवा पाळत नाही. हे धोरण अँड्रॉइड ॲप आणि वेब ॲप दोन्हींना लागू आहे.',
    sections: [
      {
        h: 'तुमच्या डिव्हाइसवर काय राहते',
        p: [
          'प्रोफाइल (पहिले नाव किंवा टोपणनाव, प्राणी किंवा पक्ष्याचे चित्र, भाषा आणि शिकण्याच्या सेटिंग्ज), शिकण्याची प्रगती, ऐच्छिक 4 अंकी पालक पिन आणि तुम्ही लिहिलेल्या अडचणी फक्त तुमच्या डिव्हाइसवर साठवल्या जातात (वेब ॲपमध्ये ब्राउझरमध्ये).',
          'शुक ईमेल, फोन नंबर, ठिकाण, संपर्क, फोटो, मायक्रोफोन किंवा कॅमेरा मागत नाही, आणि खाते तयार करत नाही.',
        ],
      },
      {
        h: 'ऐच्छिक क्लाउड सिंक',
        p: [
          'तुम्ही सेटिंग्जमध्ये (मुलांसाठी पालक विभागात) चालू करेपर्यंत क्लाउड सिंक बंद असते. चालू केल्यावर डिव्हाइसवरच्या प्रत्येक प्रोफाइलची वर सांगितलेली माहिती, पालक पिनसह, शुकच्या डेटाबेसमध्ये अपलोड होते, म्हणजे तुम्हाला बॅकअप ठेवता येतो आणि एकापेक्षा जास्त डिव्हाइस वापरता येतात.',
          'डेटाबेस Supabase मुंबई, भारत इथे होस्ट करते. माहिती HTTPS ने पाठवली जाते. तुमची प्रत तुमच्या डिव्हाइसवर तयार झालेल्या 20 अक्षरांच्या यादृच्छिक सिंक कोडने उघडते. कोडचा फक्त एकतर्फी हॅश साठवला जातो, त्यामुळे आम्ही नावाने तुमची माहिती शोधू शकत नाही; आणि ज्याच्याकडे तुमचा कोड आहे त्याला ती बघता आणि बदलता येते: कोड फक्त तुमच्या कुटुंबालाच द्या.',
          'क्लाउड प्रत पुसण्यासाठी सिंक सेटिंग्जमध्ये "बंद करा आणि क्लाउड प्रत पुसून टाका" निवडा. ती लगेच पुसली जाते. ॲप काढून टाकले किंवा ब्राउझरची माहिती पुसली तर त्या डिव्हाइसवरची प्रत पुसली जाते.',
        ],
      },
      {
        h: 'मुले',
        p: [
          'बालजगत 5 ते 10 वर्षांच्या मुलांसाठी, पालकांसोबत वापरण्यासाठी बनवले आहे. मुलाच्या प्रोफाइलसाठी फक्त पहिले नाव किंवा टोपणनाव लागते. सेटिंग्ज, प्रोफाइल आणि क्लाउड सिंक पालक कुलुपाच्या मागे आहेत. मुलांसाठी जाहिराती, चॅट, सोशल सुविधा किंवा ॲपबाहेर नेणाऱ्या लिंक नाहीत.',
        ],
      },
      {
        h: 'माहिती देणे',
        p: [
          'आम्ही तुमची माहिती विकत नाही, कोणाला देत नाही, आणि जाहिरातींसाठी वापरत नाही. वेब ॲप Vercel वरून चालते; त्यांचे सर्व्हर सुरक्षितता आणि विश्वासार्हतेसाठी नेहमीच्या विनंत्यांची नोंद (जसे IP पत्ता) ठेवतात. फॉन्ट आणि अभ्यासक्रम ॲपमध्येच आहेत.',
        ],
      },
      {
        h: 'संपर्क आणि बदल',
        p: [`प्रश्न किंवा विनंती: ${ISSUES} इथे issue उघडा. हे धोरण बदलले तर नवी आवृत्ती नव्या तारखेसह इथेच दिसेल.`],
      },
    ],
  },
  pa: {
    title: 'ਨਿੱਜਤਾ ਨੀਤੀ',
    back: 'ਪਿੱਛੇ',
    updated: `ਆਖ਼ਰੀ ਤਬਦੀਲੀ ${UPDATED}`,
    intro:
      'ਸ਼ੁਕ (शुकः) ਸੰਸਕ੍ਰਿਤ ਸਿੱਖਣ ਲਈ ਇੱਕ ਮੁਫ਼ਤ, ਗ਼ੈਰ-ਮੁਨਾਫ਼ਾ, ਓਪਨ-ਸੋਰਸ ਐਪ ਹੈ। ਇਸ ਵਿੱਚ ਨਾ ਇਸ਼ਤਿਹਾਰ ਹਨ, ਨਾ ਐਪ ਅੰਦਰ ਖ਼ਰੀਦਦਾਰੀ, ਨਾ ਐਨਾਲਿਟਿਕਸ, ਨਾ ਨਿਗਰਾਨੀ। ਇਹ ਨੀਤੀ ਐਂਡਰਾਇਡ ਐਪ ਅਤੇ ਵੈੱਬ ਐਪ ਦੋਹਾਂ ਉੱਤੇ ਲਾਗੂ ਹੈ।',
    sections: [
      {
        h: 'ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਉੱਤੇ ਕੀ ਰਹਿੰਦਾ ਹੈ',
        p: [
          'ਪ੍ਰੋਫ਼ਾਈਲਾਂ (ਪਹਿਲਾ ਨਾਂ ਜਾਂ ਛੋਟਾ ਨਾਂ, ਜਾਨਵਰ ਜਾਂ ਪੰਛੀ ਦੀ ਤਸਵੀਰ, ਭਾਸ਼ਾ ਅਤੇ ਸਿੱਖਣ ਦੀਆਂ ਸੈਟਿੰਗਾਂ), ਸਿੱਖਣ ਦੀ ਤਰੱਕੀ, ਮਾਪਿਆਂ ਦਾ 4 ਅੰਕਾਂ ਵਾਲਾ ਪਿੰਨ (ਜੇ ਰੱਖੋ) ਅਤੇ ਤੁਹਾਡੀਆਂ ਲਿਖੀਆਂ ਸਮੱਸਿਆਵਾਂ ਸਿਰਫ਼ ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਉੱਤੇ ਸਾਂਭੀਆਂ ਜਾਂਦੀਆਂ ਹਨ (ਵੈੱਬ ਐਪ ਵਿੱਚ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ)।',
          'ਸ਼ੁਕ ਈਮੇਲ, ਫ਼ੋਨ ਨੰਬਰ, ਟਿਕਾਣਾ, ਸੰਪਰਕ, ਫ਼ੋਟੋਆਂ, ਮਾਈਕਰੋਫ਼ੋਨ ਜਾਂ ਕੈਮਰਾ ਨਹੀਂ ਮੰਗਦਾ, ਅਤੇ ਕੋਈ ਖਾਤਾ ਨਹੀਂ ਬਣਾਉਂਦਾ।',
        ],
      },
      {
        h: 'ਮਰਜ਼ੀ ਦਾ ਕਲਾਊਡ ਸਿੰਕ',
        p: [
          'ਕਲਾਊਡ ਸਿੰਕ ਉਦੋਂ ਤੱਕ ਬੰਦ ਰਹਿੰਦਾ ਹੈ, ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਇਸ ਨੂੰ ਸੈਟਿੰਗਾਂ ਵਿੱਚ (ਬੱਚਿਆਂ ਲਈ ਮਾਪਿਆਂ ਦੇ ਹਿੱਸੇ ਵਿੱਚ) ਚਾਲੂ ਨਹੀਂ ਕਰਦੇ। ਚਾਲੂ ਹੋਣ ਉੱਤੇ ਡਿਵਾਈਸ ਦੀ ਹਰ ਪ੍ਰੋਫ਼ਾਈਲ ਦੀ ਉੱਪਰ ਦੱਸੀ ਜਾਣਕਾਰੀ, ਮਾਪਿਆਂ ਦੇ ਪਿੰਨ ਸਮੇਤ, ਸ਼ੁਕ ਦੇ ਡੇਟਾਬੇਸ ਵਿੱਚ ਅੱਪਲੋਡ ਹੁੰਦੀ ਹੈ, ਤਾਂ ਜੋ ਤੁਸੀਂ ਬੈਕਅੱਪ ਰੱਖ ਸਕੋ ਅਤੇ ਇੱਕ ਤੋਂ ਵੱਧ ਡਿਵਾਈਸ ਵਰਤ ਸਕੋ।',
          'ਡੇਟਾਬੇਸ Supabase ਵੱਲੋਂ ਮੁੰਬਈ, ਭਾਰਤ ਵਿੱਚ ਰੱਖਿਆ ਗਿਆ ਹੈ। ਜਾਣਕਾਰੀ HTTPS ਰਾਹੀਂ ਭੇਜੀ ਜਾਂਦੀ ਹੈ। ਤੁਹਾਡੀ ਕਾਪੀ ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਉੱਤੇ ਬਣੇ 20 ਅੱਖਰਾਂ ਦੇ ਇੱਕ ਬੇਤਰਤੀਬੇ ਸਿੰਕ ਕੋਡ ਨਾਲ ਖੁੱਲ੍ਹਦੀ ਹੈ। ਕੋਡ ਦਾ ਸਿਰਫ਼ ਇੱਕ-ਪਾਸੜ ਹੈਸ਼ ਸਾਂਭਿਆ ਜਾਂਦਾ ਹੈ, ਇਸ ਲਈ ਅਸੀਂ ਨਾਂ ਨਾਲ ਤੁਹਾਡੀ ਜਾਣਕਾਰੀ ਨਹੀਂ ਲੱਭ ਸਕਦੇ; ਅਤੇ ਜਿਸ ਕੋਲ ਤੁਹਾਡਾ ਕੋਡ ਹੈ, ਉਹ ਇਸ ਨੂੰ ਦੇਖ ਅਤੇ ਬਦਲ ਸਕਦਾ ਹੈ: ਕੋਡ ਸਿਰਫ਼ ਆਪਣੇ ਪਰਿਵਾਰ ਨੂੰ ਦਿਓ।',
          'ਕਲਾਊਡ ਕਾਪੀ ਮਿਟਾਉਣ ਲਈ ਸਿੰਕ ਸੈਟਿੰਗਾਂ ਵਿੱਚ "ਬੰਦ ਕਰੋ ਅਤੇ ਕਲਾਊਡ ਕਾਪੀ ਮਿਟਾਓ" ਚੁਣੋ। ਇਹ ਤੁਰੰਤ ਮਿਟ ਜਾਂਦੀ ਹੈ। ਐਪ ਹਟਾਉਣ ਜਾਂ ਬ੍ਰਾਊਜ਼ਰ ਦਾ ਡੇਟਾ ਸਾਫ਼ ਕਰਨ ਨਾਲ ਉਸ ਡਿਵਾਈਸ ਵਾਲੀ ਕਾਪੀ ਮਿਟ ਜਾਂਦੀ ਹੈ।',
        ],
      },
      {
        h: 'ਬੱਚੇ',
        p: [
          'ਬਾਲ ਜਗਤ 5 ਤੋਂ 10 ਸਾਲ ਦੇ ਬੱਚਿਆਂ ਲਈ, ਮਾਪਿਆਂ ਦੇ ਨਾਲ ਵਰਤਣ ਲਈ, ਬਣਾਇਆ ਗਿਆ ਹੈ। ਬੱਚੇ ਦੀ ਪ੍ਰੋਫ਼ਾਈਲ ਲਈ ਸਿਰਫ਼ ਪਹਿਲਾ ਨਾਂ ਜਾਂ ਛੋਟਾ ਨਾਂ ਚਾਹੀਦਾ ਹੈ। ਸੈਟਿੰਗਾਂ, ਪ੍ਰੋਫ਼ਾਈਲਾਂ ਅਤੇ ਕਲਾਊਡ ਸਿੰਕ ਮਾਪਿਆਂ ਦੇ ਤਾਲੇ ਪਿੱਛੇ ਹਨ। ਬੱਚਿਆਂ ਲਈ ਨਾ ਇਸ਼ਤਿਹਾਰ ਹਨ, ਨਾ ਚੈਟ, ਨਾ ਸੋਸ਼ਲ ਸਹੂਲਤਾਂ, ਨਾ ਐਪ ਤੋਂ ਬਾਹਰ ਲੈ ਜਾਣ ਵਾਲੇ ਲਿੰਕ।',
        ],
      },
      {
        h: 'ਜਾਣਕਾਰੀ ਸਾਂਝੀ ਕਰਨਾ',
        p: [
          'ਅਸੀਂ ਤੁਹਾਡੀ ਜਾਣਕਾਰੀ ਨਾ ਵੇਚਦੇ ਹਾਂ, ਨਾ ਸਾਂਝੀ ਕਰਦੇ ਹਾਂ, ਅਤੇ ਨਾ ਇਸ਼ਤਿਹਾਰਾਂ ਲਈ ਵਰਤਦੇ ਹਾਂ। ਵੈੱਬ ਐਪ Vercel ਤੋਂ ਚੱਲਦੀ ਹੈ, ਜਿਸ ਦੇ ਸਰਵਰ ਸੁਰੱਖਿਆ ਅਤੇ ਭਰੋਸੇਯੋਗਤਾ ਲਈ ਆਮ ਬੇਨਤੀਆਂ ਦਾ ਰਿਕਾਰਡ (ਜਿਵੇਂ IP ਪਤਾ) ਰੱਖਦੇ ਹਨ। ਫੌਂਟ ਅਤੇ ਕੋਰਸ ਐਪ ਦੇ ਅੰਦਰ ਹੀ ਹਨ।',
        ],
      },
      {
        h: 'ਸੰਪਰਕ ਅਤੇ ਤਬਦੀਲੀਆਂ',
        p: [`ਸਵਾਲ ਜਾਂ ਬੇਨਤੀਆਂ: ${ISSUES} ਉੱਤੇ ਇੱਕ issue ਖੋਲ੍ਹੋ। ਇਹ ਨੀਤੀ ਬਦਲੀ ਤਾਂ ਨਵਾਂ ਰੂਪ ਨਵੀਂ ਤਾਰੀਖ਼ ਨਾਲ ਇੱਥੇ ਹੀ ਦਿਸੇਗਾ।`],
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
        columns={2}
        options={LANG_OPTIONS}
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
