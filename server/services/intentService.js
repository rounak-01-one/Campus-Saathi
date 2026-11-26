/**
 * Intent Classifier for CampusSaathi Chatbot
 * Analyzes natural language messages and classifies them into:
 * - ERP_ATTENDANCE
 * - ERP_MARKS
 * - ERP_TIMETABLE
 * - ERP_ASSIGNMENT
 * - ERP_EVENT
 * - ERP_BUS
 * - ERP_HOLIDAY
 * - FAQ
 * - FEEDBACK
 * - STUDENT_SAATHI (General educational / Gemini guidance)
 */

const classifyIntent = (message) => {
  const text = message.toLowerCase().trim();

  // 1. ERP Attendance
  if (
    text.includes('attendance') ||
    text.includes('bunk') ||
    text.includes('classes attended') ||
    text.includes('my percent') ||
    text.includes('percentage in') ||
    text.includes('present')
  ) {
    return { type: 'ERP_ATTENDANCE' };
  }

  // 2. ERP Marks & Results
  if (
    text.includes('mark') ||
    text.includes('score') ||
    text.includes('cgpa') ||
    text.includes('sgpa') ||
    text.includes('grade') ||
    text.includes('result') ||
    text.includes('internal 1') ||
    text.includes('internal 2')
  ) {
    return { type: 'ERP_MARKS' };
  }

  // 3. ERP Timetable / Classes
  if (
    text.includes('timetable') ||
    text.includes('time table') ||
    text.includes('class today') ||
    text.includes('classes today') ||
    text.includes('my schedule') ||
    text.includes('next class') ||
    text.includes('class schedule') ||
    text.includes('which room')
  ) {
    return { type: 'ERP_TIMETABLE' };
  }

  // 4. ERP Assignments
  if (
    text.includes('assignment') ||
    text.includes('homework') ||
    text.includes('due date') ||
    text.includes('deadline') ||
    text.includes('submission')
  ) {
    return { type: 'ERP_ASSIGNMENT' };
  }

  // 5. ERP Events & Fests
  if (
    text.includes('event') ||
    text.includes('fest') ||
    text.includes('techfest') ||
    text.includes('workshop') ||
    text.includes('competition') ||
    text.includes('cultural night')
  ) {
    return { type: 'ERP_EVENT' };
  }

  // 6. ERP Bus & Transport
  if (
    text.includes('bus') ||
    text.includes('transport') ||
    text.includes('bus route') ||
    text.includes('bus timing') ||
    text.includes('bus stop')
  ) {
    return { type: 'ERP_BUS' };
  }

  // 7. ERP Holidays
  if (
    text.includes('holiday') ||
    text.includes('vacation') ||
    text.includes('college off') ||
    text.includes('day off') ||
    text.includes('is tomorrow a holiday') ||
    text.includes('break')
  ) {
    return { type: 'ERP_HOLIDAY' };
  }

  // 8. Feedback / Suggestions
  if (
    text.includes('feedback') ||
    text.includes('report a bug') ||
    text.includes('bug report') ||
    text.includes('feature request') ||
    text.includes('senior tip')
  ) {
    return { type: 'FEEDBACK' };
  }

  // 9. College Procedures / FAQs
  if (
    text.includes('scholarship') ||
    text.includes('library') ||
    text.includes('id card') ||
    text.includes('exam form') ||
    text.includes('bonafide') ||
    text.includes('hostel') ||
    text.includes('canteen') ||
    text.includes('transfer certificate') ||
    text.includes('tc') ||
    text.includes('admission') ||
    text.includes('grievance') ||
    text.includes('placement cell')
  ) {
    return { type: 'FAQ' };
  }

  // Default: Student Saathi (Educational, roadmap, technical questions, Gemini AI)
  return { type: 'STUDENT_SAATHI' };
};

module.exports = { classifyIntent };
