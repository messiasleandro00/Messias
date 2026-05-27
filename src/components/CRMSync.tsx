import React, { useState } from 'react';
import { CRMSyncConfig, Lead } from '../types';
import { 
  CloudLightning, 
  RefreshCw, 
  Settings, 
  CheckCircle2, 
  Radio, 
  Database,
  Grid,
  Info,
  Calendar
} from 'lucide-react';
import { motion } from 'motion/react';

interface CRMSyncProps {
  leads: Lead[];
}

export default function CRMSync({ leads }: CRMSyncProps) {
  const [syncConfig, setSyncConfig] = useState<CRMSyncConfig>({
    rdStation: { connected: true, lastSync: '27/05/2026, 11:20', autoSync: true },
    hubspot: { connected: false, lastSync: null, autoSync: false },
    pipefy: { connected: true, lastSync: '26/05/2026, 17:45', autoSync: false }
  });

  const [syncLog, setSyncLog] = useState<Array<{ id: string; msg: string; timestamp: string; status: 'sucesso' | 'info' }>>([
    { id: '1', msg: 'Sincronização agendada realizada com RD Station (3 leads enviados, 0 erros).', timestamp: '27/05/2026, 11:20', status: 'sucesso' },
    { id: '2', msg: 'Lead Mariana Costa sincronizado com RD Station (Estágio: Leads de Entrada).', timestamp: '27/05/2026, 08:32', status: 'sucesso' },
    { id: '3', msg: 'Autenticação bem-sucedida sob token Pipefy ERP API.', timestamp: '26/05/2026, 17:45', status: 'info' }
  ]);

  const [syncingTool, setSyncingTool] = useState<string | null>(null);

  const handleManualSync = (tool: 'rdStation' | 'hubspot' | 'pipefy') => {
    setSyncingTool(tool);
    
    setTimeout(() => {
      // update state
      setSyncConfig(prev => ({
        ...prev,
        [tool]: {
          ...prev[tool],
          lastSync: new Date().toLocaleDateString('pt-BR') + ', ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
        }
      }));

      // add log
      const affectedLeads = leads.length;
      const toolLabel = tool === 'rdStation' ? 'RD Station' : tool === 'hubspot' ? 'HubSpot CRM' : 'Pipefy ERP';
      
      const newLogVal = {
        id: String(Date.now()),
        msg: `Sincronização manual executada com sucesso para ${toolLabel}. ${affectedLeads} leads mapeados e atualizados.`,
        timestamp: new Date().toLocaleDateString('pt-BR') + ', ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        status: 'sucesso' as const
      };

      setSyncLog(prev => [newLogVal, ...prev]);
      setSyncingTool(null);
    }, 1800);
  };

  const toggleConnection = (tool: 'rdStation' | 'hubspot' | 'pipefy') => {
    setSyncConfig(prev => ({
      ...prev,
      [tool]: {
        ...prev[tool],
        connected: !prev[tool].connected
      }
    }));
  };

  const toggleAuto = (tool: 'rdStation' | 'hubspot' | 'pipefy') => {
    setSyncConfig(prev => ({
      ...prev,
      [tool]: {
        ...prev[tool],
        autoSync: !prev[tool].autoSync
      }
    }));
  };

  return (
    <div className="space-y-6" id="sync-panel">
      
      {/* Intro section */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 shadow-xs space-y-2">
        <h2 className="text-lg font-bold text-neutral-950 dark:text-neutral-50 flex items-center gap-2">
          <CloudLightning className="w-5.5 h-5.5 text-teal-500 animate-pulse" /> Integração e Sincronização Externa (CRM Bridge)
        </h2>
        <p className="text-xs text-neutral-500 dark:text-neutral-400 leading-relaxed max-w-3xl">
          Sincronize contatos recolhidos no WhatsApp e no Instagram automaticamente com outras ferramentas de vendas que sua diretoria comercial já utiliza. Evite double-input e mantenha as planilhas atualizadas estruturadamente.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Core Integration Platforms columns (Col-span 2) */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* RD Station */}
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-md border border-indigo-100 dark:border-indigo-900/30 font-sans">
                  RD
                </div>
                <div>
                  <h3 className="font-bold text-sm text-neutral-900 dark:text-neutral-55">RD Station Integrator</h3>
                  <p className="text-3xs text-neutral-400 uppercase tracking-wider mt-0.5">Líder nacional de Marketing Automation</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleConnection('rdStation')}
                  className={`px-3 py-1.5 rounded-lg text-3xs font-bold uppercase transition-all cursor-pointer
                    ${syncConfig.rdStation.connected 
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-300 dark:border-emerald-800/40' 
                      : 'bg-neutral-50 text-neutral-500 border border-neutral-200 dark:bg-neutral-950 dark:text-neutral-400 dark:border-neutral-800'
                    }
                  `}
                >
                  {syncConfig.rdStation.connected ? '● Ativo' : 'Desconectado'}
                </button>
              </div>
            </div>

            {/* Config Options if connected */}
            {syncConfig.rdStation.connected && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-neutral-100 dark:border-neutral-850 text-2xs md:text-xs">
                <div className="flex items-center justify-between p-3 bg-neutral-50 dark:bg-neutral-950/50 rounded-xl border border-neutral-100 dark:border-neutral-850">
                  <span className="text-neutral-600 dark:text-neutral-350 font-semibold">Sincronização em Tempo Real</span>
                  <button
                    onClick={() => toggleAuto('rdStation')}
                    className="px-2 py-0.5 border rounded-sm text-3xs font-extrabold"
                  >
                    {syncConfig.rdStation.autoSync ? 'ATIVADO' : 'DESATIVADO'}
                  </button>
                </div>

                <div className="flex items-center justify-between p-3 bg-neutral-50 dark:bg-neutral-950/50 rounded-xl border border-neutral-100 dark:border-neutral-850">
                  <span className="text-neutral-600 dark:text-neutral-350 text-3xs truncate">Último disparo: {syncConfig.rdStation.lastSync || 'Nunca'}</span>
                  <button
                    onClick={() => handleManualSync('rdStation')}
                    disabled={syncingTool === 'rdStation'}
                    className="px-2 py-0.5 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 rounded-sm text-3xs font-bold cursor-pointer"
                  >
                    {syncingTool === 'rdStation' ? 'Sincronizando...' : 'Enviar Agora 🔄'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* HubSpot */}
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-950 text-orange-600 dark:text-orange-400 flex items-center justify-center font-bold text-md border border-orange-100 dark:border-orange-900/30 font-sans">
                  HS
                </div>
                <div>
                  <h3 className="font-bold text-sm text-neutral-900 dark:text-neutral-55">HubSpot CRM</h3>
                  <p className="text-3xs text-neutral-400 uppercase tracking-wider mt-0.5">Sistemas e banco de dados internacional ERP</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleConnection('hubspot')}
                  className={`px-3 py-1.5 rounded-lg text-3xs font-bold uppercase transition-all cursor-pointer
                    ${syncConfig.hubspot.connected 
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-300' 
                      : 'bg-neutral-55 text-neutral-500 border border-neutral-200 dark:bg-neutral-950 dark:text-neutral-400 dark:border-neutral-800'
                    }
                  `}
                >
                  {syncConfig.hubspot.connected ? '● Ativo' : 'Desconectado'}
                </button>
              </div>
            </div>

            {/* Config Options if connected */}
            {syncConfig.hubspot.connected && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-neutral-100 dark:border-neutral-850 text-2xs md:text-xs">
                <div className="flex items-center justify-between p-3 bg-neutral-50 dark:bg-neutral-950/50 rounded-xl border border-neutral-100 dark:border-neutral-850">
                  <span className="text-neutral-600 dark:text-neutral-350 font-semibold">Sincronização em Tempo Real</span>
                  <button
                    onClick={() => toggleAuto('hubspot')}
                    className="px-2 py-0.5 border rounded-sm text-3xs font-extrabold"
                  >
                    {syncConfig.hubspot.autoSync ? 'ATIVADO' : 'DESATIVADO'}
                  </button>
                </div>

                <div className="flex items-center justify-between p-3 bg-neutral-50 dark:bg-neutral-950/50 rounded-xl border border-neutral-100 dark:border-neutral-850">
                  <span className="text-neutral-600 dark:text-neutral-350 text-3xs truncate">Último disparo: {syncConfig.hubspot.lastSync || 'Nunca'}</span>
                  <button
                    onClick={() => handleManualSync('hubspot')}
                    disabled={syncingTool === 'hubspot'}
                    className="px-2 py-0.5 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 rounded-sm text-3xs font-bold cursor-pointer"
                  >
                    {syncingTool === 'hubspot' ? 'Sincronizando...' : 'Enviar Agora 🔄'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Pipefy */}
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400 flex items-center justify-center font-bold text-md border border-purple-100 dark:border-purple-900/30 font-sans">
                  PP
                </div>
                <div>
                  <h3 className="font-bold text-sm text-neutral-900 dark:text-neutral-55">Pipefy Boards</h3>
                  <p className="text-3xs text-neutral-400 uppercase tracking-wider mt-0.5">Fluxos de processos no modelo Kanban visual</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleConnection('pipefy')}
                  className={`px-3 py-1.5 rounded-lg text-3xs font-bold uppercase transition-all cursor-pointer
                    ${syncConfig.pipefy.connected 
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-300' 
                      : 'bg-neutral-55 text-neutral-500 border border-neutral-200 dark:bg-neutral-950 dark:text-neutral-400'
                    }
                  `}
                >
                  {syncConfig.pipefy.connected ? '● Ativo' : 'Desconectado'}
                </button>
              </div>
            </div>

            {/* Config Options if connected */}
            {syncConfig.pipefy.connected && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-neutral-100 dark:border-neutral-850 text-xs">
                <div className="flex items-center justify-between p-3 bg-neutral-50 dark:bg-neutral-950/50 rounded-xl border border-neutral-100 dark:border-neutral-850">
                  <span className="text-neutral-600 dark:text-neutral-350 font-semibold text-2xs">Sincronização em Tempo Real</span>
                  <button
                    onClick={() => toggleAuto('pipefy')}
                    className="px-2 py-0.5 border rounded-sm text-3xs font-extrabold"
                  >
                    {syncConfig.pipefy.autoSync ? 'ATIVADO' : 'DESATIVADO'}
                  </button>
                </div>

                <div className="flex items-center justify-between p-3 bg-neutral-50 dark:bg-neutral-950/50 rounded-xl border border-neutral-100 dark:border-neutral-850 text-xs">
                  <span className="text-neutral-600 dark:text-neutral-350 text-3xs truncate">Último disparo: {syncConfig.pipefy.lastSync || 'Nunca'}</span>
                  <button
                    onClick={() => handleManualSync('pipefy')}
                    disabled={syncingTool === 'pipefy'}
                    className="px-2 py-0.5 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 rounded-sm text-3xs font-bold cursor-pointer"
                  >
                    {syncingTool === 'pipefy' ? 'Sincronizando...' : 'Enviar Agora 🔄'}
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>

        {/* Sync logs timeline side-bar */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Database className="w-5 h-5 text-indigo-500" />
              <h3 className="font-bold text-neutral-950 dark:text-neutral-50 text-sm">Registro de Sincronizações</h3>
            </div>
            
            <div className="space-y-4 overflow-y-auto max-h-[340px] pr-1">
              {syncLog.map(log => (
                <div key={log.id} className="border-l-2 border-dashed border-teal-500/30 pl-3.5 pb-2 relative">
                  <span className="absolute -left-1.5 top-0 w-2.5 h-2.5 bg-teal-500 rounded-full"></span>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] px-1 bg-teal-100 dark:bg-teal-950/45 text-teal-800 dark:text-teal-400 rounded-xs font-bold uppercase tracking-wider scale-90 origin-left">
                      {log.status}
                    </span>
                    <span className="text-[9px] font-mono text-neutral-400">{log.timestamp}</span>
                  </div>
                  
                  <p className="text-[10.5px] text-neutral-600 dark:text-neutral-400 mt-1 leading-normal font-sans">
                    {log.msg}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 bg-neutral-50 dark:bg-neutral-800/20 rounded-2xl border border-neutral-100 dark:border-neutral-800 text-3xs text-neutral-500 mt-6 leading-relaxed flex gap-1.5">
            <Info className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Nossos logs registram tokens OAuth de forma criptografada ponta-a-ponta para assegurar que seus leads estejam com privacidade de dados protegidas pela LGPD.</span>
          </div>
        </div>

      </div>

    </div>
  );
}
