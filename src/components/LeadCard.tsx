import React from 'react';
import { Lead } from '../types';
import { Instagram, MessageSquare, Star, Search, Filter } from 'lucide-react';

interface LeadCardProps {
  key?: string | number;
  lead: Lead;
  isSelected: boolean;
  onSelect: () => void;
}

export default function LeadCard({ lead, isSelected, onSelect }: LeadCardProps) {
  const lastMsg = lead.conversation && lead.conversation.length > 0
    ? lead.conversation[lead.conversation.length - 1]
    : null;

  return (
    <div
      onClick={onSelect}
      className={`p-4 rounded-xl border transition-all duration-200 cursor-pointer flex gap-3 relative
        ${isSelected 
          ? 'bg-indigo-50/50 dark:bg-indigo-500/10 border-indigo-500 dark:border-indigo-500/30 shadow-xs' 
          : 'bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-800/50 border-neutral-200 dark:border-white/5'
        }
      `}
      id={`lead-card-${lead.id}`}
    >
      {/* Unread dot */}
      {lastMsg && !lastMsg.read && lastMsg.sender === 'lead' && (
        <span className="absolute top-4 right-4 w-2.5 h-2.5 bg-indigo-500 rounded-full animate-pulse"></span>
      )}

      {/* Avatar column */}
      <div className="relative shrink-0 select-none">
        <img 
          src={lead.avatar} 
          alt={lead.name} 
          className="w-11 h-11 rounded-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-white border-2 border-white dark:border-neutral-900 
          ${lead.source === 'instagram' ? 'bg-gradient-to-tr from-yellow-500 via-red-500 to-purple-600' : ''}
          ${lead.source === 'whatsapp' ? 'bg-emerald-500' : ''}
          ${lead.source === 'organico' ? 'bg-sky-500' : ''}
          ${lead.source === 'manual' ? 'bg-neutral-400' : ''}
        `}>
          {lead.source === 'instagram' && <Instagram className="w-2.5 h-2.5" />}
          {lead.source === 'whatsapp' && <MessageSquare className="w-2.5 h-2.5" />}
          {lead.source === 'organico' && <span className="text-[7px] font-bold">ORG</span>}
          {lead.source === 'manual' && <span className="text-[7px] font-bold">MAN</span>}
        </div>
      </div>

      {/* Primary Details Row */}
      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-center justify-between gap-1">
          <h4 className="font-display font-semibold text-xs text-neutral-900 dark:text-neutral-50 truncate">{lead.name}</h4>
          <span className="text-[10px] font-semibold text-neutral-500 dark:text-neutral-400 font-mono">
            R$ {lead.value.toLocaleString('pt-BR')}
          </span>
        </div>

        {/* Small last message previews */}
        <p className="text-[10px] text-neutral-500 dark:text-neutral-400 truncate leading-relaxed">
          {lastMsg ? lastMsg.text : 'Sem mensagens no histórico.'}
        </p>

        {/* Foot Tags row */}
        <div className="flex items-center justify-between gap-1 pt-1">
          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-sm bg-neutral-100 dark:bg-white/5 text-neutral-600 dark:text-neutral-300">
            {lead.segment}
          </span>
          
          <div className="flex items-center gap-0.5">
            {[1, 2, 3].map((starIdx) => (
              <Star 
                key={starIdx} 
                className={`w-2.5 h-2.5 ${starIdx <= lead.rating ? 'fill-amber-400 text-amber-400' : 'text-neutral-200 dark:text-neutral-700'}`} 
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
