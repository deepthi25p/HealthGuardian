import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage } from '../types';
import { sendMessageToChat } from '../services/geminiService';
import { ICONS } from '../constants';

interface ChatbotProps {
  initialMessage?: string;
}

export const Chatbot: React.FC<ChatbotProps> = ({ initialMessage }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);
  
  useEffect(() => {
    if (initialMessage) {
        setMessages([{ role: 'model', text: initialMessage }]);
    } else {
        setMessages([{ role: 'model', text: 'Hello! I am your HealthGuardian assistant. How can I help you today?' }]);
    }
  }, [initialMessage]);


  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const botResponse = await sendMessageToChat(input);
      const modelMessage: ChatMessage = { role: 'model', text: botResponse };
      setMessages(prev => [...prev, modelMessage]);
    } catch (error) {
      const errorMessage: ChatMessage = { role: 'model', text: 'Sorry, I am having trouble connecting. Please try again later.' };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-200 flex flex-col h-[70vh] max-h-[700px]">
      <div className="p-4 border-b border-gray-200 bg-gray-50/70 rounded-t-xl">
        <h3 className="text-lg font-semibold text-gray-800 text-center">Chat with HealthGuardian AI</h3>
      </div>
      <div className="flex-1 p-4 overflow-y-auto bg-white">
        <div className="space-y-4">
          {messages.map((msg, index) => (
            <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
              {msg.role === 'model' && (
                <span className="flex-shrink-0 inline-flex items-center justify-center h-8 w-8 rounded-full bg-teal-500 text-white">
                  {ICONS.bot}
                </span>
              )}
              <div className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-3 rounded-xl ${msg.role === 'user' ? 'bg-teal-500 text-white' : 'bg-gray-100 text-gray-800'}`}>
                <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex items-start gap-3">
               <span className="flex-shrink-0 inline-flex items-center justify-center h-8 w-8 rounded-full bg-teal-500 text-white">
                  {ICONS.bot}
                </span>
                <div className="max-w-xs px-4 py-3 rounded-xl bg-gray-100 text-gray-800">
                    <div className="flex items-center space-x-1">
                        <span className="h-2 w-2 bg-teal-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                        <span className="h-2 w-2 bg-teal-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                        <span className="h-2 w-2 bg-teal-500 rounded-full animate-bounce"></span>
                    </div>
                </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>
      <div className="p-4 border-t border-gray-200 bg-white rounded-b-xl">
        <form onSubmit={handleSend} className="flex items-center gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a follow-up question..."
            className="flex-1 block w-full rounded-lg border-0 py-2.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-teal-500 sm:text-sm sm:leading-6"
            disabled={isLoading}
          />
          <button type="submit" disabled={isLoading || !input.trim()} className="inline-flex items-center justify-center rounded-full h-10 w-10 bg-teal-500 text-white hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-2 disabled:bg-gray-300 transition-colors">
            {ICONS.send}
          </button>
        </form>
      </div>
    </div>
  );
};