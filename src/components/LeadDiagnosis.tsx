import React, { useState } from 'react';
import { Lead } from '../types';
import { 
  Sparkles, 
  BrainCircuit, 
  Users, 
  Tag, 
  Phone, 
  Mail, 
  Star, 
  Calendar, 
  MessageCircle, 
  FileText, 
  Copy, 
  Check, 
  DollarSign,
  Heart,
  UserCheck
} from 'lucide-react';
import { motion } from 'motion/react';

interface LeadDiagnosisProps {
  lead: Lead | null;
  onUpdateLead: (updated: Lead) => void;
}

export default function LeadDiagnosis({ lead, onUpdateLead }: LeadDiagnosisProps) {
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [editedNotes, setEditedNotes] = useState('');
  const [editedSegment, setEditedSegment] = useState('');
  const [editedValue, setEditedValue] = useState(0);
  const [editedSecretary, setEditedSecretary] = useState('');

  // Sync edits when lead changes
  React.useEffect(() => {
    if (lead) {
      setEditedNotes(lead.notes || '');
      setEditedSegment(lead.segment || '');
      setEditedValue(lead.value || 0);
      setEditedSecretary(lead.secretary || '');
    }
  }, [lead]);

  if (!lead) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl min-h-[400px]">
        <div className="w-16 h-16 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-400 mb-4 animate-bounce">
          <BrainCircuit className="w-8 h-8" />
        </div>
        <h3 className="text-md font-bold text-neutral-950 dark:text-neutral-100">Nenhum Lead Selecionado</h3>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 max-w-xs">
          Selecione um contato na lista lateral para analisar o perfil do cliente, editar notas e gerar diagnósticos comerciais com Inteligência Artificial.
        </p>
      </div>
    );
  }

  const handleCopyDiagnostic = () => {
    if (lead.diagnostic) {
      navigator.clipboard.writeText(lead.diagnostic);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleGenerateAIDiagnostic = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/gemini/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadName: lead.name,
          segment: editedSegment || lead.segment,
          notes: editedNotes || lead.notes,
          conversation: lead.conversation
        })
      });

      if (response.ok) {
        const data = await response.json();
        const updatedLead: Lead = {
          ...lead,
          notes: editedNotes,
          segment: editedSegment,
          value: Number(editedValue),
          secretary: editedSecretary,
          diagnostic: data.diagnosis
        };
        onUpdateLead(updatedLead);
      }
    } catch (err) {
      console.error('Erro ao chamar geração de diagnóstico por IA:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLocalSave = () => {
    const updatedLead: Lead = {
      ...lead,
      notes: editedNotes,
      segment: editedSegment,
      value: Number(editedValue),
      secretary: editedSecretary
    };
    onUpdateLead(updatedLead);
  };

  const setRating = (ratingValue: number) => {
    const updatedLead: Lead = {
      ...lead,
      rating: ratingValue
    };
    onUpdateLead(updatedLead);
  };

  return (
    <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl overflow-hidden shadow-xs flex flex-col h-full" id={`diagnosis-panel-${lead.id}`}>
      {/* Header Banner */}
      <div className="p-5 border-b border-neutral-100 dark:border-neutral-800 bg-linear-to-r from-neutral-50/70 to-neutral-100/20 dark:from-neutral-900 dark:to-neutral-900 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img 
            src={lead.avatar} 
            alt={lead.name} 
            className="w-12 h-12 rounded-full border-2 border-emerald-500/20 object-cover" 
            referrerPolicy="no-referrer"
          />
          <div>
            <h3 className="font-bold text-neutral-950 dark:text-neutral-50 flex items-center gap-1.5 leading-snug">
              {lead.name}
              {lead.rating >= 4 && <Heart className="w-3.5 h-3.5 fill-pink-500 text-pink-500" />}
            </h3>
            <span className="text-2xs font-mono text-neutral-500 dark:text-neutral-400">
              ID: {lead.id} • Ativo desde {new Date(lead.createdAt).toLocaleDateString('pt-BR')}
            </span>
          </div>
        </div>

        {/* Lead Status Badge */}
        <span className={`px-2.5 py-1 rounded-full text-2xs font-bold uppercase tracking-wider
          ${lead.status === 'novo' ? 'bg-sky-100 text-sky-800 dark:bg-sky-950/40 dark:text-sky-300 border border-sky-200 dark:border-sky-900/50' : ''}
          ${lead.status === 'contato' ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-300 border border-blue-200 dark:border-blue-900/50' : ''}
          ${lead.status === 'negociacao' ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/40 dark:text-purple-300 border border-purple-200 dark:border-purple-900/50' : ''}
          ${lead.status === 'ganho' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/50' : ''}
          ${lead.status === 'perdido' ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300 border border-rose-200 dark:border-rose-900/50' : ''}
        `}>
          {lead.status === 'novo' && 'Novo'}
          {lead.status === 'contato' && 'Contato Inicial'}
          {lead.status === 'negociacao' && 'Em Negociação'}
          {lead.status === 'ganho' && 'Ganho (Fechado)'}
          {lead.status === 'perdido' && 'Perdido'}
        </span>
      </div>

      <div className="p-6 overflow-y-auto space-y-6 flex-1 max-h-[600px] xl:max-h-none">
        {/* Contact Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center gap-2.5 text-sm font-medium text-neutral-600 dark:text-neutral-300 bg-neutral-50 dark:bg-neutral-800/45 px-3.5 py-2.5 rounded-xl border border-neutral-100 dark:border-neutral-800">
            <Tag className="w-4 h-4 text-neutral-400" />
            <span className="truncate">Canal: <strong className="capitalize">{lead.source === 'organico' ? 'Busca Orgânica' : lead.source} ({lead.handle})</strong></span>
          </div>
          <div className="flex items-center gap-2.5 text-sm font-medium text-neutral-600 dark:text-neutral-300 bg-neutral-50 dark:bg-neutral-800/45 px-3.5 py-2.5 rounded-xl border border-neutral-100 dark:border-neutral-800">
            <Phone className="w-4 h-4 text-neutral-400" />
            <span className="truncate">{lead.phone || 'Sem telefone'}</span>
          </div>
          <div className="flex items-center gap-2.5 text-sm font-medium text-neutral-600 dark:text-neutral-300 bg-neutral-50 dark:bg-neutral-800/45 px-3.5 py-2.5 rounded-xl border border-neutral-100 dark:border-neutral-800">
            <Mail className="w-4 h-4 text-neutral-400" />
            <span className="truncate">{lead.email || 'Sem e-mail'}</span>
          </div>
          <div className="flex items-center gap-2.5 text-sm font-medium text-neutral-600 dark:text-neutral-300 bg-neutral-50 dark:bg-neutral-800/45 px-3.5 py-2.5 rounded-xl border border-neutral-100 dark:border-neutral-800">
            <DollarSign className="w-4 h-4 text-emerald-500" />
            <span>Valor Estimado: <strong>R$ {editedValue || 0}</strong></span>
          </div>
          <div className="flex items-center gap-2.5 text-sm font-medium text-neutral-600 dark:text-neutral-300 bg-neutral-50 dark:bg-neutral-800/45 px-3.5 py-2.5 rounded-xl border border-neutral-100 dark:border-neutral-800 col-span-1 sm:col-span-2">
            <UserCheck className="w-4 h-4 text-indigo-500" />
            <span className="truncate">Secretária(o): <strong>{lead.secretary || 'Não informado / Sem assistente'}</strong></span>
          </div>
        </div>

        {/* Qualification Adjuster */}
        <div className="bg-neutral-50 dark:bg-neutral-800/20 rounded-2xl p-4 border border-neutral-150 dark:border-neutral-800 space-y-3">
          <h4 className="font-bold text-xs text-neutral-500 uppercase tracking-wider dark:text-neutral-400">Qualificação & Perfil Comercial</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 items-center gap-4">
            
            {/* Stars */}
            <div className="flex flex-col gap-1">
              <span className="text-xs text-neutral-500 dark:text-neutral-400">Temperatura (Rating):</span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    className="focus:outline-hidden transition-transform active:scale-125"
                  >
                    <Star 
                      className={`w-5 h-5 ${star <= lead.rating ? 'fill-amber-400 text-amber-400' : 'text-neutral-300 dark:text-neutral-600'}`} 
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Segment */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-neutral-500 dark:text-neutral-400">Segmento/Nicho:</label>
              <input
                type="text"
                value={editedSegment}
                onChange={(e) => setEditedSegment(e.target.value)}
                placeholder="Ex: Moda, E-commerce, Design"
                className="px-2.5 py-1 bg-white dark:bg-neutral-900 border border-neutral-250 dark:border-neutral-850 rounded-lg text-xs font-semibold focus:outline-hidden text-neutral-800 dark:text-neutral-200"
              />
            </div>

            {/* Deal Value input */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-neutral-500 dark:text-neutral-400">Valor Estimado (R$):</label>
              <input
                type="number"
                value={editedValue}
                onChange={(e) => setEditedValue(Number(e.target.value))}
                className="px-2.5 py-1 bg-white dark:bg-neutral-900 border border-neutral-250 dark:border-neutral-850 rounded-lg text-xs font-semibold focus:outline-hidden text-neutral-800 dark:text-neutral-200"
              />
            </div>

            {/* Secretaria(o) */}
            <div className="flex flex-col gap-1">
              <label className="text-xs text-neutral-500 dark:text-neutral-400">Secretária(o):</label>
              <input
                type="text"
                value={editedSecretary}
                onChange={(e) => setEditedSecretary(e.target.value)}
                placeholder="Nome do(a) assistente"
                className="px-2.5 py-1 bg-white dark:bg-neutral-900 border border-neutral-250 dark:border-neutral-850 rounded-lg text-xs font-semibold focus:outline-hidden text-neutral-800 dark:text-neutral-200"
              />
            </div>

          </div>
        </div>

        {/* Lead Internal Notes Custom Text Area */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="font-display font-semibold text-xs text-neutral-500 uppercase tracking-wider dark:text-neutral-400">Observações & Notas de Negócio</span>
            <button 
              onClick={handleLocalSave}
              className="px-2 py-1 bg-indigo-50 hover:bg-indigo-150 dark:bg-white/5 dark:hover:bg-white/10 text-indigo-600 dark:text-indigo-400 rounded-md text-3xs font-bold transition-all cursor-pointer"
            >
              Salvar Notas 💾
            </button>
          </div>
          <textarea
            value={editedNotes}
            onChange={(e) => setEditedNotes(e.target.value)}
            rows={2}
            placeholder="Digite notas rápidas sobre negociações passadas, preferências do lead ou observações internas..."
            className="w-full text-xs p-3 rounded-xl border border-neutral-250 dark:border-white/5 bg-neutral-50/50 dark:bg-neutral-950/40 text-neutral-800 dark:text-neutral-200 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        {/* AI Intelligent Diagnostic Area (Critical Feature!) */}
        <div className="border border-indigo-500/20 dark:border-indigo-500/15 bg-linear-to-b from-indigo-500/5 to-transparent rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <BrainCircuit className="w-4.5 h-4.5" />
              </div>
              <div>
                <h4 className="font-display font-bold text-sm text-neutral-900 dark:text-neutral-50 flex items-center gap-1.5">
                  Diagnóstico Comercial Automatizado
                  <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 text-3xs font-extrabold bg-indigo-600 text-white rounded-sm">IA</span>
                </h4>
                <p className="text-3xs text-neutral-500 dark:text-neutral-400">Gere resumos, analise dores e crie scripts de vendas inteligentes</p>
              </div>
            </div>

            <button
              onClick={handleGenerateAIDiagnostic}
              disabled={loading}
              className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-gradient-to-tr from-indigo-600 to-pink-500 hover:from-indigo-500 hover:to-pink-400 text-white font-display text-xs font-semibold rounded-xl transition-all shadow-md shadow-indigo-600/15 cursor-pointer active:scale-97"
            >
              <Sparkles className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Analisando Histórico...' : 'Gerar Diagnóstico por IA'}
            </button>
          </div>

          {/* Diagnostic Display */}
          <div className="relative min-h-[140px] rounded-xl border border-neutral-150 dark:border-white/5 bg-white dark:bg-neutral-950 p-4 shadow-2xs">
            {loading ? (
              <div className="space-y-3 py-2">
                <div className="h-4 bg-neutral-100 dark:bg-white/5 rounded-sm animate-pulse w-1/3"></div>
                <div className="h-3 bg-neutral-150 dark:bg-white/5 rounded-sm animate-pulse w-5/6"></div>
                <div className="h-3 bg-neutral-150 dark:bg-white/5 rounded-sm animate-pulse w-4/5"></div>
                <div className="h-3 bg-neutral-150 dark:bg-white/5 rounded-sm animate-pulse w-full"></div>
                <div className="h-3 bg-neutral-150 dark:bg-white/5 rounded-sm animate-pulse w-3/4"></div>
              </div>
            ) : lead.diagnostic ? (
              <div className="space-y-3">
                <div className="text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed whitespace-pre-wrap font-sans">
                  {lead.diagnostic}
                </div>
                
                {/* Under actions */}
                <div className="flex justify-end pt-3 border-t border-neutral-100 dark:border-white/5">
                  <button
                    onClick={handleCopyDiagnostic}
                    className="flex items-center gap-1 px-2.5 py-1 border border-neutral-200 dark:border-white/5 bg-neutral-50 hover:bg-neutral-100 dark:bg-neutral-900 dark:hover:bg-neutral-800 rounded-lg text-[10px] font-semibold text-neutral-600 dark:text-neutral-400 transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3 h-3 text-indigo-500" /> Copiado!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" /> Copiar Script & Insights
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center py-6">
                <FileText className="w-10 h-10 text-neutral-300 dark:text-neutral-700 mb-1.5" />
                <span className="text-xs font-semibold text-neutral-400 dark:text-neutral-500">Nenhum diagnóstico gerado ainda.</span>
                <span className="text-3xs text-neutral-400 dark:text-neutral-500 mt-0.5">Clique no botão superior para usar inteligência artificial.</span>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
