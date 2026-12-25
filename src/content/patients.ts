export const visitSteps = [
  { title: 'Book', text: 'Online, or by phone. You get a reference number such as KK-7F3Q9M. Save it.' },
  { title: 'Come ten minutes early', text: 'Give your name or reference at the front desk. Bring your papers, films and a list of medicines.' },
  { title: 'See the doctor', text: 'Say what worries you most first. Ask what each test and medicine is for.' },
  { title: 'Before you leave', text: 'Check that you know what to take, for how long, and when to come back.' },
] as const

export const admissionPapers = [
  'Photo identity of the patient and of the person staying with them',
  'Doctor’s note advising admission',
  'All earlier reports, films and discharge papers',
  'Medicines in use, in their original strips',
  'Insurance card and policy copy, if you have cover',
  'A phone number that will be answered at night',
] as const

export const insuranceSteps = [
  { title: 'Ask before you are admitted', text: 'Phone us with the name of your insurer. We will tell you whether treatment can be cashless or whether you pay and claim it back.' },
  { title: 'Planned admission', text: 'Your insurer usually wants to hear from you two to three days ahead. Bring the policy, identity proof and the doctor’s note.' },
  { title: 'Emergency admission', text: 'Treatment comes first. A family member should inform the insurer as early as possible, usually within 24 hours.' },
  { title: 'Pay and claim', text: 'Keep every original bill, prescription, report and the discharge summary. The insurer will ask for them.' },
] as const

/** Paraphrased from the Charter of Patients’ Rights circulated by India’s health ministry. */
export const patientRights = [
  'Emergency care without waiting for payment',
  'An explanation of your illness and treatment in words you understand',
  'Your records, reports and an itemised bill',
  'To agree to, or refuse, surgery and special tests after hearing the risks',
  'Privacy, dignity and confidentiality',
  'A second opinion from a doctor of your choice',
  'A woman present when a male doctor examines a female patient',
  'To buy medicines and have tests done where you choose',
] as const

export type HealthCheck = { id: string; title: string; who: string; includes: string[] }

/** Proposals for the hospital to accept, change or remove. Shown with a "proposed" note, no prices. */
export const healthChecks: readonly HealthCheck[] = [
  { id: 'basic', title: 'Yearly check', who: 'Adults who feel well', includes: ['Blood count', 'Fasting sugar', 'Cholesterol', 'Kidney and liver tests', 'Urine test', 'Blood pressure and weight', 'Visit with a physician'] },
  { id: 'heart', title: 'Heart check', who: 'Over 40, smokers, or heart disease in the family', includes: ['ECG', 'Cholesterol', 'Fasting sugar and HbA1c', 'Kidney tests', 'Blood pressure', 'Visit with a cardiologist'] },
  { id: 'diabetes', title: 'Diabetes check', who: 'Anyone living with diabetes', includes: ['Fasting and after-meal sugar', 'HbA1c', 'Kidney tests and urine protein', 'Cholesterol', 'Foot examination', 'Visit with a physician'] },
  { id: 'kidney', title: 'Kidney check', who: 'Diabetes, high blood pressure or past stones', includes: ['Creatinine and electrolytes', 'Urine protein', 'Blood pressure', 'Kidney sonography', 'Visit with a nephrologist'] },
]
