import axios from "axios";
import errorHandler from "../helpers/errorHandler";

async function getArticle({ headers, slug }) {
  try {
    const { data } = await axios({ headers, url: `api/articles/${slug}` });

    const article = data.article;

    // Mock: 注入阅读量数据
    if (article && typeof article.viewsCount === "undefined") {
      article.viewsCount = Math.floor(Math.random() * 5000) + 100;
    }

    return article;
  } catch (error) {
    errorHandler(error);
  }
}

export default getArticle;