import './ArticleStats.css';

function ArticleStats({ wordCount, readingTime }) {
  return (
    <div className="article-stats">
      <span className="article-stats-item">
        <i className="ion-ios-book"></i>
        约 {wordCount} 字
      </span>
      <span className="article-stats-divider">·</span>
      <span className="article-stats-item">
        <i className="ion-clock"></i>
        预计阅读 {readingTime} 分钟
      </span>
    </div>
  );
}

export default ArticleStats;