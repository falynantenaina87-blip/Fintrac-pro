
import React, { useState, useEffect } from 'react';
import { Transaction, FinancialProject, Budget, TransactionType } from './types';
import { MOCK_TRANSACTIONS, MOCK_PROJECTS, MOCK_BUDGETS, CATEGORIES } from './constants';
import Dashboard from './components/Dashboard';
import TransactionForm from './components/TransactionForm';
import AIAdvisor from './components/AIAdvisor';
import Calculators from './components/Calculators';
import ProjectForm from './components/ProjectForm';

type ActiveTab = 'dashboard' | 'transactions' | 'projects' | 'advisor' | 'calculators' | 'settings';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  
  // Safe load helper
  const safeLoad = (key: string, defaultValue: any) => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : defaultValue;
    } catch (e) {
      console.error(`Error loading ${key}`, e);
      return defaultValue;
    }
  };

  const [transactions, setTransactions] = useState<Transaction[]>(() => safeLoad('fintrack_transactions', MOCK_TRANSACTIONS));
  const [projects, setProjects] = useState<FinancialProject[]>(() => safeLoad('fintrack_projects', MOCK_PROJECTS));
  const [budgets, setBudgets] = useState<Budget[]>(() => safeLoad('fintrack_budgets', MOCK_BUDGETS));

  const [isTxFormOpen, setIsTxFormOpen] = useState(false);
  const [isProjectFormOpen, setIsProjectFormOpen] = useState(false);

  // Persistence
  useEffect(() => {
    localStorage.setItem('fintrack_transactions', JSON.stringify(transactions));
    localStorage.setItem('fintrack_projects', JSON.stringify(projects));
    localStorage.setItem('fintrack_budgets', JSON.stringify(budgets));
  }, [transactions, projects, budgets]);

  // Recalculate Budget Spent
  useEffect(() => {
    const newBudgets = budgets.map(b => {
      const spent = transactions
        .filter(t => t.type === TransactionType.EXPENSE && t.category === b.category)
        .reduce((sum, t) => sum + t.amount, 0);
      return { ...b, spent };
    });
    if (JSON.stringify(newBudgets) !== JSON.stringify(budgets)) {
      setBudgets(newBudgets);
    }
  }, [transactions]);

  const addTransaction = (t: Transaction) => {
    setTransactions(prev => [t, ...prev]);
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const addProject = (p: FinancialProject) => {
    setProjects(prev => [...prev, p]);
  };

  const deleteProject = (id: string) => {
    setTransactions(prev => prev.map(t => t.projectId === id ? { ...t, projectId: undefined } : t));
    setProjects(prev => prev.filter(p => p.id !== id));
  };

  const updateProjectAmount = (id: string, amountToAdd: number) => {
    setProjects(prev => prev.map(p => p.id === id ? { ...p, currentAmount: p.currentAmount + amountToAdd } : p));
  };

  const updateBudgetLimit = (category: string, newLimit: number) => {
    setBudgets(prev => prev.map(b => b.category === category ? { ...b, limit: newLimit } : b));
  };

  const resetAllData = () => {
    if (window.confirm("Êtes-vous sûr ? Tout sera effacé.")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard transactions={transactions} projects={projects} budgets={budgets} />;
      case 'advisor':
        return <AIAdvisor transactions={transactions} budgets={budgets} projects={projects} />;
      case 'calculators':
        return <Calculators />;
      case 'transactions':
        return (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
              <h4 className="text-lg font-bold">Historique complet</h4>
              <button 
                onClick={() => setIsTxFormOpen(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors"
              >
                + Ajouter
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold">
                  <tr>
                    <th className="px-6 py-3">Date</th>
                    <th className="px-6 py-3">Description</th>
                    <th className="px-6 py-3">Catégorie</th>
                    <th className="px-6 py-3">Projet</th>
                    <th className="px-6 py-3 text-right">Montant</th>
                    <th className="px-6 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {transactions.map(t => (
                    <tr key={t.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-6 py-4 text-sm">{new Date(t.date).toLocaleDateString('fr-FR')}</td>
                      <td className="px-6 py-4 text-sm font-medium">{t.description}</td>
                      <td className="px-6 py-4">
                        <span className="text-xs px-2 py-1 bg-slate-100 rounded text-slate-600 font-medium">
                          {t.category}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {t.projectId ? (
                          <span className="text-xs px-2 py-1 bg-blue-50 text-blue-600 rounded font-bold">
                            {projects.find(p => p.id === t.projectId)?.name || 'Projet'}
                          </span>
                        ) : '-'}
                      </td>
                      <td className={`px-6 py-4 text-sm font-bold text-right ${t.type === TransactionType.INCOME ? 'text-emerald-600' : 'text-slate-900'}`}>
                        {t.type === TransactionType.INCOME ? '+' : '-'}{t.amount.toLocaleString()} €
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button onClick={() => deleteTransaction(t.id)} className="text-slate-300 hover:text-rose-500 transition-colors">
                          <i className="fa-solid fa-trash-can"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                  {transactions.length === 0 && (
                    <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-400">Aucune donnée.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        );
      case 'projects':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {projects.map(p => {
              const progress = Math.min((p.currentAmount / (p.targetAmount || 1)) * 100, 100);
              const projectSpent = transactions
                .filter(t => t.projectId === p.id && t.type === TransactionType.EXPENSE)
                .reduce((sum, t) => sum + t.amount, 0);

              return (
                <div key={p.id} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 group relative">
                  <div className="flex justify-between items-start mb-4">
                    <h4 className="font-bold text-lg">{p.name}</h4>
                    <button onClick={() => deleteProject(p.id)} className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-rose-500 transition-all">
                      <i className="fa-solid fa-xmark"></i>
                    </button>
                  </div>
                  <div className="space-y-4 mb-6">
                    <div>
                      <div className="flex justify-between items-end mb-1">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Épargne</span>
                        <p className="text-sm font-bold text-blue-600">{progress.toFixed(0)}%</p>
                      </div>
                      <p className="text-xl font-black text-slate-900 mb-2">
                        {p.currentAmount.toLocaleString()} € 
                        <span className="text-xs font-normal text-slate-400"> / {p.targetAmount.toLocaleString()} €</span>
                      </p>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full transition-all duration-1000" style={{ width: `${progress}%`, backgroundColor: p.color }}></div>
                      </div>
                    </div>
                    <div className="pt-2 border-t border-slate-50 flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Coûts liés</span>
                        <span className="text-sm font-bold text-rose-500">-{projectSpent.toLocaleString()} €</span>
                    </div>
                  </div>
                  <button onClick={() => {
                    const val = prompt("Montant (€) :");
                    if (val && !isNaN(parseFloat(val))) updateProjectAmount(p.id, parseFloat(val));
                  }} className="w-full py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-lg text-sm font-bold transition-colors border border-slate-200">
                    Épargner
                  </button>
                </div>
              );
            })}
            <button onClick={() => setIsProjectFormOpen(true)} className="border-2 border-dashed border-slate-200 rounded-2xl p-6 flex flex-col items-center justify-center text-slate-400 hover:border-blue-400 hover:text-blue-500 transition-all bg-white/50">
              <i className="fa-solid fa-plus text-2xl mb-2"></i>
              <span className="font-bold">Nouveau Projet</span>
            </button>
          </div>
        );
      case 'settings':
        return (
          <div className="max-w-2xl mx-auto space-y-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
              <h4 className="text-xl font-bold mb-6">Objectifs de Budget</h4>
              <div className="space-y-6">
                {budgets.map(b => (
                  <div key={b.id} className="flex-1">
                    <label className="block text-sm font-bold text-slate-700 mb-1">{b.category}</label>
                    <div className="flex items-center space-x-3">
                      <input type="range" min="0" max="5000" step="50" className="flex-1 h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600" value={b.limit} onChange={(e) => updateBudgetLimit(b.category, parseInt(e.target.value))} />
                      <input type="number" className="w-24 px-3 py-1 border rounded text-sm text-right font-bold" value={b.limit} onChange={(e) => updateBudgetLimit(b.category, parseInt(e.target.value) || 0)} />
                      <span className="text-slate-400 text-sm font-medium">€</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-rose-50 rounded-2xl border border-rose-100 p-8">
              <h4 className="text-lg font-bold text-rose-900 mb-2">Réinitialisation</h4>
              <button onClick={resetAllData} className="bg-rose-600 hover:bg-rose-700 text-white px-6 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-rose-600/20">
                Effacer tout
              </button>
            </div>
          </div>
        );
      default: return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-slate-900 text-white p-6 flex flex-col sticky top-0 md:h-screen z-20">
        <div className="flex items-center space-x-3 mb-10">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center"><i className="fa-solid fa-coins"></i></div>
          <span className="text-xl font-black tracking-tight">FinTrack<span className="text-blue-500">Pro</span></span>
        </div>
        <nav className="flex-1 space-y-1">
          <NavItem active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon="fa-chart-pie" label="Tableau de bord" />
          <NavItem active={activeTab === 'transactions'} onClick={() => setActiveTab('transactions')} icon="fa-list-ul" label="Transactions" />
          <NavItem active={activeTab === 'projects'} onClick={() => setActiveTab('projects')} icon="fa-bullseye" label="Mes Projets" />
          <NavItem active={activeTab === 'advisor'} onClick={() => setActiveTab('advisor')} icon="fa-robot" label="Conseiller IA" />
          <NavItem active={activeTab === 'calculators'} onClick={() => setActiveTab('calculators')} icon="fa-calculator" label="Calculatrices" />
          <NavItem active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} icon="fa-sliders" label="Paramètres" />
        </nav>
      </aside>
      <main className="flex-1 bg-slate-50 p-4 md:p-10 overflow-y-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div><h2 className="text-2xl font-bold text-slate-900">{activeTab}</h2></div>
          <button onClick={() => setIsTxFormOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-blue-500/20">+ Transaction</button>
        </header>
        {renderContent()}
      </main>
      {isTxFormOpen && <TransactionForm onAdd={addTransaction} onClose={() => setIsTxFormOpen(false)} projects={projects} />}
      {isProjectFormOpen && <ProjectForm onAdd={addProject} onClose={() => setIsProjectFormOpen(false)} />}
    </div>
  );
};

const NavItem = ({ active, onClick, icon, label }: any) => (
  <button onClick={onClick} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${active ? 'bg-blue-600 text-white font-bold' : 'text-slate-400 hover:bg-slate-800'}`}>
    <i className={`fa-solid ${icon} w-5`}></i><span className="text-sm">{label}</span>
  </button>
);

export default App;
