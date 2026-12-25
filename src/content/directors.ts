/** Letters from the hospital's existing About page, lightly corrected for spelling and shortened. */
export const directors = [
  {
    name: 'Dr. Yasin Rashid Kazi',
    role: 'Director',
    photo: '/people/dr-yasin-kazi.webp',
    letter: [
      'It gives me immense pleasure to see the expansion of Khatoonbi Kazi Multispeciality Hospital accomplished.',
      'Over 20 years of service to this township we have proved our ability with a very high index of success. With a stronger medical and nursing team we have further strengthened the foundation of our hospital, and have been overcoming complex problems from time to time.',
      'We aim to achieve more in the days to come and, as a result, serve the population. We will do whatever is necessary to reach our goals.',
    ],
  },
  {
    name: 'Dr. Reshma Yasin Kazi',
    role: 'Chief Executive Officer',
    photo: '/people/dr-reshma-kazi.webp',
    letter: [
      'With over 20 years of experience, we believe in excellence, teamwork, integrity and caring as essentials for the well-being of our staff and patients.',
      'We are here to serve and enrich the quality of life of patients suffering from disease, through well developed human expertise and the greatest respect for human dignity and life.',
      'We understand the emotional needs of patients and their families, and will meet them to the fullest of human abilities.',
    ],
  },
] as const

/** Quoted by Dr. Reshma Kazi in the original letter. */
export const promise = {
  lines: ['But I have promises to keep,', 'And miles to go before I sleep.'],
  source: 'Robert Frost, as quoted by Dr. Reshma Yasin Kazi in a letter to patients',
} as const
