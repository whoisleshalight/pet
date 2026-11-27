import { Link } from 'react-router'
import { routePaths } from '../../../../../../app/router/routePaths'
import { Image } from '../../../../../../components/ui/Image'
import type { StudioNote } from '../../studioNoteItems'
import newsImageStyles from '../../../../../../features/news/NewsImage.module.scss'
import styles from './StudioNoteCard.module.scss'

interface StudioNoteCardProps {
  note: StudioNote
}

export function StudioNoteCard({ note }: StudioNoteCardProps) {
  return (
    <article className={styles.note}>
      <Link
        className={styles.noteLink}
        to={`${routePaths.news}/${note.id}`}
        viewTransition
      >
        <div className={styles.imageFrame} data-cursor-label="Read">
          <Image
            fill
            className={`${styles.noteImage} ${newsImageStyles.image}`}
            data-news-image={note.id}
            src={note.image}
            width={771}
            height={1024}
            alt={note.imageAlt}
            decoding="async"
          />
          <span className={styles.imageArrow} aria-hidden="true">
            ↗
          </span>
        </div>

        <div className={styles.noteText}>
          <time className={styles.date} dateTime={note.date}>
            {note.dateLabel}
          </time>
          <h3 className={styles.noteTitle}>{note.title}</h3>
          <p className={styles.noteDescription}>{note.description}</p>
        </div>
      </Link>
    </article>
  )
}
