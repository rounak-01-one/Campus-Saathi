const { classifyIntent } = require('./intentService');
const { resolveAcademicQuery } = require('./academicService');
const { findMatchingFAQ } = require('./faqService');
const { generateStudentSaathiResponse } = require('./geminiService');
const ChatConversation = require('../models/ChatConversation');
const ChatMessage = require('../models/ChatMessage');
const Student = require('../models/Student');

/**
 * Master Dual-Mode Chatbot Orchestrator
 * Supports two distinct modes:
 * 1. 'college' (CollegeSaathi) -> Strictly MongoDB ERP records & approved FAQs.
 * 2. 'student' (StudentSaathi) -> Powered by Google Gemini AI for roadmaps, YouTube resources, hostels, and learning.
 */
const processMessage = async (user, messageText, conversationId = null, mode = 'college') => {
  const cleanMessage = messageText.trim();

  // 1. Get or create conversation thread
  let conversation;
  if (conversationId) {
    conversation = await ChatConversation.findOne({ _id: conversationId, userId: user._id });
  }

  if (!conversation) {
    const titleSnippet = cleanMessage.length > 28 ? cleanMessage.slice(0, 28) + '...' : cleanMessage;
    conversation = await ChatConversation.create({
      userId: user._id,
      title: `${mode === 'college' ? '🏫' : '🤖'} ${titleSnippet}`,
    });
  }

  // 2. Persist user's message
  await ChatMessage.create({
    conversationId: conversation._id,
    role: 'user',
    message: cleanMessage,
  });

  let replyText = '';
  let replySource = mode === 'college' ? 'College Database' : 'AI Assistant';
  let section = mode === 'college' ? 'ERP' : 'Student Saathi';

  // ── BRANCH A: CollegeSaathi Mode (Strictly Database & FAQs) ────────────────
  if (mode === 'college') {
    const intent = classifyIntent(cleanMessage);

    if (intent.type.startsWith('ERP_')) {
      const erpResult = await resolveAcademicQuery(intent.type, user, cleanMessage);
      if (erpResult) {
        replyText = erpResult.message;
        replySource = erpResult.replySource;
        section = erpResult.section;
      } else {
        replyText = `⚠️ **Information Not Found in College ERP:**\nWe could not find any corresponding academic records for your query in the college database.\n\n*If you are looking for external roadmaps, learning resources, or general advice, please switch to the **StudentSaathi** tab!*`;
      }
    } else if (intent.type === 'FAQ') {
      const matchedFaq = await findMatchingFAQ(cleanMessage);
      if (matchedFaq) {
        replyText = `📌 **${matchedFaq.question}**\n\n${matchedFaq.answer}\n\n*Category: ${matchedFaq.category} (Official College Procedure)*`;
        replySource = 'College FAQ';
        section = 'FAQ';
      } else {
        replyText = `⚠️ **Information Not Available in College FAQs:**\nThis procedure is not currently listed in our approved college administrative records.\n\n*For external topics, career roadmaps, or hostels, please switch to the **StudentSaathi** tab!*`;
      }
    } else if (intent.type === 'FEEDBACK') {
      replyText = `💬 You can submit your college feedback or bug report in the **Feedback** section from the sidebar!`;
      replySource = 'System';
      section = 'Feedback';
    } else {
      // User asked an external/general knowledge question inside CollegeSaathi
      replyText = `⚠️ **CollegeSaathi Scope Notice:**\n**CollegeSaathi** only answers questions from your official college database (attendance, marks, timetable, assignments, bus routes, holidays, and college FAQs).\n\n👉 **For career roadmaps, YouTube resources, DSA guidance, hostel search, or anything else, please open StudentSaathi from the sidebar!**`;
    }
  }

  // ── BRANCH B: StudentSaathi Mode (Google Gemini AI Engine) ─────────────────
  else {
    const student = await Student.findOne({ userId: user._id });
    replyText = await generateStudentSaathiResponse(cleanMessage, student);
    replySource = 'AI Assistant';
    section = 'Student Saathi';
  }

  // 3. Persist Assistant's response
  const assistantMsg = await ChatMessage.create({
    conversationId: conversation._id,
    role: 'assistant',
    message: replyText,
    replySource,
    section,
  });

  conversation.updatedAt = new Date();
  await conversation.save();

  return {
    conversationId: conversation._id,
    conversationTitle: conversation.title,
    message: assistantMsg,
    mode,
  };
};

module.exports = { processMessage };
