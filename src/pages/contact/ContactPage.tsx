import { ContactDetails } from './sections/ContactDetails'
import { LetsTalk } from './sections/LetsTalk'
import { StudioNotes } from './sections/StudioNotes'

export function ContactPage() {
  return (
    <>
      <LetsTalk />
      <ContactDetails />
      <StudioNotes />
    </>
  )
}
