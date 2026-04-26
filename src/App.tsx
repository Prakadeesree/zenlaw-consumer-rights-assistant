import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Scale, Info, Sparkles, Send, FileText, User } from 'lucide-react';
import { chatWithLegalAssistant } from './lib/api';

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  sources?: string[];
  isThinking?: boolean;
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    { 
      id: '1', 
      role: 'model', 
      text: 'Greetings. I am ZenLaw, your AI legal assistant specialized in Indian Consumer Rights. How can I assist you today?' 
    }
  ]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isThinking) return;

    const userMessage: Message = { id: Date.now().toString(), role: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsThinking(true);

    const history = messages
      .filter(m => !m.isThinking)
      .map(m => ({
        role: m.role,
        content: m.text
      }));

    try {
      const response = await chatWithLegalAssistant(input, history);
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: response.text,
        sources: response.sources
      };
      
      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      setMessages(prev => [...prev, { 
        id: (Date.now() + 1).toString(), 
        role: 'model', 
        text: 'I encountered an error connecting to the backend. Please try again later.' 
      }]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e as unknown as React.FormEvent);
    }
  };

  return (
    <div className="w-full h-screen flex overflow-hidden bg-[#FCFCFB] text-[#2D3748] font-sans">
      
      {/* Sidebar - Claude Style */}
      <aside className="hidden md:flex w-64 shrink-0 border-r border-[#E6EFE6] bg-[#F4F7F4]/50 flex-col py-4 px-3">
        <div className="flex items-center gap-3 px-3 mb-8 mt-2">
          <div className="w-8 h-8 rounded-lg bg-[#5F8B5F] flex items-center justify-center shadow-sm">
            <Scale className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-medium tracking-tight text-[#2D3748]">ZenLaw</span>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          <div className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-[#7DA67D]">
            Knowledge Base
          </div>
          <div className="space-y-1">
            <button className="w-full text-left px-3 py-2 rounded-lg text-sm text-[#4A5568] hover:bg-[#E6EFE6] transition-colors flex items-center gap-2">
              <FileText size={16} className="text-[#7DA67D]" />
              Consumer Protection Act
            </button>
            <button className="w-full text-left px-3 py-2 rounded-lg text-sm text-[#4A5568] hover:bg-[#E6EFE6] transition-colors flex items-center gap-2">
              <FileText size={16} className="text-[#7DA67D]" />
              E-Commerce Rules
            </button>
          </div>
        </div>

        <div className="mt-auto p-3">
          <div className="rounded-lg bg-[#E6EFE6]/50 p-3 flex items-start gap-2 border border-[#C9DAC9]/50">
             <div className="w-2 h-2 rounded-full bg-[#5F8B5F] mt-1.5 animate-pulse shrink-0" />
             <p className="text-xs text-[#466E46] leading-tight">Secure offline RAG pipeline is active and monitoring.</p>
          </div>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col relative">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-center py-4 border-b border-[#E6EFE6] bg-white">
           <span className="text-lg font-medium text-[#2D3748]">ZenLaw</span>
        </header>

        {/* Chat Scroll Area */}
        <div className="flex-1 overflow-y-auto w-full flex flex-col items-center">
          <div className="w-full max-w-3xl flex flex-col px-4 md:px-0 py-8 pb-32 space-y-8">
            <AnimatePresence>
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                  className="flex gap-4 md:gap-6 w-full"
                >
                  {/* Avatar */}
                  <div className="shrink-0 mt-1">
                    {message.role === 'model' ? (
                      <div className="w-8 h-8 rounded-md bg-[#5F8B5F] flex items-center justify-center text-white shadow-sm">
                        <Sparkles size={14} />
                      </div>
                    ) : (
                      <div className="w-8 h-8 rounded-md bg-[#E6EFE6] border border-[#C9DAC9] flex items-center justify-center text-[#5F8B5F]">
                        <User size={14} />
                      </div>
                    )}
                  </div>

                  {/* Message Content */}
                  <div className={`flex-1 min-w-0 ${message.role === 'user' ? 'chat-user' : 'chat-ai'}`}>
                    <div className="text-[15px] leading-relaxed text-[#2D3748] prose prose-slate">
                      {message.text.split('\n').map((line, i) => (
                        <p key={i} className="mb-2 last:mb-0">{line}</p>
                      ))}
                    </div>
                    
                    {message.role === 'model' && message.sources && message.sources.length > 0 && (
                      <div className="mt-4 pt-3 flex flex-wrap gap-2">
                         {message.sources.map((src, idx) => (
                           <span key={idx} className="text-[11px] bg-[#F4F7F4] text-[#466E46] px-2 py-1 rounded border border-[#E6EFE6] flex items-center gap-1.5 shadow-sm">
                             <FileText size={10} /> {src}
                           </span>
                         ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {isThinking && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex gap-4 md:gap-6 w-full"
              >
                 <div className="shrink-0 mt-1">
                   <div className="w-8 h-8 rounded-md bg-[#5F8B5F] flex items-center justify-center text-white opacity-70">
                     <Sparkles size={14} />
                   </div>
                 </div>
                 <div className="flex items-center gap-1.5 h-8">
                   <motion.div className="w-1.5 h-1.5 rounded-full bg-[#A3BFA3]" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} />
                   <motion.div className="w-1.5 h-1.5 rounded-full bg-[#A3BFA3]" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }} />
                   <motion.div className="w-1.5 h-1.5 rounded-full bg-[#A3BFA3]" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.4 }} />
                 </div>
              </motion.div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area - Claude Style Floating */}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#FCFCFB] via-[#FCFCFB] to-transparent pt-10 pb-6 px-4 md:px-0">
          <div className="max-w-3xl mx-auto relative w-full">
            <form onSubmit={handleSubmit} className="relative bg-white border border-[#C9DAC9] rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] focus-within:shadow-[0_8px_30px_rgb(0,0,0,0.08)] focus-within:border-[#A3BFA3] transition-all flex flex-col">
              <textarea 
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  e.target.style.height = 'auto';
                  e.target.style.height = `${e.target.scrollHeight}px`;
                }}
                onKeyDown={handleKeyDown}
                placeholder="Ask ZenLaw about consumer rights..."
                className="w-full bg-transparent border-none py-4 px-4 text-[#2D3748] focus:outline-none focus:ring-0 placeholder-[#A0AEC0] text-[15px] resize-none max-h-[200px] overflow-y-auto"
                rows={1}
                style={{ height: '56px' }}
              />
              <div className="flex justify-between items-center px-3 pb-3">
                <div className="flex gap-2">
                  <button type="button" className="p-2 text-[#A0AEC0] hover:text-[#5F8B5F] hover:bg-[#F4F7F4] rounded-lg transition-colors">
                    <Info size={18} />
                  </button>
                </div>
                <button 
                  disabled={!input.trim() || isThinking}
                  className={`p-2 rounded-lg flex items-center justify-center transition-all ${
                    input.trim() && !isThinking 
                      ? 'bg-[#5F8B5F] text-white hover:bg-[#466E46] shadow-sm' 
                      : 'bg-[#F4F7F4] text-[#CBD5E1] cursor-not-allowed'
                  }`}
                >
                  <Send size={16} className={input.trim() && !isThinking ? 'translate-x-[1px] -translate-y-[1px]' : ''} />
                </button>
              </div>
            </form>
            <p className="text-center text-[11px] text-[#A0AEC0] mt-3">
              ZenLaw provides AI-generated legal guidance. Always consult a certified lawyer for critical cases.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
