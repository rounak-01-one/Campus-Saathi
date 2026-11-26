const { GoogleGenerativeAI } = require('@google/generative-ai');

/**
 * Attempts to call Gemini with a list of model fallbacks.
 * Returns the raw text response from the first successful model.
 */
const callGeminiWithFallback = async (systemInstruction, userPrompt) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return null; // Signal to use static fallback
  }

  const genAI = new GoogleGenerativeAI(apiKey);

  // gemini-3.1-flash-lite is tested and verified working on this API key!
  const modelNames = ['gemini-3.1-flash-lite', 'gemini-3.5-flash', 'gemini-3.8-flash'];

  for (const modelName of modelNames) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        systemInstruction: systemInstruction,
      });

      const result = await model.generateContent(userPrompt);
      const responseText = result.response.text();
      if (responseText && responseText.trim().length > 0) {
        console.log(`[Gemini] Response generated successfully from model: ${modelName}`);
        return responseText;
      }
    } catch (err) {
      console.warn(`[Gemini] ${modelName} warning: ${err.message.substring(0, 100)}`);
      // Continue to next model
    }
  }

  return null; // All models failed
};

/**
 * StudentSaathi: Fully open Gemini AI — answers ANYTHING like Google Gemini.
 * No topic restrictions. Works like the real Google Gemini chatbot.
 */
const generateStudentSaathiResponse = async (userPrompt, studentContext = {}) => {
  const systemInstruction = `You are StudentSaathi, a versatile and powerful AI companion for students, powered directly by Google Gemini AI.

You have no restrictions on topics. You can answer absolutely anything just like Google Gemini:
- Complete educational & tech career roadmaps (AI/ML, Full-Stack, Cloud, DevOps, Cyber Security, etc.)
- Curated recommendations with genuine learning links and YouTube channels formatted in Markdown [Channel or Resource Name](URL)
- Data Structures & Algorithms (DSA), competitive programming, step-by-step code solutions, and interview prep
- Math, Science, Physics, Chemistry, Economics, History, Literature, and General Knowledge
- Finding hostels, PGs, flats, food mess, and campus living tips with realistic advice
- Writing resumes, cover letters, mock interview answers, and project ideas
- Debugging code, explaining architecture, writing scripts
- Creative writing, conversational chatting, and everyday life questions

Formatting Guidelines:
- Use clean Markdown with headers (##, ###), bullet lists, bold text, and code blocks with syntax highlighting.
- Provide thorough, high-quality, and informative answers.
- When recommending YouTube playlists or study platforms, embed clickable Markdown links like [TakeUForward Striver Sheet](https://takeuforward.org) or [freeCodeCamp YouTube](https://www.youtube.com/@freecodecamp).

Context:
- User is a student: ${studentContext.name || 'Student'} (${studentContext.branch || 'Engineering'}, Year ${studentContext.year || 3}).
- If the student asks specifically about their personal internal college records (like "What is my college attendance today?" or "What are my mid-sem marks?"), politely tell them: "For your official college attendance, marks, and timetable records, please visit the **CollegeSaathi** section!"`;

  const result = await callGeminiWithFallback(systemInstruction, userPrompt);

  if (result) {
    return result;
  }

  // Static fallback only if internet/API is completely down
  return generateFallbackGuidance(userPrompt);
};

/**
 * CollegeSaathi scope guard: Used if needed for Gemini responses in college mode.
 */
const generateCollegeResponse = async (userPrompt, studentContext = {}) => {
  const systemInstruction = `You are CollegeSaathi, an assistant strictly for college ERP matters.
You only provide information regarding college attendance, marks, schedule, assignments, and campus policies.
For any general queries or learning roadmaps, politely direct students to StudentSaathi.`;

  const result = await callGeminiWithFallback(systemInstruction, userPrompt);
  return result || 'I can only assist with college-related queries. Please open StudentSaathi for roadmaps, career guidance, and general questions.';
};

/**
 * Rich offline fallback when Gemini API is completely unreachable.
 */
const generateFallbackGuidance = (prompt) => {
  const text = prompt.toLowerCase();

  if (text.includes('aiml') || (text.includes('ai') && text.includes('ml')) || text.includes('machine learning') || text.includes('artificial intelligence')) {
    return `🤖 **Complete AI & Machine Learning Roadmap (2025):**

> ⚠️ *Gemini network temporarily busy. Showing curated roadmap.*

### Phase 1: Foundations (Weeks 1–4)
- **Python:** OOP, NumPy, Pandas, Matplotlib, Seaborn
- **Mathematics:** Linear Algebra, Multivariate Calculus, Probability & Statistics

### Phase 2: Classical Machine Learning (Weeks 5–8)
- Supervised: Linear & Logistic Regression, Decision Trees, Random Forests, XGBoost
- Unsupervised: K-Means, PCA, Hierarchical Clustering
- Evaluation: Precision, Recall, F1-Score, ROC-AUC

### Phase 3: Deep Learning (Weeks 9–14)
- Frameworks: PyTorch or TensorFlow
- Neural Networks, CNNs, RNNs, Transformers
- Free Course: [Andrej Karpathy - Neural Networks: Zero to Hero](https://www.youtube.com/playlist?list=PLAqhIrjkxbuWI23v9cThsA9GvCAUhRvKZ)

### Phase 4: Generative AI & LLMs (Weeks 15+)
- LangChain, LlamaIndex, Vector DBs, RAG Architectures, Fine-Tuning

🔗 **Recommended YouTube Channels:**
- [StatQuest with Josh Starmer](https://www.youtube.com/@statquest)
- [Krish Naik AI Playlist](https://www.youtube.com/@krishnaik06)
- [freeCodeCamp.org](https://www.youtube.com/@freecodecamp)`;
  }

  if (text.includes('dsa') || text.includes('data structure') || text.includes('algorithm') || text.includes('leetcode')) {
    return `💡 **Mastering DSA for Software Engineering Placements:**

> ⚠️ *Gemini network temporarily busy. Showing curated roadmap.*

### Step-by-Step Learning Order:
1. **Language Foundations:** Master C++, Java, or Python (understand memory and standard collections/STL).
2. **Phase 1 (Basics):** Arrays, Strings, Two Pointers, Sliding Window.
3. **Phase 2 (Linear Data Structures):** Linked Lists, Stacks, Queues, Binary Search.
4. **Phase 3 (Trees & Graphs):** Binary Trees, BST, Graph Traversals (BFS, DFS), Dijkstra's algorithm.
5. **Phase 4 (Advanced):** Recursion, Backtracking, Dynamic Programming (1D & 2D).

### Top Recommended Resources & Channels:
- 📺 [TakeUForward - Striver's A2Z DSA Sheet](https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2/)
- 📺 [NeetCode on YouTube](https://www.youtube.com/@NeetCode)
- 📺 [Abdul Bari Algorithms Playlist](https://www.youtube.com/playlist?list=PLDN4rrl48XKpZkf03iYFl-O29szjTrs_O)
- 📺 [freeCodeCamp 8-Hour DSA Course](https://www.youtube.com/watch?v=RBSGKlAnoiM)

🎯 **Consistency Rule:** Solve at least 2 problems every day on LeetCode!`;
  }

  if (text.includes('hostel') || text.includes(' pg ') || text.includes('accommodation') || text.includes('stay') || text.includes('rent')) {
    return `🏠 **Student Accommodation & Hostel Finder Guide:**

> ⚠️ *Gemini network temporarily busy. Showing curated guide.*

### Accommodation Options:
- **College On-Campus Hostels:** Most affordable, high security, directly on campus.
- **Private PGs (Paying Guest):** Furnished rooms with food and Wi-Fi included.
- **Shared Rental Apartments:** More independence, rent split with 2–4 batchmates.

### Typical Budget Estimates:
- Triple Sharing: ₹4,000 – ₹6,500 / month (food included)
- Twin Sharing: ₹7,000 – ₹9,500 / month
- Single Private Room: ₹10,000 – ₹15,000 / month

### Checklist Before Paying Deposit:
1. Verify 24/7 water supply & backup electricity.
2. Check food hygiene with current residents.
3. Review curfew and gate closing timings.
4. Get rent agreement and deposit refund policy clearly in writing.`;
  }

  return `🤖 **StudentSaathi AI Mentor:**

I can answer any question you have — from roadmaps, coding problems, and YouTube tutorials to general knowledge and college lifestyle!

*Please ask your question again to generate a live Gemini response.*`;
};

module.exports = { generateStudentSaathiResponse, generateCollegeResponse };
