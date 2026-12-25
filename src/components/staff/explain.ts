import { ApiError } from '@/lib/api/client'

const messages: Record<string, string> = {
  STALE: 'The patient or a colleague has changed this appointment meanwhile. Please look again: the list now shows the present state.',
  NOT_CHANGEABLE: 'This appointment can no longer be changed.',
  UNAUTHENTICATED: 'You have been signed out. Reload the page and sign in again.',
  NETWORK: 'No answer from the server. Check whether it was saved before you try again.',
  VALIDATION: 'Please check what you entered.',
  SLOT_TAKEN: 'Another patient has that time. Please choose a different one.',
  SLOT_UNAVAILABLE: 'The doctor cannot be booked at that time. Leave, a hidden profile or changed hours can be the reason.',
  EMAIL_TAKEN: 'There is already an account with this email.',
  FORBIDDEN: 'Your account is not allowed to do this.',
  NOT_FOUND: 'This entry does not exist any more. Reload the page.',
  RATE_LIMITED: 'Too many tries. Wait 15 minutes and try again.',
}

export function explainStaffError(error: unknown): string {
  if (!(error instanceof ApiError)) return 'Something went wrong. Please try again.'
  return messages[error.code] ?? error.message
}
