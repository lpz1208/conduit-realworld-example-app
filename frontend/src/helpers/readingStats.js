/**
 * 计算文章字数与预计阅读时间
 * @param {string} body - 文章正文（Markdown 原始文本）
 * @returns {{ wordCount: number, readingTime: number }}
 */
export function calculateReadingStats(body) {
  if (!body || typeof body !== 'string') {
    return { wordCount: 0, readingTime: 1 };
  }

  // 提取所有英文单词（连续字母序列）
  const englishWords = body.match(/[a-zA-Z]+/g) || [];
  const englishCount = englishWords.length;

  // 提取所有连续中文字符，每个字符计为一个字
  const chineseChars = body.match(/[\u4e00-\u9fff]/g) || [];
  const chineseCount = chineseChars.length;

  const wordCount = englishCount + chineseCount;

  // 英文按每分钟 200 词，中文按每分钟 400 字，加权计算阅读时间
  const readingMinutes = (englishCount / 200) + (chineseCount / 400);
  const readingTime = Math.max(1, Math.ceil(readingMinutes));

  return { wordCount, readingTime };
}