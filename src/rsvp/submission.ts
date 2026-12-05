import { rsvp } from '../content/rsvp'

export type Attendance = '' | 'accepted' | 'declined'

export type Adult = {
  firstName: string
  lastName: string
  attendance: Attendance
  dietary: string
}

export type ContactMethod = 'email' | 'phone'

export type RsvpDraft = {
  adults: Adult[]
  invitedChildren: number
  attendingChildren: number
  childrenDietary: string
  contact: { method: ContactMethod | ''; value: string }
  message: string
}

export function rsvpIsClosed(now = Date.now()) {
  return now >= Date.parse(rsvp.deadline.cutoff)
}

export function simulateRsvpSubmission(draft: RsvpDraft) {
  return {
    ...draft,
    adults: draft.adults.map((adult) => ({
      ...adult,
      firstName: adult.firstName.trim(),
      lastName: adult.lastName.trim(),
      dietary: adult.attendance === 'accepted' ? adult.dietary.trim() : '',
    })),
    childrenDietary: draft.attendingChildren > 0 ? draft.childrenDietary.trim() : '',
    contact: { ...draft.contact, value: draft.contact.value.trim() },
    message: draft.message.trim(),
  }
}
