import React, { useState, useMemo } from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, 
  AreaChart, Area, XAxis, YAxis, CartesianGrid 
} from 'recharts';
import { 
  PlusCircle, Trash2, Wallet, ArrowUpCircle, ArrowDownCircle, 
  LayoutDashboard, History, TrendingUp, Calendar, AlertCircle,
  Filter, Search, Download, Target, ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { Transaction, TransactionType, CATEGORIES } from './types';
import { cn } from './lib/utils';

const COLORS = ['#60A5FA', '#34D399', '#FBBF24', '#F87171', '#A78BFA', '#F472B6', '#22D3EE', '#FB923C'];

type TimeFilter = 'all' | 'today' | 'week' | 'month';

export default function App() {
  const [transactions, setTransactions] = useLocalStorage<Transaction[]>('finance_v2', []);
  const [budgets, setBudgets] = useLocalStorage<Record<string, number>>('budgets_v1', {
    'Ovqatlanish': 1000000,
    'Transport': 500000,
  });
  
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(CATEGORIES.expense[0]);
  const [type, setType] = useState<TransactionType>('expense');
  const [note, setNote] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('all');
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);

  // --- Logic: Advanced Analytics using useMemo ---
  const stats = useMemo(() => {
    const now = new Date();
    
    const filterByTime = (t: Transaction) => {
      if (timeFilter === 'all') return true;
      const [d, m, y] = t.date.split('.').map(Number);
      const tDate = new Date(y, m - 1, d);
      
      const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      
      if (timeFilter === 'today') {
        return tDate >= startOfDay;
      }
      if (timeFilter === 'week') {
        const weekAgo = new Date(startOfDay.getTime() - 7 * 24 * 60 * 60 * 1000);
        return tDate >= weekAgo;
      }
      if (timeFilter === 'month') {
        const monthAgo = new Date(startOfDay.getFullYear(), startOfDay.getMonth() - 1, startOfDay.getDate());
        return tDate >= monthAgo;
      }
      return true;
    };

    const filtered = transactions.filter(filterByTime);

    const income = filtered
      .filter(t => t.type === 'income')
      .reduce((acc, t) => acc + t.amount, 0);

    const expense = filtered
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => acc + t.amount, 0);

    // Category breakdown
    const categoryMap = filtered
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>);

    const pieData = Object.entries(categoryMap).map(([name, value]) => ({ name, value }));

    // Trend analysis (Last 7 transactions)
    const trendData = [...filtered]
      .reverse()
      .slice(-7)
      .map(t => ({
        date: t.date.split('.')[0] + '.' + t.date.split('.')[1],
        val: t.type === 'income' ? t.amount : -t.amount
      }));

    return { income, expense, balance: income - expense, pieData, trendData, filtered };
  }, [transactions, timeFilter]);

  const filteredTransactions = useMemo(() => {
    return stats.filtered.filter(t => 
      t.category.toLowerCase().includes(searchTerm.toLowerCase()) || 
      t.note.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [stats.filtered, searchTerm]);

  // --- Functions ---
  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;

    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      amount: Number(amount),
      category,
      type,
      note,
      date: new Date().toLocaleDateString('uz-UZ'),
    };

    setTransactions([newTransaction, ...transactions]);
    setAmount('');
    setNote('');
  };

  const removeTransaction = (id: string) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  const exportToCSV = () => {
    const headers = "ID,Summa,Kategoriya,Tur,Sana,Izoh\n";
    const csv = transactions.map(t => `${t.id},${t.amount},${t.category},${t.type},${t.date},${t.note}`).join("\n");
    const blob = new Blob([headers + csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `moliya_hisoboti_${new Date().toLocaleDateString()}.csv`;
    a.click();
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100 font-sans selection:bg-blue-500/30 overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 py-8 md:px-8">
        
        {/* Header Section */}
        <header className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-12">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="p-3 bg-blue-600 rounded-2xl shadow-xl shadow-blue-900/20 ring-4 ring-blue-600/10">
                <LayoutDashboard className="text-white" size={24} />
              </div>
              <h1 className="text-3xl font-black tracking-tight text-white uppercase italic">
                Moliya<span className="text-blue-500 not-italic">Pro</span>
              </h1>
            </div>
            <p className="text-slate-400 font-medium ml-1">Premium Dashboard & Analytics</p>
          </motion.div>
          
          <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
            <div className="relative flex-grow lg:w-80">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
              <input 
                type="text"
                placeholder="Qidiruv..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-900/50 border border-slate-800 rounded-2xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all shadow-lg backdrop-blur-md"
              />
            </div>
            <button 
              onClick={exportToCSV}
              className="px-5 py-3 bg-slate-900 border border-slate-800 rounded-2xl hover:bg-slate-800 transition-all shadow-lg flex items-center gap-2 font-bold text-slate-300"
            >
              <Download size={18} /> <span className="hidden sm:inline text-sm">Eksport</span>
            </button>
          </div>
        </header>

        {/* Filters Bar */}
        <div className="flex items-center gap-2 mb-10 overflow-x-auto pb-2 scrollbar-hide">
          {(['all', 'today', 'week', 'month'] as TimeFilter[]).map((filter) => (
            <button
              key={filter}
              onClick={() => setTimeFilter(filter)}
              className={cn(
                "px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all",
                timeFilter === filter 
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-900/50" 
                  : "bg-slate-900/50 text-slate-500 border border-slate-800 hover:text-slate-300"
              )}
            >
              {filter === 'all' ? 'Barchasi' : filter === 'today' ? 'Bugun' : filter === 'week' ? 'Hafta' : 'Oy'}
            </button>
          ))}
        </div>

        {/* Global Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <StatCard title="Sof Balans" value={stats.balance} icon={<Wallet />} variant="blue" delay={0} />
          <StatCard title="Kirim" value={stats.income} icon={<ArrowUpCircle />} variant="green" delay={1} />
          <StatCard title="Chiqim" value={stats.expense} icon={<ArrowDownCircle />} variant="red" delay={2} />
          <StatCard title="Faollik" value={filteredTransactions.length} icon={<History />} variant="purple" isCurrency={false} delay={3} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Left Panel: Inputs & Budgets */}
          <div className="lg:col-span-4 space-y-8">
            {/* Input Form */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-slate-900/40 p-8 rounded-[2.5rem] shadow-2xl border border-slate-800 backdrop-blur-xl"
            >
              <div className="flex items-center gap-3 mb-8">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <PlusCircle className="text-blue-500" size={24} />
                </div>
                <h3 className="text-xl font-bold">Yangi Ma'lumot</h3>
              </div>
              
              <form onSubmit={handleAdd} className="space-y-6">
                <div className="flex p-1.5 bg-slate-950 rounded-2xl border border-slate-800">
                  <button 
                    type="button" 
                    onClick={() => { setType('expense'); setCategory(CATEGORIES.expense[0]); }}
                    className={cn(
                      "flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all duration-300",
                      type === 'expense' ? "bg-rose-600 text-white shadow-lg shadow-rose-900/50" : "text-slate-500 hover:text-slate-300"
                    )}
                  >
                    Chiqim
                  </button>
                  <button 
                    type="button" 
                    onClick={() => { setType('income'); setCategory(CATEGORIES.income[0]); }}
                    className={cn(
                      "flex-1 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all duration-300",
                      type === 'income' ? "bg-emerald-600 text-white shadow-lg shadow-emerald-900/50" : "text-slate-500 hover:text-slate-300"
                    )}
                  >
                    Kirim
                  </button>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Mablag' miqdori</label>
                  <div className="relative">
                    <input 
                      type="number"
                      required
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      className="w-full p-5 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-2xl outline-none font-bold text-2xl transition-all placeholder:text-slate-800"
                    />
                    <span className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-600 font-black">UZS</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Kategoriya</label>
                  <select 
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-5 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-2xl outline-none font-bold text-slate-300 appearance-none transition-all cursor-pointer"
                  >
                    {CATEGORIES[type].map(cat => (
                      <option key={cat} value={cat} className="bg-slate-900 text-white">{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Izohlar</label>
                  <input 
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="..."
                    className="w-full p-5 bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-2xl outline-none font-bold transition-all text-slate-300 placeholder:text-slate-800"
                  />
                </div>

                <button 
                  type="submit" 
                  className={cn(
                    "w-full py-5 rounded-2xl font-black uppercase tracking-widest shadow-2xl transition-all active:scale-95 flex items-center justify-center gap-3",
                    type === 'expense' ? "bg-slate-100 text-slate-950 hover:bg-white" : "bg-emerald-600 text-white hover:bg-emerald-500"
                  )}
                >
                  <PlusCircle size={20} />
                  Saqlash
                </button>
              </form>
            </motion.div>

            {/* Budget Tracker Progress */}
            <div className="bg-slate-900/40 p-8 rounded-[2.5rem] border border-slate-800 backdrop-blur-xl">
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-3 text-slate-300 font-bold">
                  <Target className="text-orange-500" size={20} /> Budjet
                </div>
                <button className="text-[10px] font-black uppercase text-blue-500">Barchasi</button>
              </div>
              <div className="space-y-6">
                {CATEGORIES.expense.slice(0, 2).map((cat, idx) => {
                  const spent = transactions.filter(t => t.category === cat).reduce((a, b) => a + b.amount, 0);
                  const limit = budgets[cat] || 1000000;
                  const percent = Math.min(Math.round((spent / limit) * 100), 100);
                  return (
                    <div key={cat} className="space-y-3">
                      <div className="flex justify-between text-sm font-bold">
                        <span className="text-slate-400">{cat}</span>
                        <span className="text-slate-300">{spent.toLocaleString()} / {limit.toLocaleString()}</span>
                      </div>
                      <div className="h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800/50">
                        <motion.div 
                          className={cn("h-full rounded-full shadow-[0_0_10px_rgba(0,0,0,0.5)]", idx === 0 ? "bg-blue-500 shadow-blue-500/20" : "bg-orange-500 shadow-orange-500/20")}
                          initial={{ width: 0 }}
                          animate={{ width: `${percent}%` }}
                          transition={{ duration: 1, ease: "easeOut" }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Panel: Advanced Visuals */}
          <div className="lg:col-span-8 space-y-10">
            
            {/* Visual Analytics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-slate-900/40 p-8 rounded-[2.5rem] border border-slate-800 backdrop-blur-xl">
                <h3 className="text-lg font-bold mb-8 flex items-center justify-between">
                  <span className="flex items-center gap-2"><Filter className="text-blue-500" size={18} /> Kategoriyalar</span>
                  <span className="text-[10px] font-black text-slate-500 uppercase">Hajm</span>
                </h3>
                <div className="h-72 w-full lg:max-h-56">
                  {stats.pieData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={stats.pieData}
                          innerRadius={70}
                          outerRadius={95}
                          paddingAngle={8}
                          dataKey="value"
                          stroke="none"
                        >
                          {stats.pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', borderRadius: '16px', border: '1px solid #1e293b', color: '#fff' }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <EmptyState />
                  )}
                </div>
              </div>

              <div className="bg-slate-900/40 p-8 rounded-[2.5rem] border border-slate-800 backdrop-blur-xl">
                <h3 className="text-lg font-bold mb-8 flex items-center justify-between">
                  <span className="flex items-center gap-2"><TrendingUp className="text-emerald-500" size={18} /> Dinamika</span>
                  <span className="text-[10px] font-black text-slate-500 uppercase">Oxirgi 7 amal</span>
                </h3>
                <div className="h-72 w-full lg:max-h-56">
                  {stats.trendData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={stats.trendData}>
                        <defs>
                          <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#64748b', fontWeight: 'bold' }} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0f172a', borderRadius: '16px', border: '1px solid #1e293b' }}
                        />
                        <Area 
                          type="monotone" 
                          dataKey="val" 
                          stroke="#3B82F6" 
                          strokeWidth={4}
                          fillOpacity={1} 
                          fill="url(#colorVal)" 
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  ) : (
                    <EmptyState />
                  )}
                </div>
              </div>
            </div>

            {/* History Table-like List */}
            <div className="bg-slate-900/20 rounded-[3rem] border border-slate-800 overflow-hidden backdrop-blur-md">
              <div className="p-8 border-b border-slate-800 flex justify-between items-center bg-slate-950/30">
                <div>
                  <h3 className="text-xl font-bold text-white">Amallar Tarixi</h3>
                  <p className="text-xs text-slate-500 mt-1 font-bold">Hammasi tartiblangan</p>
                </div>
                <div className="flex gap-3">
                   {transactions.length > 0 && (
                     <button 
                       onClick={() => window.confirm('Barcha ma\'lumotlarni o\'chirmoqchimisiz?') && setTransactions([])}
                       className="text-[10px] font-black uppercase text-rose-500 bg-rose-500/10 px-3 py-1.5 rounded-lg border border-rose-500/20 hover:bg-rose-500/20 transition-all"
                     >
                       Hammasini tozalash
                     </button>
                   )}
                   <div className="p-2 bg-slate-900 rounded-xl">
                     <Calendar className="text-slate-600" size={20} />
                   </div>
                </div>
              </div>
              
              <div className="p-4">
                <div className="max-h-[600px] overflow-y-auto custom-scrollbar px-2 py-2 space-y-4">
                  <AnimatePresence mode="popLayout">
                    {filteredTransactions.length === 0 ? (
                      <motion.div 
                        initial={{ opacity: 0 }} 
                        animate={{ opacity: 1 }}
                        className="py-20 text-center text-slate-600 font-bold italic text-sm"
                      >
                        Ma'lumotlar topilmadi...
                      </motion.div>
                    ) : (
                      filteredTransactions.map((t, idx) => (
                        <motion.div
                          layout
                          key={t.id}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ delay: idx * 0.05 }}
                          className="group flex items-center justify-between p-6 bg-slate-900/40 hover:bg-slate-900/80 rounded-[2rem] border border-slate-800/50 hover:border-slate-700 transition-all duration-500"
                        >
                          <div className="flex items-center gap-6">
                            <div className={cn(
                              "p-4 rounded-[1.25rem] shadow-2xl relative",
                              t.type === 'income' ? "bg-emerald-500 text-white" : "bg-rose-500 text-white"
                            )}>
                              {t.type === 'income' ? <ArrowUpCircle size={24} /> : <ArrowDownCircle size={24} />}
                            </div>
                            <div>
                              <p className="font-black text-lg text-white group-hover:text-blue-400 transition-colors">{t.category}</p>
                              <div className="flex items-center gap-3 mt-1">
                                <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{t.date}</span>
                                {t.note && (
                                  <>
                                    <span className="w-1.5 h-1.5 bg-slate-800 rounded-full" />
                                    <p className="text-xs text-slate-500 font-medium truncate max-w-[200px]">{t.note}</p>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-8">
                            <div className="text-right">
                              <p className={cn(
                                "font-black text-2xl tracking-tighter",
                                t.type === 'income' ? "text-emerald-500" : "text-rose-500"
                              )}>
                                {t.type === 'income' ? '+' : '-'}{t.amount.toLocaleString()}
                              </p>
                              <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">UZS</span>
                            </div>
                            <button 
                              onClick={() => removeTransaction(t.id)}
                              className="p-3 text-slate-700 hover:text-rose-500 hover:bg-rose-500/10 rounded-2xl transition-all"
                            >
                              <Trash2 size={20} />
                            </button>
                          </div>
                        </motion.div>
                      ))
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Enhanced Helper Components ---

function StatCard({ title, value, icon, variant, isCurrency = true, delay }: any) {
  const styles: any = {
    blue: "from-blue-600/20 to-transparent",
    green: "from-emerald-500/20 to-transparent",
    red: "from-rose-500/20 to-transparent",
    purple: "from-indigo-600/20 to-transparent",
  };

  const textStyles: any = {
    blue: "text-blue-500",
    green: "text-emerald-500",
    red: "text-rose-500",
    purple: "text-indigo-500",
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: delay * 0.1 }}
      className={cn(
        "relative p-8 rounded-[2.5rem] bg-slate-900/40 border border-slate-800 backdrop-blur-xl overflow-hidden group hover:border-slate-700 transition-all duration-500"
      )}
    >
      <div className={cn("absolute -right-4 -bottom-4 w-32 h-32 bg-gradient-to-br transition-all duration-700 opacity-20 blur-3xl", styles[variant])} />
      
      <div className="relative flex flex-col gap-6">
        <div className={cn("p-4 w-fit rounded-2xl shadow-xl transition-transform group-hover:rotate-12 duration-500 bg-slate-950 border border-slate-800", textStyles[variant])}>
          {React.cloneElement(icon, { size: 28 })}
        </div>
        <div>
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">{title}</p>
          <div className="flex items-baseline gap-2">
            <h2 className="text-3xl font-black text-white tracking-tighter">
              {value.toLocaleString()}
            </h2>
            {isCurrency && <span className="text-xs font-black text-slate-700 uppercase italic">UZS</span>}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function EmptyState() {
  return (
    <div className="h-full flex flex-col items-center justify-center text-slate-700 gap-4">
      <div className="p-6 bg-slate-950 rounded-[2rem] border border-slate-800/50 shadow-inner">
        <TrendingUp size={40} className="animate-pulse" />
      </div>
      <p className="text-xs font-black uppercase tracking-widest italic opacity-50">Tahlillar kutmoqda...</p>
    </div>
  );
}
