
import React, { useState, useEffect, useRef } from 'react';
import { getFinancialAdvice, solveFinancialQuery } from '../services/geminiService';
import { Transaction, Budget, FinancialProject } from '../types';

interface AIAdvisorProps {
  transactions: Transaction[];
  budgets: Budget[];
  projects: FinancialProject[];
}

const AIAdvisor: React.FC<AIAdvisorProps> = ({ transactions, budgets, projects }) => {
  const [advice, setAdvice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'ai', content: string}[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchInitialAdvice = async () => {
      setLoading(true);
      const res = await getFinancialAdvice(transactions, budgets, projects);
      setAdvice(res || '');
      setLoading(false);
    };
    fetchInitialAdvice();
  }, []); // Only on mount to avoid spamming API on every state change

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory, loading]);

  const handleQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    const userMsg = query;
    setQuery('');
    setChatHistory(prev => [...prev, {role: 'user', content: userMsg}]);
    
    setLoading(true);
    // Include context in query for smarter answers
    const fullQuery = `Données actuelles: Transactions=${transactions.length}, Projets=${projects.length}. Question: ${userMsg}`;
    const aiRes = await solveFinancialQuery(fullQuery);
    setChatHistory(prev => [...prev, {role: 'ai', content: aiRes || ''}]);
    setLoading(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-250px)]">
      <div className="lg:col-span-1 bg-gradient-to-br from-indigo-700 via-blue-600 to-blue-800 p-8 rounded-2xl text-white shadow-xl flex flex-col">
        <div className="flex items-center space-x-4 mb-8">
          <div className="w-14 h-14 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center border border-white/30 shadow-inner">
            <i className="fa-solid fa-sparkles text-2xl"></i>
          </div>
          <div>
            <h3 className="font-black text-xl">FinAI Coach</h3>
            <div className="flex items-center text-xs text-blue-100 font-bold uppercase tracking-widest">
              <span className="w-2 h-2 bg-emerald-400 rounded-full mr-2 animate-pulse"></span>
              En ligne
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 space-y-6">
          <p className="text-xs font-bold opacity-60 uppercase tracking-widest">Analyse de vos comptes</p>
          {loading && !advice ? (
            <div className="space-y-4">
              <div className="h-4 bg-white/20 rounded animate-pulse w-full"></div>
              <div className="h-4 bg-white/20 rounded animate-pulse w-3/4"></div>
              <div className="h-4 bg-white/20 rounded animate-pulse w-5/6"></div>
            </div>
          ) : (
            <div className="text-sm leading-relaxed prose prose-invert font-medium">
              {advice}
            </div>
          )}
        </div>
        
        <div className="mt-8 p-4 bg-white/10 rounded-xl border border-white/10 backdrop-blur-sm">
          <p className="text-[10px] font-bold text-blue-100 uppercase mb-1">Tip Flash</p>
          <p className="text-xs italic">"Réduisez vos sorties de 10% ce mois-ci pour atteindre votre objectif Japon 2 mois plus tôt."</p>
        </div>
      </div>

      <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/30">
          <h4 className="font-black text-slate-800 tracking-tight">Discussion interactive</h4>
          <button 
            onClick={() => setChatHistory([])}
            className="text-slate-400 hover:text-slate-600 text-xs font-bold uppercase"
          >
            Effacer
          </button>
        </div>
        
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/10">
          {chatHistory.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center px-10">
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-6">
                <i className="fa-solid fa-message-bot text-3xl text-slate-300"></i>
              </div>
              <h5 className="font-bold text-slate-900 mb-2">Comment puis-je vous aider ?</h5>
              <p className="text-sm text-slate-500 leading-relaxed">
                "Analysez mes dépenses de transport"<br/>
                "Est-ce que je peux m'offrir un nouvel ordi ?"<br/>
                "Comment fonctionnent les intérêts composés ?"
              </p>
            </div>
          )}
          {chatHistory.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] px-5 py-3 rounded-2xl shadow-sm text-sm leading-relaxed ${
                msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-tr-none' 
                : 'bg-white border border-slate-100 text-slate-800 rounded-tl-none'
              }`}>
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-white border border-slate-100 px-5 py-3 rounded-2xl rounded-tl-none text-slate-400 text-sm italic shadow-sm flex items-center gap-3">
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"></span>
                  <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce delay-75"></span>
                  <span className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce delay-150"></span>
                </div>
                Réflexion...
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleQuery} className="p-5 border-t border-slate-100 flex gap-3 bg-white">
          <input
            type="text"
            className="flex-1 px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-sm"
            placeholder="Posez votre question financière..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 text-white w-12 h-12 rounded-2xl transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center"
          >
            <i className="fa-solid fa-paper-plane"></i>
          </button>
        </form>
      </div>
    </div>
  );
};

export default AIAdvisor;
