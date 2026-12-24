// The main course is a journey across India: one place per unit, and a traveller met at some of
// them. The script course and Kids World have no places.

import type { PersonId, PlaceId } from '@/components/art';
import type { Localized, Unit } from '@/lib/types';

export type Stop = { place: PlaceId; name: Localized; host?: PersonId };

/** One list per section, in unit order. */
const STOPS: Stop[][] = [
  [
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
  ],
  [
    { place: 'madurai', name: { en: 'Madurai', hi: 'मदुरै' }, host: 'mira' },
    { place: 'mysuru', name: { en: 'Mysuru', hi: 'मैसूरु' } },
    { place: 'hyderabad', name: { en: 'Hyderabad', hi: 'हैदराबाद' }, host: 'ravi' },
    { place: 'mumbai', name: { en: 'Mumbai', hi: 'मुंबई' }, host: 'kabira' },
    { place: 'ujjain', name: { en: 'Ujjain', hi: 'उज्जैन' } },
    { place: 'rishikesh', name: { en: 'Rishikesh', hi: 'ऋषिकेश' } },
    { place: 'nalanda', name: { en: 'Nalanda', hi: 'नालंदा' }, host: 'arjuna' },
    { place: 'darjeeling', name: { en: 'Darjeeling', hi: 'दार्जिलिंग' }, host: 'lata' },
    { place: 'kolkata', name: { en: 'Kolkata', hi: 'कोलकाता' } },
    { place: 'sundarbans', name: { en: 'Sundarbans', hi: 'सुंदरबन' } },
  ],
  [
    { place: 'puri', name: { en: 'Puri', hi: 'पुरी' }, host: 'ravi' },
    { place: 'mahabalipuram', name: { en: 'Mahabalipuram', hi: 'महाबलीपुरम' }, host: 'mira' },
    { place: 'goa', name: { en: 'Goa', hi: 'गोवा' }, host: 'lata' },
    { place: 'ajanta', name: { en: 'Ajanta', hi: 'अजंता' } },
    { place: 'jaisalmer', name: { en: 'Jaisalmer', hi: 'जैसलमेर' }, host: 'kabira' },
    { place: 'delhi', name: { en: 'Delhi', hi: 'दिल्ली' } },
    { place: 'ladakh', name: { en: 'Ladakh', hi: 'लद्दाख' } },
    { place: 'shimla', name: { en: 'Shimla', hi: 'शिमला' }, host: 'lata' },
    { place: 'meghalaya', name: { en: 'Meghalaya', hi: 'मेघालय' }, host: 'arjuna' },
    { place: 'narmada', name: { en: 'Narmada', hi: 'नर्मदा' }, host: 'ravi' },
  ],
  [
    { place: 'santiniketan', name: { en: 'Santiniketan', hi: 'शांतिनिकेतन' }, host: 'mira' },
    { place: 'amritsar', name: { en: 'Amritsar', hi: 'अमृतसर' }, host: 'arjuna' },
    { place: 'thanjavur', name: { en: 'Thanjavur', hi: 'तंजावुर' }, host: 'ravi' },
    { place: 'lucknow', name: { en: 'Lucknow', hi: 'लखनऊ' }, host: 'kabira' },
    { place: 'agra', name: { en: 'Agra', hi: 'आगरा' } },
    { place: 'sriharikota', name: { en: 'Sriharikota', hi: 'श्रीहरिकोटा' }, host: 'lata' },
    { place: 'flowervalley', name: { en: 'Valley of Flowers', hi: 'फूलों की घाटी' } },
    { place: 'tawang', name: { en: 'Tawang', hi: 'तवांग' } },
    { place: 'udaipur', name: { en: 'Udaipur', hi: 'उदयपुर' }, host: 'mira' },
    { place: 'chilika', name: { en: 'Chilika', hi: 'चिलिका' } },
  ],
  [
    { place: 'sanchi', name: { en: 'Sanchi', hi: 'सांची' }, host: 'ravi' },
    { place: 'gangtok', name: { en: 'Gangtok', hi: 'गंगटोक' }, host: 'lata' },
    { place: 'kanchipuram', name: { en: 'Kanchipuram', hi: 'कांचीपुरम' }, host: 'mira' },
    { place: 'prayagraj', name: { en: 'Prayagraj', hi: 'प्रयागराज' }, host: 'arjuna' },
    { place: 'pune', name: { en: 'Pune', hi: 'पुणे' }, host: 'kabira' },
    { place: 'gir', name: { en: 'Gir', hi: 'गिर' }, host: 'lata' },
    { place: 'chitrakoot', name: { en: 'Chitrakoot', hi: 'चित्रकूट' }, host: 'ravi' },
    { place: 'rameswaram', name: { en: 'Rameswaram', hi: 'रामेश्वरम' }, host: 'arjuna' },
    { place: 'bithoor', name: { en: 'Bithoor', hi: 'बिठूर' }, host: 'mira' },
    { place: 'kurukshetra', name: { en: 'Kurukshetra', hi: 'कुरुक्षेत्र' }, host: 'kabira' },
  ],
  [
    { place: 'bharatpur', name: { en: 'Bharatpur', hi: 'भरतपुर' }, host: 'lata' },
    { place: 'gwalior', name: { en: 'Gwalior', hi: 'ग्वालियर' }, host: 'ravi' },
    { place: 'almora', name: { en: 'Almora', hi: 'अल्मोड़ा' }, host: 'kabira' },
    { place: 'nilgiri', name: { en: 'Nilgiri Hills', hi: 'नीलगिरि' }, host: 'arjuna' },
    { place: 'surat', name: { en: 'Surat', hi: 'सूरत' }, host: 'mira' },
    { place: 'loktak', name: { en: 'Loktak Lake', hi: 'लोकटक झील' }, host: 'lata' },
    { place: 'nashik', name: { en: 'Nashik', hi: 'नासिक' }, host: 'ravi' },
    { place: 'bhopal', name: { en: 'Bhopal', hi: 'भोपाल' }, host: 'kabira' },
    { place: 'madhubani', name: { en: 'Madhubani', hi: 'मधुबनी' }, host: 'mira' },
    { place: 'bhimbetka', name: { en: 'Bhimbetka', hi: 'भीमबेटका' }, host: 'arjuna' },
  ],
  [
    { place: 'sambhar', name: { en: 'Sambhar Salt Lake', hi: 'सांभर झील' }, host: 'arjuna' },
    { place: 'vijayapura', name: { en: 'Vijayapura', hi: 'विजयपुर' }, host: 'mira' },
    { place: 'patna', name: { en: 'Patna', hi: 'पटना' }, host: 'lata' },
    { place: 'rajgir', name: { en: 'Rajgir', hi: 'राजगीर' }, host: 'arjuna' },
    { place: 'paithan', name: { en: 'Paithan', hi: 'पैठण' }, host: 'kabira' },
    { place: 'ramtek', name: { en: 'Ramtek', hi: 'रामटेक' }, host: 'ravi' },
    { place: 'kotdwar', name: { en: 'Kotdwar', hi: 'कोटद्वार' }, host: 'mira' },
    { place: 'thrissur', name: { en: 'Thrissur', hi: 'त्रिशूर' }, host: 'lata' },
    { place: 'nainital', name: { en: 'Nainital', hi: 'नैनीताल' }, host: 'ravi' },
    { place: 'spiti', name: { en: 'Spiti Valley', hi: 'स्पीति घाटी' }, host: 'kabira' },
  ],
];

export function stopOf(unit: Unit): Stop | undefined {
  return unit.course === 'adult' ? STOPS[unit.section - 1]?.[unit.order - 1] : undefined;
}
