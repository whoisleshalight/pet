import { ContactDetails } from "./sections/ContactDetails/index";
import { LetsTalk } from "./sections/LetsTalk/index";
import { StudioNotes } from "./sections/StudioNotes/index";

export function ContactPage() {
  return (
    <>
      <LetsTalk />
      <ContactDetails />
      <StudioNotes />
    </>
  );
}
