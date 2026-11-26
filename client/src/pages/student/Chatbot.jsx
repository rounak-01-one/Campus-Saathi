import { useState, useEffect, useRef } from 'react';
import chatService from '../../services/chatService';
import {
  Sparkles,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Plus,
  Trash2,
  MessageSquare,
  Database,
  HelpCircle,
  Cpu,
  Bot,
  User,
  GraduationCap,
  ExternalLink,
} from 'lucide-react';
import toast from 'react-hot-toast';

const Chatbot = () => {
  // Mode: 'college' (CollegeSaathi) vs 'student' (StudentSaathi powered by Gemini)
  const [mode, setMode] = useState('college');
  const [conversations, setConversations] = useState([]);
  const [currentConversationId, setCurrentConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeechEnabled, setIsSpeechEnabled] = useState(false);

  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
        toast.error('Voice input error or permission denied.');
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const fetchConversations = async () => {
    try {
      const list = await chatService.getConversations();
      setConversations(list);
    } catch (err) {
      console.error('Failed to load conversations:', err);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const selectConversation = async (id) => {
    setCurrentConversationId(id);
    try {
      const data = await chatService.getConversationMessages(id);
      setMessages(data.messages || []);
    } catch (err) {
      toast.error('Failed to load conversation messages.');
    }
  };

  const startNewChat = () => {
    setCurrentConversationId(null);
    setMessages([]);
    setInput('');
  };

  const handleDeleteConversation = async (e, id) => {
    e.stopPropagation();
    try {
      await chatService.deleteConversation(id);
      toast.success('Conversation deleted.');
      if (currentConversationId === id) {
        startNewChat();
      }
      fetchConversations();
    } catch (err) {
      toast.error('Failed to delete conversation.');
    }
  };

  const speakText = (text) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const cleanText = text.replace(/[*#_`\[\]()]/g, '');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const toggleListening = () => {
    if (!recognitionRef.current) {
      toast.error('Voice recognition is not supported in this browser.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
        toast('Listening... speak your question', { icon: '🎙️' });
      } catch (err) {
        recognitionRef.current.stop();
        setIsListening(false);
      }
    }
  };

  const handleSend = async (customText = null) => {
    const textToSend = customText || input;
    if (!textToSend || textToSend.trim() === '' || loading) return;

    const userMessage = {
      role: 'user',
      message: textToSend.trim(),
      createdAt: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const res = await chatService.sendMessage(textToSend.trim(), currentConversationId, mode);
      setCurrentConversationId(res.conversationId);
      setMessages((prev) => [...prev, res.message]);

      if (isSpeechEnabled) {
        speakText(res.message.message);
      }

      fetchConversations();
    } catch (err) {
      toast.error('Failed to get a response.');
    } finally {
      setLoading(false);
    }
  };

  // Helper to render markdown links cleanly as clickable anchors
  const renderMessageContent = (content) => {
    // Regex for markdown links [Text](URL)
    const linkRegex = /\[(.*?)\]\((.*?)\)/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = linkRegex.exec(content)) !== null) {
      if (match.index > lastIndex) {
        parts.push(content.substring(lastIndex, match.index));
      }
      parts.push(
        <a
          key={match.index}
          href={match[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-primary-600 dark:text-primary-400 font-semibold underline hover:text-primary-700"
        >
          <span>{match[1]}</span>
          <ExternalLink className="w-3 h-3 inline" />
        </a>
      );
      lastIndex = linkRegex.lastIndex;
    }
    if (lastIndex < content.length) {
      parts.push(content.substring(lastIndex));
    }
    return parts.length > 0 ? parts : content;
  };

  const collegePrompts = [
    'What is my overall attendance?',
    'What is my DBMS attendance?',
    'What classes do I have today?',
    'When is my next assignment due?',
    'What are the library timings?',
    'What are the college bus routes?',
    'Is tomorrow a holiday?',
    'How do I apply for a scholarship?',
  ];

  const studentPrompts = [
    'Give me a complete AI/ML roadmap',
    'Best YouTube channels & roadmap to learn DSA',
    'Find student PGs & hostels near campus',
    'Explain DBMS normalization with an example',
    'Best full-stack web development roadmap',
    'Suggest resume projects for tech placements',
  ];

  return (
    <div className="flex h-[calc(100vh-7.5rem)] rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
      {/* ── Left Sidebar: Conversation Threads ── */}
      <div className="w-64 border-r border-gray-200 dark:border-gray-800 flex flex-col hidden md:flex shrink-0 bg-gray-50/50 dark:bg-gray-900/50">
        <div className="p-3 border-b border-gray-200 dark:border-gray-800">
          <button
            onClick={startNewChat}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Chat</span>
          </button>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {conversations.length > 0 ? (
            conversations.map((c) => {
              const isActive = currentConversationId === c._id;
              return (
                <div
                  key={c._id}
                  onClick={() => selectConversation(c._id)}
                  className={`flex items-center justify-between p-2.5 rounded-xl text-xs transition-colors cursor-pointer group ${
                    isActive
                      ? 'bg-white dark:bg-gray-800 text-primary-600 dark:text-primary-400 font-semibold shadow-sm'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800/60'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate pr-2">
                    <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{c.title}</span>
                  </div>
                  <button
                    onClick={(e) => handleDeleteConversation(e, c._id)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 rounded transition-opacity"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          ) : (
            <p className="text-center text-xs text-gray-400 py-6">No previous conversations.</p>
          )}
        </div>
      </div>

      {/* ── Right: Active Chat Area ── */}
      <div className="flex-1 flex flex-col bg-white dark:bg-gray-900 min-w-0">
        {/* Chat Header Bar with Two-Mode Switcher */}
        <div className="h-16 px-4 sm:px-6 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between shrink-0 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm">
          {/* Dual-Mode Selector Tabs */}
          <div className="flex items-center p-1 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200/60 dark:border-gray-700/60">
            <button
              onClick={() => {
                setMode('college');
                toast('Switched to CollegeSaathi (Official ERP & FAQs)', { icon: '🏫' });
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                mode === 'college'
                  ? 'bg-white dark:bg-gray-700 text-primary-700 dark:text-primary-300 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 text-primary-600" />
              <span>CollegeSaathi</span>
              <span className="text-[9px] px-1 rounded bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 font-mono">
                ERP
              </span>
            </button>

            <button
              onClick={() => {
                setMode('student');
                toast('Switched to StudentSaathi (Google Gemini AI)', { icon: '🤖' });
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                mode === 'student'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>StudentSaathi</span>
              <span className="text-[9px] px-1 rounded bg-white/20 text-white font-mono">
                Gemini
              </span>
            </button>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsSpeechEnabled(!isSpeechEnabled)}
              title={isSpeechEnabled ? 'Disable Voice Responses' : 'Enable Voice Responses'}
              className={`p-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                isSpeechEnabled
                  ? 'bg-primary-100 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300'
                  : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              {isSpeechEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mode Description Banner */}
        <div
          className={`px-4 py-2 border-b text-[11px] font-medium flex items-center justify-between ${
            mode === 'college'
              ? 'bg-blue-50/60 dark:bg-blue-950/20 text-blue-800 dark:text-blue-300 border-blue-100 dark:border-blue-900/30'
              : 'bg-purple-50/60 dark:bg-purple-950/20 text-purple-800 dark:text-purple-300 border-purple-100 dark:border-purple-900/30'
          }`}
        >
          <span>
            {mode === 'college'
              ? '🏫 CollegeSaathi: Real-time queries from your college database (attendance, marks, schedule, bus, FAQs).'
              : '🤖 StudentSaathi: Powered by Google Gemini AI for roadmaps, YouTube tutorials, DSA, and hostel guidance.'}
          </span>
          <span className="text-[10px] opacity-75 font-mono">
            {mode === 'college' ? 'SOURCE: MONGODB ERP' : 'ENGINE: GEMINI 3.5 FLASH'}
          </span>
        </div>

        {/* Messages Viewport */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center max-w-xl mx-auto text-center py-6">
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-3 shadow-md ${
                  mode === 'college'
                    ? 'bg-primary-50 dark:bg-primary-950/60 text-primary-600 dark:text-primary-400'
                    : 'bg-gradient-to-tr from-purple-500 to-indigo-600 text-white'
                }`}
              >
                {mode === 'college' ? <Database className="w-7 h-7" /> : <Sparkles className="w-7 h-7" />}
              </div>
              <h3 className="font-bold text-base text-gray-900 dark:text-white">
                {mode === 'college'
                  ? 'Welcome to CollegeSaathi (College ERP)'
                  : 'Welcome to StudentSaathi (Google Gemini AI)'}
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 max-w-md">
                {mode === 'college'
                  ? 'Access your official attendance, internal marks, classroom timetables, college bus routes, and procedure FAQs.'
                  : 'Ask about career roadmaps, best YouTube playlists for DSA, nearby hostels and PGs, or concept explanations.'}
              </p>

              {/* Sample Prompt Pills */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-6 w-full">
                {(mode === 'college' ? collegePrompts : studentPrompts).map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(prompt)}
                    className="p-3 text-left rounded-xl border border-gray-200 dark:border-gray-800 hover:border-primary-500 dark:hover:border-primary-500 bg-gray-50/50 dark:bg-gray-800/40 hover:bg-primary-50/40 dark:hover:bg-primary-950/20 text-xs text-gray-700 dark:text-gray-300 transition-all cursor-pointer"
                  >
                    "{prompt}"
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m, idx) => {
              const isUser = m.role === 'user';
              return (
                <div
                  key={idx}
                  className={`flex gap-3 max-w-2xl ${isUser ? 'ml-auto justify-end' : 'mr-auto justify-start'}`}
                >
                  {!isUser && (
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs mt-0.5 text-white ${
                        m.replySource === 'AI Assistant'
                          ? 'bg-gradient-to-tr from-purple-600 to-indigo-600'
                          : 'bg-primary-600'
                      }`}
                    >
                      {m.replySource === 'AI Assistant' ? <Sparkles className="w-3.5 h-3.5" /> : <Bot className="w-4 h-4" />}
                    </div>
                  )}

                  <div className="space-y-1">
                    {/* Source Tag Badge */}
                    {!isUser && m.replySource && (
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            m.replySource === 'College Database'
                              ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                              : m.replySource === 'College FAQ'
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                              : 'bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300'
                          }`}
                        >
                          {m.replySource === 'College Database' && <Database className="w-2.5 h-2.5" />}
                          {m.replySource === 'College FAQ' && <HelpCircle className="w-2.5 h-2.5" />}
                          {m.replySource === 'AI Assistant' && <Cpu className="w-2.5 h-2.5" />}
                          <span>{m.replySource}</span>
                        </span>

                        <button
                          onClick={() => speakText(m.message)}
                          title="Read aloud"
                          className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                        >
                          <Volume2 className="w-3 h-3" />
                        </button>
                      </div>
                    )}

                    {/* Bubble */}
                    <div
                      className={`p-3.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                        isUser
                          ? 'bg-primary-600 text-white rounded-br-xs'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-bl-xs border border-gray-200/60 dark:border-gray-700/60'
                      }`}
                    >
                      {renderMessageContent(m.message)}
                    </div>
                  </div>

                  {isUser && (
                    <div className="w-7 h-7 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 flex items-center justify-center shrink-0 text-xs mt-0.5">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              );
            })
          )}

          {loading && (
            <div className="flex gap-3 max-w-2xl mr-auto items-center">
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs text-white ${
                  mode === 'student' ? 'bg-purple-600' : 'bg-primary-600'
                }`}
              >
                {mode === 'student' ? <Sparkles className="w-3.5 h-3.5" /> : <Bot className="w-4 h-4" />}
              </div>
              <div className="p-3 rounded-2xl bg-gray-100 dark:bg-gray-800 text-xs flex items-center gap-1.5">
                <span className="text-[11px] text-gray-500 font-medium mr-1">
                  {mode === 'student' ? 'Gemini is thinking...' : 'Querying college records...'}
                </span>
                <div className="w-1.5 h-1.5 rounded-full bg-primary-600 animate-bounce" />
                <div className="w-1.5 h-1.5 rounded-full bg-primary-600 animate-bounce [animation-delay:0.2s]" />
                <div className="w-1.5 h-1.5 rounded-full bg-primary-600 animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-3 sm:p-4 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            {/* Mic Button */}
            <button
              type="button"
              onClick={toggleListening}
              title={isListening ? 'Stop listening' : 'Start voice input'}
              className={`p-2.5 rounded-xl transition-all cursor-pointer shrink-0 ${
                isListening
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            {/* Input field */}
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                mode === 'college'
                  ? 'Ask CollegeSaathi: "What is my attendance?", "Timetable today", "Bus routes"...'
                  : 'Ask StudentSaathi: "AIML roadmap", "Best way to learn DSA", "Nearby hostels"...'
              }
              className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            />

            {/* Send Button */}
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className={`p-2.5 rounded-xl text-white shadow-sm transition-all cursor-pointer shrink-0 disabled:opacity-40 ${
                mode === 'student'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700'
                  : 'bg-primary-600 hover:bg-primary-700'
              }`}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
