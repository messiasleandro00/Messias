import React, { useState, useEffect } from 'react';
import { 
  CloudLightning, 
  Link, 
  Copy, 
  CheckCircle2, 
  Terminal, 
  RefreshCw, 
  Play, 
  HelpCircle, 
  Smartphone, 
  Instagram, 
  Send, 
  Check, 
  AlertCircle, 
  Trash2,
  Lock,
  MessageSquare,
  Sparkles
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface APIConnectionProps {
  onWebhookTriggered?: () => void;
  paletteOption: string;
}

interface WebhookLog {
  id: string;
  timestamp: string;
  platform: 'whatsapp' | 'instagram';
  phoneOrHandle: string;
  message: string;
  payload: any;
  status: 'processado' | 'erro';
  details?: string;
}

export default function APIConnection({ onWebhookTriggered, paletteOption }: APIConnectionProps) {
  const [webhookUrl, setWebhookUrl] = useState('');
  const [authToken, setAuthToken] = useState('crm_live_tok_9fcbe890fe9e5b22563a');
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedToken, setCopiedToken] = useState(false);
  const [logs, setLogs] = useState<WebhookLog[]>([]);
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  // Simulation form states
  const [simPlatform, setSimPlatform] = useState<'whatsapp' | 'instagram'>('whatsapp');
  const [simName, setSimName] = useState('Carlos Eduardo Silveira');
  const [simPhone, setSimPhone] = useState('+55 (11) 98112-2334');
  const [simMessage, setSimMessage] = useState('Olá! Gostaria de saber os valores do plano comercial.');
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationResult, setSimulationResult] = useState<{ status: string; leadId?: string; botReply?: string | null } | null>(null);

  // Active guide tab
  const [activeGuide, setActiveGuide] = useState<'whatsapp' | 'instagram'>('whatsapp');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setWebhookUrl(`${window.location.origin}/api/v1/webhook`);
    }
    fetchLogs();
    
    // Poll logs and updates every 4 seconds
    const interval = setInterval(fetchLogs, 4000);
    return () => clearInterval(interval);
  }, []);

  const fetchLogs = async () => {
    try {
      setIsLoadingLogs(true);
      const res = await fetch('/api/v1/webhooks/logs');
      if (res.ok) {
        const data = await res.json();
        setLogs(data.logs || []);
      }
    } catch (err) {
      console.error('Erro ao buscar logs de webhook do servidor:', err);
    } finally {
      setIsLoadingLogs(false);
    }
  };

  const copyToClipboard = (text: string, type: 'url' | 'token') => {
    navigator.clipboard.writeText(text);
    if (type === 'url') {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } else {
      setCopiedToken(true);
      setTimeout(() => setCopiedToken(false), 2000);
    }
  };

  const clearLogs = async () => {
    try {
      const res = await fetch('/api/v1/webhooks/logs/clear', { method: 'POST' });
      if (res.ok) {
        setLogs([]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const executeSimulation = async () => {
    setIsSimulating(true);
    setSimulationResult(null);

    // Prepare payload
    const payload = {
      platform: simPlatform,
      name: simName,
      phoneOrHandle: simPlatform === 'whatsapp' ? simPhone : (simPhone.startsWith('@') ? simPhone : '@' + simPhone.toLowerCase().replace(/\s/g, '_')),
      message: simMessage,
      token: authToken
    };

    try {
      const res = await fetch('/api/v1/webhook', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        setSimulationResult({
          status: 'success',
          leadId: data.leadId,
          botReply: data.botReplyMessage
        });
        
        // Refresh logs immediately
        fetchLogs();
        
        // Notify parent to fetch new leads State
        if (onWebhookTriggered) {
          onWebhookTriggered();
        }
      } else {
        const errorData = await res.json();
        setSimulationResult({
          status: 'error',
          botReply: errorData.error || 'Erro ao processar mensagem webhook.'
        });
      }
    } catch (err: any) {
      setSimulationResult({
        status: 'error',
        botReply: err.message || 'Falha de requisição local.'
      });
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div className="space-y-6" id="api-integration-panel">
      
      {/* Intro Header */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 shadow-xs space-y-2">
        <div className="flex items-center gap-2.5">
          <div className={`p-2 rounded-xl text-white ${paletteOption === 'red-metallic' ? 'bg-red-600' : 'bg-indigo-600'}`}>
            <CloudLightning className="w-5.5 h-5.5 text-white animate-pulse" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-neutral-950 dark:text-neutral-50 flex items-center gap-2">
              Integração Automática e APIs Reais
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
              Conecte o Instagram Direct e seu WhatsApp oficial ou gateways (Z-API, Evolution API, ManyChat) diretamente a este CRM de modo 100% funcional.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: API URLs & Webhook Simulator (col-span 7) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* API URL Config Card */}
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-extrabold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
              <Link className="w-4 h-4 text-neutral-500" /> Endereços do Seu Webhook Real
            </h3>
            
            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-normal">
              Copie o endereço abaixo e cole nas configurações de Webhooks do seu portal de desenvolvedor Meta, Evolution API ou Z-API. O servidor do CRM interceptará mensagens e criará os leads de forma automatizada.
            </p>

            <div className="space-y-3 pt-2">
              {/* URL field */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold text-neutral-400">Webhook URL (Recebe POST)</label>
                <div className="flex gap-2">
                  <div className="flex-1 bg-neutral-50 dark:bg-neutral-950 px-3 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 font-mono text-[10px] break-all select-all flex items-center text-neutral-700 dark:text-neutral-300">
                    {webhookUrl || 'Carregando endpoint de hospedagem...'}
                  </div>
                  <button
                    onClick={() => copyToClipboard(webhookUrl, 'url')}
                    disabled={!webhookUrl}
                    className="p-2.5 bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-white rounded-xl transition duration-150 cursor-pointer flex items-center justify-center shrink-0 w-11 h-11"
                  >
                    {copiedUrl ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Tok field */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold text-neutral-400 flex items-center gap-1">
                  <Lock className="w-3 h-3" /> Token de Autenticação de Seguros (Header/Body Auth Token)
                </label>
                <div className="flex gap-2">
                  <div className="flex-1 bg-neutral-50 dark:bg-neutral-950 px-3 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800 font-mono text-[10px] select-all flex items-center text-neutral-700 dark:text-neutral-300">
                    {authToken}
                  </div>
                  <button
                    onClick={() => copyToClipboard(authToken, 'token')}
                    className="p-2.5 bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-white rounded-xl transition duration-150 cursor-pointer flex items-center justify-center shrink-0 w-11 h-11"
                  >
                    {copiedToken ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Webhook Simulator */}
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
                <Play className="w-4 h-4 text-emerald-500 animate-pulse" /> Simulador Live de Disparos de API
              </h3>
              <span className="text-[9px] bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-400 px-2 py-0.5 rounded-lg font-bold">100% FUNCIONAL</span>
            </div>

            <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-normal">
              Não precisa esperar contratar o WhatsApp para testar! Finja que um cliente real enviou uma mensagem no seu celular ou comentou no Instagram e envie um disparo simulado para ver o CRM criando o lead em tempo real!
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {/* Platform selection slider */}
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-[10px] uppercase font-bold text-neutral-400">Canal Comercial</label>
                <div className="flex rounded-xl bg-neutral-100 dark:bg-neutral-950 p-1 border border-neutral-200 dark:border-neutral-800">
                  <button
                    type="button"
                    onClick={() => {
                      setSimPlatform('whatsapp');
                      setSimPhone('+55 (11) 98112-2334');
                      if (simName === 'Amanda Carvalho de Souza') setSimName('Carlos Eduardo Silveira');
                    }}
                    className={`flex-1 py-1.5 rounded-lg text-3xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer
                      ${simPlatform === 'whatsapp' 
                        ? 'bg-white dark:bg-neutral-850 text-neutral-950 dark:text-neutral-50 shadow-xs' 
                        : 'text-neutral-400 dark:text-neutral-500 hover:text-neutral-600'
                      }
                    `}
                  >
                    <Smartphone className="w-3.5 h-3.5" /> WHATSAPP APIS
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSimPlatform('instagram');
                      setSimPhone('@lucas_martins_95');
                      if (simName === 'Carlos Eduardo Silveira') setSimName('Amanda Carvalho de Souza');
                    }}
                    className={`flex-1 py-1.5 rounded-lg text-3xs font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer
                      ${simPlatform === 'instagram' 
                        ? 'bg-white dark:bg-neutral-850 text-neutral-950 dark:text-neutral-50 shadow-xs' 
                        : 'text-neutral-400 dark:text-neutral-500 hover:text-neutral-600'
                      }
                    `}
                  >
                    <Instagram className="w-3.5 h-3.5" /> INSTAGRAM DIRECT
                  </button>
                </div>
              </div>

              {/* Name field */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold text-neutral-400">Nome do Lead Simulador</label>
                <input
                  type="text"
                  value={simName}
                  onChange={(e) => setSimName(e.target.value)}
                  placeholder="Ex: Amanda Carvalho"
                  className="w-full text-xs px-3.5 py-2 rounded-xl border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-800 dark:text-neutral-200 focus:outline-hidden"
                />
              </div>

              {/* Phone or Handle field */}
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold text-neutral-400">
                  {simPlatform === 'whatsapp' ? 'Número WhatsApp' : 'Instagram Arroba'}
                </label>
                <input
                  type="text"
                  value={simPhone}
                  onChange={(e) => setSimPhone(e.target.value)}
                  placeholder={simPlatform === 'whatsapp' ? '+55 (11) 99999-8888' : '@carla_modas'}
                  className="w-full text-xs px-3.5 py-2 rounded-xl border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-800 dark:text-neutral-200 focus:outline-hidden"
                />
              </div>

              {/* Message text field */}
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-[10px] uppercase font-bold text-neutral-400">Texto Contido na Mensagem</label>
                <textarea
                  value={simMessage}
                  onChange={(e) => setSimMessage(e.target.value)}
                  placeholder="Ex: Oi, vi seu anúncio, me manda os preços por favor!"
                  rows={2}
                  className="w-full text-xs px-3.5 py-2 rounded-xl border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-800 dark:text-neutral-200 focus:outline-hidden resize-none"
                />
                <span className="text-[9px] text-neutral-450 dark:text-neutral-500 font-semibold flex items-center gap-1 mt-0.5">
                  <Sparkles className="w-3 h-3 text-amber-500 shrink-0" /> Dica: Se usar a palavra <strong className="text-neutral-700 dark:text-neutral-300">"valores"</strong>, você simulará um bot automático respondendo!
                </span>
              </div>
            </div>

            {/* Simulated actions buttons */}
            <div className="pt-2 border-t border-neutral-100 dark:border-neutral-850 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={executeSimulation}
                disabled={isSimulating || !simPhone || !simMessage}
                className={`flex-1 py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all text-white max-w-xs cursor-pointer shadow-sm
                  ${paletteOption === 'red-metallic' 
                    ? 'bg-red-600 hover:bg-red-650 disabled:bg-neutral-350 dark:disabled:bg-neutral-800' 
                    : 'bg-indigo-600 hover:bg-indigo-650 disabled:bg-neutral-350 dark:disabled:bg-neutral-800'
                  }
                `}
              >
                {isSimulating ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Processando...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" /> Disparar Webhook Simulado Real ⚡
                  </>
                )}
              </button>

              <div className="text-right">
                <span className="text-[10px] text-neutral-400 font-semibold block uppercase">Destino local</span>
                <span className="text-[10px] font-mono text-neutral-500 dark:text-neutral-400 block font-bold">POST /api/v1/webhook</span>
              </div>
            </div>

            {/* Stimulation reports feedbacks */}
            <AnimatePresence>
              {simulationResult && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className={`p-4 rounded-2xl border text-xs leading-normal font-sans
                    ${simulationResult.status === 'success' 
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950/20 dark:border-emerald-900/30 dark:text-emerald-300' 
                      : 'bg-rose-50 border-rose-200 text-rose-900 dark:bg-rose-950/20 dark:border-rose-900/30 dark:text-rose-300'
                    }
                  `}
                >
                  {simulationResult.status === 'success' ? (
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 font-bold">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        Sucesso! Webhook Processado Corretamente (HTTP 200 OK)
                      </div>
                      <p className="text-[11px] opacity-90 pl-5 leading-normal">
                        O lead <strong className="font-extrabold">{simName}</strong> foi inserido/atualizado na base do servidor. Você pode vê-lo imediatamente na aba <strong className="font-extrabold">"Gestão de Leads"</strong> ou responder as mensagens na <strong className="font-extrabold">"Central de Chats"</strong>!
                      </p>
                      {simulationResult.botReply && (
                        <div className="mt-2 p-2 bg-white dark:bg-neutral-900 rounded-lg border border-emerald-150 dark:border-emerald-950/30 text-3xs font-sans text-neutral-600 dark:text-neutral-400 space-y-1">
                          <span className="font-extrabold uppercase text-emerald-600 dark:text-emerald-400 tracking-wide block">🤖 Automação de Inteligência Ativa:</span>
                          <p className="italic">"{simulationResult.botReply}"</p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-start gap-1.5 font-bold">
                      <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                      <div>
                        Falha no Processamento (HTTP Erro)
                        <p className="font-mono text-3xs font-normal mt-1 opacity-90">{simulationResult.botReply}</p>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>

        {/* Right Column: Console Terminal / Webhook incoming payload logs & Setup tutorials (col-span 5) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Real-time Webhook Console terminal */}
          <div className="bg-neutral-950 text-neutral-300 border border-neutral-800 rounded-3xl p-4 shadow-sm space-y-3 font-mono">
            <div className="flex items-center justify-between border-b border-neutral-900 pb-2.5">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-teal-400" />
                <span className="text-3xs font-bold text-neutral-200 tracking-wider">CONSOLE DE WEBHOOKS (LIVE)</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={fetchLogs}
                  disabled={isLoadingLogs}
                  className="p-1 text-neutral-500 hover:text-neutral-300 cursor-pointer disabled:opacity-50"
                  title="Recarregar logs"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingLogs ? 'animate-spin text-teal-400' : ''}`} />
                </button>
                <button
                  onClick={clearLogs}
                  disabled={logs.length === 0}
                  className="p-1 text-neutral-500 hover:text-red-400 cursor-pointer disabled:opacity-30"
                  title="Limpar logs"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Scroll lists logs */}
            <div className="h-[210px] overflow-y-auto space-y-2 pr-1 no-scrollbar text-[10px] leading-relaxed">
              {logs.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-neutral-600 space-y-1 py-10">
                  <Terminal className="w-8 h-8 text-neutral-850" />
                  <span className="text-[10px] font-bold">Nenhum payload ativo no console</span>
                  <span className="text-3xs scale-90">Simule um disparo acima ou envie um JSON real para ouvir os disparos.</span>
                </div>
              ) : (
                logs.map(log => {
                  const isExpanded = expandedLogId === log.id;
                  return (
                    <div 
                      key={log.id} 
                      className={`p-2 rounded-lg border transition-colors cursor-pointer
                        ${log.status === 'processado' 
                          ? 'bg-neutral-900/50 border-neutral-900 hover:bg-neutral-900/80 text-neutral-300' 
                          : 'bg-red-950/20 border-red-950 text-red-350'
                        }
                      `}
                      onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                    >
                      <div className="flex items-center justify-between text-3xs">
                        <span className="font-bold flex items-center gap-1 select-none">
                          <span className={`w-1.5 h-1.5 rounded-full ${log.status === 'processado' ? 'bg-emerald-500' : 'bg-red-500 animate-pulse'}`}></span>
                          POST {log.status === 'processado' ? '200 OK' : '400 ERR'}
                        </span>
                        <span className="text-neutral-600 text-3xs scale-90">{new Date(log.timestamp).toLocaleTimeString('pt-BR')}</span>
                      </div>

                      <div className="mt-1 text-[10.5px] font-sans flex items-center justify-between">
                        <span className="truncate pr-1">
                          <strong className="text-neutral-400 font-bold">[{log.platform.toUpperCase()}]</strong> {log.phoneOrHandle}
                        </span>
                        <span className="text-neutral-500 text-3xs text-right scale-90 shrink-0">Clique para expandir JSON</span>
                      </div>
                      
                      <p className="text-neutral-450 dark:text-neutral-450 text-3xs mt-1 truncate pl-1 font-sans italic">
                        "{log.message}"
                      </p>

                      {isExpanded && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="mt-2.5 pt-2.5 border-t border-neutral-850/60 font-mono text-3xs text-emerald-400 overflow-x-auto p-1 bg-black/40 rounded-md select-text"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span className="text-neutral-500 uppercase tracking-wide block mb-1 font-sans text-4xs font-bold font-sans">CORPO DA REQUISIÇÃO (PAYLOAD REAL):</span>
                          <pre className="no-scrollbar leading-tight whitespace-pre">
                            {JSON.stringify(log.payload, null, 2)}
                          </pre>
                          {log.details && (
                            <div className="mt-2 text-rose-300 font-sans border-t border-rose-950/30 pt-1">
                              <strong>Erro log:</strong> {log.details}
                            </div>
                          )}
                        </motion.div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
            
            <div className="text-[9.5px] text-neutral-500 font-sans leading-relaxed border-t border-neutral-900 pt-2 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
              <span>Canal Webhook conectado na porta <strong className="text-neutral-400 font-extrabold">3000</strong> de sua hospedagem Cloud do CRM.</span>
            </div>
          </div>

          {/* Quick Setup guides */}
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-extrabold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
              <HelpCircle className="w-4.5 h-4.5 text-neutral-500" /> Manual de Integrações Rápidas
            </h3>

            {/* Selector bar */}
            <div className="flex rounded-lg bg-neutral-100 dark:bg-neutral-950 p-1 border border-neutral-200 dark:border-neutral-800">
              <button
                type="button"
                onClick={() => setActiveGuide('whatsapp')}
                className={`flex-1 py-1 rounded-lg text-4xs font-bold flex items-center justify-center gap-1 transition-all cursor-pointer
                  ${activeGuide === 'whatsapp' 
                    ? 'bg-white dark:bg-neutral-850 text-neutral-950 dark:text-neutral-50 shadow-xs' 
                    : 'text-neutral-400'
                  }
                `}
              >
                WHATSAPP CONNECT
              </button>
              <button
                type="button"
                onClick={() => setActiveGuide('instagram')}
                className={`flex-1 py-1 rounded-lg text-4xs font-bold flex items-center justify-center gap-1 transition-all cursor-pointer
                  ${activeGuide === 'instagram' 
                    ? 'bg-white dark:bg-neutral-850 text-neutral-950 dark:text-neutral-50 shadow-xs' 
                    : 'text-neutral-400'
                  }
                `}
              >
                INSTAGRAM DIRECT
              </button>
            </div>

            {/* Guides details */}
            <div className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed font-sans space-y-3">
              {activeGuide === 'whatsapp' ? (
                <div className="space-y-2 text-[11px]">
                  <p>
                    Para conectar seu <strong className="text-emerald-650 dark:text-emerald-400">WhatsApp oficial</strong> ou um disparador independente (Z-API / Evolution), siga o passo-a-passo:
                  </p>
                  <ol className="list-decimal list-inside pl-1 space-y-1.5">
                    <li>Copie a <strong className="text-neutral-700 dark:text-neutral-300">Webhook URL</strong> gerada no painel principal esquerda.</li>
                    <li>No painel da sua ferramenta de WhatsApp (Ex: Z-API / Evolution), vá em <strong className="text-neutral-700 dark:text-neutral-300">Configurações de Webhook</strong>.</li>
                    <li>Marque o evento de gatilho para <strong className="text-neutral-700 dark:text-neutral-300">"on-receive-message"</strong> ou "Mensagens Recebidas".</li>
                    <li>Adicione nossa URL e clique em "Salvar". Prontinho! O CRM agora atualiza as conversas sozinho.</li>
                  </ol>
                </div>
              ) : (
                <div className="space-y-2 text-[11px]">
                  <p>
                    Para sincronizar mensagens do <strong className="text-pink-600">Instagram Direct</strong> em tempo real diretamente na nossa Central de Chats:
                  </p>
                  <ol className="list-decimal list-inside pl-1 space-y-1.5">
                    <li>Utilize uma ponte oficial (ManyChat / Make / Zapier) ou crie um app na plataforma <strong className="text-neutral-700 dark:text-neutral-300">Meta Developers</strong>.</li>
                    <li>Nas permissões de Webhook, selecione o produto <strong className="text-neutral-700 dark:text-neutral-300">Instagram Webhooks</strong>.</li>
                    <li>Insira nossa <strong className="text-neutral-700 dark:text-neutral-300">Webhook URL</strong> de escuta. Se for ManyChat, configure uma regra "External POST" ao receber mensagens de leads.</li>
                    <li>Desta forma, todo direct recebido pelo seu arroba empresarial gera instantaneamente uma notificação no topo no seu painel administrativo.</li>
                  </ol>
                </div>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
