// The main course is a journey across India: one place per unit, and a traveller met at some of
// them. The script course and Kids World have no places.

import type { PersonId, PlaceId } from '@/components/art';
import type { Localized, Unit } from '@/lib/types';

export type Stop = { place: PlaceId; name: Localized; host?: PersonId };

/** One list per section, in unit order. */
const STOPS: Stop[][] = [
  [
    { place: 'varanasi', name: { en: 'Varanasi', hi: 'वाराणसी', mr: 'वाराणसी', pa: 'ਵਾਰਾਣਸੀ' }, host: 'kabira' },
    { place: 'jaipur', name: { en: 'Jaipur', hi: 'जयपुर', mr: 'जयपूर', pa: 'ਜੈਪੁਰ' }, host: 'mira' },
    { place: 'kutch', name: { en: 'Rann of Kutch', hi: 'कच्छ का रण', mr: 'कच्छचे रण', pa: 'ਕੱਛ ਦਾ ਰਣ' } },
    { place: 'srinagar', name: { en: 'Srinagar', hi: 'श्रीनगर', mr: 'श्रीनगर', pa: 'ਸ੍ਰੀਨਗਰ' } },
    { place: 'punjab', name: { en: 'Punjab', hi: 'पंजाब', mr: 'पंजाब', pa: 'ਪੰਜਾਬ' }, host: 'arjuna' },
    { place: 'hampi', name: { en: 'Hampi', hi: 'हम्पी', mr: 'हंपी', pa: 'ਹੰਪੀ' } },
    { place: 'konark', name: { en: 'Konark', hi: 'कोणार्क', mr: 'कोणार्क', pa: 'ਕੋਨਾਰਕ' } },
    { place: 'kaziranga', name: { en: 'Kaziranga', hi: 'काज़ीरंगा', mr: 'काझीरंगा', pa: 'ਕਾਜ਼ੀਰੰਗਾ' }, host: 'lata' },
    { place: 'kerala', name: { en: 'Kerala backwaters', hi: 'केरल के बैकवाटर', mr: 'केरळचे बॅकवॉटर', pa: 'ਕੇਰਲ ਦੇ ਬੈਕਵਾਟਰ' } },
    { place: 'kanyakumari', name: { en: 'Kanyakumari', hi: 'कन्याकुमारी', mr: 'कन्याकुमारी', pa: 'ਕੰਨਿਆਕੁਮਾਰੀ' }, host: 'ravi' },
  ],
  [
    { place: 'madurai', name: { en: 'Madurai', hi: 'मदुरै', mr: 'मदुराई', pa: 'ਮਦੁਰਾਈ' }, host: 'mira' },
    { place: 'mysuru', name: { en: 'Mysuru', hi: 'मैसूरु', mr: 'म्हैसूर', pa: 'ਮੈਸੂਰ' } },
    { place: 'hyderabad', name: { en: 'Hyderabad', hi: 'हैदराबाद', mr: 'हैदराबाद', pa: 'ਹੈਦਰਾਬਾਦ' }, host: 'ravi' },
    { place: 'mumbai', name: { en: 'Mumbai', hi: 'मुंबई', mr: 'मुंबई', pa: 'ਮੁੰਬਈ' }, host: 'kabira' },
    { place: 'ujjain', name: { en: 'Ujjain', hi: 'उज्जैन', mr: 'उज्जैन', pa: 'ਉੱਜੈਨ' } },
    { place: 'rishikesh', name: { en: 'Rishikesh', hi: 'ऋषिकेश', mr: 'ऋषिकेश', pa: 'ਰਿਸ਼ੀਕੇਸ਼' } },
    { place: 'nalanda', name: { en: 'Nalanda', hi: 'नालंदा', mr: 'नालंदा', pa: 'ਨਾਲੰਦਾ' }, host: 'arjuna' },
    { place: 'darjeeling', name: { en: 'Darjeeling', hi: 'दार्जिलिंग', mr: 'दार्जिलिंग', pa: 'ਦਾਰਜੀਲਿੰਗ' }, host: 'lata' },
    { place: 'kolkata', name: { en: 'Kolkata', hi: 'कोलकाता', mr: 'कोलकाता', pa: 'ਕੋਲਕਾਤਾ' } },
    { place: 'sundarbans', name: { en: 'Sundarbans', hi: 'सुंदरबन', mr: 'सुंदरबन', pa: 'ਸੁੰਦਰਬਨ' } },
  ],
  [
    { place: 'puri', name: { en: 'Puri', hi: 'पुरी', mr: 'पुरी', pa: 'ਪੁਰੀ' }, host: 'ravi' },
    { place: 'mahabalipuram', name: { en: 'Mahabalipuram', hi: 'महाबलीपुरम', mr: 'महाबलीपुरम', pa: 'ਮਹਾਬਲੀਪੁਰਮ' }, host: 'mira' },
    { place: 'goa', name: { en: 'Goa', hi: 'गोवा', mr: 'गोवा', pa: 'ਗੋਆ' }, host: 'lata' },
    { place: 'ajanta', name: { en: 'Ajanta', hi: 'अजंता', mr: 'अजिंठा', pa: 'ਅਜੰਤਾ' } },
    { place: 'jaisalmer', name: { en: 'Jaisalmer', hi: 'जैसलमेर', mr: 'जैसलमेर', pa: 'ਜੈਸਲਮੇਰ' }, host: 'kabira' },
    { place: 'delhi', name: { en: 'Delhi', hi: 'दिल्ली', mr: 'दिल्ली', pa: 'ਦਿੱਲੀ' } },
    { place: 'ladakh', name: { en: 'Ladakh', hi: 'लद्दाख', mr: 'लडाख', pa: 'ਲੱਦਾਖ਼' } },
    { place: 'shimla', name: { en: 'Shimla', hi: 'शिमला', mr: 'शिमला', pa: 'ਸ਼ਿਮਲਾ' }, host: 'lata' },
    { place: 'meghalaya', name: { en: 'Meghalaya', hi: 'मेघालय', mr: 'मेघालय', pa: 'ਮੇਘਾਲਿਆ' }, host: 'arjuna' },
    { place: 'narmada', name: { en: 'Narmada', hi: 'नर्मदा', mr: 'नर्मदा', pa: 'ਨਰਮਦਾ' }, host: 'ravi' },
  ],
  [
    { place: 'santiniketan', name: { en: 'Santiniketan', hi: 'शांतिनिकेतन', mr: 'शांतिनिकेतन', pa: 'ਸ਼ਾਂਤੀਨਿਕੇਤਨ' }, host: 'mira' },
    { place: 'amritsar', name: { en: 'Amritsar', hi: 'अमृतसर', mr: 'अमृतसर', pa: 'ਅੰਮ੍ਰਿਤਸਰ' }, host: 'arjuna' },
    { place: 'thanjavur', name: { en: 'Thanjavur', hi: 'तंजावुर', mr: 'तंजावर', pa: 'ਤੰਜਾਵੁਰ' }, host: 'ravi' },
    { place: 'lucknow', name: { en: 'Lucknow', hi: 'लखनऊ', mr: 'लखनौ', pa: 'ਲਖਨਊ' }, host: 'kabira' },
    { place: 'agra', name: { en: 'Agra', hi: 'आगरा', mr: 'आग्रा', pa: 'ਆਗਰਾ' } },
    { place: 'sriharikota', name: { en: 'Sriharikota', hi: 'श्रीहरिकोटा', mr: 'श्रीहरिकोटा', pa: 'ਸ੍ਰੀਹਰੀਕੋਟਾ' }, host: 'lata' },
    { place: 'flowervalley', name: { en: 'Valley of Flowers', hi: 'फूलों की घाटी', mr: 'फुलांची दरी', pa: 'ਫੁੱਲਾਂ ਦੀ ਘਾਟੀ' } },
    { place: 'tawang', name: { en: 'Tawang', hi: 'तवांग', mr: 'तवांग', pa: 'ਤਵਾਂਗ' } },
    { place: 'udaipur', name: { en: 'Udaipur', hi: 'उदयपुर', mr: 'उदयपूर', pa: 'ਉਦੈਪੁਰ' }, host: 'mira' },
    { place: 'chilika', name: { en: 'Chilika', hi: 'चिलिका', mr: 'चिलिका', pa: 'ਚਿਲਿਕਾ' } },
  ],
  [
    { place: 'sanchi', name: { en: 'Sanchi', hi: 'सांची', mr: 'सांची', pa: 'ਸਾਂਚੀ' }, host: 'ravi' },
    { place: 'gangtok', name: { en: 'Gangtok', hi: 'गंगटोक', mr: 'गंगटोक', pa: 'ਗੰਗਟੋਕ' }, host: 'lata' },
    { place: 'kanchipuram', name: { en: 'Kanchipuram', hi: 'कांचीपुरम', mr: 'कांचीपुरम', pa: 'ਕਾਂਚੀਪੁਰਮ' }, host: 'mira' },
    { place: 'prayagraj', name: { en: 'Prayagraj', hi: 'प्रयागराज', mr: 'प्रयागराज', pa: 'ਪ੍ਰਯਾਗਰਾਜ' }, host: 'arjuna' },
    { place: 'pune', name: { en: 'Pune', hi: 'पुणे', mr: 'पुणे', pa: 'ਪੁਣੇ' }, host: 'kabira' },
    { place: 'gir', name: { en: 'Gir', hi: 'गिर', mr: 'गीर', pa: 'ਗਿਰ' }, host: 'lata' },
    { place: 'chitrakoot', name: { en: 'Chitrakoot', hi: 'चित्रकूट', mr: 'चित्रकूट', pa: 'ਚਿੱਤਰਕੂਟ' }, host: 'ravi' },
    { place: 'rameswaram', name: { en: 'Rameswaram', hi: 'रामेश्वरम', mr: 'रामेश्वरम', pa: 'ਰਾਮੇਸ਼ਵਰਮ' }, host: 'arjuna' },
    { place: 'bithoor', name: { en: 'Bithoor', hi: 'बिठूर', mr: 'बिठूर', pa: 'ਬਿਠੂਰ' }, host: 'mira' },
    { place: 'kurukshetra', name: { en: 'Kurukshetra', hi: 'कुरुक्षेत्र', mr: 'कुरुक्षेत्र', pa: 'ਕੁਰੂਕਸ਼ੇਤਰ' }, host: 'kabira' },
  ],
  [
    { place: 'bharatpur', name: { en: 'Bharatpur', hi: 'भरतपुर', mr: 'भरतपूर', pa: 'ਭਰਤਪੁਰ' }, host: 'lata' },
    { place: 'gwalior', name: { en: 'Gwalior', hi: 'ग्वालियर', mr: 'ग्वाल्हेर', pa: 'ਗਵਾਲੀਅਰ' }, host: 'ravi' },
    { place: 'almora', name: { en: 'Almora', hi: 'अल्मोड़ा', mr: 'अल्मोडा', pa: 'ਅਲਮੋੜਾ' }, host: 'kabira' },
    { place: 'nilgiri', name: { en: 'Nilgiri Hills', hi: 'नीलगिरि', mr: 'निलगिरी', pa: 'ਨੀਲਗਿਰੀ' }, host: 'arjuna' },
    { place: 'surat', name: { en: 'Surat', hi: 'सूरत', mr: 'सुरत', pa: 'ਸੂਰਤ' }, host: 'mira' },
    { place: 'loktak', name: { en: 'Loktak Lake', hi: 'लोकटक झील', mr: 'लोकटक सरोवर', pa: 'ਲੋਕਟਕ ਝੀਲ' }, host: 'lata' },
    { place: 'nashik', name: { en: 'Nashik', hi: 'नासिक', mr: 'नाशिक', pa: 'ਨਾਸਿਕ' }, host: 'ravi' },
    { place: 'bhopal', name: { en: 'Bhopal', hi: 'भोपाल', mr: 'भोपाळ', pa: 'ਭੋਪਾਲ' }, host: 'kabira' },
    { place: 'madhubani', name: { en: 'Madhubani', hi: 'मधुबनी', mr: 'मधुबनी', pa: 'ਮਧੂਬਨੀ' }, host: 'mira' },
    { place: 'bhimbetka', name: { en: 'Bhimbetka', hi: 'भीमबेटका', mr: 'भीमबेटका', pa: 'ਭੀਮਬੇਟਕਾ' }, host: 'arjuna' },
  ],
  [
    { place: 'sambhar', name: { en: 'Sambhar Salt Lake', hi: 'सांभर झील', mr: 'सांभर सरोवर', pa: 'ਸਾਂਭਰ ਝੀਲ' }, host: 'arjuna' },
    { place: 'vijayapura', name: { en: 'Vijayapura', hi: 'विजयपुर', mr: 'विजापूर', pa: 'ਵਿਜੈਪੁਰਾ' }, host: 'mira' },
    { place: 'patna', name: { en: 'Patna', hi: 'पटना', mr: 'पाटणा', pa: 'ਪਟਨਾ' }, host: 'lata' },
    { place: 'rajgir', name: { en: 'Rajgir', hi: 'राजगीर', mr: 'राजगीर', pa: 'ਰਾਜਗੀਰ' }, host: 'arjuna' },
    { place: 'paithan', name: { en: 'Paithan', hi: 'पैठण', mr: 'पैठण', pa: 'ਪੈਠਣ' }, host: 'kabira' },
    { place: 'ramtek', name: { en: 'Ramtek', hi: 'रामटेक', mr: 'रामटेक', pa: 'ਰਾਮਟੇਕ' }, host: 'ravi' },
    { place: 'kotdwar', name: { en: 'Kotdwar', hi: 'कोटद्वार', mr: 'कोटद्वार', pa: 'ਕੋਟਦੁਆਰ' }, host: 'mira' },
    { place: 'thrissur', name: { en: 'Thrissur', hi: 'त्रिशूर', mr: 'त्रिशूर', pa: 'ਤ੍ਰਿਸ਼ੂਰ' }, host: 'lata' },
    { place: 'nainital', name: { en: 'Nainital', hi: 'नैनीताल', mr: 'नैनिताल', pa: 'ਨੈਨੀਤਾਲ' }, host: 'ravi' },
    { place: 'spiti', name: { en: 'Spiti Valley', hi: 'स्पीति घाटी', mr: 'स्पिती खोरे', pa: 'ਸਪੀਤੀ ਘਾਟੀ' }, host: 'kabira' },
  ],
];

export function stopOf(unit: Unit): Stop | undefined {
  return unit.course === 'adult' ? STOPS[unit.section - 1]?.[unit.order - 1] : undefined;
}
