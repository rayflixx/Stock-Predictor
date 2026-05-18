import ReactMarkdown from 'react-markdown';
import { useState, useEffect, useRef } from 'react';
import { sendChatMessage, getChatHistory } from '../services/api';
import { MessageSquare, Send, Sparkles, ChevronDown, User, Bot, Loader2, BrainCircuit } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ChatPanel({ symbol = 'AAPL' }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await getChatHistory(symbol);
        if (res.data.history && res.data.history.length > 0) {
          setMessages(res.data.history.map(h => ([
            { role: 'user', content: h.question },
            { role: 'ai', content: h.answer },
          ])).flat());
        } else {
          setMessages([
            { role: 'ai', content: `Hello! I'm your AI Market Assistant. Ask me anything about ${symbol}'s performance, technical indicators, or future predictions.` }
          ]);
        }
      } catch (err) {
        console.error('Chat history error:', err);
      }
    };
    fetchHistory();
  }, [symbol]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const question = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: question }]);
    setLoading(true);

    try {
      const res = await sendChatMessage(question, symbol);
      setMessages(prev => [...prev, { role: 'ai', content: res.data.answer }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'ai',
        content: '⚠️ I encountered an error. Please ensure the backend is active.',
      }]);
    }
    setLoading(false);
  };

  const quickQuestions = [
    'Trend analysis?',
    'Current RSI?',
    'Buy or Sell?',
    'Next target price?',
  ];

  return (
    <div className="premium-card flex flex-col overflow-hidden" style={{ height: expanded ? '600px' : '80px' }}>
      {/* Header */}
      <div
        className="flex items-center justify-between px-6 py-5 border-b border-slate-100 dark:border-white/5 cursor-pointer bg-slate-50/30 dark:bg-white/5 backdrop-blur-md z-20"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-primary-600 rounded-2xl shadow-lg shadow-primary-600/30">
            <BrainCircuit className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900 dark:text-white tracking-tight">AI Market Assistant</h3>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Neural v4.0 Active</span>
            </div>
          </div>
        </div>
        <button className="p-2 hover:bg-slate-200 dark:hover:bg-white/10 rounded-xl transition-all duration-300">
          <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform duration-500 ${expanded ? 'rotate-180' : ''}`} />
        </button>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="flex flex-col flex-1 overflow-hidden"
          >
            {/* Messages Area - Scrollable */}
            <div className="flex-1 overflow-y-auto chat-scrollbar px-6 py-6 space-y-6 bg-transparent" style={{ maxHeight: '420px' }}>
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-9 h-9 rounded-2xl shrink-0 flex items-center justify-center shadow-sm ${
                      msg.role === 'user' 
                        ? 'bg-primary-600 text-white' 
                        : 'bg-white dark:bg-navy-800 text-primary-600 border border-slate-100 dark:border-white/10'
                    }`}>
                      {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                    </div>
                    <div className={`p-4 rounded-2xl text-sm font-bold leading-relaxed shadow-sm transition-all ${
                      msg.role === 'user' 
                        ? 'bg-primary-600 text-white rounded-tr-none' 
                        : 'bg-white dark:bg-white/5 text-slate-700 dark:text-slate-200 rounded-tl-none border border-slate-100 dark:border-white/5'
                    }`}>
                      <ReactMarkdown className="prose dark:prose-invert max-w-none text-inherit leading-relaxed">
                        {msg.content}
                      </ReactMarkdown>
                    </div>
                  </div>
                </motion.div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="flex gap-3 max-w-[85%]">
                    <div className="w-9 h-9 rounded-2xl bg-white dark:bg-navy-800 flex items-center justify-center border border-slate-100 dark:border-white/10">
                      <Bot className="w-4 h-4 text-primary-600" />
                    </div>
                    <div className="p-4 rounded-2xl bg-white dark:bg-white/5 border border-slate-100 dark:border-white/5 rounded-tl-none">
                      <div className="flex gap-2 items-center">
                        <div className="flex gap-1">
                          <span className="w-1.5 h-1.5 bg-primary-600 rounded-full animate-bounce [animation-delay:-0.3s]" />
                          <span className="w-1.5 h-1.5 bg-primary-600 rounded-full animate-bounce [animation-delay:-0.15s]" />
                          <span className="w-1.5 h-1.5 bg-primary-600 rounded-full animate-bounce" />
                        </div>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Analysing Data...</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} className="h-2" />
            </div>

            {/* Fixed Input Area */}
            <div className="px-6 py-6 border-t border-slate-100 dark:border-white/5 bg-slate-50/50 dark:bg-navy-950/30 backdrop-blur-xl mt-auto">
              <div className="flex flex-wrap gap-2 mb-4">
                {quickQuestions.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => { setInput(q); }}
                    className="px-3 py-1.5 text-[9px] font-black uppercase tracking-widest bg-white dark:bg-navy-800 border border-slate-200 dark:border-white/10 rounded-xl hover:border-primary-600 hover:text-primary-600 hover:-translate-y-0.5 transition-all shadow-sm"
                  >
                    {q}
                  </button>
                ))}
              </div>
              
              <div className="relative group">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask about market trends or technicals..."
                  className="w-full pl-6 pr-14 py-4 bg-white dark:bg-navy-900/50 border border-slate-200 dark:border-white/10 rounded-2xl text-sm font-bold shadow-inner focus:outline-none focus:ring-4 focus:ring-primary-600/10 focus:border-primary-600 transition-all dark:text-white"
                  disabled={loading}
                />
                <button
                  onClick={handleSend}
                  disabled={loading || !input.trim()}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-primary-600 text-white rounded-xl shadow-lg shadow-primary-600/30 hover:bg-primary-700 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:scale-100 transition-all duration-300"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                    Real-time market insights
                  </p>
                </div>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest opacity-50">
                  Powered by Llama 3.1
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
