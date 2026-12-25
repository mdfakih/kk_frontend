/**
 * Symptom guide. It only points to a speciality; it never names a disease.
 * Must be read and approved by a hospital doctor before the site goes live.
 */
export type Outcome = { kind: 'speciality'; slug: string } | { kind: 'emergency' } | { kind: 'call'; why: string }
export type Symptom = { id: string; text: string; words: string; outcome: Outcome }
export type SymptomGroup = { id: string; label: string; symptoms: Symptom[] }

const to = (slug: string): Outcome => ({ kind: 'speciality', slug })
const emergency: Outcome = { kind: 'emergency' }
const s = (id: string, text: string, outcome: Outcome, words = ''): Symptom => ({ id, text, words, outcome })

export const symptomGroups: readonly SymptomGroup[] = [
  {
    id: 'chest', label: 'Chest and breathing',
    symptoms: [
      s('chest-pain-now', 'Chest pain or pressure right now', emergency, 'heart attack seene mein dard'),
      s('breathless-rest', 'Hard to breathe even while sitting', emergency, 'saans asthma'),
      s('chest-exertion', 'Chest discomfort when I walk or climb stairs', to('cardiology'), 'heart angina'),
      s('palpitations', 'Heart racing or skipping beats', to('cardiology'), 'dhadkan palpitation'),
      s('bp', 'High blood pressure', to('critical-care'), 'bp hypertension'),
      s('cough', 'Cough for more than two weeks', to('critical-care'), 'khansi tb'),
    ],
  },
  {
    id: 'head', label: 'Head, nerves and mind',
    symptoms: [
      s('stroke', 'Sudden weakness on one side, drooping face or slurred speech', emergency, 'stroke paralysis lakwa'),
      s('fit-now', 'A fit that is happening now or does not stop', emergency, 'seizure mirgi'),
      s('headache', 'Headaches that keep coming back', to('neurology'), 'migraine sar dard'),
      s('fits', 'Fits in the past', to('neurology'), 'seizure epilepsy mirgi'),
      s('numb', 'Numbness, tingling or tremor', to('neurology'), 'jhunjhuni'),
      s('mood', 'Low mood, worry or poor sleep', to('psychiatry'), 'depression anxiety neend tension'),
      s('addiction', 'Alcohol, tobacco or drug dependence', to('psychiatry'), 'nasha sharab'),
      s('self-harm', 'Thoughts of ending my life', emergency, 'suicide'),
    ],
  },
  {
    id: 'stomach', label: 'Stomach and digestion',
    symptoms: [
      s('severe-belly', 'Sudden severe pain in the abdomen', emergency, 'pet dard'),
      s('vomit-blood', 'Vomiting blood or black stools', emergency, 'khoon ulti'),
      s('gallstone', 'Pain on the right side after oily food', to('general-surgery'), 'gallbladder stone pathri'),
      s('hernia', 'A swelling in the groin or belly that comes and goes', to('general-surgery'), 'hernia'),
      s('piles', 'Pain or bleeding while passing stool', to('general-surgery'), 'piles bawasir fissure'),
      s('acidity', 'Acidity, gas or indigestion', to('critical-care'), 'acidity gas'),
    ],
  },
  {
    id: 'bones', label: 'Bones, joints and back',
    symptoms: [
      s('fracture', 'A fall or accident, and I cannot move or put weight on it', emergency, 'fracture broken haddi'),
      s('knee', 'Knee, hip or shoulder pain', to('orthopaedics'), 'ghutna joint arthritis'),
      s('sports', 'Sports injury or twisted ankle', to('orthopaedics'), 'ligament moch'),
      s('back', 'Back or neck pain', to('orthopaedics'), 'kamar dard'),
      s('sciatica', 'Back pain running down the leg, or a known slipped disc', to('neurosurgery'), 'sciatica disc'),
    ],
  },
  {
    id: 'kidney', label: 'Kidneys and urine',
    symptoms: [
      s('creatinine', 'High creatinine or protein in urine', to('nephrology'), 'kidney gurda'),
      s('swelling', 'Swelling of the face or both feet', to('nephrology'), 'soojan'),
      s('dialysis', 'On dialysis, or had a transplant', to('nephrology'), 'dialysis'),
      s('burning', 'Burning while passing urine', to('critical-care'), 'uti peshab infection'),
    ],
  },
  {
    id: 'ent', label: 'Ear, nose, throat and teeth',
    symptoms: [
      s('ear', 'Ear pain, discharge or hearing loss', to('ent'), 'kaan'),
      s('sinus', 'Blocked nose or sinus pain', to('ent'), 'naak sinus'),
      s('throat', 'Repeated sore throat or hoarse voice', to('ent'), 'gala tonsil'),
      s('vertigo', 'Dizziness, room spinning', to('ent'), 'chakkar vertigo'),
      s('tooth', 'Toothache or bleeding gums', to('dental'), 'daant'),
      s('ulcer', 'A mouth ulcer not healed in three weeks', to('oncosurgery'), 'chhala cancer'),
    ],
  },
  {
    id: 'skin', label: 'Skin, hair and wounds',
    symptoms: [
      s('burn', 'A large or deep burn', emergency, 'jalna'),
      s('rash', 'Itching, rash or fungal infection', to('dermatology'), 'khujli daad'),
      s('acne', 'Acne, pigmentation or hair fall', to('dermatology'), 'pimple baal'),
      s('scar', 'Scars or cosmetic surgery', to('plastic-surgery'), 'cosmetic nose'),
      s('foot', 'A foot wound with diabetes', to('vascular-surgery'), 'sugar pair ghav'),
      s('veins', 'Swollen, twisted leg veins', to('vascular-surgery'), 'varicose'),
      s('lump', 'A new lump in the breast or anywhere else', to('oncosurgery'), 'gaanth cancer'),
    ],
  },
  {
    id: 'general', label: 'General, children and pregnancy',
    symptoms: [
      s('fever', 'Fever for more than three days', to('critical-care'), 'bukhar malaria dengue typhoid'),
      s('diabetes', 'Diabetes or thyroid', to('critical-care'), 'sugar thyroid'),
      s('weight', 'Weight loss or tiredness without a reason', to('critical-care'), 'kamzori'),
      s('child', 'My child is unwell', { kind: 'call', why: 'Our online list has no children’s specialist. Please phone, and we will tell you who can see your child.' }, 'baby bachcha pediatric'),
      s('pregnancy', 'Pregnancy or women’s health', { kind: 'call', why: 'Our online list has no maternity specialist. Please phone, and we will guide you. For bleeding or severe pain in pregnancy, come to emergency at once.' }, 'pregnant garbh periods'),
      s('other', 'Something else', { kind: 'call', why: 'Tell us what is happening by phone, and we will point you to the right doctor.' }),
    ],
  },
]

export const allSymptoms: readonly Symptom[] = symptomGroups.flatMap((group) => group.symptoms)

export function searchSymptoms(query: string): Symptom[] {
  const words = query.toLowerCase().split(/\s+/).filter((word) => word.length > 1)
  if (words.length === 0) return []
  return allSymptoms.filter((symptom) => {
    const haystack = `${symptom.text} ${symptom.words}`.toLowerCase()
    return words.every((word) => haystack.includes(word))
  })
}
