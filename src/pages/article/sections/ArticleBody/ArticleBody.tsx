import { Container } from "../../../../components/ui/Container/index";
import { portfolio } from "../../../../config/portfolio";
import type { NewsItem } from "../../../../features/news/newsItems";
import layoutStyles from "../../ArticlePage.module.scss";
import styles from "./ArticleBody.module.scss";

interface ArticleBodyProps {
  article: NewsItem;
}

export function ArticleBody({ article }: ArticleBodyProps) {
  const hasContinuation = Boolean(article.continuation?.length);

  return (
    <section>
      <Container className={`${layoutStyles.container} ${styles.body}`}>
        <div className={`${layoutStyles.column} ${styles.textRow}`}>
          <div className={styles.paragraphs}>
            {article.paragraphs.map((paragraph) => {
              return <p key={paragraph}>{paragraph}</p>;
            })}
            {!hasContinuation && (
              <p className={styles.author}>
                {portfolio.firstName} {portfolio.lastName}
              </p>
            )}
          </div>
          <span className={styles.sectionMarker}>/ A</span>
        </div>

        {article.quote && (
          <blockquote className={styles.quote}>
            <p>{article.quote}</p>
          </blockquote>
        )}

        {hasContinuation && (
          <div className={`${layoutStyles.column} ${styles.textRow}`}>
            <div className={styles.paragraphs}>
              {article.continuation?.map((paragraph) => {
                return <p key={paragraph}>{paragraph}</p>;
              })}
              <p className={styles.author}>
                {portfolio.firstName} {portfolio.lastName}
              </p>
            </div>
            <span className={styles.sectionMarker}>/ B</span>
          </div>
        )}
      </Container>
    </section>
  );
}
