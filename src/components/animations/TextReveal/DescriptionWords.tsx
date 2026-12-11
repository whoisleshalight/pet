import { Fragment } from "react";
import styles from "./DescriptionWords.module.scss";

interface DescriptionWordsProps {
  text: string;
}

export function DescriptionWords({ text }: DescriptionWordsProps) {
  return text.split(" ").map((word, wordIndex) => {
    const characters = Array.from(word);
    const centerIndex = (characters.length - 1) / 2;
    const centerDistance = characters.length % 2 === 0 ? 0.5 : 0;
    const delayStep = 150 / Math.max(centerIndex - centerDistance, 1);

    return (
      <Fragment key={`${word}-${wordIndex}`}>
        {wordIndex > 0 && " "}
        <span className={styles.word} aria-hidden="true">
          {characters.map((character, characterIndex) => {
            const delay = (Math.abs(characterIndex - centerIndex) - centerDistance) * delayStep;

            return (
              <span key={`${word}-${characterIndex}`} className={styles.character} style={{ animationDelay: `${delay}ms` }}>
                {character}
              </span>
            );
          })}
        </span>
      </Fragment>
    );
  });
}
