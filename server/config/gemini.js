const { GoogleGenerativeAI } = require('@google/generative-ai');

let genAI = null;
let geminiModel = null;

/**
 * Initialize the Google Gemini client.
 * Called once at startup — if no API key is configured, Gemini features
 * degrade gracefully without crashing the application.
 */
const initializeGemini = () => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    console.warn('⚠️  GEMINI_API_KEY not configured. AI-powered features will be unavailable.');
    return;
  }

  try {
    genAI = new GoogleGenerativeAI(apiKey);
    geminiModel = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    console.log('✅ Google Gemini AI initialized (gemini-1.5-flash)');
  } catch (error) {
    console.error(`❌ Gemini initialization failed: ${error.message}`);
    // Do not crash — allow the rest of the app to work
  }
};

/**
 * Returns the initialized Gemini model instance, or null if unavailable.
 */
const getGeminiModel = () => geminiModel;

/**
 * Returns true if Gemini is available and ready to use.
 */
const isGeminiAvailable = () => geminiModel !== null;

module.exports = { initializeGemini, getGeminiModel, isGeminiAvailable };
