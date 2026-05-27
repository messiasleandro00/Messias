import React, { useState } from 'react';
import { Lead, LeadStatus, LeadSource, Message } from '../types';
import { 
  X, 
  User, 
  Phone, 
  Mail, 
  DollarSign, 
  Star, 
  Briefcase, 
  HelpCircle, 
  PlusCircle, 
  Instagram, 
  MessageSquare, 
  Radio, 
  CheckCircle2,
  FileText,
  UserCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LeadManualModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddLead: (newLead: Lead) => void;
  paletteOption?: string;
}

const AVATAR_OPTIONS = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
  "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150",
  "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150"
];

export default function LeadManualModal({ 
  isOpen, 
  onClose, 
  onAddLead, 
  paletteOption = 'red-metallic' 
}: LeadManualModalProps) {
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [source, setSource] = useState<LeadSource>('manual');
  const [status, setStatus] = useState<LeadStatus>('novo');
  const [value, setValue] = useState('0');
  const [segment, setSegment] = useState('Geral');
  const [notes, setNotes] = useState('');
  const [secretary, setSecretary] = useState('');
  const [rating, setRating] = useState<number>(3);
  const [selectedAvatar, setSelectedAvatar] = useState(AVATAR_OPTIONS[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    // Build the manual lead object
    const valNumber = parseFloat(value) || 0;
    
    // Auto-generate some initial messages for a complete conversation if desired
    const initialConversation: Message[] = [
      {
        id: `msg_init_${Date.now()}`,
        text: `Lead criado manualmente no sistema CRM. Comece o atendimento!`,
        sender: 'system',
        timestamp: new Date().toISOString(),
        platform: source === 'instagram' ? 'instagram' : 'whatsapp',
        read: true
      }
    ];

    const newLead: Lead = {
      id: `lead_manual_${Date.now()}`,
      name,
      avatar: selectedAvatar,
      source,
      handle: handle.trim() || (source === 'instagram' ? '@usuario_instagram' : (phone || '+55 11 99999-9999')),
      phone: phone.trim(),
      email: email.trim(),
      status,
      value: valNumber,
      createdAt: new Date().toISOString(),
      lastInteraction: new Date().toISOString(),
      conversation: initialConversation,
      diagnostic: `Cadastrado manualmente no CRM. Interesses principais: ${segment}.`,
      notes: notes.trim() || 'Sem observações iniciais.',
      secretary: secretary.trim() || undefined,
      rating,
      segment: segment.trim() || 'Geral'
    };

    onAddLead(newLead);
    
    // Reset fields
    setName('');
    setHandle('');
    setPhone('');
    setEmail('');
    setSource('manual');
    setStatus('novo');
    setValue('0');
    setSegment('Geral');
    setNotes('');
    setSecretary('');
    setRating(3);
    setSelectedAvatar(AVATAR_OPTIONS[0]);
    onClose();
  };

  if (!isOpen) return null;

  const activeColorTheme = paletteOption === 'red-metallic' ? 'bg-red-650 hover:bg-red-750' : 'bg-indigo-600 hover:bg-indigo-700';
  const focusBorderColor = paletteOption === 'red-metallic' ? 'focus:ring-red-500 focus:border-red-500' : 'focus:ring-indigo-500 focus:border-indigo-500';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-none">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl p-6"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Header */}
          <div className="flex items-center justify-between pb-4 border-b border-neutral-150 dark:border-neutral-850">
            <h3 className="text-base font-extrabold text-neutral-950 dark:text-neutral-50 flex items-center gap-2">
              <PlusCircle className={`w-5.5 h-5.5 ${paletteOption === 'red-metallic' ? 'text-red-500' : 'text-indigo-500'}`} />
              Adicionar Lead Manualmente
            </h3>
            <button
              onClick={onClose}
              className="p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400 dark:text-neutral-500 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 pt-4">
            
            {/* Row 1: Profile Avatar Selection */}
            <div className="space-y-2">
              <label className="text-[10px] uppercase font-bold text-neutral-450 tracking-wider">Escolha um Avatar Ilustrativo</label>
              <div className="flex items-center gap-3">
                <img 
                  src={selectedAvatar} 
                  alt="Avatar selecionado" 
                  className="w-12 h-12 rounded-full object-cover border-2 border-indigo-500" 
                  referrerPolicy="no-referrer"
                />
                <div className="flex flex-wrap gap-2">
                  {AVATAR_OPTIONS.map((avatar, i) => (
                    <button
                      type="button"
                      key={i}
                      onClick={() => setSelectedAvatar(avatar)}
                      className={`w-9 h-9 rounded-full overflow-hidden border-2 transition-all cursor-pointer ${selectedAvatar === avatar ? 'border-indigo-500 scale-105' : 'border-transparent hover:scale-103'}`}
                    >
                      <img src={avatar} alt={`Opção ${i+1}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Row 2: Name & Traffic Source */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-neutral-450 tracking-wider flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-neutral-400" /> Nome do Lead *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: João da Silva"
                  className={`w-full text-xs px-3 py-2.5 rounded-xl border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-150 focus:outline-hidden ${focusBorderColor}`}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-neutral-450 tracking-wider flex items-center gap-1">
                  <Instagram className="w-3.5 h-3.5 text-neutral-400" /> Origem / Canal de Entrada
                </label>
                <select
                  value={source}
                  onChange={(e) => setSource(e.target.value as LeadSource)}
                  className={`w-full text-xs px-3 py-2.5 rounded-xl border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-150 focus:outline-hidden cursor-pointer ${focusBorderColor}`}
                >
                  <option value="manual">Manual / Digitado</option>
                  <option value="organico">Orgânico / Indicação</option>
                  <option value="instagram">Instagram Direct</option>
                  <option value="whatsapp">WhatsApp Business</option>
                </select>
              </div>
            </div>

            {/* Row 3: Handle (username) & Phone */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-neutral-450 tracking-wider flex items-center gap-1">
                  @ Arroba ou ID de Contato
                </label>
                <input
                  type="text"
                  value={handle}
                  onChange={(e) => setHandle(e.target.value)}
                  placeholder="Ex: @joao_empresa ou +55 (11) 99999-1111"
                  className={`w-full text-xs px-3 py-2.5 rounded-xl border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-150 focus:outline-hidden ${focusBorderColor}`}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-neutral-450 tracking-wider flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-neutral-400" /> Número de Telefone
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Ex: +55 (11) 98888-7777"
                  className={`w-full text-xs px-3 py-2.5 rounded-xl border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-150 focus:outline-hidden ${focusBorderColor}`}
                />
              </div>
            </div>

            {/* Row 4: Email & Segment */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-neutral-450 tracking-wider flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-neutral-400" /> Endereço de E-mail
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Ex: joao@empresa.com.br"
                  className={`w-full text-xs px-3 py-2.5 rounded-xl border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-150 focus:outline-hidden ${focusBorderColor}`}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-neutral-450 tracking-wider flex items-center gap-1">
                  <Briefcase className="w-3.5 h-3.5 text-neutral-400" /> Nicho / Segmento
                </label>
                <input
                  type="text"
                  value={segment}
                  onChange={(e) => setSegment(e.target.value)}
                  placeholder="Ex: Tecnologia, Estética, Lojas, E-commerce"
                  className={`w-full text-xs px-3 py-2.5 rounded-xl border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-150 focus:outline-hidden ${focusBorderColor}`}
                />
              </div>
            </div>

            {/* Row 5: Stage Status & Estimated value */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-neutral-450 tracking-wider">Estágio no Funil</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as LeadStatus)}
                  className={`w-full text-xs px-3 py-2.5 rounded-xl border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-150 focus:outline-hidden cursor-pointer ${focusBorderColor}`}
                >
                  <option value="novo">Novo Lead / Entrada</option>
                  <option value="contato">Primeiro Contato</option>
                  <option value="negociacao">Em Negociação</option>
                  <option value="ganho">Negócio Fechado (Ganho)</option>
                  <option value="perdido">Perdido / Descartado</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-neutral-450 tracking-wider flex items-center gap-1">
                  <DollarSign className="w-3.5 h-3.5 text-neutral-400" /> Valor Comercial (R$)
                </label>
                <input
                  type="number"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="Ex: 1500"
                  className={`w-full text-xs px-3 py-2.5 rounded-xl border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-150 focus:outline-hidden ${focusBorderColor}`}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-neutral-450 tracking-wider flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 text-neutral-450" /> Classificação (Rating)
                </label>
                <div className="flex items-center gap-1.5 h-[34px]">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRating(star)}
                      className="cursor-pointer transition-transform duration-100 hover:scale-115 focus:outline-hidden"
                    >
                      <Star 
                        className={`w-5 h-5 ${star <= rating ? 'fill-amber-400 text-amber-500' : 'text-neutral-300 dark:text-neutral-700'}`} 
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Row 6: Secretary and Notes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-neutral-450 tracking-wider flex items-center gap-1">
                  <UserCheck className="w-3.5 h-3.5 text-neutral-400" /> Nome do Assistente / Secretária
                </label>
                <input
                  type="text"
                  value={secretary}
                  onChange={(e) => setSecretary(e.target.value)}
                  placeholder="Ex: Camila Secretária (Opcional)"
                  className={`w-full text-xs px-3 py-2.5 rounded-xl border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-150 focus:outline-hidden ${focusBorderColor}`}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-neutral-450 tracking-wider flex items-center gap-1">
                  Observações de Entrada
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ex: Cliente busca consultoria para integrar no Shopify."
                  rows={2}
                  className={`w-full text-xs px-3 py-2 border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-150 rounded-xl focus:outline-hidden resize-none ${focusBorderColor}`}
                />
              </div>
            </div>

            {/* Footer Form Actions */}
            <div className="flex gap-3 pt-3 border-t border-neutral-150 dark:border-neutral-850">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 rounded-xl text-neutral-500 bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-750 dark:text-neutral-350 font-bold text-xs cursor-pointer transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className={`flex-1 py-2.5 rounded-xl text-white font-bold text-xs cursor-pointer transition-all shadow-sm ${activeColorTheme}`}
              >
                Salvar Lead Comercial
              </button>
            </div>

          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
