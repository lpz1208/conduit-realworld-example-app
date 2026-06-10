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
 * 剔除 Markdown / HTML 标签，返回纯文本
 */
function stripMarkdown(md) {
  if (!md) return "";
  let text = md;
  // 移除 HTML 标签
  text = text.replace(/<[^>]*>/g, "");
  // 移除 Markdown 图片 ![alt](url)
  text = text.replace(/!\[([^\]]*)\]\([^)]*\)/g, "$1");
  // 移除 Markdown 链接 [text](url)
  text = text.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");
  // 移除 Markdown 标题标记 # ## ### 等
  text = text.replace(/^#{1,6}\s+/gm, "");
  // 移除加粗/斜体标记 * ** _ __
  text = text.replace(/(\*{1,3}|_{1,3})(.*?)\1/g, "$2");
  // 移除删除线 ~~
  text = text.replace(/~~(.*?)~~/g, "$1");
  // 移除行内代码 `code`
  text = text.replace(/`([^`]+)`/g, "$1");
  // 移除代码块 ```code```
  text = text.replace(/```[\s\S]*?```/g, "");
  // 移除引用标记 >
  text = text.replace(/^>\s+/gm, "");
  // 移除水平线 --- *** ___
  text = text.replace(/^[-*_]{3,}\s*$/gm, "");
  // 移除无序列表标记 - * +
  text = text.replace(/^[\-\*\+]\s+/gm, "");
  // 移除有序列表标记 1.
  text = text.replace(/^\d+\.\s+/gm, "");
  return text;
}

/**
 * 计算字数（英文按单词，中文按字符）和预计阅读时间
 */
function computeReadingStats(body) {
  const plainText = stripMarkdown(body);
  if (!plainText.trim()) return { wordCount: 0, readTime: 0 };

  // 中文字符数
  const chineseChars = (plainText.match(/[\u4e00-\u9fff\u3400-\u4dbf]/g) || []).length;
  // 移除中文字符后，按空格分割计算英文单词数
  const withoutChinese = plainText.replace(/[\u4e00-\u9fff\u3400-\u4dbf]/g, " ");
  const englishWords = withoutChinese
    .split(/\s+/)
    .filter((w) => w.length > 0).length;

  const wordCount = chineseChars + englishWords;
  const readTime = Math.ceil(wordCount / 250);

  return { wordCount, readTime };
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

  const { wordCount, readTime } = computeReadingStats(body);

  // Mock: 为详情页文章注入阅读量
  const viewsCount =
    article?.viewsCount ?? Math.floor(Math.random() * 5000) + 100;

  return (
    <div className="article-page">
      <BannerContainer>
        <h1>{title}</h1>
        <ArticleMeta author={author} createdAt={createdAt}>
          <ArticlesButtons article={article} setArticle={setArticle} />
        </ArticleMeta>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.25rem",
            marginTop: "0.5rem",
            color: "rgba(255,255,255,0.65)",
            fontSize: "0.875rem",
          }}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          <span>{viewsCount.toLocaleString()} 次阅读</span>
        </div>
      </BannerContainer>

      <div className="container page">
        <div className="row article-content">
          <div className="col-md-12">
            {body && <Markdown options={{ forceBlock: true }}>{body}</Markdown>}
            <ArticleTags tagList={tagList} />
            {body && (
              <div
                style={{
                  marginTop: "1rem",
                  paddingTop: "0.75rem",
                  borderTop: "1px solid #e5e5e5",
                  color: "#999",
                  fontSize: "0.875rem",
                }}
              >
                <span>字数：{wordCount}</span>
                <span style={{ margin: "0 0.5rem" }}>·</span>
                <span>
                  预计阅读时间：
                  {readTime <= 0
                    ? "不到 1 分钟"
                    : readTime === 1
                    ? "约 1 分钟"
                    : `约 ${readTime} 分钟`}
                </span>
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