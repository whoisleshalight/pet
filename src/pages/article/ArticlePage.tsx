import { useParams } from 'react-router'
import { newsItems } from '../../features/news/newsItems'
import { NotFoundPage } from '../not-found/NotFoundPage'
import { ArticleHero } from './sections/ArticleHero/ArticleHero'
import { ArticleBody } from './sections/ArticleBody/ArticleBody'
import { RelatedArticles } from './sections/RelatedArticles/RelatedArticles'
import styles from './ArticlePage.module.scss'

export function ArticlePage() {
  const { slug } = useParams<{ slug: string }>()
  const article = newsItems.find((newsItem) => newsItem.slug === slug)

  if (!article) {
    return <NotFoundPage />
  }

  const articlePosition = newsItems.indexOf(article) + 1
  const relatedArticles = newsItems
    .filter((newsItem) => newsItem.slug !== article.slug)
    .slice(0, 2)

  return (
    <article className={styles.article} aria-labelledby="article-title">
      <ArticleHero
        article={article}
        position={articlePosition}
        total={newsItems.length}
      />
      <ArticleBody article={article} />
      <RelatedArticles articles={relatedArticles} />
    </article>
  )
}
