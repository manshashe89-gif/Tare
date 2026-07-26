import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bot, Sparkles, Send, X, Flame, HelpCircle, Trophy, RefreshCw } from 'lucide-react';

interface SmartAIAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  cardsCount: number;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  time: string;
}

export const SmartAIAssistantModal: React.FC<SmartAIAssistantModalProps> = ({
  isOpen,
  onClose,
  cardsCount,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: 'ሰላም! እኔ የሻሸመኔ ጌም ስማርት ረዳት (Smart AI Assistant) ነኝ። ስለ ጨዋታው ሕግ፣ እድለኛ ቁጥሮች ወይም አሸናፊ ስትራቴጂ ማንኛውንም ጥያቄ ይጠይቁኝ!',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [prediction, setPrediction] = useState<string | null>(null);
  const [loadingPrediction, setLoadingPrediction] = useState(false);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: 'u_' + Date.now(),
      sender: 'user',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/smart-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userMessage: text,
          gameContext: { cardsCount, mode: 'Shashemene Bingo Game' },
        }),
      });

      const data = await res.json();
      const aiMsg: ChatMessage = {
        id: 'ai_' + Date.now(),
        sender: 'ai',
        text: data.reply || 'መልካም እድል ለጨዋታዎ!',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: 'err_' + Date.now(),
          sender: 'ai',
          text: 'የኔትወርክ መዘግየት አጋጥሟል። እባክዎ እንደገና ይሞክሩ!',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchLuckyPrediction = async () => {
    setLoadingPrediction(true);
    try {
      const res = await fetch('/api/smart-prediction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cardsCount }),
      });
      const data = await res.json();
      setPrediction(data.prediction);
    } catch {
      setPrediction('የዛሬ እድለኛ ቁጥሮችዎ B-7, N-35, O-72 ናቸው! መልካም እድል!');
    } finally {
      setLoadingPrediction(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-slate-900 border-2 border-indigo-500/50 w-full max-w-xl h-[85vh] rounded-3xl flex flex-col shadow-[0_0_50px_rgba(99,102,241,0.2)] relative overflow-hidden text-white"
        >
          {/* Header */}
          <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border-b border-indigo-500/30 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-500 to-amber-400 p-0.5 shadow-lg shadow-indigo-500/30">
                <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center text-amber-400">
                  <Bot className="w-5 h-5 animate-pulse" />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 bg-amber-400/10 border border-amber-400/20 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    AI Smart Mode
                  </span>
                </div>
                <h2 className="text-lg font-black uppercase tracking-tight text-white">
                  የሻሸመኔ ስማርት ረዳት
                </h2>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-full transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Smart Actions Banner */}
          <div className="p-3 bg-slate-950/80 border-b border-slate-800/80 flex items-center gap-2 overflow-x-auto shrink-0 scrollbar-none">
            <button
              onClick={() => handleSendMessage('የዛሬ እድለኛ ቁጥሮቼን ንገረኝ?')}
              className="px-3 py-1.5 bg-indigo-950/90 hover:bg-indigo-900 border border-indigo-500/40 rounded-xl text-xs font-bold text-indigo-200 shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              እድለኛ ቁጥሮች
            </button>
            <button
              onClick={() => handleSendMessage('የሻሸመኔ ጌም ቢንጎ ጨዋታ ስትራቴጂና ቲፕስ ስጠኝ')}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-bold text-slate-200 shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Trophy className="w-3.5 h-3.5 text-yellow-400" />
              የጨዋታ ዘዴ
            </button>
            <button
              onClick={fetchLuckyPrediction}
              className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 rounded-xl text-xs font-bold text-amber-300 shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              ስማርት ትንተና
            </button>
          </div>

          {/* AI Lucky Prediction Banner if requested */}
          {prediction && (
            <div className="p-4 bg-amber-500/10 border-b border-amber-500/30 text-amber-200 text-xs font-medium flex items-start justify-between shrink-0">
              <div className="flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-amber-300 uppercase tracking-wider block text-[10px] mb-0.5">
                    የ AI ስማርት ትንተና ውጤት
                  </span>
                  {prediction}
                </div>
              </div>
              <button
                onClick={() => setPrediction(null)}
                className="text-amber-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Messages Body */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-950/40">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[85%] p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-yellow-400 text-slate-950 font-semibold rounded-tr-none'
                      : 'bg-slate-800/90 border border-slate-700 text-slate-100 rounded-tl-none shadow-md'
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-[9px] text-slate-500 mt-1 px-1">{msg.time}</span>
              </div>
            ))}

            {isLoading && (
              <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold p-2 bg-slate-800/60 rounded-xl w-max">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                የሻሸመኔ ስማርት ረዳት በማስበብ ላይ ነው...
              </div>
            )}
          </div>

          {/* Chat Input */}
          <div className="p-3 sm:p-4 bg-slate-900 border-t border-slate-800 flex items-center gap-2 shrink-0">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="ጥያቄዎን እዚህ ይጻፉ (Ask Smart Assistant...)"
              className="flex-1 bg-slate-950 border border-slate-700 focus:border-amber-400 rounded-xl px-4 py-3 text-xs sm:text-sm text-white placeholder-slate-500 outline-none transition-colors"
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={isLoading || !inputText.trim()}
              className="p-3 bg-yellow-400 hover:bg-yellow-300 disabled:opacity-40 text-slate-950 rounded-xl transition-all font-bold cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
