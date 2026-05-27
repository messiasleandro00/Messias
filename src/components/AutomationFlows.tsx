import React, { useState } from 'react';
import { AutomationRule } from '../types';
import { 
  Zap, 
  Settings, 
  Trash2, 
  Plus, 
  CheckCircle2, 
  Clock, 
  MessageSquare, 
  Command, 
  AlertCircle,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AutomationFlowsProps {
  rules: AutomationRule[];
  onToggleRule: (ruleId: string) => void;
  onAddRule: (rule: AutomationRule) => void;
  onDeleteRule: (ruleId: string) => void;
}

export default function AutomationFlows({ 
  rules, 
  onToggleRule, 
  onAddRule, 
  onDeleteRule 
}: AutomationFlowsProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newTrigger, setNewTrigger] = useState<AutomationRule['triggerEvent']>('on_new_lead');
  const [newKeyword, setNewKeyword] = useState('');
  const [newActionType, setNewActionType] = useState<AutomationRule['actionType']>('send_whatsapp');
  const [newContent, setNewContent] = useState('');
  const [newDelay, setNewDelay] = useState(1);

  const handleSaveRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newContent.trim()) return;

    const newRule: AutomationRule = {
      id: `rule_${Date.now()}`,
      name: newName,
      triggerEvent: newTrigger,
      keyword: newTrigger === 'on_keyword_match' ? newKeyword : undefined,
      actionType: newActionType,
      actionContent: newContent,
      delayMinutes: Number(newDelay),
      active: true,
      messagesSent: 0
    };

    onAddRule(newRule);
    
    // reset form
    setNewName('');
    setNewKeyword('');
    setNewContent('');
    setNewDelay(1);
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6" id="automation-panel">
      
      {/* Introduction banner */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 max-w-xl">
          <h2 className="text-lg font-bold text-neutral-950 dark:text-neutral-50 flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-500 fill-amber-500" /> Fluxos de Automação de Atendimento
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed">
            Elimine o trabalho repetitivo. Configure gatilhos automáticos para enviar mensagens de apresentação no WhatsApp, responder palavras-chave frequentes no Instagram ou gerar alertas internos no CRM.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-1.5 px-4 py-2 bg-neutral-950 hover:bg-neutral-900 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100 text-white rounded-xl text-xs font-semibold cursor-pointer shrink-0 shadow-sm"
        >
          <Plus className="w-4 h-4" /> Criar Fluxo de Resposta
        </button>
      </div>

      {/* Rules list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rules.map((rule) => (
          <motion.div
            key={rule.id}
            layout
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`border rounded-2xl p-5 flex flex-col justify-between shadow-xs transition-colors
              ${rule.active 
                ? 'bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800' 
                : 'bg-neutral-50/60 dark:bg-neutral-950/20 border-neutral-200 dark:border-neutral-850 opacity-75'
              }
            `}
          >
            {/* Top row badge, name & active switch */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2.5">
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider
                  ${rule.triggerEvent === 'on_new_lead' ? 'bg-sky-100 text-sky-800 dark:bg-sky-950/40 dark:text-sky-300' : ''}
                  ${rule.triggerEvent === 'on_status_change' ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/40 dark:text-purple-300' : ''}
                  ${rule.triggerEvent === 'on_keyword_match' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300' : ''}
                  ${rule.triggerEvent === 'on_no_reply_24h' ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/40 dark:text-rose-300' : ''}
                `}>
                  {rule.triggerEvent === 'on_new_lead' && 'No Novo Lead'}
                  {rule.triggerEvent === 'on_status_change' && 'Mudança de Status'}
                  {rule.triggerEvent === 'on_keyword_match' && `Palavra: "${rule.keyword}"`}
                  {rule.triggerEvent === 'on_no_reply_24h' && 'Inativo 24 Horas'}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onToggleRule(rule.id)}
                    className="focus:outline-hidden text-neutral-400 hover:text-neutral-600 transition-colors"
                  >
                    {rule.active ? (
                      <ToggleRight className="w-8 h-8 text-emerald-500 filter drop-shadow-2xs" />
                    ) : (
                      <ToggleLeft className="w-8 h-8 text-neutral-300 dark:text-neutral-700" />
                    )}
                  </button>
                  <button
                    onClick={() => onDeleteRule(rule.id)}
                    className="p-1 hover:bg-rose-100 dark:hover:bg-rose-950 text-neutral-400 hover:text-rose-600 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <h3 className="font-bold text-sm text-neutral-900 dark:text-neutral-50 leading-snug">{rule.name}</h3>
            </div>

            {/* Action text representation */}
            <div className="my-4 bg-neutral-50 dark:bg-neutral-950/50 p-3 rounded-xl border border-neutral-100 dark:border-neutral-850">
              <div className="flex items-center gap-2 text-3xs font-bold text-neutral-400 uppercase tracking-widest mb-1">
                {rule.actionType === 'send_whatsapp' && <MessageSquare className="w-3.5 h-3.5 text-emerald-500" />}
                {rule.actionType === 'send_instagram' && <MessageSquare className="w-3.5 h-3.5 text-pink-500" />}
                {rule.actionType === 'create_notification' && <Settings className="w-3.5 h-3.5 text-sky-500" />}
                <span>Disparo Comercial via ({rule.actionType.replace('send_', '')})</span>
              </div>
              <p className="text-2xs font-semibold text-neutral-700 dark:text-neutral-300 line-clamp-2 italic leading-relaxed">
                "{rule.actionContent}"
              </p>
            </div>

            {/* Delay & Message triggers counters */}
            <div className="flex items-center justify-between gap-2.5 text-3xs text-neutral-400 dark:text-neutral-500 font-mono font-bold">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                Atraso: {rule.delayMinutes === 0 ? 'Imediato' : `${rule.delayMinutes} min`}
              </span>
              <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Vezes Disparados: {rule.messagesSent}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Adding Modal simulation (flawless overlay) */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 dark:bg-black/85 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 w-full max-w-lg shadow-xl"
            >
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-neutral-100 dark:border-neutral-800">
                <h3 className="font-bold text-md text-neutral-950 dark:text-neutral-50 flex items-center gap-2">
                  <Command className="w-5 h-5 text-teal-500" /> Desenhar Nova Automação
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="p-1 px-2.5 hover:bg-neutral-150 rounded-lg text-xs font-bold text-neutral-400 hover:text-neutral-600"
                >
                  X
                </button>
              </div>

              <form onSubmit={handleSaveRule} className="space-y-4">
                {/* Rule title */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-neutral-600 dark:text-neutral-400">Nome Amigável do Fluxo:</label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Ex: Boas-vindas Campanhas de Preço"
                    className="w-full text-xs p-3 rounded-xl border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-955 text-neutral-800 dark:text-neutral-100 focus:outline-hidden"
                  />
                </div>

                {/* Trigger select */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-neutral-600 dark:text-neutral-400">Gatilho (Trigger):</label>
                    <select
                      value={newTrigger}
                      onChange={(e) => setNewTrigger(e.target.value as any)}
                      className="w-full text-xs p-3 rounded-xl border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-955 text-neutral-800 dark:text-neutral-100 focus:outline-hidden font-bold"
                    >
                      <option value="on_new_lead">Novo Lead Criado</option>
                      <option value="on_status_change">Lanço do Status Alterado</option>
                      <option value="on_keyword_match">Palavra-chave Correspondente</option>
                      <option value="on_no_reply_24h">Ausência de Resposta (24h)</option>
                    </select>
                  </div>

                  {/* Keyword configuration */}
                  {newTrigger === 'on_keyword_match' && (
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-neutral-600 dark:text-neutral-400">Palavra Chave Ativadora:</label>
                      <input
                        type="text"
                        required
                        value={newKeyword}
                        onChange={(e) => setNewKeyword(e.target.value)}
                        placeholder="Ex: preço, cupom, ajuda"
                        className="w-full text-xs p-3 rounded-xl border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-955 text-neutral-800 dark:text-neutral-100 focus:outline-hidden font-mono font-bold"
                      />
                    </div>
                  )}
                </div>

                {/* Action selector */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 animate-fade-in">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-neutral-600 dark:text-neutral-400">Ação Disparada:</label>
                    <select
                      value={newActionType}
                      onChange={(e) => setNewActionType(e.target.value as any)}
                      className="w-full text-xs p-3 rounded-xl border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-955 text-neutral-800 dark:text-neutral-100 focus:outline-hidden font-bold"
                    >
                      <option value="send_whatsapp">Enviar WhatsApp Automático</option>
                      <option value="send_instagram">Enviar Instagram Direct</option>
                      <option value="create_notification">Criar Lembrete Interno</option>
                    </select>
                  </div>

                  {/* Delay timer */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-neutral-600 dark:text-neutral-400">Atraso de Disparo (Minutos):</label>
                    <input
                      type="number"
                      min={0}
                      value={newDelay}
                      onChange={(e) => setNewDelay(Number(e.target.value))}
                      className="w-full text-xs p-3 rounded-xl border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-955 text-neutral-800 dark:text-neutral-100 focus:outline-hidden"
                    />
                  </div>
                </div>

                {/* Automation Body message */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-neutral-600 dark:text-neutral-400 font-sans">Texto de Resposta do Atendimento:</label>
                  <textarea
                    required
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    rows={3}
                    placeholder="Escreva a resposta que o robô de vendas disparará de forma instantânea em seu nome..."
                    className="w-full text-xs p-3 rounded-xl border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-955 text-neutral-800 dark:text-neutral-100 focus:outline-hidden"
                  />
                </div>

                {/* Alert informative tip */}
                <div className="flex items-start gap-2 text-[10px] text-amber-500 bg-amber-50 dark:bg-amber-950/20 p-3 rounded-xl">
                  <AlertCircle className="w-4.5 h-4.5 text-amber-500 shrink-0 mt-0.5" />
                  <span>Nossos simuladores atrelam essa mensagem automaticamente ao chat correspondente no funil caso os leads escrevam a palavra chave definida.</span>
                </div>

                {/* Submit button row */}
                <div className="flex justify-end gap-2.5 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2.5 rounded-xl border border-neutral-200 hover:bg-neutral-50 dark:border-neutral-800 text-xs font-bold text-neutral-600 dark:text-neutral-400 cursor-pointer"
                  >
                    Voltar
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Salvar Automação 🚀
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
