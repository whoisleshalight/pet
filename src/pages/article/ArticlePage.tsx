import { useEffect } from "react";
import { useParams } from "react-router";
import { portfolio } from "../../config/portfolio";
import { newsItems } from "../../features/news/newsItems";
import { NotFoundHero } from "../../features/notFound/NotFoundHero/NotFoundHero";
import { ArticleHero } from "./sections/ArticleHero/ArticleHero";
import { ArticleBody } from "./sections/ArticleBody/ArticleBody";
import { RelatedArticles } from "./sections/RelatedArticles/RelatedArticles";
import styles from "./ArticlePage.module.scss";

export function ArticlePage() {
  const { slug } = useParams<{ slug: string }>();
  const article = newsItems.find((newsItem) => newsItem.slug === slug);

  useEffect(() => {
    const pageTitle = article?.title ?? "Page not found";
    document.title = `${pageTitle} — ${portfolio.firstName} ${portfolio.lastName}`;
  }, [article]);

  if (!article) {
    return <NotFoundHero />;
  }

  const articlePosition = newsItems.indexOf(article) + 1;
  const relatedArticles = newsItems.filter((newsItem) => newsItem.slug !== article.slug).slice(0, 2);

  return (
    <article className={styles.article} aria-labelledby="article-title">
      <ArticleHero article={article} position={articlePosition} total={newsItems.length} />
      <ArticleBody article={article} />
      <RelatedArticles articles={relatedArticles} />
    </article>
  );
}
