import type { PosterTarget } from '@/lib/poster'
import type { Lang } from './types'

type PosterCopy = {
  /** Big line, and a smaller one below it. */
  titles: Record<PosterTarget, { head: string; line: string }>
  steps: readonly [string, string, string]
  noPhone: string
  open: string
}

/**
 * Words on the printed posters.
 * Hindi, Marathi and Urdu need a read-through by a native speaker at the hospital before printing.
 */
export const posterCopy: Record<Lang, PosterCopy> = {
  en: {
    titles: {
      book: { head: 'Book your doctor with your phone', line: 'Choose the doctor and the time that suit you.' },
      doctor: { head: 'Book this doctor with your phone', line: 'See the free times and take one.' },
      speciality: { head: 'Book with your phone', line: 'See the free times and take one.' },
      symptoms: { head: 'Which doctor do I need?', line: 'Tell us where it hurts. We show you who to see.' },
      manage: { head: 'Change or cancel your appointment', line: 'You need your reference and your mobile number.' },
      feedback: { head: 'How did we do?', line: 'Tell us what was good and what was not.' },
    },
    steps: ['Open your phone’s camera', 'Point it at this code', 'Tap the link that appears'],
    noPhone: 'No smartphone? Call us or ask at reception',
    open: 'Open day and night',
  },
  hi: {
    titles: {
      book: { head: 'अपने फ़ोन से डॉक्टर का समय लें', line: 'अपनी पसंद का डॉक्टर और समय चुनें।' },
      doctor: { head: 'अपने फ़ोन से इन डॉक्टर का समय लें', line: 'खाली समय देखें और अपना समय चुनें।' },
      speciality: { head: 'अपने फ़ोन से समय लें', line: 'खाली समय देखें और अपना समय चुनें।' },
      symptoms: { head: 'मुझे किस डॉक्टर के पास जाना चाहिए?', line: 'बताएँ कि तकलीफ़ कहाँ है। हम सही डॉक्टर बताएँगे।' },
      manage: { head: 'अपॉइंटमेंट बदलें या रद्द करें', line: 'रेफ़रेंस और मोबाइल नंबर साथ रखें।' },
      feedback: { head: 'आपका अनुभव कैसा रहा?', line: 'बताएँ क्या अच्छा लगा और क्या नहीं।' },
    },
    steps: ['फ़ोन का कैमरा खोलें', 'उसे इस कोड पर रखें', 'जो लिंक दिखे उसे दबाएँ'],
    noPhone: 'स्मार्टफ़ोन नहीं है? फ़ोन करें या रिसेप्शन पर पूछें',
    open: 'दिन-रात खुला',
  },
  mr: {
    titles: {
      book: { head: 'तुमच्या फोनवरून डॉक्टरांची वेळ घ्या', line: 'तुमच्या सोयीचे डॉक्टर आणि वेळ निवडा.' },
      doctor: { head: 'तुमच्या फोनवरून या डॉक्टरांची वेळ घ्या', line: 'मोकळ्या वेळा पहा आणि एक निवडा.' },
      speciality: { head: 'तुमच्या फोनवरून वेळ घ्या', line: 'मोकळ्या वेळा पहा आणि एक निवडा.' },
      symptoms: { head: 'मला कोणत्या डॉक्टरांकडे जायला हवे?', line: 'त्रास कुठे आहे ते सांगा. आम्ही योग्य डॉक्टर सांगतो.' },
      manage: { head: 'अपॉइंटमेंट बदला किंवा रद्द करा', line: 'रेफरन्स आणि मोबाइल नंबर जवळ ठेवा.' },
      feedback: { head: 'तुमचा अनुभव कसा होता?', line: 'काय चांगले वाटले आणि काय नाही ते सांगा.' },
    },
    steps: ['फोनचा कॅमेरा उघडा', 'तो या कोडवर धरा', 'दिसणाऱ्या लिंकवर दाबा'],
    noPhone: 'स्मार्टफोन नाही? फोन करा किंवा रिसेप्शनवर विचारा',
    open: 'दिवसरात्र खुले',
  },
  ur: {
    titles: {
      book: { head: 'اپنے فون سے ڈاکٹر کا وقت لیں', line: 'اپنی پسند کا ڈاکٹر اور وقت چنیں۔' },
      doctor: { head: 'اپنے فون سے ان ڈاکٹر کا وقت لیں', line: 'خالی وقت دیکھیں اور اپنا وقت چنیں۔' },
      speciality: { head: 'اپنے فون سے وقت لیں', line: 'خالی وقت دیکھیں اور اپنا وقت چنیں۔' },
      symptoms: { head: 'مجھے کس ڈاکٹر کے پاس جانا چاہیے؟', line: 'بتائیں تکلیف کہاں ہے۔ ہم صحیح ڈاکٹر بتائیں گے۔' },
      manage: { head: 'اپائنٹمنٹ بدلیں یا منسوخ کریں', line: 'ریفرنس اور موبائل نمبر ساتھ رکھیں۔' },
      feedback: { head: 'آپ کا تجربہ کیسا رہا؟', line: 'بتائیں کیا اچھا لگا اور کیا نہیں۔' },
    },
    steps: ['فون کا کیمرا کھولیں', 'اسے اس کوڈ پر رکھیں', 'جو لنک نظر آئے اسے دبائیں'],
    noPhone: 'اسمارٹ فون نہیں ہے؟ فون کریں یا ریسپشن پر پوچھیں',
    open: 'دن رات کھلا',
  },
}
