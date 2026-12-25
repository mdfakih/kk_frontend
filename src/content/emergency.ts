/** Widely taught first-aid steps. Must be approved by a hospital doctor before the site goes live. */
export const redFlags: readonly string[] = [
  'Chest pain, pressure or tightness',
  'Face drooping, arm weakness or slurred speech',
  'Trouble breathing, or blue lips',
  'Bleeding that does not stop',
  'Fainting, confusion or a fit',
  'A serious accident, fall or head injury',
  'A large or deep burn',
  'Poisoning or an overdose',
]

export type FirstAid = { id: string; title: string; steps: string[]; avoid: string }

export const firstAid: readonly FirstAid[] = [
  { id: 'heart', title: 'Chest pain', steps: ['Call for help. Do not drive yourself.', 'Sit the person down, leaning back slightly. Loosen tight clothes.', 'If they collapse and are not breathing normally, start chest compressions: hard and fast in the centre of the chest, about two every second, until help arrives.'], avoid: 'Do not wait to see if it passes.' },
  { id: 'stroke', title: 'Signs of a stroke', steps: ['Ask them to smile, raise both arms and say a simple sentence. Trouble with any one is an emergency.', 'Note the time it began. Treatment depends on it.', 'Lay them on their side if they are drowsy.'], avoid: 'Do not give food, water or medicine by mouth.' },
  { id: 'bleeding', title: 'Heavy bleeding', steps: ['Press firmly on the wound with a clean cloth and do not let go.', 'If blood soaks through, add more cloth on top.', 'Lay the person down and keep them warm.'], avoid: 'Do not pull out anything stuck in the wound.' },
  { id: 'burn', title: 'Burns', steps: ['Hold the burn under cool running water for 20 minutes.', 'Take off rings, bangles and loose clothing near it.', 'Cover it loosely with cling film or a clean cloth.'], avoid: 'Do not use ice, toothpaste, oil or turmeric.' },
  { id: 'fit', title: 'A fit', steps: ['Move hard objects away and put something soft under the head.', 'Time it. If it lasts more than five minutes, it is an emergency.', 'When the shaking stops, roll them onto their side.'], avoid: 'Do not hold them down or put anything in the mouth.' },
  { id: 'fracture', title: 'Possible broken bone', steps: ['Keep the limb still, in the position you found it.', 'Support it with a folded cloth or a cushion.', 'After a fall from height or a road accident, do not move the head or neck.'], avoid: 'Do not try to straighten the bone.' },
]
