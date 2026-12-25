// The main course is a journey across India: one place per unit, and a traveller met at some of
// them. The script course and Kids World have no places.

import type { PersonId, PlaceId } from '@/components/art';
import type { Localized, Unit } from '@/lib/types';

export type Stop = { place: PlaceId; name: Localized; host?: PersonId };

/** One list per section, in unit order. */
const STOPS: Stop[][] = [
  [
    { place: 'varanasi', name: { en: 'Varanasi', hi: 'वाराणसी', mr: 'वाराणसी' }, host: 'kabira' },
    { place: 'jaipur', name: { en: 'Jaipur', hi: 'जयपुर', mr: 'जयपूर' }, host: 'mira' },
    { place: 'kutch', name: { en: 'Rann of Kutch', hi: 'कच्छ का रण', mr: 'कच्छचे रण' } },
    { place: 'srinagar', name: { en: 'Srinagar', hi: 'श्रीनगर', mr: 'श्रीनगर' } },
    { place: 'punjab', name: { en: 'Punjab', hi: 'पंजाब', mr: 'पंजाब' }, host: 'arjuna' },
    { place: 'hampi', name: { en: 'Hampi', hi: 'हम्पी', mr: 'हंपी' } },
    { place: 'konark', name: { en: 'Konark', hi: 'कोणार्क', mr: 'कोणार्क' } },
    { place: 'kaziranga', name: { en: 'Kaziranga', hi: 'काज़ीरंगा', mr: 'काझीरंगा' }, host: 'lata' },
    { place: 'kerala', name: { en: 'Kerala backwaters', hi: 'केरल के बैकवाटर', mr: 'केरळचे बॅकवॉटर' } },
    { place: 'kanyakumari', name: { en: 'Kanyakumari', hi: 'कन्याकुमारी', mr: 'कन्याकुमारी' }, host: 'ravi' },
  ],
  [
    { place: 'madurai', name: { en: 'Madurai', hi: 'मदुरै', mr: 'मदुराई' }, host: 'mira' },
    { place: 'mysuru', name: { en: 'Mysuru', hi: 'मैसूरु', mr: 'म्हैसूर' } },
    { place: 'hyderabad', name: { en: 'Hyderabad', hi: 'हैदराबाद', mr: 'हैदराबाद' }, host: 'ravi' },
    { place: 'mumbai', name: { en: 'Mumbai', hi: 'मुंबई', mr: 'मुंबई' }, host: 'kabira' },
    { place: 'ujjain', name: { en: 'Ujjain', hi: 'उज्जैन', mr: 'उज्जैन' } },
    { place: 'rishikesh', name: { en: 'Rishikesh', hi: 'ऋषिकेश', mr: 'ऋषिकेश' } },
    { place: 'nalanda', name: { en: 'Nalanda', hi: 'नालंदा', mr: 'नालंदा' }, host: 'arjuna' },
    { place: 'darjeeling', name: { en: 'Darjeeling', hi: 'दार्जिलिंग', mr: 'दार्जिलिंग' }, host: 'lata' },
    { place: 'kolkata', name: { en: 'Kolkata', hi: 'कोलकाता', mr: 'कोलकाता' } },
    { place: 'sundarbans', name: { en: 'Sundarbans', hi: 'सुंदरबन', mr: 'सुंदरबन' } },
  ],
  [
    { place: 'puri', name: { en: 'Puri', hi: 'पुरी', mr: 'पुरी' }, host: 'ravi' },
    { place: 'mahabalipuram', name: { en: 'Mahabalipuram', hi: 'महाबलीपुरम', mr: 'महाबलीपुरम' }, host: 'mira' },
    { place: 'goa', name: { en: 'Goa', hi: 'गोवा', mr: 'गोवा' }, host: 'lata' },
    { place: 'ajanta', name: { en: 'Ajanta', hi: 'अजंता', mr: 'अजिंठा' } },
    { place: 'jaisalmer', name: { en: 'Jaisalmer', hi: 'जैसलमेर', mr: 'जैसलमेर' }, host: 'kabira' },
    { place: 'delhi', name: { en: 'Delhi', hi: 'दिल्ली', mr: 'दिल्ली' } },
    { place: 'ladakh', name: { en: 'Ladakh', hi: 'लद्दाख', mr: 'लडाख' } },
    { place: 'shimla', name: { en: 'Shimla', hi: 'शिमला', mr: 'शिमला' }, host: 'lata' },
    { place: 'meghalaya', name: { en: 'Meghalaya', hi: 'मेघालय', mr: 'मेघालय' }, host: 'arjuna' },
    { place: 'narmada', name: { en: 'Narmada', hi: 'नर्मदा', mr: 'नर्मदा' }, host: 'ravi' },
  ],
  [
    { place: 'santiniketan', name: { en: 'Santiniketan', hi: 'शांतिनिकेतन', mr: 'शांतिनिकेतन' }, host: 'mira' },
    { place: 'amritsar', name: { en: 'Amritsar', hi: 'अमृतसर', mr: 'अमृतसर' }, host: 'arjuna' },
    { place: 'thanjavur', name: { en: 'Thanjavur', hi: 'तंजावुर', mr: 'तंजावर' }, host: 'ravi' },
    { place: 'lucknow', name: { en: 'Lucknow', hi: 'लखनऊ', mr: 'लखनौ' }, host: 'kabira' },
    { place: 'agra', name: { en: 'Agra', hi: 'आगरा', mr: 'आग्रा' } },
    { place: 'sriharikota', name: { en: 'Sriharikota', hi: 'श्रीहरिकोटा', mr: 'श्रीहरिकोटा' }, host: 'lata' },
    { place: 'flowervalley', name: { en: 'Valley of Flowers', hi: 'फूलों की घाटी', mr: 'फुलांची दरी' } },
    { place: 'tawang', name: { en: 'Tawang', hi: 'तवांग', mr: 'तवांग' } },
    { place: 'udaipur', name: { en: 'Udaipur', hi: 'उदयपुर', mr: 'उदयपूर' }, host: 'mira' },
    { place: 'chilika', name: { en: 'Chilika', hi: 'चिलिका', mr: 'चिलिका' } },
  ],
  [
    { place: 'sanchi', name: { en: 'Sanchi', hi: 'सांची', mr: 'सांची' }, host: 'ravi' },
    { place: 'gangtok', name: { en: 'Gangtok', hi: 'गंगटोक', mr: 'गंगटोक' }, host: 'lata' },
    { place: 'kanchipuram', name: { en: 'Kanchipuram', hi: 'कांचीपुरम', mr: 'कांचीपुरम' }, host: 'mira' },
    { place: 'prayagraj', name: { en: 'Prayagraj', hi: 'प्रयागराज', mr: 'प्रयागराज' }, host: 'arjuna' },
    { place: 'pune', name: { en: 'Pune', hi: 'पुणे', mr: 'पुणे' }, host: 'kabira' },
    { place: 'gir', name: { en: 'Gir', hi: 'गिर', mr: 'गीर' }, host: 'lata' },
    { place: 'chitrakoot', name: { en: 'Chitrakoot', hi: 'चित्रकूट', mr: 'चित्रकूट' }, host: 'ravi' },
    { place: 'rameswaram', name: { en: 'Rameswaram', hi: 'रामेश्वरम', mr: 'रामेश्वरम' }, host: 'arjuna' },
    { place: 'bithoor', name: { en: 'Bithoor', hi: 'बिठूर', mr: 'बिठूर' }, host: 'mira' },
    { place: 'kurukshetra', name: { en: 'Kurukshetra', hi: 'कुरुक्षेत्र', mr: 'कुरुक्षेत्र' }, host: 'kabira' },
  ],
  [
    { place: 'bharatpur', name: { en: 'Bharatpur', hi: 'भरतपुर', mr: 'भरतपूर' }, host: 'lata' },
    { place: 'gwalior', name: { en: 'Gwalior', hi: 'ग्वालियर', mr: 'ग्वाल्हेर' }, host: 'ravi' },
    { place: 'almora', name: { en: 'Almora', hi: 'अल्मोड़ा', mr: 'अल्मोडा' }, host: 'kabira' },
    { place: 'nilgiri', name: { en: 'Nilgiri Hills', hi: 'नीलगिरि', mr: 'निलगिरी' }, host: 'arjuna' },
    { place: 'surat', name: { en: 'Surat', hi: 'सूरत', mr: 'सुरत' }, host: 'mira' },
    { place: 'loktak', name: { en: 'Loktak Lake', hi: 'लोकटक झील', mr: 'लोकटक सरोवर' }, host: 'lata' },
    { place: 'nashik', name: { en: 'Nashik', hi: 'नासिक', mr: 'नाशिक' }, host: 'ravi' },
    { place: 'bhopal', name: { en: 'Bhopal', hi: 'भोपाल', mr: 'भोपाळ' }, host: 'kabira' },
    { place: 'madhubani', name: { en: 'Madhubani', hi: 'मधुबनी', mr: 'मधुबनी' }, host: 'mira' },
    { place: 'bhimbetka', name: { en: 'Bhimbetka', hi: 'भीमबेटका', mr: 'भीमबेटका' }, host: 'arjuna' },
  ],
  [
    { place: 'sambhar', name: { en: 'Sambhar Salt Lake', hi: 'सांभर झील', mr: 'सांभर सरोवर' }, host: 'arjuna' },
    { place: 'vijayapura', name: { en: 'Vijayapura', hi: 'विजयपुर', mr: 'विजापूर' }, host: 'mira' },
    { place: 'patna', name: { en: 'Patna', hi: 'पटना', mr: 'पाटणा' }, host: 'lata' },
    { place: 'rajgir', name: { en: 'Rajgir', hi: 'राजगीर', mr: 'राजगीर' }, host: 'arjuna' },
    { place: 'paithan', name: { en: 'Paithan', hi: 'पैठण', mr: 'पैठण' }, host: 'kabira' },
    { place: 'ramtek', name: { en: 'Ramtek', hi: 'रामटेक', mr: 'रामटेक' }, host: 'ravi' },
    { place: 'kotdwar', name: { en: 'Kotdwar', hi: 'कोटद्वार', mr: 'कोटद्वार' }, host: 'mira' },
    { place: 'thrissur', name: { en: 'Thrissur', hi: 'त्रिशूर', mr: 'त्रिशूर' }, host: 'lata' },
    { place: 'nainital', name: { en: 'Nainital', hi: 'नैनीताल', mr: 'नैनिताल' }, host: 'ravi' },
    { place: 'spiti', name: { en: 'Spiti Valley', hi: 'स्पीति घाटी', mr: 'स्पिती खोरे' }, host: 'kabira' },
  ],
];

export function stopOf(unit: Unit): Stop | undefined {
  return unit.course === 'adult' ? STOPS[unit.section - 1]?.[unit.order - 1] : undefined;
}
