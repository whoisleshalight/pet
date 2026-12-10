import { Container } from "../../../../components/ui/Container/index";
import { Image } from "../../../../components/ui/Image/index";
import type { NewsItem } from "../../../../features/news/newsItems";
import newsImageStyles from "../../../../features/news/NewsImage.module.scss";
import layoutStyles from "../../ArticlePage.module.scss";
import styles from "./ArticleHero.module.scss";

interface ArticleHeroProps {
  article: NewsItem;
  position: number;
  total: number;
}

export function ArticleHero({ article, position, total }: ArticleHeroProps) {
  return (
    <header>
      <Container className={layoutStyles.container}>
        <div className={`${layoutStyles.column} ${styles.introduction}`}>
          <time className={styles.date} dateTime={article.date}>
            {article.dateLabel}
          </time>

          <h1 id="article-title" className={styles.title}>
            {article.title}
          </h1>
          <p className={styles.description}>{article.description}</p>

          <Image
            frameClassName={styles.imageFrame}
            className={`${styles.image} ${newsImageStyles.image}`}
            data-news-image={article.slug}
            src={article.image}
            width={article.imageWidth}
            height={article.imageHeight}
            alt={article.imageAlt}
            fetchPriority="high"
            priority
          />

          <p className={styles.position} aria-label={`Article ${position} of ${total}`}>
            {String(position).padStart(2, "0")} / {String(total).padStart(2, "0")}
          </p>
        </div>
      </Container>
    </header>
  );
}
