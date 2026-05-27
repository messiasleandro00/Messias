import React, { useState, useEffect } from 'react';
import { Lead, Message, CRMNotification, AutomationRule } from './types';
import { INITIAL_LEADS, DEFAULT_AUTOMATION_RULES } from './data';
import Dashboard from './components/Dashboard';
import LeadCard from './components/LeadCard';
import LeadDiagnosis from './components/LeadDiagnosis';
import ChatHistory from './components/ChatHistory';
import AutomationFlows from './components/AutomationFlows';
import NotificationFeed, { playNotificationChime } from './components/NotificationFeed';
import ReportExport from './components/ReportExport';
import CRMSync from './components/CRMSync';
import LeadImportModal from './components/LeadImportModal';
import LeadManualModal from './components/LeadManualModal';
import APIConnection from './components/APIConnection';
import { 
  BarChart3, 
  Users, 
  Zap, 
  Bell, 
  FileText, 
  CloudLightning, 
  Instagram, 
  MessageSquare,
  Search,
  Filter,
  Moon,
  Sun,
  Smile,
  Mail,
  Smartphone,
  Info,
  Camera,
  Upload,
  Trash2,
  CheckSquare,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // Check local time to activate automatic night mode (returns true if 6pm to 6am)
  const isNightTime = () => {
    const hour = new Date().getHours();
    return hour >= 18 || hour < 6;
  };

  // State
  const [darkMode, setDarkMode] = useState(() => {
    const isNight = isNightTime();
    // Also respect browser prefers-color-scheme setting if night mode is false
    const prefersDark = typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
    return isNight || prefersDark;
  });
  
  const [activeTab, setActiveTab] = useState<'painel' | 'leads' | 'chats' | 'automacao' | 'notificacoes' | 'relatorios' | 'integracao'>('painel');
  const [leads, setLeads] = useState<Lead[]>(INITIAL_LEADS);
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>('lead_1');
  const [automationRules, setAutomationRules] = useState(DEFAULT_AUTOMATION_RULES);
  const [notifications, setNotifications] = useState<CRMNotification[]>([
    {
      id: 'notif_init_1',
      title: 'Sistema Ativo 🚀',
      body: 'CRM de Leads e Automação inicializado com sucesso em ' + new Date().toLocaleDateString('pt-BR') + '.',
      timestamp: new Date().toISOString(),
      leadId: '',
      read: true,
      type: 'new_lead'
    }
  ]);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [activeToast, setActiveToast] = useState<CRMNotification | null>(null);
  
  const [crmName, setCrmName] = useState(() => {
    return localStorage.getItem('crmName') || 'Minha Empresa';
  });

  const [logoOption, setLogoOption] = useState(() => {
    return localStorage.getItem('crmLogoOption') || 'ai-red-mark';
  });

  const [customProfilePhoto, setCustomProfilePhoto] = useState(() => {
    return localStorage.getItem('crmCustomProfilePhoto') || '';
  });

  const [paletteOption, setPaletteOption] = useState(() => {
    return localStorage.getItem('crmPaletteOption') || 'red-metallic';
  });

  const [showLogoModal, setShowLogoModal] = useState(false);
  const [showLeadImportModal, setShowLeadImportModal] = useState(false);
  const [showLeadManualModal, setShowLeadManualModal] = useState(false);

  useEffect(() => {
    localStorage.setItem('crmCustomProfilePhoto', customProfilePhoto);
  }, [customProfilePhoto]);

  useEffect(() => {
    localStorage.setItem('crmName', crmName);
  }, [crmName]);

  useEffect(() => {
    localStorage.setItem('crmLogoOption', logoOption);
  }, [logoOption]);

  useEffect(() => {
    localStorage.setItem('crmPaletteOption', paletteOption);
  }, [paletteOption]);

  const logoOptions = [
    {
      id: 'ai-red-mark',
      name: 'Selador Premium IA',
      desc: 'Formas geométricas de luxo em vermelho, preto e branco criadas por IA',
      iconUrl: '/src/assets/images/crm_red_logo_1779894814692.png',
      isImage: true,
    },
    {
      id: 'cyber-nodes',
      name: 'Nó de Conexão Cyber',
      desc: 'Nós dinâmicos interligados em vermelho puro',
      isImage: false,
      render: (className = "w-5 h-5") => (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="5" r="3" className="stroke-red-600 fill-red-500/20" />
          <circle cx="5" cy="19" r="3" className="stroke-neutral-800 dark:stroke-white fill-neutral-800/10" />
          <circle cx="19" cy="19" r="3" className="stroke-neutral-800 dark:stroke-white fill-neutral-800/10" />
          <line x1="12" y1="8" x2="6.5" y2="16.5" className="stroke-red-500" />
          <line x1="12" y1="8" x2="17.5" y2="16.5" className="stroke-red-500" />
          <line x1="8" y1="19" x2="16" y2="19" className="stroke-neutral-300 dark:stroke-neutral-700" />
        </svg>
      )
    },
    {
      id: 'ruby-radar',
      name: 'Radar Ruby',
      desc: 'Anéis concêntricos com cursor escarlate',
      isImage: false,
      render: (className = "w-5 h-5") => (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" className="stroke-neutral-800 dark:stroke-white/30" />
          <circle cx="12" cy="12" r="6" className="stroke-red-650" />
          <circle cx="12" cy="12" r="2" className="stroke-red-500 fill-red-500" />
          <path d="M12 2v4M12 18v4M2 12h4M18 12h4" className="stroke-red-500/60" />
        </svg>
      )
    },
    {
      id: 'growth-shield',
      name: 'Escudo Escarlate',
      desc: 'Design em vetor moderno com cantos lapidados',
      isImage: false,
      render: (className = "w-5 h-5") => (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" className="stroke-red-600 fill-red-500/10" />
          <polyline points="12 8 12 16 16 12" className="stroke-neutral-800 dark:stroke-white" />
          <line x1="8" y1="12" x2="16" y2="12" className="stroke-neutral-800 dark:stroke-white" />
        </svg>
      )
    },
    {
      id: 'conversion-pulse',
      name: 'Foco de Conversão',
      desc: 'Vetor linear angular focado em metas',
      isImage: false,
      render: (className = "w-5 h-5") => (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="5 3 19 12 5 21 9 12 5 3" className="stroke-red-600 fill-red-500/20" />
          <line x1="12" y1="12" x2="19" y2="12" className="stroke-neutral-800 dark:stroke-white" />
        </svg>
      )
    }
  ];

  const currentLogo = logoOptions.find(o => o.id === logoOption) || logoOptions[0];

  const getActiveTabClasses = (tabName: 'painel' | 'leads' | 'chats' | 'notificacoes' | 'relatorios' | 'integracao') => {
    if (activeTab === tabName) {
      if (paletteOption === 'red-metallic') {
        return 'bg-red-50 text-red-600 border-red-150 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20';
      } else {
        return 'bg-indigo-50 text-indigo-600 border-indigo-150 dark:bg-indigo-500/10 dark:text-indigo-400 dark:border-indigo-500/20';
      }
    }
    return 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 border-transparent hover:bg-neutral-100 dark:hover:bg-white/5';
  };

  // Filters for Lead list
  const [leadSearchQuery, setLeadSearchQuery] = useState('');
  const [leadStatusFilter, setLeadStatusFilter] = useState<'todos' | 'novo' | 'contato' | 'negociacao' | 'ganho' | 'perdido'>('todos');

  // Synchronise state with server API
  const fetchServerState = async (silently = false) => {
    try {
      // 1. Fetch leads
      const resLeads = await fetch('/api/v1/leads');
      if (resLeads.ok) {
        const data = await resLeads.json();
        if (data.leads && Array.isArray(data.leads)) {
          setLeads(data.leads);
        }
      }

      // 2. Fetch rules
      const resRules = await fetch('/api/v1/automation-rules');
      if (resRules.ok) {
        const data = await resRules.json();
        if (data.rules && Array.isArray(data.rules)) {
          setAutomationRules(data.rules);
        }
      }

      // 3. Fetch notifications
      const resNotifs = await fetch('/api/v1/notifications');
      if (resNotifs.ok) {
        const data = await resNotifs.json();
        if (data.notifications && Array.isArray(data.notifications)) {
          if (!silently) {
            setNotifications(prev => {
              // Extract current set of IDs to detect new ones
              const currentIds = new Set(prev.map(n => n.id));
              const incoming = data.notifications;
              const newNotifications = incoming.filter((n: any) => !currentIds.has(n.id));
              
              if (newNotifications.length > 0) {
                // Play notification chime and show toast if it's an unread alert
                const latest = newNotifications[0];
                if (!latest.read) {
                  setActiveToast(latest);
                  setTimeout(() => {
                    setActiveToast(curr => curr?.id === latest.id ? null : curr);
                  }, 4500);
                  if (audioEnabled) {
                    playNotificationChime();
                  }

                  // Native System Push Notification if permission is granted
                  if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
                    try {
                      new Notification(latest.title, {
                        body: latest.body,
                        icon: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150"
                      });
                    } catch (e) {
                      console.error("Erro ao disparar notificação nativa do sistema:", e);
                    }
                  }
                }
              }
              return incoming;
            });
          } else {
            setNotifications(data.notifications);
          }
        }
      }
    } catch (err) {
      console.error("Erro na sincronização automática do CRM:", err);
    }
  };

  // Initial fetch and polling setup
  useEffect(() => {
    fetchServerState(true);
    const interval = setInterval(() => {
      fetchServerState(false);
    }, 4000);
    return () => clearInterval(interval);
  }, [audioEnabled]);

  // Synchronise automation rules updates to backend
  useEffect(() => {
    fetch('/api/v1/automation-rules/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rules: automationRules })
    }).catch(err => console.error(err));
  }, [automationRules]);

  // Toggle dark mode classes on root HTML
  useEffect(() => {
    const root = window.document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [darkMode]);

  // Handle auto night mode ticker (checks time every 10 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      if (isNightTime() && !darkMode) {
        setDarkMode(true);
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [darkMode]);

  // Selected lead getter
  const selectedLead = leads.find(l => l.id === selectedLeadId) || null;

  // Manual messages & Keyword trigger auto responses
  const handleSendMessage = (leadId: string, newMessage: Message) => {
    setLeads(prevLeads => 
      prevLeads.map(l => {
        if (l.id === leadId) {
          const updatedChat = [...l.conversation, newMessage];
          const updatedLead = {
            ...l,
            conversation: updatedChat,
            lastInteraction: new Date().toISOString()
          };

          // Background POST to server-side persistence database
          fetch('/api/v1/leads/single-update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedLead)
          }).catch(err => console.error("Erro ao sincronizar mensagem sent:", err));

          return updatedLead;
        }
        return l;
      })
    );

    // If message is from lead, push a system notification
    if (newMessage.sender === 'lead') {
      const associatedLead = leads.find(l => l.id === leadId);
      const notifTitle = `Mensagem de ${associatedLead?.name || 'Cliente'}`;
      const newNotif: CRMNotification = {
        id: `notif_${Date.now()}`,
        title: notifTitle,
        body: newMessage.text,
        timestamp: new Date().toISOString(),
        leadId: leadId,
        read: false,
        type: 'new_message'
      };

      setNotifications(prev => [newNotif, ...prev]);
      setActiveToast(newNotif);
      
      // Auto-hide toast after 4s
      setTimeout(() => {
        setActiveToast(curr => curr?.id === newNotif.id ? null : curr);
      }, 4000);

      if (audioEnabled) {
        playNotificationChime();
      }
    }
  };

  // Manual Lead Handler
  const handleAddManualLead = (newLead: Lead) => {
    const updatedLeads = [newLead, ...leads];
    setLeads(updatedLeads);
    setSelectedLeadId(newLead.id);

    // Synchronise individual lead update to server backend
    fetch('/api/v1/leads/single-update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newLead)
    }).catch(err => console.error("Erro ao sincronizar novo lead manual:", err));

    // Direct push notification
    const pushTitle = `Novo Lead Cadastrado! 👤`;
    const pushNotif: CRMNotification = {
      id: `notif_manual_${Date.now()}`,
      title: pushTitle,
      body: `${newLead.name} foi adicionado manualmente ao status "${newLead.status || 'novo'}".`,
      timestamp: new Date().toISOString(),
      leadId: newLead.id,
      read: false,
      type: 'new_lead'
    };

    setNotifications(prev => [pushNotif, ...prev]);
    setActiveToast(pushNotif);
    
    if (audioEnabled) {
      playNotificationChime();
    }

    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
      try {
        new Notification(pushTitle, {
          body: `${newLead.name} foi adicionado manualmente ao status "${newLead.status}".`,
          icon: newLead.avatar
        });
      } catch (e) {
        console.error("Erro ao disparar notificação nativa do sistema:", e);
      }
    }

    setTimeout(() => {
      setActiveToast(curr => curr?.id === pushNotif.id ? null : curr);
    }, 4500);
  };

  // Bulk Import handler
  const handleImportLeads = (newLeads: Lead[]) => {
    const updatedLeads = [...newLeads, ...leads];
    setLeads(updatedLeads);
    if (newLeads.length > 0) {
      setSelectedLeadId(newLeads[0].id);
    }

    // Sync bulk leads list to backend
    fetch('/api/v1/leads/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ leads: updatedLeads })
    }).catch(err => console.error("Erro ao sincronizar importação em lote:", err));

    // Direct push notification
    const pushTitle = `Importação bem sucedida! 📥`;
    const pushNotif: CRMNotification = {
      id: `notif_import_${Date.now()}`,
      title: pushTitle,
      body: `${newLeads.length} leads foram importados no funil com dados de tabelas.`,
      timestamp: new Date().toISOString(),
      leadId: newLeads.length > 0 ? newLeads[0].id : '',
      read: false,
      type: 'new_lead'
    };

    setNotifications(prev => [pushNotif, ...prev]);
    setActiveToast(pushNotif);
    
    if (audioEnabled) {
      playNotificationChime();
    }

    setTimeout(() => {
      setActiveToast(curr => curr?.id === pushNotif.id ? null : curr);
    }, 4500);
  };

  // Update lead fields
  const handleUpdateLead = (updatedLead: Lead) => {
    const previousLead = leads.find(l => l.id === updatedLead.id);
    
    setLeads(prev => prev.map(l => l.id === updatedLead.id ? updatedLead : l));

    // Synchronise individual lead update to server backend
    fetch('/api/v1/leads/single-update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedLead)
    }).catch(err => console.error("Erro ao sincronizar lead update:", err));

    // If lead status changed, notify of adjustment
    if (previousLead && previousLead.status !== updatedLead.status) {
      const statusLabels: Record<string, string> = {
        novo: 'Novo Lead',
        contato: 'Contato',
        negociacao: 'Negociação',
        ganho: 'Ganho (Fechado)',
        perdido: 'Perdido'
      };

      const notifTitle = `Status Alterado: ${updatedLead.name}`;
      const notifBody = `O lead passou de [${statusLabels[previousLead.status]}] para [${statusLabels[updatedLead.status]}] no funil comercial.`;
      
      const newNotif: CRMNotification = {
        id: `notif_${Date.now()}`,
        title: notifTitle,
        body: notifBody,
        timestamp: new Date().toISOString(),
        leadId: updatedLead.id,
        read: false,
        type: 'status_change'
      };

      setNotifications(prev => [newNotif, ...prev]);
      setActiveToast(newNotif);
      setTimeout(() => {
        setActiveToast(curr => curr?.id === newNotif.id ? null : curr);
      }, 4000);

      // Scan and fire automation rule for Status Changes
      const statusRule = automationRules.find(r => r.active && r.triggerEvent === 'on_status_change');
      if (statusRule) {
        setTimeout(() => {
          const automatedBotMessage: Message = {
            id: `msg_bot_status_${Date.now()}`,
            text: `[🤖 Alerta Automático: ${statusRule.name}]\n\n${statusRule.actionContent}`,
            sender: 'bot',
            timestamp: new Date().toISOString(),
            platform: updatedLead.source === 'instagram' ? 'instagram' : 'whatsapp',
            read: true
          };
          handleSendMessage(updatedLead.id, automatedBotMessage);
          handleIncrementRuleIncrement(statusRule.id);
        }, 1200);
      }
    }
  };

  const handleIncrementRuleIncrement = (ruleId: string) => {
    setAutomationRules(prev => prev.map(r => r.id === ruleId ? { ...r, messagesSent: r.messagesSent + 1 } : r));
  };

  // Automation rules managers
  const handleToggleRule = (ruleId: string) => {
    setAutomationRules(prev => prev.map(r => r.id === ruleId ? { ...r, active: !r.active } : r));
  };

  const handleAddRule = (newRule: AutomationRule) => {
    setAutomationRules(prev => [...prev, newRule]);
    
    // Log automation added notification
    const newNotif: CRMNotification = {
      id: `notif_${Date.now()}`,
      title: 'Fluxo Automatizado Criado',
      body: `A regra "${newRule.name}" foi ativada e monitorará mensagens recebidas.`,
      timestamp: new Date().toISOString(),
      leadId: '',
      read: true,
      type: 'automation_fired'
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const handleDeleteRule = (ruleId: string) => {
    setAutomationRules(prev => prev.filter(r => r.id !== ruleId));
  };

  // Trigger simulated inbounds
  const handleTriggerSimulation = (type: 'instagram' | 'whatsapp') => {
    const isInsta = type === 'instagram';
    
    // Pre-structured simulation sets
    const simLeads = [
      {
        name: 'Juliana Souza',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
        segment: 'Moda & Boutique',
        handle: '@julianasouza_loja',
        phone: '+55 (11) 97711-2233',
        email: 'julianasouza@gmail.com',
        msg: 'Olá! Adorei a foto sobre o blazer offwhite da nova coleção. Vocês ainda têm tamanho M disponível? Qual a tabela de frete?',
        value: 1100
      },
      {
        name: 'Roberto D\'Avila',
        avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150',
        segment: 'Infoprodutos / Gestor de Tráfego',
        handle: '+55 (21) 98012-3456',
        phone: '+55 (21) 98012-3456',
        email: 'robertopdf@faturamento.com',
        msg: 'Olá, gostaria de receber o link do catálogo de API integrado de vocês. Vi valores no direct e estou interessado!',
        value: 3200
      }
    ];

    const chosenSim = isInsta ? simLeads[0] : simLeads[1];

    const newLead: Lead = {
      id: `lead_sim_${Date.now()}`,
      name: chosenSim.name,
      avatar: chosenSim.avatar,
      source: type,
      handle: chosenSim.handle,
      phone: chosenSim.phone,
      email: chosenSim.email,
      status: 'novo',
      value: chosenSim.value,
      createdAt: new Date().toISOString(),
      lastInteraction: new Date().toISOString(),
      segment: chosenSim.segment,
      rating: 4,
      notes: 'Lead gerado sob simulação rápida de funil automatizado de teste.',
      diagnostic: null,
      conversation: [
        {
          id: `msg_sim_init_${Date.now()}`,
          text: chosenSim.msg,
          sender: 'lead',
          timestamp: new Date().toISOString(),
          platform: type,
          read: false
        }
      ]
    };

    // Add lead
    setLeads(prev => [newLead, ...prev]);
    setSelectedLeadId(newLead.id);

    // Add push notification
    const pushTitle = `Lead Capturado via ${isInsta ? 'Instagram' : 'WhatsApp'}!`;
    const pushNotif: CRMNotification = {
      id: `notif_${Date.now()}`,
      title: pushTitle,
      body: `${chosenSim.name} enviou: "${chosenSim.msg}"`,
      timestamp: new Date().toISOString(),
      leadId: newLead.id,
      read: false,
      type: 'new_lead'
    };

    setNotifications(prev => [pushNotif, ...prev]);
    setActiveToast(pushNotif);
    
    // Play chime sound
    if (audioEnabled) {
      playNotificationChime();
    }

    // Auto-hide toast
    setTimeout(() => {
      setActiveToast(curr => curr?.id === pushNotif.id ? null : curr);
    }, 4500);

    // Also scan for automated welcome templates rule_1 / on_new_lead
    const welcomeRule = automationRules.find(r => r.active && r.triggerEvent === 'on_new_lead');
    if (welcomeRule) {
      setTimeout(() => {
        const botHello: Message = {
          id: `msg_bot_hello_${Date.now()}`,
          text: `[🤖 Automação de Boas-vindas: ${welcomeRule.name}]\n\n${welcomeRule.actionContent}`,
          sender: 'bot',
          timestamp: new Date().toISOString(),
          platform: type,
          read: true
        };
        handleSendMessage(newLead.id, botHello);
        handleIncrementRuleIncrement(welcomeRule.id);
      }, 1500);
    }
  };

  // Notification center triggers
  const handleMarkRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleClearNotifications = () => {
    setNotifications([]);
  };

  // Lead List filtration
  const filteredLeads = leads.filter(lead => {
    const matchesSearch = lead.name.toLowerCase().includes(leadSearchQuery.toLowerCase()) || 
                          lead.segment.toLowerCase().includes(leadSearchQuery.toLowerCase()) ||
                          lead.handle.toLowerCase().includes(leadSearchQuery.toLowerCase());
    
    const matchesStatus = leadStatusFilter === 'todos' || lead.status === leadStatusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Reusable Leads Listing Column
  const renderLeadsList = () => {
    return (
      <div className="lg:col-span-4 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-4 flex flex-col justify-between max-h-[640px] sticky top-24 shadow-xs">
        
        {/* Search query header */}
        <div className="space-y-3.5 pb-4 border-b border-neutral-150 dark:border-neutral-850">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-sm text-neutral-950 dark:text-neutral-50">Lista de Leads</h3>
            <span className="text-3xs bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 px-2 py-0.5 rounded-md font-bold uppercase">{filteredLeads.length} de {leads.length} leads</span>
          </div>

          {/* Search box input */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3.5 text-neutral-400" />
            <input
              type="text"
              value={leadSearchQuery}
              onChange={(e) => setLeadSearchQuery(e.target.value)}
              placeholder="Buscar por nome, nicho ou arroba..."
              className="w-full text-xs pl-9 pr-4 py-2.5 rounded-xl border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-800 dark:text-neutral-200 focus:outline-hidden"
            />
          </div>

          {/* Status filtration row */}
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-1">
            <Filter className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
            <button
              onClick={() => setLeadStatusFilter('todos')}
              className={`px-2.5 py-1 text-3xs font-extrabold rounded-md border shrink-0 transition-colors cursor-pointer
                ${leadStatusFilter === 'todos' 
                  ? 'border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-900' 
                  : 'border-neutral-200 text-neutral-500 dark:border-neutral-800 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                }
              `}
            >
              Todos
            </button>
            {['novo', 'contato', 'negociacao', 'ganho', 'perdido'].map((st) => (
              <button
                key={st}
                onClick={() => setLeadStatusFilter(st as any)}
                className={`px-2.5 py-1 text-3xs font-extrabold rounded-md border shrink-0 transition-colors uppercase cursor-pointer
                  ${leadStatusFilter === st 
                    ? 'border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-950' 
                    : 'border-neutral-200 text-neutral-500 dark:border-neutral-800 dark:text-neutral-400 hover:bg-neutral-50 dark:hover:bg-neutral-800'
                  }
                `}
              >
                {st === 'negociacao' ? 'Negoc.' : st}
              </button>
            ))}
          </div>
        </div>

        {/* Vertical Scroll List */}
        <div className="flex-1 overflow-y-auto space-y-2.5 my-4 pr-1 scrollbar-thin max-h-[440px]">
          {filteredLeads.length === 0 ? (
            <div className="py-20 text-center text-neutral-400 dark:text-neutral-500 flex flex-col items-center justify-center gap-1.5">
              <Search className="w-10 h-10 text-neutral-300 dark:text-neutral-750" />
              <span className="text-xs font-bold">Nenhum lead encontrado</span>
              <span className="text-3xs">Tente revisar as palavras buscadas ou filtros selecionados.</span>
            </div>
          ) : (
            filteredLeads.map((lead) => (
              <LeadCard
                key={lead.id}
                lead={lead}
                isSelected={selectedLeadId === lead.id}
                onSelect={() => setSelectedLeadId(lead.id)}
              />
            ))
          )}
        </div>

        {/* Create direct manual lead placeholder quick layout footer */}
        <div className="pt-3 border-t border-neutral-150 dark:border-neutral-850 flex flex-col gap-2">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setShowLeadManualModal(true)}
              className={`py-2 px-1.5 rounded-xl text-[10px] font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer border shadow-sm hover:scale-[1.01] active:opacity-90
                ${paletteOption === 'red-metallic'
                  ? 'bg-red-650 border-red-700 hover:bg-red-700 text-white'
                  : 'bg-indigo-650 border-indigo-700 hover:bg-indigo-700 text-white'
                }
              `}
              title="Cadastrar um novo lead individual de forma manual"
            >
              <Plus className="w-3.5 h-3.5" /> ADICIONAR MANUAL
            </button>
            <button
              onClick={() => setShowLeadImportModal(true)}
              className="py-2 px-1.5 rounded-xl text-[10px] font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer border border-neutral-255 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-900 shadow-sm"
              title="Importar planilhas Excel, CSV e Documentos em lote"
            >
              <Upload className="w-3.5 h-3.5 text-neutral-500" /> IMPORTAR LOTES
            </button>
          </div>
          <span className="text-[10px] text-neutral-400 dark:text-neutral-500 font-semibold text-center leading-normal">
            Controle comercial: adicione contatos manualmente ou importe em lote.
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'dark bg-neutral-950 text-neutral-100' : 'bg-neutral-50 text-neutral-800'}`}>
      
      {/* Top Main Navigation Shell Header */}
      <header className="sticky top-0 z-40 bg-white/70 dark:bg-neutral-900/45 backdrop-blur-xl border-b border-neutral-200 dark:border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* System Title */}
            <div className="flex items-center gap-3">
              {/* Profile Photo / Logo with edit badge */}
              <div className="relative group shrink-0">
                <button 
                  onClick={() => setShowLogoModal(true)}
                  className="w-12 h-12 rounded-xl bg-neutral-950 dark:bg-neutral-900 border-2 border-neutral-350 dark:border-white/10 text-white flex items-center justify-center overflow-hidden cursor-pointer shadow-md hover:scale-105 active:scale-95 transition-all duration-200 relative"
                  title="Editar Foto de Perfil / Logo"
                >
                  {customProfilePhoto ? (
                    <img src={customProfilePhoto} alt="Logo" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : currentLogo.isImage ? (
                    <img src={currentLogo.iconUrl} alt="Logo" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    currentLogo.render("w-5 h-5")
                  )}
                  {/* Hover Camera icon indicator */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity duration-150">
                    <Camera className="w-3.5 h-3.5 text-white" />
                    <span className="text-[7px] text-white font-bold uppercase tracking-wider mt-0.5">Editar</span>
                  </div>
                </button>
                {/* Pencil badge indicator */}
                <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-red-600 rounded-lg text-white flex items-center justify-center shadow-md border border-white dark:border-neutral-900 pointer-events-none">
                  <span className="text-[10px] font-bold">✏️</span>
                </div>
              </div>

              <div className="flex flex-col">
                <div className="flex items-center gap-2 leading-none">
                  {/* CRM name is made bigger than everything else as requested */}
                  <span className={`text-2xl sm:text-3.5xl font-extrabold tracking-tighter uppercase font-display leading-none transition-colors duration-200 ${paletteOption === 'red-metallic' ? 'text-red-650 dark:text-red-500' : 'text-indigo-600 dark:text-indigo-400'}`}>
                    CRM
                  </span>
                  <span className="text-neutral-300 dark:text-neutral-700 font-light text-xl">|</span>
                  
                  {/* Company Name Editable */}
                  <div className="flex items-center gap-1 group/input">
                    <input
                      type="text"
                      value={crmName}
                      onChange={(e) => setCrmName(e.target.value)}
                      placeholder="Nome da Empresa..."
                      className="font-display font-bold text-sm sm:text-base tracking-tight text-neutral-950 dark:text-white bg-transparent border-b border-transparent hover:border-neutral-300 dark:hover:border-neutral-700 focus:border-red-500 dark:focus:border-red-500 focus:bg-neutral-50 dark:focus:bg-neutral-850 px-1 py-0.5 rounded-md outline-hidden focus:outline-hidden focus:ring-0 w-32 sm:w-44 transition-all"
                      title="Clique para editar o nome da Empresa"
                    />
                    <span className="text-neutral-400 dark:text-neutral-500 text-[10px] opacity-0 group-hover/input:opacity-100 transition-opacity">✏️</span>
                  </div>
                </div>
                {/* Information hint */}
                <span className="text-[9px] text-neutral-400 dark:text-neutral-500 font-medium block mt-1 leading-none">
                  Clique na foto ou no nome para editar
                </span>
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1.5 text-xs font-bold font-display">
              <button
                onClick={() => setActiveTab('painel')}
                className={`px-3 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 border ${getActiveTabClasses('painel')}`}
              >
                <BarChart3 className="w-4 h-4" /> Painel Geral
              </button>
              
              <button
                onClick={() => setActiveTab('leads')}
                className={`px-3 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 border ${getActiveTabClasses('leads')}`}
              >
                <Users className="w-4 h-4" /> Gestão de Leads
              </button>

              <button
                onClick={() => setActiveTab('notificacoes')}
                className={`px-3 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 border relative ${getActiveTabClasses('notificacoes')}`}
              >
                <CheckSquare className="w-4 h-4" /> Tarefas
                {notifications.filter(n => !n.read).length > 0 && (
                  <span className={`w-2 h-2 rounded-full absolute top-1 right-1 animate-pulse ${paletteOption === 'red-metallic' ? 'bg-red-500' : 'bg-pink-500'}`}></span>
                )}
              </button>

              <button
                onClick={() => setActiveTab('relatorios')}
                className={`px-3 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 border ${getActiveTabClasses('relatorios')}`}
              >
                <FileText className="w-4 h-4" /> Relatórios
              </button>
            </nav>

            {/* Dark Mode Manual Toggle Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-2.5 rounded-xl border border-neutral-200 dark:border-white/5 bg-white hover:bg-neutral-50 dark:bg-neutral-900/60 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-300 transition-all cursor-pointer select-none"
                title={darkMode ? 'Alternar para Luz' : 'Alternar para Escuro'}
              >
                {darkMode ? <Sun className="w-4 h-4 text-indigo-400" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>

          </div>
        </div>
      </header>

      {/* Main Container workspace */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24">
        
        {/* Render Tab Contents */}
        <div className="animate-fade-in">
          
          {activeTab === 'painel' && (
            <Dashboard 
              leads={leads} 
              onTriggerSimulation={handleTriggerSimulation} 
            />
          )}

          {activeTab === 'leads' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[600px] items-stretch">
              {/* Left Column: Leads Selection List */}
              {renderLeadsList()}

              {/* Right Column: Dynamic Sales Diagnosis Frame (Col-span 8 for ample detail space) */}
              <div className="lg:col-span-8 min-h-[400px]">
                <LeadDiagnosis
                  lead={selectedLead}
                  onUpdateLead={handleUpdateLead}
                />
              </div>
            </div>
          )}

          {activeTab === 'chats' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[600px] items-stretch">
              {/* Left Column: Leads Selection List */}
              {renderLeadsList()}

              {/* Right Column: Chat History and Workspace (Col-span 8 for an immersive chat experience) */}
              <div className="lg:col-span-8 min-h-[500px]">
                <ChatHistory
                  lead={selectedLead}
                  automationRules={automationRules}
                  onSendMessage={handleSendMessage}
                  onIncrementRuleTrigger={handleIncrementRuleIncrement}
                />
              </div>
            </div>
          )}

          {activeTab === 'automacao' && (
            <AutomationFlows
              rules={automationRules}
              onToggleRule={handleToggleRule}
              onAddRule={handleAddRule}
              onDeleteRule={handleDeleteRule}
            />
          )}

          {activeTab === 'notificacoes' && (
            <NotificationFeed
              leads={leads}
              notifications={notifications}
              onMarkRead={handleMarkRead}
              onClearAll={handleClearNotifications}
              audioEnabled={audioEnabled}
              onToggleAudio={() => setAudioEnabled(!audioEnabled)}
              activeToast={activeToast}
              onCloseToast={() => setActiveToast(null)}
              paletteOption={paletteOption}
            />
          )}

          {activeTab === 'relatorios' && (
            <ReportExport 
              leads={leads} 
              userEmail="julianasusu49@gmail.com" 
            />
          )}

          {activeTab === 'integracao' && (
            <APIConnection 
              onWebhookTriggered={() => fetchServerState(true)}
              paletteOption={paletteOption}
            />
          )}

        </div>

      </main>

      {/* Floating System Notification Toast Container Fallback banner */}
      <AnimatePresence>
        {showLogoModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLogoModal(false)}
              className="absolute inset-0 bg-neutral-950/70 backdrop-blur-md"
            />

            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white dark:bg-neutral-900 border border-neutral-150 dark:border-white/5 rounded-3xl p-6 shadow-2xl w-full max-w-lg relative z-10 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-start gap-4 mb-5">
                <div>
                  <h3 className="text-base font-display font-bold text-neutral-900 dark:text-neutral-50 flex items-center gap-2">
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse"></span>
                    Centro de Identidade Visual
                  </h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                    Selecione representações visuais em tons Vermelho, Preto e Branco para a marca do seu CRM.
                  </p>
                </div>
                <button 
                  onClick={() => setShowLogoModal(false)}
                  className="w-8 h-8 rounded-full bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-750 text-neutral-500 dark:text-neutral-300 flex items-center justify-center text-xs font-bold transition-transform hover:rotate-90 duration-200"
                >
                  ✕
                </button>
              </div>

              {/* Custom Image Upload / URL Section */}
              <div className="mb-6 p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950/50 border border-neutral-100 dark:border-white/5 space-y-3">
                <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-400 block">Foto de Perfil Especial</span>
                
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-neutral-950 dark:bg-neutral-900 border-2 border-dashed border-neutral-300 dark:border-white/25 flex items-center justify-center overflow-hidden relative shrink-0 shadow-inner">
                    {customProfilePhoto ? (
                      <img src={customProfilePhoto} alt="Upload preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : currentLogo.isImage ? (
                      <img src={currentLogo.iconUrl} alt="Logo preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      currentLogo.render("w-6 h-6")
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <label className="cursor-pointer bg-neutral-900 hover:bg-neutral-850 dark:bg-stone-100 dark:hover:bg-white text-white dark:text-neutral-900 text-[11px] font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition-all shadow-xs shrink-0 select-none">
                        <Upload className="w-3.5 h-3.5" />
                        Carregar Foto...
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="hidden" 
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onloadend = () => {
                                if (typeof reader.result === 'string') {
                                  setCustomProfilePhoto(reader.result);
                                }
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                      </label>

                      {customProfilePhoto && (
                        <button
                          onClick={() => setCustomProfilePhoto('')}
                          className="p-2 rounded-xl bg-red-50 hover:bg-red-100 dark:bg-red-950/40 text-red-650 dark:text-red-400 hover:text-red-700 transition-all border border-red-200/50 dark:border-red-900/40"
                          title="Remover Foto de Perfil Customizada"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <p className="text-[9px] text-neutral-400 dark:text-neutral-500 leading-tight">Escolha qualquer imagem de perfil do seu computador</p>
                  </div>
                </div>

                <div className="space-y-1 mt-1">
                  <label className="text-[10px] font-semibold text-neutral-500 dark:text-neutral-400 uppercase tracking-wider block">Ou cole o link de uma imagem externa (URL):</label>
                  <input
                    type="url"
                    value={customProfilePhoto.startsWith('data:') ? '' : customProfilePhoto}
                    onChange={(e) => setCustomProfilePhoto(e.target.value)}
                    placeholder="https://exemplo.com/sua-imagem-logo.png"
                    className="w-full px-3 py-1.5 bg-white dark:bg-neutral-900 border border-neutral-250 dark:border-neutral-800 rounded-lg text-xs font-semibold focus:outline-hidden text-neutral-800 dark:text-neutral-200 placeholder-neutral-400"
                  />
                </div>
              </div>

              {/* Theme Palette Choice */}
              <div className="mb-6 p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950/50 border border-neutral-100 dark:border-white/5">
                <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-400 block mb-2">Tom de Destaque Geral</span>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => setPaletteOption('red-metallic')}
                    className={`flex items-center gap-2.5 p-2.5 rounded-xl text-xs font-bold border transition-all ${paletteOption === 'red-metallic' ? 'bg-red-500/10 border-red-500 text-red-650 dark:text-red-450' : 'bg-transparent border-neutral-200/50 dark:border-white/5 text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'}`}
                  >
                    <span className="w-3.5 h-3.5 rounded-full bg-red-600 border border-white"></span>
                    Carmesim & Carbono
                  </button>
                  <button 
                    onClick={() => setPaletteOption('indigo')}
                    className={`flex items-center gap-2.5 p-2.5 rounded-xl text-xs font-bold border transition-all ${paletteOption === 'indigo' ? 'bg-indigo-500/10 border-indigo-500 text-indigo-600 dark:text-indigo-405' : 'bg-transparent border-neutral-200/50 dark:border-white/5 text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'}`}
                  >
                    <span className="w-3.5 h-3.5 rounded-full bg-indigo-600 border border-white"></span>
                    Índigo Clássico
                  </button>
                </div>
              </div>

              {/* Logo Options Gallery */}
              <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-400 block mb-3">Opções de Imagens e Logotipos</span>
              <div className="space-y-2.5">
                {logoOptions.map((opt) => {
                  const isSelected = logoOption === opt.id;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => setLogoOption(opt.id)}
                      className={`w-full text-left flex items-center gap-4 p-3 rounded-2xl border transition-all ${isSelected ? 'bg-neutral-50 dark:bg-white/5 border-red-600 dark:border-red-500' : 'bg-transparent border-neutral-150 dark:border-neutral-805 hover:bg-neutral-50 dark:hover:bg-neutral-800/20'}`}
                    >
                      <div className="w-12 h-12 rounded-xl bg-neutral-950 dark:bg-neutral-900 border border-neutral-200/20 flex items-center justify-center overflow-hidden shrink-0 relative shadow-inner">
                        {opt.isImage ? (
                          <img src={opt.iconUrl} alt={opt.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        ) : (
                          opt.render("w-6 h-6")
                        )}
                        {isSelected && (
                          <div className="absolute top-0 right-0 w-3.5 h-3.5 bg-red-600 flex items-center justify-center rounded-bl-lg shadow-sm">
                            <span className="text-[7px] text-white font-black">✓</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 justify-start">
                          <h4 className="font-bold text-xs text-neutral-900 dark:text-neutral-100">
                            {opt.name}
                          </h4>
                          {opt.isImage && (
                            <span className="text-[7px] px-1 py-0.5 rounded-sm bg-red-100 dark:bg-red-950/40 text-red-650 dark:text-red-400 font-extrabold uppercase tracking-wide shrink-0">AI Art</span>
                          )}
                        </div>
                        <p className="text-3xs text-neutral-400 dark:text-neutral-500 truncate mt-0.5 leading-tight">{opt.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 pt-4 border-t border-neutral-100 dark:border-white/5 flex justify-end gap-2.5">
                <button 
                  onClick={() => setShowLogoModal(true)}
                  className="px-3.5 py-1.5 rounded-xl border border-neutral-200 dark:border-white/5 hover:bg-neutral-50 dark:hover:bg-neutral-800/30 text-neutral-600 dark:text-neutral-300 text-xs font-bold transition-all"
                  onClickCapture={(e) => {
                    e.stopPropagation();
                    const nextIndex = (logoOptions.findIndex(o => o.id === logoOption) + 1) % logoOptions.length;
                    setLogoOption(logoOptions[nextIndex].id);
                  }}
                  title="Gira as opções rapidamente"
                >
                  Girar Opções
                </button>
                <button 
                  onClick={() => setShowLogoModal(false)}
                  className="px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-850 dark:bg-stone-100 dark:hover:bg-white text-white dark:text-neutral-900 text-xs font-bold transition-all shadow-sm"
                >
                  Concluir e Aplicar
                </button>
              </div>

            </motion.div>
          </div>
        )}

        <LeadImportModal
          isOpen={showLeadImportModal}
          onClose={() => setShowLeadImportModal(false)}
          onImportLeads={handleImportLeads}
          paletteOption={paletteOption}
        />

        <LeadManualModal
          isOpen={showLeadManualModal}
          onClose={() => setShowLeadManualModal(false)}
          onAddLead={handleAddManualLead}
          paletteOption={paletteOption}
        />

        {activeToast && activeTab !== 'notificacoes' && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: 20 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 right-6 z-50 p-4 bg-neutral-900 border border-neutral-850 text-white rounded-2xl shadow-xl flex items-start gap-3 w-80"
          >
            <div className="p-2 rounded-xl bg-teal-500 text-white shrink-0">
              <Bell className="w-4 h-4 animate-swing" />
            </div>
            
            <div className="flex-1 min-w-0">
              <span className="text-3xs tracking-widest uppercase font-bold text-neutral-400">Novo Alerta Central</span>
              <h4 className="font-extrabold text-xs truncate leading-snug">{activeToast.title}</h4>
              <p className="text-2xs opacity-80 leading-snug line-clamp-2 mt-0.5">{activeToast.body}</p>
            </div>

            <button
              onClick={() => setActiveToast(null)}
              className="text-neutral-400 hover:text-white"
            >
              X
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick Access Mobile Navigation drawer */}
      <footer className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-neutral-900 border-t border-neutral-200 dark:border-neutral-800 p-2 flex justify-around text-center select-none">
        <button
          onClick={() => setActiveTab('painel')}
          className={`flex flex-col items-center gap-0.5 text-[9px] font-bold ${activeTab === 'painel' ? (paletteOption === 'red-metallic' ? 'text-red-600 dark:text-red-400' : 'text-indigo-600 dark:text-indigo-400') : 'text-neutral-400'}`}
        >
          <BarChart3 className="w-4 h-4" /> Painel
        </button>
        <button
          onClick={() => setActiveTab('leads')}
          className={`flex flex-col items-center gap-0.5 text-[9px] font-bold ${activeTab === 'leads' ? (paletteOption === 'red-metallic' ? 'text-red-600 dark:text-red-400' : 'text-indigo-600 dark:text-indigo-400') : 'text-neutral-400'}`}
        >
          <Users className="w-4 h-4" /> Leads
        </button>
        <button
          onClick={() => setActiveTab('notificacoes')}
          className={`flex flex-col items-center gap-0.5 text-[9px] font-bold ${activeTab === 'notificacoes' ? (paletteOption === 'red-metallic' ? 'text-red-600 dark:text-red-400' : 'text-indigo-600 dark:text-indigo-400') : 'text-neutral-400'}`}
        >
          <CheckSquare className="w-4 h-4" /> Tarefas
        </button>
        <button
          onClick={() => setActiveTab('relatorios')}
          className={`flex flex-col items-center gap-0.5 text-[9px] font-bold ${activeTab === 'relatorios' ? (paletteOption === 'red-metallic' ? 'text-red-650' : 'text-indigo-600') : 'text-neutral-400'}`}
        >
          <FileText className="w-4 h-4" /> PDF
        </button>
      </footer>

    </div>
  );
}
