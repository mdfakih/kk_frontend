export type Lang = 'en' | 'hi' | 'mr' | 'ur'
export type Gender = 'female' | 'male' | 'other' | 'undisclosed'

/** Latin digits everywhere, so times and phone numbers read the same in every language. */
export const languages: readonly { id: Lang; label: string; locale: string; dir: 'ltr' | 'rtl' }[] = [
  { id: 'en', label: 'English', locale: 'en-IN', dir: 'ltr' },
  { id: 'hi', label: 'हिन्दी', locale: 'hi-IN-u-nu-latn', dir: 'ltr' },
  { id: 'mr', label: 'मराठी', locale: 'mr-IN-u-nu-latn', dir: 'ltr' },
  { id: 'ur', label: 'اردو', locale: 'ur-IN-u-nu-latn', dir: 'rtl' },
]
