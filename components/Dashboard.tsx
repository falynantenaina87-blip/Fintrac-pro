
import React, { useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend 
} from 'recharts';
import { Transaction, FinancialProject, Budget, TransactionType } from '../types';
import { explainFinancialData } from '../services/geminiService';

interface DashboardProps {
  transactions: Transaction[];
  projects: FinancialProject[];
  budgets: Budget[];
}

const Dashboard: React.FC<DashboardProps> = ({ transactions, projects, budgets }) => {
  const [explanation, setExplanation] = useState<{title: string, text: string} | null>(null);
  const [explaining, setExplaining] = useState<string | null>(null);

  const totalIncome = transactions
    .filter(t => t.type === TransactionType.INCOME)
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === TransactionType.EXPENSE)
    .reduce((acc, t) => acc + t.amount, 0);

  const balance = totalIncome - totalExpense;

  const categoryData = budgets.map(b => ({
    name: b.category,
    spent: b.spent,
    limit: b.limit
  }));

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

  const projectExpensesData = projects.map(project => {
    const totalSpentOnProject = transactions
      .filter(t => t.projectId === project.id && t.type === TransactionType.EXPENSE)
      .reduce((sum, t) => sum + t.amount, 0);
    return {
      name: project.name,
      value: totalSpentOnProject,
      color: project.color
    };
  }).filter(p => p.value > 0);

  const handleExplain = async (title: string, data: any) => {
    setExplaining(title);
    const text = await explainFinancialData(title, data);
    setExplanation({ title, text: text || 'Aucune analyse disponible pour le moment.' });
    setExplaining(null);
  };

  return (
    <div className="space-y-6 relative">
      {/* Explanation Overlay */}
      {explanation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm" onClick={() => setExplanation(null)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-blue-100 animate-in fade-in zoom-in duration-200" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h5 className="font-bold text-blue-600 flex items-center gap-2">
                <i className="fa-solid fa-wand-magic-sparkles"></i>
                Analyse IA : {explanation.title}
              </h5>
              <button onClick={() => setExplanation(null)} className="text-slate-400 hover:text-slate-600">
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
            <div className="text-sm text-slate-700 leading-relaxed italic prose prose-slate max-h-60 overflow-y-auto">
              {explanation.text}
            </div>
            <button 
              onClick={() => setExplanation(null)}
              className="mt-6 w-full py-2 bg-blue-50 text-blue-600 rounded-lg font-bold text-sm hover:bg-blue-100 transition-colors"
            >
              Compris
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-sm font-medium text-slate-500 mb-1">Solde Total</p>
          <h3 className={`text-2xl font-bold ${balance >= 0 ? 'text-slate-900' : 'text-rose-600'}`}>
            {balance.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
          </h3>
          <div className="mt-2 text-xs text-slate-400">Total cumulé</div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-sm font-medium text-slate-500 mb-1">Revenus</p>
          <h3 className="text-2xl font-bold text-emerald-600">
            +{totalIncome.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
          </h3>
          <div className="mt-2 text-xs text-emerald-500 font-bold uppercase tracking-tighter">
             {totalIncome > 0 ? 'Revenus actifs' : 'Aucun revenu'}
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <p className="text-sm font-medium text-slate-500 mb-1">Dépenses</p>
          <h3 className="text-2xl font-bold text-rose-600">
            -{totalExpense.toLocaleString('fr-FR', { style: 'currency', currency: 'EUR' })}
          </h3>
          <div className="mt-2 text-xs text-rose-500 font-bold uppercase tracking-tighter">
            {totalExpense > totalIncome && totalIncome > 0 ? "Attention : Déficit" : (totalExpense > 0 ? "Dépenses enregistrées" : "Aucune dépense")}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <h4 className="text-lg font-semibold">Utilisation des Budgets</h4>
            <button 
              disabled={explaining === "Budgets" || budgets.every(b => b.limit === 0 && b.spent === 0)}
              onClick={() => handleExplain("Budgets", categoryData)}
              className="text-blue-600 text-xs font-bold hover:underline flex items-center gap-1 disabled:opacity-50"
            >
              {explaining === "Budgets" ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-lightbulb"></i>}
              Analyser
            </button>
          </div>
          <div className="h-64">
            {budgets.some(b => b.limit > 0 || b.spent > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11}} />
                  <Tooltip 
                    cursor={{fill: '#f8fafc'}}
                    contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                  />
                  <Bar dataKey="spent" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Dépensé" />
                  <Bar dataKey="limit" fill="#e2e8f0" radius={[4, 4, 0, 0]} name="Limite" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 italic text-sm">
                Paramétrez vos budgets pour voir le graphique
              </div>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <h4 className="text-lg font-semibold">Épargne par Projet</h4>
            <button 
              disabled={explaining === "Épargne" || projects.length === 0}
              onClick={() => handleExplain("Épargne", projects.map(p => ({name: p.name, current: p.currentAmount, target: p.targetAmount})))}
              className="text-blue-600 text-xs font-bold hover:underline flex items-center gap-1 disabled:opacity-50"
            >
              {explaining === "Épargne" ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-lightbulb"></i>}
              Analyse IA
            </button>
          </div>
          <div className="h-64">
            {projects.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={projects}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="currentAmount"
                    nameKey="name"
                  >
                    {projects.map((entry, index) => (
                      <Cell key={`cell-savings-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => `${value.toLocaleString()} €`} />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 italic text-sm">
                Créez un projet pour visualiser votre épargne
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <h4 className="text-lg font-semibold">Dépenses par Projet</h4>
            <button 
              disabled={explaining === "Dépenses Projets" || projectExpensesData.length === 0}
              onClick={() => handleExplain("Dépenses Projets", projectExpensesData)}
              className="text-blue-600 text-xs font-bold hover:underline flex items-center gap-1 disabled:opacity-50"
            >
              {explaining === "Dépenses Projets" ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-lightbulb"></i>}
              Commentaire IA
            </button>
          </div>
          {projectExpensesData.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={projectExpensesData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    labelLine={false}
                    dataKey="value"
                    nameKey="name"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {projectExpensesData.map((entry, index) => (
                      <Cell key={`cell-expense-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => `${value.toLocaleString()} €`} />
                  <Legend verticalAlign="bottom" height={36} iconType="square" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-slate-400 space-y-2">
              <i className="fa-solid fa-chart-pie text-3xl opacity-20"></i>
              <p className="text-sm">Aucune dépense liée à un projet</p>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h4 className="text-lg font-semibold">Dernières Transactions</h4>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold">
                <tr>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Description</th>
                  <th className="px-6 py-3 text-right">Montant</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.length > 0 ? (
                  transactions.slice(0, 4).map(t => (
                    <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 text-xs text-slate-500">{new Date(t.date).toLocaleDateString('fr-FR')}</td>
                      <td className="px-6 py-4 text-sm font-medium text-slate-900 truncate max-w-[150px]">{t.description}</td>
                      <td className={`px-6 py-4 text-sm font-bold text-right ${t.type === TransactionType.INCOME ? 'text-emerald-600' : 'text-slate-900'}`}>
                        {t.type === TransactionType.INCOME ? '+' : '-'}{t.amount.toLocaleString()} €
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} className="px-6 py-12 text-center text-slate-400 text-sm">
                      Aucune transaction récente
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
