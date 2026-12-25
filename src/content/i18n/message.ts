import type { Lang } from './types'

type Parts = { patient: string; doctor: string; when: string; reference: string; link: string; phone: string }
type Texts = { booked: (parts: Parts) => string; call: (parts: Parts) => string }

/** Messages the desk sends to a patient by hand. No speciality, no reason: other people may see the screen. */
export const messageTexts: Record<Lang, Texts> = {
  en: {
    booked: (p) => `Kazi Hospital, Bhiwandi. ${p.patient}, your appointment with ${p.doctor} is on ${p.when}. Reference: ${p.reference}. To change or cancel: ${p.link} or call ${p.phone}.`,
    call: (p) => `Kazi Hospital, Bhiwandi. ${p.patient}, ${p.doctor} is not available on ${p.when}. Please call ${p.phone} so we can find you another time. Reference: ${p.reference}.`,
  },
  hi: {
    booked: (p) => `काज़ी हॉस्पिटल, भिवंडी। ${p.patient}, ${p.doctor} के साथ आपका अपॉइंटमेंट ${p.when} को है। रेफ़रेंस: ${p.reference}। बदलने या रद्द करने के लिए: ${p.link} या फ़ोन करें ${p.phone}।`,
    call: (p) => `काज़ी हॉस्पिटल, भिवंडी। ${p.patient}, ${p.when} को ${p.doctor} उपलब्ध नहीं हैं। दूसरा समय तय करने के लिए कृपया ${p.phone} पर फ़ोन करें। आपके अपॉइंटमेंट का रेफ़रेंस: ${p.reference}।`,
  },
  mr: {
    booked: (p) => `काझी हॉस्पिटल, भिवंडी. ${p.patient}, ${p.doctor} यांच्याकडे तुमची अपॉइंटमेंट ${p.when} रोजी आहे. रेफरन्स: ${p.reference}. बदलण्यासाठी किंवा रद्द करण्यासाठी: ${p.link} किंवा फोन करा ${p.phone}.`,
    call: (p) => `काझी हॉस्पिटल, भिवंडी. ${p.patient}, ${p.when} रोजी ${p.doctor} उपलब्ध नाहीत. दुसरी वेळ ठरवण्यासाठी कृपया ${p.phone} वर फोन करा. तुमच्या अपॉइंटमेंटचा रेफरन्स: ${p.reference}.`,
  },
  ur: {
    booked: (p) => `قاضی ہسپتال، بھیونڈی۔ ${p.patient}، ${p.doctor} کے ساتھ آپ کا اپائنٹمنٹ ${p.when} کو ہے۔ ریفرنس: ${p.reference}۔ تبدیل یا منسوخ کرنے کے لیے: ${p.link} یا فون کریں ${p.phone}۔`,
    call: (p) => `قاضی ہسپتال، بھیونڈی۔ ${p.patient}، ${p.when} کو ${p.doctor} دستیاب نہیں ہیں۔ دوسرا وقت طے کرنے کے لیے براہ کرم ${p.phone} پر فون کریں۔ آپ کے اپائنٹمنٹ کا ریفرنس: ${p.reference}۔`,
  },
}
