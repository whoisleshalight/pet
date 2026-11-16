import { ContactDetails } from './sections/ContactDetails'
import { LetsTalk } from './sections/LetsTalk'
import { StudioNotes } from './sections/StudioNotes'
// import { Faq } from '../home/sections/Faq/Faq'
export function ContactPage() {
  return (
    <>
      <LetsTalk />
		  <ContactDetails />
		   {/* <Faq /> */}
      <StudioNotes />
    </>
  )
}
