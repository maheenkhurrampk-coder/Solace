/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Heart, Sparkles, User, Bot, Info, X } from 'lucide-react';
import { sendMessage } from './services/geminiService';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "Hi there. I'm Solace. I'm here to listen and walk alongside you today. How are you feeling in this moment?",
      sender: 'bot',
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue.trim(),
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    const botResponseText = await sendMessage(userMessage.text);
    
    const botMessage: Message = {
      id: (Date.now() + 1).toString(),
      text: botResponseText || "I'm here, and I'm listening.",
      sender: 'bot',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, botMessage]);
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col h-screen max-w-2xl mx-auto bg-[#fdfcf8] shadow-sm border-x border-stone-100">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-bottom border-stone-100 bg-white/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-[#5a5a40] flex items-center justify-center text-white">
            <Heart size={20} fill="currentColor" />
          </div>
          <div>
            <h1 className="text-xl font-medium serif text-[#5a5a40]">Solace</h1>
            <p className="text-xs text-stone-400 font-medium uppercase tracking-wider">Your Companion</p>
          </div>
        </div>
        <button 
          onClick={() => setShowInfo(true)}
          className="p-2 text-stone-400 hover:text-[#5a5a40] transition-colors"
          aria-label="App Information"
        >
          <Info size={20} />
        </button>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        <AnimatePresence initial={false}>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`flex gap-3 max-w-[85%] ${message.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center mt-1 ${
                  message.sender === 'user' ? 'bg-stone-100 text-stone-500' : 'bg-[#5a5a40]/10 text-[#5a5a40]'
                }`}>
                  {message.sender === 'user' ? <User size={14} /> : <Bot size={14} />}
                </div>
                <div className={`px-4 py-3 rounded-2xl text-[15px] leading-relaxed ${
                  message.sender === 'user' 
                    ? 'bg-[#5a5a40] text-white rounded-tr-none' 
                    : 'bg-white border border-stone-100 text-stone-800 rounded-tl-none shadow-sm'
                }`}>
                  {message.text}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {isLoading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="flex gap-3 items-center text-stone-400 italic text-sm ml-11">
              <Sparkles size={14} className="animate-pulse" />
              <span>Solace is reflecting...</span>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </main>

      {/* Input Area */}
      <footer className="p-6 bg-white border-t border-stone-100">
        <div className="relative flex items-end gap-2">
          <textarea
            rows={1}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            placeholder="Share what's on your mind..."
            className="w-full p-4 pr-12 bg-stone-50 border-none rounded-2xl focus:ring-2 focus:ring-[#5a5a40]/20 resize-none text-[15px] placeholder:text-stone-400"
            style={{ minHeight: '56px', maxHeight: '150px' }}
          />
          <button
            onClick={handleSendMessage}
            disabled={!inputValue.trim() || isLoading}
            className={`absolute right-2 bottom-2 p-3 rounded-xl transition-all ${
              inputValue.trim() && !isLoading 
                ? 'bg-[#5a5a40] text-white shadow-md hover:scale-105 active:scale-95' 
                : 'bg-stone-100 text-stone-300'
            }`}
          >
            <Send size={18} />
          </button>
        </div>
        <p className="mt-4 text-[11px] text-center text-stone-400 leading-relaxed">
          Solace is an AI companion, not a licensed therapist. If you're in crisis, please reach out to a professional or a local helpline.
        </p>
      </footer>

      {/* Info Modal */}
      <AnimatePresence>
        {showInfo && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-stone-900/20 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl relative"
            >
              <button 
                onClick={() => setShowInfo(false)}
                className="absolute top-4 right-4 p-2 text-stone-400 hover:text-stone-600"
              >
                <X size={20} />
              </button>
              <div className="text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-[#5a5a40]/10 flex items-center justify-center text-[#5a5a40] mx-auto">
                  <Heart size={32} fill="currentColor" />
                </div>
                <h2 className="text-2xl font-medium serif text-[#5a5a40]">About Solace</h2>
                <div className="text-stone-600 space-y-3 text-[15px] leading-relaxed">
                  <p>
                    Solace is designed to be a gentle presence in your day. Whether you're feeling lonely, stressed, or just need to be heard, Solace is here for you.
                  </p>
                  <p>
                    Our goal is to provide a safe, non-judgmental space for emotional expression and self-reflection.
                  </p>
                  <div className="pt-4 border-t border-stone-100">
                    <p className="text-xs font-semibold uppercase tracking-widest text-stone-400 mb-2">Important</p>
                    <p className="text-sm italic">
                      Solace is not a substitute for professional mental health care. If you are experiencing a crisis, please contact emergency services or a crisis hotline immediately.
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowInfo(false)}
                  className="w-full py-3 bg-[#5a5a40] text-white rounded-xl font-medium mt-6 hover:bg-[#4a4a35] transition-colors"
                >
                  Back to Solace
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
