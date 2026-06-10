import Markdown from "markdown-to-jsx";
import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate, useParams } from "react-router-dom";
import ArticleMeta from "../../components/ArticleMeta";
import ArticlesButtons from "../../components/ArticlesButtons";
import ArticleTags from "../../components/ArticleTags";
import BannerContainer from "../../components/BannerContainer";
import { useAuth } from "../../context/AuthContext";
import getArticle from "../../services/getArticle";

/**
 * 计算文章字数与预计阅读时间
 * - 去除 HTML/Markdown 标签，统计纯文本
 * - 中文按字符数，英文按单词数
 * - 中文 300 字/分钟，英文 200 词/分钟
 */
function computeReadingStats(body) {
  if (!body) return { wordCount: 0, readingTime: 0 };

  // 去除 HTML 标签
  let text = body.replace(/<[^>]*>/g, "");
  // 去除 Markdown 图片 ![alt](url)
  text = text.replace(/!\[.*?\]\(.*?\)/g, "");
  // 去除 Markdown 链接，保留文字部分
  text = text.replace(/\[(.*?)\]\(.*?\)/g, "$1");
  // 去除 Markdown 标题标记 #、列表标记 - * +、引用 >、代码块标记 `
  text = text.replace(/^[#>\-\*\+`]{1,}\s*/gm, "");
  // 去除多余空白
  text = text.trim();

  // 提取中文字符
  const chineseChars = text.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) || [];
  const chineseCount = chineseChars.length;

  // 提取英文单词（移除中文后按空白分割）
  const nonChineseText = text.replace(/[\u4e00-\u9fff\u3400-\u4dbf]/g, " ");
  const englishWords = nonChineseText
    .split(/\s+/)
    .filter((w) => w.length > 0 && /[a-zA-Z0-9]/.test(w));
  const englishCount = englishWords.length;

  const wordCount = chineseCount + englishCount;

  // 按各自阅读速度计算时间（分钟）
  const chineseMinutes = chineseCount / 300;
  const englishMinutes = englishCount / 200;
  const totalMinutes = chineseMinutes + englishMinutes;

  // 至少 1 分钟（有内容时）
  const readingTime = wordCount > 0 ? Math.max(1, Math.ceil(totalMinutes)) : 0;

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

  const { wordCount, readingTime } = computeReadingStats(body);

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
            {wordCount > 0 && (
              <div
                className="article-reading-stats"
                style={{
                  marginTop: "1rem",
                  paddingTop: "1rem",
                  borderTop: "1px solid #e5e5e5",
                  color: "#999",
                  fontSize: "0.875rem",
                }}
              >
                <span>共 {wordCount} 字</span>
                <span style={{ margin: "0 0.5rem" }}>·</span>
                <span>预计阅读 {readingTime} 分钟</span>
              </div>
            )}
          </div>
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