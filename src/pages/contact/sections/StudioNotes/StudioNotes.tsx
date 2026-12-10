import { useId, useRef } from "react";
import { routePaths } from "../../../../app/router/routePaths";
import { Container } from "../../../../components/ui/Container/index";
import { PillLink } from "../../../../components/ui/PillLink/index";
import { Section } from "../../../../components/ui/Section/index";
import { StudioNoteCard } from "./components/StudioNoteCard/StudioNoteCard";
import { useStudioNotesAnimation } from "./hooks/useStudioNotesAnimation";
import { studioNoteItems } from "./studioNoteItems";
import styles from "./StudioNotes.module.scss";

export function StudioNotes() {
  const headingId = useId();
  const sectionReference = useRef<HTMLElement>(null);

  useStudioNotesAnimation({
    sectionReference,
  });

  return (
    <Section ref={sectionReference} className={styles.studioNotes} aria-labelledby={headingId}>
      <Container className={styles.layout}>
        <div className={styles.content}>
          <div className={styles.headingRow}>
            <h2 id={headingId} className={styles.title}>
              News
            </h2>
            <PillLink to={routePaths.news}>Show More</PillLink>
          </div>

          <div className={styles.notesList}>
            {studioNoteItems.map((note) => {
              return <StudioNoteCard key={note.id} note={note} />;
            })}
          </div>
        </div>
      </Container>
    </Section>
  );
}
