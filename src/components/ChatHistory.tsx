import React, { useState, useRef, useEffect } from 'react';
import { Lead, Message, AutomationRule } from '../types';
import { 
  Send, 
  Instagram, 
  MessageSquare, 
  CheckCheck, 
  User, 
  Clock, 
  Lightbulb, 
  Smartphone, 
  Bot, 
  Paperclip,
  Smile
} from 'lucide-react';
import { motion } from 'motion/react';

interface ChatHistoryProps {
  lead: Lead | null;
  automationRules: AutomationRule[];
  onSendMessage: (leadId: string, newMessage: Message) => void;
  onIncrementRuleTrigger: (ruleId: string) => void;
}

export const QUICK_SHORTCUTS = [
  'Olá! Seja muito bem-vindo! Como podemos ajudar?',
  'O nosso plano premium custa apenas R$ 199 mensais.',
  'Posso enviar nosso catálogo completo via WhatsApp?',
  'Aguarde um momento por favor, estou buscando seu contrato.'
];

export default function ChatHistory({ 
  lead, 
  automationRules, 
  onSendMessage,
  onIncrementRuleTrigger
}: ChatHistoryProps) {
  const [typedText, setTypedText] = useState('');
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll chats to bottom automatically on open or update
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [lead?.conversation]);

  if (!lead) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl min-h-[460px]">
        <div className="w-16 h-16 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-400 mb-4 animate-pulse">
          <MessageSquare className="w-8 h-8" />
        </div>
        <h3 className="text-md font-bold text-neutral-950 dark:text-neutral-100">Selecione uma Conversa</h3>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1 max-w-xs">
          Aqui você poderá visualizar o histórico de chats do WhatsApp Business ou Instagram Direct, disparar automações e simular respostas ativas de clientes.
        </p>
      </div>
    );
  }

  const handleSend = () => {
    if (!typedText.trim()) return;

    // 1. Send User message
    const userMsg: Message = {
      id: `msg_user_${Date.now()}`,
      text: typedText,
      sender: 'user',
      timestamp: new Date().toISOString(),
      platform: lead.source === 'instagram' ? 'instagram' : 'whatsapp',
      read: true
    };

    onSendMessage(lead.id, userMsg);
    const textToCheck = typedText.toLowerCase();
    setTypedText('');

    // 2. Scan active keyword-trigger automation rules
    const matchedRule = automationRules.find(rule => 
      rule.active && 
      rule.triggerEvent === 'on_keyword_match' && 
      rule.keyword && 
      textToCheck.includes(rule.keyword.toLowerCase())
    );

    if (matchedRule) {
      // Trigger a bot reply simulation after a little delay
      setTyping(true);
      setTimeout(() => {
        const botMsg: Message = {
          id: `msg_bot_${Date.now()}`,
          text: `[🤖 Automação Automatizada: ${matchedRule.name}]\n\n${matchedRule.actionContent}`,
          sender: 'bot',
          timestamp: new Date().toISOString(),
          platform: lead.source === 'instagram' ? 'instagram' : 'whatsapp',
          read: true
        };
        onSendMessage(lead.id, botMsg);
        onIncrementRuleTrigger(matchedRule.id);
        setTyping(false);
      }, 1500);
    }
  };

  const handleQuickReply = (text: string) => {
    setTypedText(text);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  // Simulate an immediate lead reply to trigger flows (handy testing tool)
  const handleSimulateIncomingLeadMsg = () => {
    const questions = [
      "Qual o prazo de entrega se eu fechar hoje?",
      "Tem cupom para primeira compra?",
      "Quais sãos as formas de pagamento?",
      "Ok, vou querer fechar o plano anual completo hoje de tarde!"
    ];
    const chosenText = questions[Math.floor(Math.random() * questions.length)];

    const incoming: Message = {
      id: `msg_sim_${Date.now()}`,
      text: chosenText,
      sender: 'lead',
      timestamp: new Date().toISOString(),
      platform: lead.source === 'instagram' ? 'instagram' : 'whatsapp',
      read: false
    };

    onSendMessage(lead.id, incoming);

    // Also scan rules for incoming
    const matchedKeyword = automationRules.find(rule => 
      rule.active && 
      rule.triggerEvent === 'on_keyword_match' && 
      rule.keyword && 
      chosenText.toLowerCase().includes(rule.keyword.toLowerCase())
    );

    if (matchedKeyword) {
      setTyping(true);
      setTimeout(() => {
        const botMsg: Message = {
          id: `msg_bot_${Date.now()}`,
          text: `[🤖 Automação Automatizada: ${matchedKeyword.name}]\n\n${matchedKeyword.actionContent}`,
          sender: 'bot',
          timestamp: new Date().toISOString(),
          platform: lead.source === 'instagram' ? 'instagram' : 'whatsapp',
          read: true
        };
        onSendMessage(lead.id, botMsg);
        onIncrementRuleTrigger(matchedKeyword.id);
        setTyping(false);
      }, 1800);
    }
  };

  return (
    <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl flex flex-col h-full shadow-xs min-h-[500px]" id="chat-frame-panel">
      
      {/* Platform Channel Info Top banner */}
      <div className="p-4 border-b border-neutral-100 dark:border-neutral-850 flex items-center justify-between bg-neutral-50/60 dark:bg-neutral-950/20 select-none">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center text-neutral-850 dark:text-neutral-200">
            {lead.source === 'instagram' ? (
              <Instagram className="w-5 h-5 text-pink-600 dark:text-pink-400" />
            ) : (
              <MessageSquare className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            )}
          </div>
          <div>
            <span className="text-xs font-bold leading-none text-neutral-900 dark:text-neutral-50 block">Mural de Conversas</span>
            <span className="text-3xs font-semibold text-neutral-400 block uppercase mt-0.5"> Canal Ativo: {lead.source === 'instagram' ? 'Instagram Direct' : 'WhatsApp Client'} • {lead.handle}</span>
          </div>
        </div>

        {/* Action simulators */}
        <button
          onClick={handleSimulateIncomingLeadMsg}
          className="px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white hover:bg-neutral-50 dark:bg-neutral-950 dark:hover:bg-neutral-800 text-3xs font-bold text-neutral-600 dark:text-neutral-300 transition-colors cursor-pointer active:scale-97 select-none"
        >
          Simular Mensagem do Lead 💬
        </button>
      </div>

      {/* Actual Chat Timeline */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-neutral-50/30 dark:bg-neutral-950/20 max-h-[420px] xl:max-h-none min-h-[300px]">
        {lead.conversation && lead.conversation.length > 0 ? (
          lead.conversation.map((msg, index) => {
            const isMe = msg.sender === 'user';
            const isBot = msg.sender === 'bot';
            const isSystem = msg.sender === 'system';

            if (isSystem) {
              return (
                <div key={msg.id || index} className="flex justify-center my-1 select-none">
                  <span className="text-[10px] bg-neutral-200/50 dark:bg-neutral-800 px-3 py-1 rounded-full text-neutral-500 font-semibold tracking-wide flex items-center gap-1.5 border border-neutral-250 dark:border-neutral-750">
                    <Clock className="w-3.5 h-3.5" />
                    {msg.text}
                  </span>
                </div>
              );
            }

            return (
              <div
                key={msg.id || index}
                className={`flex gap-2 ${isMe || isBot ? 'justify-end' : 'justify-start'}`}
              >
                {/* Left side Avatar fallback */}
                {!(isMe || isBot) && (
                  <img
                    src={lead.avatar}
                    alt=""
                    className="w-7 h-7 rounded-full object-cover mt-1 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                )}

                <div className="max-w-[85%] sm:max-w-[70%] space-y-1">
                  <div
                    className={`rounded-2xl px-4 py-2.5 text-xs shadow-3xs leading-relaxed font-sans
                      ${isMe 
                        ? 'bg-linear-to-b from-indigo-600 to-indigo-700 text-white rounded-tr-xs' 
                        : isBot 
                          ? 'bg-purple-100 dark:bg-purple-950/40 text-purple-950 dark:text-purple-300 rounded-tr-xs border border-purple-200 dark:border-purple-500/20 font-medium' 
                          : 'bg-white dark:bg-neutral-900 border border-neutral-200/60 dark:border-white/5 text-neutral-850 dark:text-neutral-150 rounded-tl-xs'
                      }
                    `}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>
                    
                    {/* Foot timestamp */}
                    <div className="flex items-center justify-end gap-1 mt-1 text-[8px] opacity-70">
                      <span>{new Date(msg.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span>
                      {(isMe || isBot) && <CheckCheck className="w-3.5 h-3.5 text-indigo-400 dark:text-indigo-400" />}
                    </div>
                  </div>

                  {/* Sender title */}
                  <div className="text-[9px] font-semibold text-neutral-400 px-1">
                    {isMe ? 'Atendente CRM' : isBot ? 'Robô de Automação' : lead.name}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-center text-neutral-400 py-12">
            <span>Comece enviando uma mensagem.</span>
          </div>
        )}

        {/* Simulated Typings */}
        {typing && (
          <div className="flex justify-start gap-2">
            <img src={lead.avatar} alt="" className="w-7 h-7 rounded-full object-cover shrink-0" referrerPolicy="no-referrer" />
            <div className="bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-750 rounded-2xl p-3 text-xs flex items-center gap-1.5 text-neutral-500">
              <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce delay-100"></span>
              <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce delay-200"></span>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Suggested Quick Replies / Shortcuts drawer */}
      <div className="p-3 border-t border-b border-neutral-100 dark:border-neutral-850/60 flex items-center gap-2 overflow-x-auto select-none no-scrollbar">
        <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
        <span className="text-[10px] font-bold text-neutral-400 shrink-0 uppercase">Respostas Rápidas:</span>
        <div className="flex items-center gap-1.5">
          {QUICK_SHORTCUTS.map((shortcut, idx) => (
            <button
              key={idx}
              onClick={() => handleQuickReply(shortcut)}
              className="px-2.5 py-1 text-3xs border border-neutral-200 dark:border-neutral-800 bg-white hover:bg-neutral-50 dark:bg-neutral-900 dark:hover:bg-neutral-800/80 rounded-full font-semibold text-neutral-600 dark:text-neutral-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {shortcut.slice(0, 32)}...
            </button>
          ))}
        </div>
      </div>

      {/* Message Typing Form Controls */}
      <div className="p-3 bg-neutral-900/10 dark:bg-neutral-950/45 rounded-b-2xl flex items-center gap-2 border-t border-neutral-150 dark:border-white/5">
        <button className="p-2 hover:bg-neutral-100 dark:hover:bg-white/5 text-neutral-400 rounded-lg transition-colors cursor-pointer">
          <Paperclip className="w-4 h-4" />
        </button>

        <input
          type="text"
          value={typedText}
          onChange={(e) => setTypedText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`Digite a resposta para enviar via ${lead.source === 'instagram' ? 'Instagram Direct' : 'WhatsApp'}...`}
          className="flex-1 bg-neutral-50 dark:bg-neutral-950 border border-neutral-250 dark:border-white/5 text-xs px-4 py-2.5 rounded-xl text-neutral-800 dark:text-neutral-100 focus:outline-hidden focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
        />

        <button className="p-2 hover:bg-neutral-100 dark:hover:bg-white/5 text-neutral-400 rounded-lg transition-colors cursor-pointer">
          <Smile className="w-4 h-4" />
        </button>

        <button
          onClick={handleSend}
          className="p-2.5 bg-indigo-600 text-white dark:bg-indigo-600 dark:text-white hover:bg-indigo-500 rounded-xl transition-all shadow-md shadow-indigo-600/15 flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
}
