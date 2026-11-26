import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles, Send, Loader2, Trash2, ExternalLink, GraduationCap,
  Map, Code2, Youtube, Home, Briefcase, BookOpen, Lightbulb,
  Mic, MicOff, Volume2, VolumeX, Square,
} from 'lucide-react';
import chatService from '../../services/chatService';
import { useSpeechRecognition, useSpeechSynthesis } from '../../hooks/useSpeech';

// ── Markdown renderer — full markdown support with clickable links ─────────────
const renderContent = (text) => {
  if (!text) return null;
  const lines = text.split('\n');
  const result = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith('### ')) { result.push(<h3 key={i} className="text-sm font-bold mt-3 mb-1 text-gray-800 dark:text-gray-100">{parseLine(line.slice(4))}</h3>); continue; }
    if (line.startsWith('## '))  { result.push(<h2 key={i} className="text-base font-bold mt-3 mb-1 text-gray-900 dark:text-white">{parseLine(line.slice(3))}</h2>); continue; }
    if (line.startsWith('# '))   { result.push(<h1 key={i} className="text-lg font-bold mt-4 mb-2 text-gray-900 dark:text-white">{parseLine(line.slice(2))}</h1>); continue; }
    if (line.match(/^[-*] /)) { result.push(<li key={i} className="ml-5 text-sm list-disc leading-relaxed my-0.5">{parseLine(line.slice(2))}</li>); continue; }
    if (/^\d+\. /.test(line)) { result.push(<li key={i} className="ml-5 text-sm list-decimal leading-relaxed my-0.5">{parseLine(line.replace(/^\d+\.\s/, ''))}</li>); continue; }
    if (line.startsWith('> ')) { result.push(<blockquote key={i} className="border-l-2 border-indigo-400 pl-3 text-sm text-gray-600 dark:text-gray-400 italic my-1">{parseLine(line.slice(2))}</blockquote>); continue; }
    if (line.trim() === '') { result.push(<div key={i} className="h-2" />); continue; }
    if (line.startsWith('```')) { result.push(<div key={i} className="text-xs text-gray-500 dark:text-gray-400 font-mono">{line}</div>); continue; }
    result.push(<p key={i} className="text-sm leading-relaxed">{parseLine(line)}</p>);
  }
  return result;
};

const parseLine = (text) => {
  const parts = [];
  const regex = /(\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\((https?:\/\/[^\)]+)\)|`([^`]+)`)/g;
  let last = 0, match;
  while ((match = regex.exec(text)) !== null) {
    if (match.index > last) parts.push(text.slice(last, match.index));
    if (match[2]) parts.push(<strong key={match.index} className="font-semibold">{match[2]}</strong>);
    else if (match[3]) parts.push(<em key={match.index}>{match[3]}</em>);
    else if (match[4]) parts.push(
      <a key={match.index} href={match[5]} target="_blank" rel="noopener noreferrer"
        className="text-indigo-600 dark:text-indigo-400 underline underline-offset-2 hover:text-indigo-800 dark:hover:text-indigo-300 inline-flex items-center gap-0.5 font-medium">
        {match[4]}<ExternalLink className="w-3 h-3 inline" />
      </a>
    );
    else if (match[6]) parts.push(
      <code key={match.index} className="bg-gray-100 dark:bg-gray-700 text-xs px-1.5 py-0.5 rounded font-mono text-indigo-700 dark:text-indigo-300">{match[6]}</code>
    );
    last = match.index + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts.length ? parts : text;
};

// ── Sample prompts ─────────────────────────────────────────────────────────────
const SAMPLE_PROMPTS = [
  { icon: Map, text: 'Give me a complete AIML roadmap for 2025', category: 'Roadmap' },
  { icon: Code2, text: 'Best way to learn DSA for placements', category: 'DSA' },
  { icon: Youtube, text: 'Best YouTube channels for Full-Stack Web Dev', category: 'Resources' },
  { icon: Home, text: 'How to find a good hostel near my college?', category: 'Campus Life' },
  { icon: Briefcase, text: 'How to write a resume for tech internships?', category: 'Career' },
  { icon: Lightbulb, text: 'Explain neural networks like I am a beginner', category: 'Learning' },
];

const StudentSaathi = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  // Voice synthesis (Text to Speech)
  const { isSpeaking, currentSpeakingId, speak, stop: stopSpeaking } = useSpeechSynthesis();

  // Voice recognition (Speech to Text)
  const handleTranscript = useCallback((text) => {
    setInput(text);
  }, []);

  const {
    isListening,
    isSupported: isSpeechSupported,
    toggleListening,
  } = useSpeechRecognition({
    onTranscript: handleTranscript,
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    setInput('');
    const userMsgId = Date.now();
    setMessages(prev => [...prev, { role: 'user', message: msg, id: userMsgId }]);
    setLoading(true);

    try {
      const res = await chatService.sendMessage(msg, conversationId, 'student');
      setConversationId(res.conversationId);
      const assistantMsgId = Date.now() + 1;
      const replyContent = res.message.message;

      setMessages(prev => [...prev, {
        role: 'assistant',
        message: replyContent,
        replySource: res.message.replySource || 'Gemini AI',
        id: assistantMsgId,
      }]);

      if (autoSpeak) {
        speak(replyContent, assistantMsgId);
      }
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        message: '⚠️ Gemini AI is temporarily unavailable. Please try again in a moment!',
        replySource: 'Error',
        id: Date.now() + 1,
      }]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const clearChat = () => {
    stopSpeaking();
    setMessages([]);
    setConversationId(null);
    inputRef.current?.focus();
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-gray-200 dark:border-gray-700 mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/30">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-gray-900 dark:text-white text-base leading-tight">StudentSaathi AI</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Powered by Google Gemini • Voice enabled</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Read aloud toggle */}
          <button
            onClick={() => {
              if (isSpeaking) stopSpeaking();
              setAutoSpeak(!autoSpeak);
            }}
            title={autoSpeak ? 'Disable voice read-aloud' : 'Enable voice read-aloud'}
            className={`p-2 rounded-xl transition-colors cursor-pointer ${
              autoSpeak
                ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300'
                : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            {autoSpeak ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {isSpeaking && (
            <button
              onClick={stopSpeaking}
              title="Stop speaking"
              className="px-2.5 py-1 rounded-lg bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center gap-1 cursor-pointer animate-pulse"
            >
              <Square className="w-3 h-3 fill-current" />
              <span>Stop Audio</span>
            </button>
          )}

          <span className="hidden sm:flex items-center gap-1.5 text-xs text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 px-2.5 py-1 rounded-full font-medium">
            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
            Gemini AI
          </span>

          {messages.length > 0 && (
            <button onClick={clearChat} title="New chat"
              className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer">
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto space-y-4 py-2 pr-1 scrollbar-thin">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center px-4 pb-6">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-400 via-purple-500 to-pink-500 text-white flex items-center justify-center mb-5 shadow-lg shadow-indigo-500/30">
              <Sparkles className="w-10 h-10" />
            </div>
            <h3 className="font-bold text-gray-900 dark:text-white text-xl mb-1">StudentSaathi AI</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Powered by Google Gemini</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mb-6 max-w-sm">
              Type or speak anything — roadmaps, resources, coding help, career advice, campus life, or just chat!
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-md">
              {SAMPLE_PROMPTS.map(({ icon: Icon, text, category }) => (
                <button key={text} onClick={() => sendMessage(text)}
                  className="flex items-start gap-2.5 p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-indigo-400 dark:hover:border-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 transition-all text-left group cursor-pointer">
                  <div className="mt-0.5 w-7 h-7 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <span className="text-[9px] uppercase font-bold tracking-wider text-indigo-500 dark:text-indigo-400 block mb-0.5">{category}</span>
                    <span className="text-xs text-gray-700 dark:text-gray-300 group-hover:text-indigo-700 dark:group-hover:text-indigo-300 font-medium leading-tight block">{text}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'user' ? (
              <div className="max-w-[80%] bg-gradient-to-br from-indigo-600 to-purple-600 text-white px-4 py-2.5 rounded-2xl rounded-tr-sm text-sm leading-relaxed shadow-sm shadow-indigo-500/20">
                {msg.message}
              </div>
            ) : (
              <div className="max-w-[92%] flex flex-col gap-1.5">
                <div className="flex items-start gap-2">
                  <div className="mt-1 w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm flex-1">
                    <div className="text-gray-800 dark:text-gray-100 space-y-1">
                      {renderContent(msg.message)}
                    </div>
                  </div>
                </div>
                <div className="ml-9 flex items-center gap-2">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-800 font-medium">
                    {msg.replySource || 'Gemini AI'}
                  </span>

                  {/* Speaker read-aloud button */}
                  <button
                    onClick={() => {
                      if (currentSpeakingId === msg.id && isSpeaking) {
                        stopSpeaking();
                      } else {
                        speak(msg.message, msg.id);
                      }
                    }}
                    title={currentSpeakingId === msg.id && isSpeaking ? 'Stop voice' : 'Listen to response'}
                    className={`text-[10px] flex items-center gap-1 font-medium transition-colors cursor-pointer ${
                      currentSpeakingId === msg.id && isSpeaking
                        ? 'text-rose-600 font-bold animate-pulse'
                        : 'text-gray-400 hover:text-indigo-600'
                    }`}
                  >
                    <Volume2 className="w-3 h-3" />
                    <span>{currentSpeakingId === msg.id && isSpeaking ? 'Speaking…' : 'Read Aloud'}</span>
                  </button>

                  {(msg.message || '').includes('CollegeSaathi') && (
                    <button onClick={() => navigate('/chat/college')}
                      className="text-[10px] text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1 font-medium cursor-pointer">
                      <GraduationCap className="w-3 h-3" /> Open CollegeSaathi →
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex justify-start">
            <div className="flex items-start gap-2">
              <div className="mt-1 w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center shrink-0">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm flex items-center gap-2">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-pink-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <span className="text-sm text-gray-500 dark:text-gray-400">Gemini is thinking…</span>
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Voice Listening Overlay Banner */}
      {isListening && (
        <div className="mb-2 p-2.5 rounded-xl bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-950/60 dark:to-purple-950/60 border border-indigo-200 dark:border-indigo-800 flex items-center justify-between text-xs animate-pulse">
          <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300 font-medium">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
            <span>Listening to voice… ask Gemini anything</span>
          </div>
          <button
            onClick={toggleListening}
            className="text-[11px] font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
          >
            Stop
          </button>
        </div>
      )}

      {/* Input Bar */}
      <div className="pt-2 border-t border-gray-200 dark:border-gray-700 mt-1">
        <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }}
          className="flex items-end gap-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-2 shadow-sm focus-within:border-indigo-400 dark:focus-within:border-indigo-600 transition-colors">
          
          {/* Microphone button */}
          {isSpeechSupported && (
            <button
              type="button"
              onClick={toggleListening}
              title={isListening ? 'Stop listening' : 'Speak your query'}
              className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                isListening
                  ? 'bg-rose-500 text-white animate-bounce shadow-md shadow-rose-500/30'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-indigo-50 hover:text-indigo-600'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
          )}

          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }}}
            placeholder={isListening ? 'Listening… speak now' : 'Ask me anything — roadmaps, YouTube links, coding help, hostel tips…'}
            rows={1}
            className="flex-1 resize-none bg-transparent text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 outline-none px-2 py-1.5 max-h-28 overflow-y-auto"
          />
          <button type="submit" disabled={!input.trim() || loading}
            className="shrink-0 w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:from-gray-200 disabled:to-gray-200 dark:disabled:from-gray-700 dark:disabled:to-gray-700 text-white disabled:text-gray-400 flex items-center justify-center transition-all shadow-sm shadow-indigo-500/20 cursor-pointer disabled:cursor-not-allowed">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </form>
        <p className="text-center text-[10px] text-gray-400 dark:text-gray-600 mt-1.5">
          Powered by Google Gemini AI • Voice enabled • <button onClick={() => navigate('/chat/college')} className="text-primary-500 hover:underline font-medium">Use CollegeSaathi</button> for college records
        </p>
      </div>
    </div>
  );
};

export default StudentSaathi;
