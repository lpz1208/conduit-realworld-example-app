import Markdown from "markdown-to-jsx";
import { useEffect, useMemo, useState } from "react";
import { Outlet, useLocation, useNavigate, useParams } from "react-router-dom";
import ArticleMeta from "../../components/ArticleMeta";
import ArticlesButtons from "../../components/ArticlesButtons";
import ArticleTags from "../../components/ArticleTags";
import BannerContainer from "../../components/BannerContainer";
import { useAuth } from "../../context/AuthContext";
import getArticle from "../../services/getArticle";

/**
 * 计算文章字数和预计阅读时间
 * - 剔除 Markdown 标签，提取纯文本
 * - 中文按字符数统计，英文按单词数统计
 * - 混合阅读速度约 300 字/分钟
 */
function computeReadingStats(body) {
  if (!body) return { wordCount: 0, readingTime: 0 };

  // 剔除 Markdown 图片和链接，保留链接文字
  let text = body
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "") // 图片
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1") // 链接保留文字
    // 剔除 HTML 标签
    .replace(/<[^>]+>/g, "")
    // 剔除 Markdown 标记符号
    .replace(/^[#>*_~`>-]+\s*/gm, "") // 行首标记
    .replace(/[*_~`]+/g, "") // 行内标记
    .replace(/\[[^\]]*\]\[[^\]]*\]/g, "") // 引用式链接
    .replace(/\s{2,}/g, " ") // 多余空白
    .trim();

  // 统计中文字符数
  const chineseChars = (text.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) || []).length;
  // 统计英文单词数
  const englishWords = text
    .replace(/[\u4e00-\u9fff\u3400-\u4dbf]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 0).length;

  const wordCount = chineseChars + englishWords;
  const readingTime = Math.max(1, Math.ceil(wordCount / 300));

  return { wordCount, readingTime };
}

function Article() {
  const { state } = useLocation();
  const [article, setArticle] = useState(state || {});
  const { title, body, tagList, createdAt, author } = article || {};
  const { headers, isAuth } = useAuth();
  const navigate = useNavigate();
  const { slug } = useParams();

  useEffect(() => {
    if (state) return;

    getArticle({ slug, headers })
      .then(setArticle)
      .catch((error) => {
        console.error(error);
        navigate("/not-found", { replace: true });
      });
  }, [isAuth, slug, headers, state, navigate]);

  const stats = useMemo(() => computeReadingStats(body), [body]);

  return (
    <div className="article-page">
      <BannerContainer>
        <h1>{title}</h1>
        <ArticleMeta author={author} createdAt={createdAt}>
          <ArticlesButtons article={article} setArticle={setArticle} />
        </ArticleMeta>
      </BannerContainer>

      <div className="container page">
        <div className="row article-content">
          <div className="col-md-12">
            {body && <Markdown options={{ forceBlock: true }}>{body}</Markdown>}
            <ArticleTags tagList={tagList} />
          </div>
        </div>

        <div className="article-stats" style={{ color: "#999", fontSize: "0.875rem", marginTop: "1rem", marginBottom: "1rem" }}>
          预计阅读时间：{stats.readingTime} 分钟 | 共 {stats.wordCount} 字
        </div>

        <hr />

        <div className="article-actions">
          <ArticleMeta author={author} createdAt={createdAt}>
            <ArticlesButtons article={article} setArticle={setArticle} />
          </ArticleMeta>
        </div>

        <Outlet />
      </div>
    </div>
  );
}

export default Article;