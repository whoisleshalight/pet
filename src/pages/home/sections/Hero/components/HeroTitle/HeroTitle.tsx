import styles from './HeroTitle.module.scss'

interface HeroTitleProps {
  id: string
}

function renderCharacters(text: string) {
  return Array.from(text).map((character, characterIndex) => {
    return (
      <span
        key={`${text}-${characterIndex}`}
        className={styles.character}
        data-hero-character
      >
        {character}
      </span>
    )
  })
}

export function HeroTitle({ id }: HeroTitleProps) {
  return (
    <h1
      id={id}
      className={styles.title}
      aria-label="Designed already. Now make it (move)"
    >
      <span className={styles.firstGroup} aria-hidden="true">
        <span className={styles.line}>{renderCharacters('Designed')}</span>
        <span className={styles.line}>{renderCharacters('already')}</span>
      </span>
      <span className={styles.secondGroup} aria-hidden="true">
        <span className={styles.line}>{renderCharacters('Now make')}</span>
        <span className={styles.line}>
          {renderCharacters('it ')}
          <span className={styles.movingWord}>
            {renderCharacters('(')}
            <span className={styles.marquee} data-hero-character>
              <span className={styles.marqueeSizer}>move</span>
              <span className={styles.marqueeTrack} data-hero-marquee>
                <span className={styles.marqueeWord}>move</span>
                <span className={styles.marqueeWord}>move</span>
              </span>
            </span>
            {renderCharacters(')')}
          </span>
        </span>
      </span>
    </h1>
  )
}
