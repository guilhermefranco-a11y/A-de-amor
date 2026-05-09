/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Wallet, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  PieChart as PieChartIcon, 
  LayoutDashboard, 
  History,
  Settings,
  MoreVertical,
  Search,
  ChevronRight,
  TrendingDown,
  TrendingUp,
  X
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn, formatCurrency } from './lib/utils';
import { CATEGORIES } from './constants';
import { Transaction, TransactionType } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { supabase } from './lib/supabase';

export default function App() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'transactions'>('dashboard');
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(true);

  // Fetch data from Supabase
  React.useEffect(() => {
    async function fetchData() {
      try {
        const { data, error } = await supabase
          .from('transactions')
          .select('*')
          .order('date', { ascending: false });

        if (error) throw error;
        if (data) setTransactions(data);
      } catch (err) {
        console.error('Erro ao buscar dados:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // Stats Calculations
  const stats = useMemo(() => {
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((acc, t) => acc + t.amount, 0);
    
    const totalExpenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);
    
    const balance = totalIncome - totalExpenses;

    return { totalIncome, totalExpenses, balance };
  }, [transactions]);

  // Chart Data
  const chartData = useMemo(() => {
    if (transactions.length === 0) return [];
    return transactions.slice(0, 7).reverse().map(t => ({
      date: format(new Date(t.date), 'dd/MM'),
      amount: t.amount,
      type: t.type
    }));
  }, [transactions]);

  const pieData = useMemo(() => {
    const categoryTotals: Record<string, number> = {};
    transactions.filter(t => t.type === 'expense').forEach(t => {
      categoryTotals[t.category_id] = (categoryTotals[t.category_id] || 0) + t.amount;
    });
    
    return Object.entries(categoryTotals).map(([id, value]) => {
      const cat = CATEGORIES.find(c => c.id === id);
      return {
        name: cat?.name || 'Outros',
        value,
        color: cat?.color || '#333'
      };
    });
  }, [transactions]);

  return (
    <div className="min-h-screen bg-[#F5F5F5] font-sans text-[#1A1A1A] flex flex-col md:flex-row">
      {/* Sidebar - Desktop */}
      <nav className="w-full md:w-64 bg-white border-r border-[#E5E5E5] flex flex-col h-auto md:h-screen">
        <div className="p-6">
          <div className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-[#1A1A1A] rounded-lg flex items-center justify-center">
              <Wallet className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">GastoFlow</h1>
          </div>

          <div className="space-y-1">
            <NavItem 
              icon={<LayoutDashboard size={18} />} 
              label="Dashboard" 
              active={activeTab === 'dashboard'} 
              onClick={() => setActiveTab('dashboard')} 
            />
            <NavItem 
              icon={<History size={18} />} 
              label="Transações" 
              active={activeTab === 'transactions'} 
              onClick={() => setActiveTab('transactions')} 
            />
          </div>
        </div>

        <div className="mt-auto p-6 border-t border-[#E5E5E5]">
          <NavItem icon={<Settings size={18} />} label="Configurações" />
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-6 md:p-10">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold">Olá, Ana Paula 👋</h2>
            <p className="text-sm text-[#9E9E9E]">{format(new Date(), "eeee, dd 'de' MMMM 'de' yyyy", { locale: ptBR })}</p>
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-[#1A1A1A] text-white px-4 py-2.5 rounded-xl hover:bg-[#333] transition-colors shadow-sm"
          >
            <Plus size={18} />
            <span className="font-medium">Nova Transação</span>
          </button>
        </header>

        {activeTab === 'dashboard' ? (
          <div className="space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatCard 
                label="Saldo Total" 
                amount={stats.balance} 
                icon={<Wallet className="text-blue-500" />} 
                trend={12}
              />
              <StatCard 
                label="Entradas" 
                amount={stats.totalIncome} 
                icon={<ArrowUpCircle className="text-green-500" />} 
                trend={5}
              />
              <StatCard 
                label="Saídas" 
                amount={stats.totalExpenses} 
                icon={<ArrowDownCircle className="text-red-500" />} 
                trend={-2}
              />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white p-6 rounded-[24px] shadow-sm border border-[#E5E5E5]/50">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-bold">Fluxo de Caixa</h3>
                  <div className="text-xs text-muted">Últimas 7 transações</div>
                </div>
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#1A1A1A" stopOpacity={0.1}/>
                          <stop offset="95%" stopColor="#1A1A1A" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#9E9E9E'}} dy={10} />
                      <YAxis hide />
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                        formatter={(value: number) => formatCurrency(value)}
                      />
                      <Area type="monotone" dataKey="amount" stroke="#1A1A1A" fillOpacity={1} fill="url(#colorAmount)" strokeWidth={2} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white p-6 rounded-[24px] shadow-sm border border-[#E5E5E5]/50">
                <h3 className="font-bold mb-6">Gastos por Categoria</h3>
                <div className="h-[250px] w-full relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[10px] uppercase tracking-widest text-muted font-bold">Total</span>
                    <span className="text-lg font-bold">{formatCurrency(stats.totalExpenses)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Transactions List */}
            <div className="bg-white rounded-[24px] shadow-sm border border-[#E5E5E5]/50 overflow-hidden">
               <div className="p-6 border-b border-[#F5F5F5] flex justify-between items-center">
                  <h3 className="font-bold">Transações Recentes</h3>
                  <button onClick={() => setActiveTab('transactions')} className="text-sm text-blue-500 font-medium hover:underline flex items-center">
                    Ver todas <ChevronRight size={14} />
                  </button>
               </div>
               <div>
                  {transactions.slice(0, 5).map((transaction: Transaction) => (
                    <TransactionRow key={transaction.id} transaction={transaction} />
                  ))}
               </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="relative w-full md:w-96">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={18} />
                <input 
                  type="text" 
                  placeholder="Pesquisar transações..."
                  className="w-full bg-white border border-[#E5E5E5] rounded-xl pl-10 pr-4 py-2.5 outline-none focus:border-[#1A1A1A] transition-colors"
                />
              </div>
              <div className="flex gap-2 w-full md:w-auto">
                 <FilterButton label="Tudo" active />
                 <FilterButton label="Entradas" />
                 <FilterButton label="Saídas" />
              </div>
            </div>

            <div className="bg-white rounded-[24px] shadow-sm border border-[#E5E5E5]/50 overflow-hidden">
               {transactions.map((transaction: Transaction) => (
                  <TransactionRow key={transaction.id} transaction={transaction} />
               ))}
            </div>
          </div>
        )}
      </main>

      {/* Add Transaction Modal */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#000]/20 backdrop-blur-sm"
              onClick={() => setShowAddModal(false)}
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-[32px] p-8 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Nova Transação</h3>
                <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-[#F5F5F5] rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>

              <AddTransactionForm 
                onAdd={(newTransaction) => {
                  setTransactions([newTransaction, ...transactions]);
                  setShowAddModal(false);
                }}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium",
        active 
          ? "bg-[#1A1A1A] text-white shadow-sm" 
          : "text-[#9E9E9E] hover:bg-[#F5F5F5] hover:text-[#1A1A1A]"
      )}
    >
      {icon}
      <span>{label}</span>
      {active && <motion.div layoutId="nav-active" className="ml-auto w-1.5 h-1.5 rounded-full bg-white" />}
    </button>
  );
}

function StatCard({ label, amount, icon, trend }: { label: string, amount: number, icon: React.ReactNode, trend: number }) {
  return (
    <div className="bg-white p-6 rounded-[24px] shadow-sm border border-[#E5E5E5]/50 group hover:border-[#1A1A1A] transition-all duration-300">
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-[#F5F5F5] rounded-2xl group-hover:bg-[#1A1A1A] group-hover:text-white transition-colors">
          {icon}
        </div>
        <div className={cn(
          "flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full",
          trend > 0 ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
        )}>
          {trend > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
          {Math.abs(trend)}%
        </div>
      </div>
      <div>
        <p className="text-xs text-muted uppercase tracking-widest font-bold mb-1">{label}</p>
        <p className="text-2xl font-bold tabular-nums tracking-tight">{formatCurrency(amount)}</p>
      </div>
    </div>
  );
}

function TransactionRow({ transaction }: { transaction: Transaction }) {
  const category = CATEGORIES.find(c => c.id === transaction.category_id);
  
  return (
    <div className="flex items-center justify-between p-4 hover:bg-[#F5F5F5]/50 transition-colors cursor-pointer group">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white border border-white/20" style={{ backgroundColor: category?.color }}>
          <Wallet size={18} />
        </div>
        <div>
          <p className="font-bold text-sm">{transaction.description}</p>
          <p className="text-xs text-muted">{category?.name} • {format(new Date(transaction.date), 'dd MMM, yyyy', { locale: ptBR })}</p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <p className={cn(
          "font-bold tabular-nums",
          transaction.type === 'income' ? "text-green-600" : "text-[#1A1A1A]"
        )}>
          {transaction.type === 'income' ? '+' : '-'} {formatCurrency(Math.abs(transaction.amount))}
        </p>
        <button className="p-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <MoreVertical size={16} className="text-muted" />
        </button>
      </div>
    </div>
  );
}

function FilterButton({ label, active }: { label: string, active?: boolean }) {
  return (
    <button className={cn(
      "px-4 py-2 rounded-xl text-sm font-medium transition-all",
      active ? "bg-[#1A1A1A] text-white shadow-md" : "bg-white border border-[#E5E5E5] text-muted hover:border-[#1A1A1A] hover:text-[#1A1A1A]"
    )}>
      {label}
    </button>
  );
}

function AddTransactionForm({ onAdd }: { onAdd: (t: Transaction) => void }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    type: 'expense' as TransactionType,
    category_id: 'other',
    date: new Date().toISOString().split('T')[0]
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.description || !formData.amount || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const newTransaction = {
        description: formData.description,
        amount: parseFloat(formData.amount),
        type: formData.type,
        category_id: formData.category_id,
        date: new Date(formData.date).toISOString()
      };

      const { data, error } = await supabase
        .from('transactions')
        .insert([newTransaction])
        .select();

      if (error) throw error;
      if (data && data[0]) {
        onAdd(data[0] as Transaction);
      }
    } catch (err) {
      console.error('Erro ao salvar transação:', err);
      alert('Erro ao salvar. Verifique se configurou o Supabase corretamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex p-1 bg-[#F5F5F5] rounded-2xl">
        <button
          type="button"
          onClick={() => setFormData({ ...formData, type: 'expense' })}
          className={cn(
            "flex-1 py-3 rounded-xl text-sm font-bold transition-all",
            formData.type === 'expense' ? "bg-white shadow-sm text-red-500" : "text-muted"
          )}
        >
          Despesa
        </button>
        <button
          type="button"
          onClick={() => setFormData({ ...formData, type: 'income' })}
          className={cn(
            "flex-1 py-3 rounded-xl text-sm font-bold transition-all",
            formData.type === 'income' ? "bg-white shadow-sm text-green-600" : "text-muted"
          )}
        >
          Receita
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-[10px] uppercase tracking-widest text-muted font-bold mb-1 block">Descrição</label>
          <input 
            required
            type="text" 
            placeholder="Ex: Aluguel, Supermercado..."
            className="w-full bg-[#F5F5F5] border-none rounded-2xl px-4 py-3.5 outline-none focus:ring-2 ring-[#1A1A1A]/10 transition-all"
            value={formData.description}
            onChange={e => setFormData({ ...formData, description: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-[10px] uppercase tracking-widest text-muted font-bold mb-1 block">Valor</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted text-sm">R$</span>
              <input 
                required
                type="number" 
                placeholder="0,00"
                className="w-full bg-[#F5F5F5] border-none rounded-2xl pl-10 pr-4 py-3.5 outline-none focus:ring-2 ring-[#1A1A1A]/10 transition-all font-bold"
                value={formData.amount}
                onChange={e => setFormData({ ...formData, amount: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="text-[10px] uppercase tracking-widest text-muted font-bold mb-1 block">Data</label>
            <input 
              required
              type="date" 
              className="w-full bg-[#F5F5F5] border-none rounded-2xl px-4 py-3.5 outline-none focus:ring-2 ring-[#1A1A1A]/10 transition-all"
              value={formData.date}
              onChange={e => setFormData({ ...formData, date: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="text-[10px] uppercase tracking-widest text-muted font-bold mb-1 block">Categoria</label>
          <select 
            className="w-full bg-[#F5F5F5] border-none rounded-2xl px-4 py-3.5 outline-none focus:ring-2 ring-[#1A1A1A]/10 transition-all appearance-none"
            value={formData.category_id}
            onChange={e => setFormData({ ...formData, category_id: e.target.value })}
          >
            {CATEGORIES.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>
      </div>

      <button
        type="submit"
        className="w-full bg-[#1A1A1A] text-white py-4 rounded-[20px] font-bold shadow-lg hover:bg-[#333] transition-all transform active:scale-[0.98] mt-4"
      >
        Confirmar Lançamento
      </button>
    </form>
  );
}
