/**
 * General explanations of each field of medicine. They describe the speciality, not equipment or
 * results at this hospital. A hospital doctor should read them before the site goes live.
 */
export type SpecialityCopy = {
  slug: string
  /** One line for lists. */
  line: string
  intro: string
  seesFor: string[]
  bring: string[]
}

const reports = 'Earlier prescriptions and discharge papers'

export const specialityCopy: readonly SpecialityCopy[] = [
  {
    slug: 'critical-care',
    line: 'Fever that will not settle, sugar, blood pressure, and intensive care',
    intro:
      'Physicians look after the whole body: infections, diabetes, blood pressure, breathing and everything that does not fit one organ. Critical care is the same skill at its most intense, for patients whose heart, lungs or kidneys need support around the clock.',
    seesFor: ['Fever for more than three days', 'Diabetes and blood pressure', 'Breathlessness and chest infections', 'Weakness or weight loss without a clear reason', 'Follow-up after an ICU stay'],
    bring: [reports, 'A list of every medicine you take', 'Your sugar or blood pressure readings'],
  },
  {
    slug: 'general-surgery',
    line: 'Hernia, gallstones, appendix, piles, abscess and diabetic wounds',
    intro:
      'General surgeons treat problems of the abdomen, skin and soft tissue that medicine alone cannot fix. Many operations can be done by laparoscopy, through cuts of about a centimetre, which usually means less pain and a shorter stay.',
    seesFor: ['Hernia', 'Gallbladder stones', 'Appendix pain', 'Piles, fissure and fistula', 'Lumps, abscesses and wounds that will not heal'],
    bring: [reports, 'Sonography or CT films, not only the report', 'Recent blood tests'],
  },
  {
    slug: 'orthopaedics',
    line: 'Fractures, joint pain, knee and hip replacement, sports injuries',
    intro:
      'Orthopaedic surgeons care for bones, joints, ligaments and muscles, from a fracture this morning to a knee that has hurt for ten years. Surgery is one option among several; many problems improve with medicine, support and exercise.',
    seesFor: ['Fractures and accidents', 'Knee, hip and shoulder pain', 'Back and neck pain', 'Sports injuries and ligament tears', 'Joint replacement advice'],
    bring: ['X-ray or MRI films', reports, 'Shoes or supports you use for the problem'],
  },
  {
    slug: 'cardiology',
    line: 'Chest pain, palpitations, blood pressure and heart check-ups',
    intro:
      'Cardiologists look after the heart and its blood vessels. An interventional cardiologist can also open narrowed arteries through a thin tube, without open surgery.',
    seesFor: ['Chest discomfort on walking or climbing stairs', 'Palpitations', 'Breathlessness or swollen feet', 'High blood pressure that is hard to control', 'Family history of early heart disease'],
    bring: ['Old ECGs, even if normal', 'Echo, stress test or angiography reports', 'A list of every medicine you take'],
  },
  {
    slug: 'neurology',
    line: 'Headache, fits, stroke, numbness, tremor and memory',
    intro:
      'Neurologists treat diseases of the brain, spinal cord and nerves with medicine. They also guide recovery after a stroke and the long-term control of epilepsy.',
    seesFor: ['Frequent or severe headaches', 'Fits', 'Numbness, tingling or weakness', 'Tremor or trouble walking', 'Memory changes', 'Follow-up after a stroke'],
    bring: ['MRI or CT films', 'A phone video of the fit or tremor, if you have one', reports],
  },
  {
    slug: 'neurosurgery',
    line: 'Slipped disc, spine problems, head injury and brain tumours',
    intro:
      'Neurosurgeons operate on the brain, spine and nerves. Most people with back pain never need an operation; a neurosurgeon can tell you clearly whether you do.',
    seesFor: ['Slipped disc and sciatica', 'Spine injury or narrowing', 'Follow-up after a head injury', 'Brain or spine tumours', 'A second opinion before spine surgery'],
    bring: ['MRI films with the report', reports, 'Notes on what makes the pain better or worse'],
  },
  {
    slug: 'nephrology',
    line: 'Kidney disease, dialysis advice and transplant follow-up',
    intro:
      'Nephrologists look after the kidneys. Kidney disease is often silent, so people with diabetes or high blood pressure benefit from a check even when they feel well.',
    seesFor: ['High creatinine', 'Protein or blood in urine', 'Swelling of the face or feet', 'Diabetes or blood pressure affecting the kidneys', 'Dialysis and transplant advice'],
    bring: ['Creatinine and urine reports, oldest first', 'Sonography of the kidneys', 'A list of painkillers you take'],
  },
  {
    slug: 'oncosurgery',
    line: 'Lumps, biopsies, and surgery for cancer',
    intro:
      'Cancer surgeons find out what a lump is and, when it is cancer, plan its removal together with the other treatments. Most lumps turn out not to be cancer. The sooner one is checked, the more choices there are.',
    seesFor: ['A new lump anywhere, including the breast', 'A mouth ulcer that has not healed in three weeks', 'A biopsy report you want explained', 'Planning surgery for a known cancer', 'A second opinion'],
    bring: ['Biopsy slides and reports', 'CT, MRI or PET films', reports],
  },
  {
    slug: 'ent',
    line: 'Hearing, sinus, tonsils, voice and dizziness',
    intro:
      'ENT surgeons treat the ear, nose and throat. With an endoscope they can see deep into the nose and throat without a cut, and many operations are done the same way.',
    seesFor: ['Hearing loss or ear discharge', 'Blocked nose and sinus trouble', 'Repeated tonsil infections', 'Hoarse voice for more than three weeks', 'Dizziness and vertigo'],
    bring: ['Hearing tests, if you have them', 'CT films of the sinuses', reports],
  },
  {
    slug: 'vascular-surgery',
    line: 'Varicose veins, diabetic foot and blocked leg arteries',
    intro:
      'Vascular surgeons treat arteries and veins outside the heart. For people with diabetes, early care of a foot wound can be the difference between healing and losing the foot.',
    seesFor: ['Varicose veins', 'Foot wounds in diabetes', 'Leg pain on walking that stops with rest', 'Swelling in one leg', 'Cold or discoloured toes'],
    bring: ['Doppler reports', 'Your sugar readings', reports],
  },
  {
    slug: 'plastic-surgery',
    line: 'Burns, scars, reconstruction and cosmetic surgery',
    intro:
      'Plastic surgeons restore form and function after injury, burns or cancer surgery, and also perform cosmetic operations. A first visit is for talking: what you want, what is realistic, and what recovery involves.',
    seesFor: ['Burn scars and contractures', 'Reconstruction after injury or surgery', 'Nose, eyelid, face and neck surgery', 'Breast surgery', 'Arm and thigh lift'],
    bring: ['Photographs from before the injury, if relevant', reports, 'Your questions, written down'],
  },
  {
    slug: 'dermatology',
    line: 'Acne, rashes, fungal infection, hair fall and pigmentation',
    intro:
      'Dermatologists treat skin, hair and nails. Skin problems often look alike and need opposite treatment, so avoid steroid creams from the chemist until someone has looked.',
    seesFor: ['Acne and scars', 'Itching, rashes and fungal infection', 'Hair fall', 'Pigmentation', 'A mole that is changing'],
    bring: ['Every cream you have used so far', 'Photographs, if the rash comes and goes', reports],
  },
  {
    slug: 'psychiatry',
    line: 'Low mood, anxiety, sleep, addiction and family counselling',
    intro:
      'Psychiatrists are doctors for the mind. Depression, anxiety and addiction are illnesses and can be treated. What you say in the room stays private.',
    seesFor: ['Low mood or loss of interest', 'Anxiety, panic and stress', 'Poor sleep', 'Alcohol, tobacco or drug dependence', 'Anger, marital or career difficulties', 'Schizophrenia'],
    bring: ['Any medicines you take now or took before', 'Someone you trust, if you would like company', reports],
  },
  {
    slug: 'dental',
    line: 'Toothache, fillings, root canal, cleaning and crowns',
    intro:
      'The dental clinic looks after teeth and gums for the whole family. A cleaning and check-up twice a year prevents most of the painful visits.',
    seesFor: ['Toothache and sensitivity', 'Fillings and root canal treatment', 'Bleeding gums', 'Cleaning and check-ups', 'Broken or missing teeth'],
    bring: ['Earlier dental X-rays', 'A list of medicines, especially blood thinners', 'Your sugar level, if you have diabetes'],
  },
]

export const copyFor = (slug: string) => specialityCopy.find((copy) => copy.slug === slug)
