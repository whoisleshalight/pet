import { useId } from 'react'
import { Link } from 'react-router'
import { routePaths } from '../../../../app/router/routePaths'
import { Container } from '../../../../components/ui/Container'
import { PillLink } from '../../../../components/ui/PillLink'
import type { NewsItem } from '../../../../features/news/newsItems'
import newsImageStyles from '../../../../features/news/NewsImage.module.scss'
import layoutStyles from '../../ArticlePage.module.scss'
import styles from './RelatedArticles.module.scss'

interface RelatedArticlesProps {
  articles: readonly NewsItem[]
}

export function RelatedArticles({ articles }: RelatedArticlesProps) {
  const headingId = useId()

  if (articles.length === 0) {
    return null
  }

  return (
    <section aria-labelledby={headingId}>
      <Container className={layoutStyles.container}>
        <div className={layoutStyles.column}>
          <div className={styles.headingRow}>
            <h2 id={headingId} className={styles.title}>Read More</h2>
            <PillLink to={routePaths.news}>
              All News
            </PillLink>
          </div>

          <div className={styles.cards}>
            {articles.map((article) => {
              return (
                <article key={article.slug} className={styles.card}>
                  <Link
                    className={styles.cardLink}
                    to={`${routePaths.news}/${article.slug}`}
                    viewTransition
                  >
                    <div className={styles.imageFrame} data-cursor-label="Read">
                      <img
                        className={`${styles.image} ${newsImageStyles.image}`}
                        data-news-image={article.slug}
                        src={article.image}
                        width={article.imageWidth}
                        height={article.imageHeight}
                        alt={article.imageAlt}
                        loading="lazy"
                        decoding="async"
                      />
                      <span className={styles.cardArrow} aria-hidden="true">↗</span>
                    </div>
                    <div className={styles.cardText}>
                      <time className={styles.date} dateTime={article.date}>
                        {article.dateLabel}
                      </time>
                      <h3 className={styles.cardTitle}>{article.title}</h3>
                      <p className={styles.description}>{article.description}</p>
                    </div>
                  </Link>
                </article>
              )
            })}
          </div>
        </div>
      </Container>
    </section>
  )
}
