import React, { useState, useEffect } from 'react';
import { Lead, MotivationalQuote } from '../types';
import { 
  TrendingUp, 
  Users, 
  DollarSign, 
  Instagram, 
  MessageSquare, 
  Layers, 
  Zap, 
  RefreshCw, 
  ChevronRight,
  Smile
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DashboardProps {
  leads: Lead[];
  onTriggerSimulation: (type: 'instagram' | 'whatsapp') => void;
}

export default function Dashboard({ leads, onTriggerSimulation }: DashboardProps) {
  const [quote, setQuote] = useState<MotivationalQuote>({
    id: 'fav',
    text: 'A melhor maneira de prever o futuro é criá-lo. Cada lead é uma jornada única.',
    author: 'Peter Drucker'
  });
  const [loadingQuote, setLoadingQuote] = useState(false);
  const [marketingSpend, setMarketingSpend] = useState<number>(2400);

  // Metrics calculation
  const totalLeads = leads.length;
  const wonLeads = leads.filter(l => l.status === 'ganho');
  const activeLeads = leads.filter(l => l.status !== 'ganho' && l.status !== 'perdido');
  const conversionRate = totalLeads > 0 ? Math.round((wonLeads.length / totalLeads) * 100) : 0;
  
  const estimatedRevenue = leads
    .filter(l => l.status !== 'perdido')
    .reduce((acc, current) => acc + current.value, 0);

  const wonRevenue = wonLeads.reduce((acc, current) => acc + current.value, 0);

  const cpl = totalLeads > 0 ? Number((marketingSpend / totalLeads).toFixed(2)) : 0;
  const netProfit = wonRevenue - marketingSpend;
  const roi = marketingSpend > 0 ? Math.round((netProfit / marketingSpend) * 100) : 0;

  // Source counting
  const instagramCount = leads.filter(l => l.source === 'instagram').length;
  const whatsappCount = leads.filter(l => l.source === 'whatsapp').length;
  const otherCount = leads.filter(l => l.source !== 'instagram' && l.source !== 'whatsapp').length;

  // Funnel steps counting
  const novoCount = leads.filter(l => l.status === 'novo').length;
  const contatoCount = leads.filter(l => l.status === 'contato').length;
  const negociacaoCount = leads.filter(l => l.status === 'negociacao').length;
  const ganhoCount = wonLeads.length;

  const fetchQuote = async () => {
    setLoadingQuote(true);
    try {
      const response = await fetch('/api/gemini/motivational');
      if (response.ok) {
        const data = await response.json();
        setQuote({
          id: String(Date.now()),
          text: data.quote,
          author: data.author
        });
      }
    } catch (err) {
      console.error('Erro ao buscar frase motivacional:', err);
    } finally {
      setLoadingQuote(false);
    }
  };

  useEffect(() => {
    fetchQuote();
    // Refresh quotes every 5 minutes automatically
    const interval = setInterval(fetchQuote, 300000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6" id="crm-dashboard">
      {/* Motivational Quote Banner - High visual polish */}
      <motion.div 
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-linear-to-r from-indigo-500/10 via-pink-500/5 to-transparent border border-indigo-500/15 p-6 md:p-8 shadow-lg shadow-indigo-650/5"
      >
        <div className="absolute right-4 top-4 text-indigo-500/5 pointer-events-none select-none">
          <Smile className="w-32 h-32 rotate-12" />
        </div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2.5 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-indigo-500/10 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-450 border border-indigo-500/25">
              <Zap className="w-3.5 h-3.5" /> Inspiração para o seu Dia
            </span>
            <AnimatePresence mode="wait">
              <motion.div
                key={quote.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.3 }}
              >
                <p className="text-md md:text-lg font-display font-medium italic text-neutral-800 dark:text-neutral-100 leading-relaxed">
                  "{quote.text}"
                </p>
                <p className="text-xs font-bold text-neutral-500 dark:text-neutral-400 mt-1">
                  — {quote.author}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
          <button
            onClick={fetchQuote}
            disabled={loadingQuote}
            className="self-start md:self-center flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-400 text-white rounded-xl shadow-md shadow-indigo-600/15 transition-all font-display font-bold text-xs shrink-0 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingQuote ? 'animate-spin' : ''}`} />
            Nova Frase ✨
          </button>
        </div>
      </motion.div>



      {/* Main Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Metric 1 */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-white/5 rounded-2xl p-5 flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">Total de Leads</p>
            <h3 className="text-2xl font-bold text-neutral-950 dark:text-white">{totalLeads}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-white/5 rounded-2xl p-5 flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">Taxa de Conversão</p>
            <h3 className="text-2xl font-bold text-neutral-950 dark:text-white">{conversionRate}%</h3>
            <div className="h-1.5 w-24 bg-neutral-100 dark:bg-white/5 rounded-full overflow-hidden mt-1">
              <div className="h-full bg-indigo-600 rounded-full animate-pulse" style={{ width: `${conversionRate}%` }}></div>
            </div>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-white/5 rounded-2xl p-5 flex items-center justify-between shadow-xs">
          <div className="space-y-1">
            <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">Retorno Ativo (ROI)</p>
            <h3 className={`text-2xl font-bold font-mono ${roi >= 100 ? 'text-emerald-500' : roi > 0 ? 'text-indigo-400' : 'text-pink-500'}`}>
              {roi}%
            </h3>
            <p className="text-xs text-neutral-450 truncate">
              Lucro: R$ {netProfit.toLocaleString('pt-BR')}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-pink-50 dark:bg-pink-950/20 text-pink-600 dark:text-pink-400 flex items-center justify-center">
            <Zap className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Visual Analytics Grid: Funnel Section */}
      <div className="w-full">
        
        {/* Interactive Funnel Section */}
        <div className="w-full bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 shadow-xs">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-bold text-neutral-950 dark:text-neutral-50 flex items-center gap-2 text-md">
                <Layers className="w-4 h-4 text-emerald-500" /> Funil de Conversão Comercial
              </h3>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">Status atualizados dos leads captados das redes sociais</p>
            </div>
            <span className="text-xs bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 px-2.5 py-1 rounded-full font-semibold">Em tempo real</span>
          </div>

          {/* Clean Custom SVG Conversion Funnel */}
          <div className="relative pt-2">
            <svg viewBox="0 0 500 240" className="w-full h-auto">
              <g className="transition-all duration-500">
                {/* Stage 1: Novo */}
                <polygon 
                  points="10,10 490,10 420,60 80,60" 
                  fill="url(#color-novo)" 
                  className="opacity-90 dark:opacity-85 hover:opacity-100 transition-opacity cursor-pointer shadow-xs"
                />
                <text x="250" y="38" textAnchor="middle" fill="#ffffff" className="font-sans text-xs font-bold pointer-events-none">
                  Novo Lead ({novoCount} captured) — 100% Volume
                </text>

                {/* Stage 2: Contato */}
                <polygon 
                  points="85,65 415,65 355,115 145,115" 
                  fill="url(#color-contato)" 
                  className="opacity-90 dark:opacity-85 hover:opacity-100 transition-opacity cursor-pointer"
                />
                <text x="250" y="93" textAnchor="middle" fill="#ffffff" className="font-sans text-xs font-bold pointer-events-none">
                  Primeiro Contato ({contatoCount}) — {totalLeads > 0 ? Math.round((contatoCount / totalLeads) * 100) : 0}% taxa
                </text>

                {/* Stage 3: Negociação */}
                <polygon 
                  points="150,120 350,120 300,170 200,170" 
                  fill="url(#color-negociacao)" 
                  className="opacity-90 dark:opacity-85 hover:opacity-100 transition-opacity cursor-pointer"
                />
                <text x="250" y="148" textAnchor="middle" fill="#ffffff" className="font-sans text-xs font-bold pointer-events-none">
                  Negociação Ativa ({negociacaoCount}) — {totalLeads > 0 ? Math.round((negociacaoCount / totalLeads) * 100) : 0}%
                </text>

                {/* Stage 4: Ganho */}
                <polygon 
                  points="205,175 295,175 265,225 235,225" 
                  fill="url(#color-ganho)" 
                  className="opacity-90 dark:opacity-85 hover:opacity-100 transition-opacity cursor-pointer"
                />
                <text x="250" y="203" textAnchor="middle" fill="#ffffff" className="font-sans text-xs font-bold pointer-events-none">
                  Ganho (Fechados) — {conversionRate}% Conversão Geral
                </text>
              </g>

              {/* Gradients Definitions */}
              <defs>
                <linearGradient id="color-novo" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#0ea5e9" />
                  <stop offset="100%" stopColor="#38bdf8" />
                </linearGradient>
                <linearGradient id="color-contato" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#818cf8" />
                </linearGradient>
                <linearGradient id="color-negociacao" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#a855f7" />
                  <stop offset="100%" stopColor="#c084fc" />
                </linearGradient>
                <linearGradient id="color-ganho" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#34d399" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          <div className="grid grid-cols-4 text-center mt-3 text-2xs md:text-xs">
            <div className="text-sky-500 font-bold">1º Captação</div>
            <div className="text-indigo-500 font-bold">2º Engajamento</div>
            <div className="text-purple-500 font-bold">3º Comercial</div>
            <div className="text-emerald-500 font-bold">4º Assinatura</div>
          </div>
        </div>
      </div>
    </div>
  );
}
