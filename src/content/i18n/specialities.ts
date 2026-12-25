import type { Lang } from './types'

type Translated = Record<Exclude<Lang, 'en'>, string>

/** English names come from the directory itself. */
const names: Record<string, Translated> = {
  'critical-care': { hi: 'बुख़ार, शुगर, बीपी और आईसीयू', mr: 'ताप, शुगर, बीपी आणि आयसीयू', ur: 'بخار، شوگر، بی پی اور آئی سی یو' },
  'general-surgery': { hi: 'जनरल और लैप्रोस्कोपिक सर्जरी', mr: 'जनरल आणि लॅप्रोस्कोपिक सर्जरी', ur: 'جنرل اور لیپروسکوپک سرجری' },
  orthopaedics: { hi: 'हड्डी और जोड़', mr: 'हाडे आणि सांधे', ur: 'ہڈی اور جوڑ' },
  cardiology: { hi: 'दिल', mr: 'हृदय', ur: 'دل' },
  neurology: { hi: 'दिमाग़ और नसें', mr: 'मेंदू आणि नसा', ur: 'دماغ اور اعصاب' },
  neurosurgery: { hi: 'दिमाग़ और रीढ़ की सर्जरी', mr: 'मेंदू आणि मणक्याची सर्जरी', ur: 'دماغ اور ریڑھ کی سرجری' },
  nephrology: { hi: 'किडनी', mr: 'मूत्रपिंड', ur: 'گردے' },
  oncosurgery: { hi: 'कैंसर सर्जरी', mr: 'कर्करोग सर्जरी', ur: 'کینسر سرجری' },
  ent: { hi: 'कान, नाक और गला', mr: 'कान, नाक आणि घसा', ur: 'کان، ناک اور گلا' },
  'vascular-surgery': { hi: 'नसों की सर्जरी', mr: 'रक्तवाहिन्यांची सर्जरी', ur: 'خون کی نالیوں کی سرجری' },
  'plastic-surgery': { hi: 'प्लास्टिक सर्जरी', mr: 'प्लास्टिक सर्जरी', ur: 'پلاسٹک سرجری' },
  dermatology: { hi: 'त्वचा और बाल', mr: 'त्वचा आणि केस', ur: 'جلد اور بال' },
  psychiatry: { hi: 'मानसिक स्वास्थ्य', mr: 'मानसिक आरोग्य', ur: 'ذہنی صحت' },
  dental: { hi: 'दाँत', mr: 'दात', ur: 'دانت' },
}

export function specialityName(slug: string, english: string, lang: Lang): string {
  return lang === 'en' ? english : (names[slug]?.[lang] ?? english)
}
