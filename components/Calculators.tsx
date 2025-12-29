
import React, { useState, useMemo } from 'react';
import { explainFinancialData } from '../services/geminiService';

const Calculators: React.FC = () => {
  const [calcType, setCalcType] = useState<'interest' | 'mortgage'>('interest');
  const [explaining, setExplaining] = useState(false);
  const [explanation, setExplanation] = useState<string | null>(null);
  
  // Interest Calculator State
  const [interestData, setInterestData] = useState({
    principal: 1000,
    rate: 5,
    years: 10,
    contribution: 100
  });

  // Mortgage Calculator State
  const [mortgageData, setMortgageData] = useState({
    amount: 250000,
    rate: 3.5,
    years: 25,
    downPayment: 50000
  });

  const compoundResult = useMemo(() => {
    let total = interestData.principal;
    const monthlyRate = interestData.rate / 100 / 12;
    const months = interestData.years * 12;

    for (let i = 0; i < months; i++) {
      total = (total + interestData.contribution) * (1 + monthlyRate);
    }
    return total;
  }, [interestData]);

  const mortgageResult = useMemo(() => {
    const p = mortgageData.amount - mortgageData.downPayment;
    const r = (mortgageData.rate / 100) / 12;
    const n = mortgageData.years * 12;
    
    if (r === 0) return p / n;
    return (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  }, [mortgageData]);

  const handleExplain = async () => {
    setExplaining(true);
    setExplanation(null);
    const title = calcType === 'interest' ? "Placement à Intérêts Composés" : "Crédit Immobilier";
    const data = calcType === 'interest' ? { ...interestData, result: compoundResult } : { ...mortgageData, result: mortgageResult };
    const text = await explainFinancialData(title, data);
    setExplanation(text || "Erreur de chargement de l'explication.");
    setExplaining(false);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex space-x-2 bg-slate-200 p-1 rounded-xl w-fit">
        <button
          onClick={() => { setCalcType('interest'); setExplanation(null); }}
          className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${calcType === 'interest' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600'}`}
        >
          Intérêts Composés
        </button>
        <button
          onClick={() => { setCalcType('mortgage'); setExplanation(null); }}
          className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${calcType === 'mortgage' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-600'}`}
        >
          Crédit Immobilier
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {calcType === 'interest' ? (
          <>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
              <h4 className="text-lg font-bold mb-4">Paramètres d'épargne</h4>
              <div>
                <label className="block text-sm text-slate-500 mb-1">Capital Initial (€)</label>
                <input
                  type="number"
                  className="w-full px-4 py-2 border rounded-lg"
                  value={interestData.principal}
                  onChange={(e) => setInterestData({...interestData, principal: Number(e.target.value)})}
                />
              </div>
              <div>
                <label className="block text-sm text-slate-500 mb-1">Dépôt Mensuel (€)</label>
                <input
                  type="number"
                  className="w-full px-4 py-2 border rounded-lg"
                  value={interestData.contribution}
                  onChange={(e) => setInterestData({...interestData, contribution: Number(e.target.value)})}
                />
              </div>
              <div>
                <label className="block text-sm text-slate-500 mb-1">Taux Annuel (%)</label>
                <input
                  type="number"
                  step="0.1"
                  className="w-full px-4 py-2 border rounded-lg"
                  value={interestData.rate}
                  onChange={(e) => setInterestData({...interestData, rate: Number(e.target.value)})}
                />
              </div>
              <div>
                <label className="block text-sm text-slate-500 mb-1">Durée (Années)</label>
                <input
                  type="number"
                  className="w-full px-4 py-2 border rounded-lg"
                  value={interestData.years}
                  onChange={(e) => setInterestData({...interestData, years: Number(e.target.value)})}
                />
              </div>
            </div>
            <div className="space-y-4">
              <div className="bg-blue-600 p-8 rounded-2xl shadow-lg text-white flex flex-col justify-center text-center">
                <p className="text-blue-100 text-sm uppercase tracking-wider font-bold mb-2">Estimation Finale</p>
                <h2 className="text-5xl font-black mb-4">
                  {compoundResult.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })}
                </h2>
                <button 
                  onClick={handleExplain}
                  disabled={explaining}
                  className="bg-white/20 hover:bg-white/30 text-white border border-white/30 py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 mx-auto"
                >
                  {explaining ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-brain"></i>}
                  Expliquez-moi ce résultat
                </button>
              </div>
              {explanation && (
                <div className="bg-white p-6 rounded-2xl border border-blue-100 shadow-sm animate-in slide-in-from-top-4 duration-300">
                  <p className="text-blue-600 font-bold text-sm mb-2 flex items-center gap-2">
                    <i className="fa-solid fa-sparkles"></i> Conseil de l'IA
                  </p>
                  <p className="text-sm text-slate-600 italic">"{explanation}"</p>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 space-y-4">
              <h4 className="text-lg font-bold mb-4">Détails de l'emprunt</h4>
              <div>
                <label className="block text-sm text-slate-500 mb-1">Prix du bien (€)</label>
                <input
                  type="number"
                  className="w-full px-4 py-2 border rounded-lg"
                  value={mortgageData.amount}
                  onChange={(e) => setMortgageData({...mortgageData, amount: Number(e.target.value)})}
                />
              </div>
              <div>
                <label className="block text-sm text-slate-500 mb-1">Apport Personnel (€)</label>
                <input
                  type="number"
                  className="w-full px-4 py-2 border rounded-lg"
                  value={mortgageData.downPayment}
                  onChange={(e) => setMortgageData({...mortgageData, downPayment: Number(e.target.value)})}
                />
              </div>
              <div>
                <label className="block text-sm text-slate-500 mb-1">Taux d'intérêt (%)</label>
                <input
                  type="number"
                  step="0.01"
                  className="w-full px-4 py-2 border rounded-lg"
                  value={mortgageData.rate}
                  onChange={(e) => setMortgageData({...mortgageData, rate: Number(e.target.value)})}
                />
              </div>
              <div>
                <label className="block text-sm text-slate-500 mb-1">Durée (Années)</label>
                <input
                  type="number"
                  className="w-full px-4 py-2 border rounded-lg"
                  value={mortgageData.years}
                  onChange={(e) => setMortgageData({...mortgageData, years: Number(e.target.value)})}
                />
              </div>
            </div>
            <div className="space-y-4">
              <div className="bg-emerald-600 p-8 rounded-2xl shadow-lg text-white flex flex-col justify-center text-center">
                <p className="text-emerald-100 text-sm uppercase tracking-wider font-bold mb-2">Mensualité Estimée</p>
                <h2 className="text-5xl font-black mb-4">
                  {mortgageResult.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
                </h2>
                <button 
                  onClick={handleExplain}
                  disabled={explaining}
                  className="bg-white/20 hover:bg-white/30 text-white border border-white/30 py-2 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 mx-auto"
                >
                  {explaining ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-brain"></i>}
                  Analyse de faisabilité IA
                </button>
              </div>
              {explanation && (
                <div className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm animate-in slide-in-from-top-4 duration-300">
                  <p className="text-emerald-600 font-bold text-sm mb-2 flex items-center gap-2">
                    <i className="fa-solid fa-sparkles"></i> Analyse financière
                  </p>
                  <p className="text-sm text-slate-600 italic">"{explanation}"</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Calculators;
