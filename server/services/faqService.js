const FAQ = require('../models/FAQ');

/**
 * Searches approved FAQs using keyword scoring and regex matching.
 */
const findMatchingFAQ = async (queryText) => {
  const query = queryText.toLowerCase().trim();
  const words = query.split(/\s+/).filter((w) => w.length > 2);

  // 1. Exact or regex match in question
  const exactMatch = await FAQ.findOne({
    isApproved: true,
    question: { $regex: new RegExp(query, 'i') },
  });
  if (exactMatch) return exactMatch;

  // 2. Keyword matching across approved FAQs
  const allFAQs = await FAQ.find({ isApproved: true });
  let bestMatch = null;
  let highestScore = 0;

  for (const faq of allFAQs) {
    let score = 0;
    const qLower = faq.question.toLowerCase();
    const keywords = faq.keywords.map((k) => k.toLowerCase());

    for (const word of words) {
      if (qLower.includes(word)) score += 2;
      if (keywords.some((k) => k.includes(word) || word.includes(k))) score += 3;
    }

    if (score > highestScore && score >= 3) {
      highestScore = score;
      bestMatch = faq;
    }
  }

  return bestMatch;
};

module.exports = { findMatchingFAQ };
