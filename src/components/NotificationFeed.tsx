import React, { useState, useEffect } from 'react';
import { CRMNotification, Lead, CRMTask } from '../types';
import { 
  Bell, 
  Check, 
  Trash, 
  Instagram, 
  MessageSquare, 
  Zap, 
  RefreshCw, 
  Volume2, 
  VolumeX,
  X,
  CheckSquare, 
  Plus, 
  Calendar, 
  AlertTriangle, 
  Trash2, 
  Filter, 
  CheckCircle2, 
  Info, 
  Sparkles,
  Smartphone,
  CheckSquare as ChecklistIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface NotificationFeedProps {
  leads: Lead[];
  notifications: CRMNotification[];
  onMarkRead: (notificationId: string) => void;
  onClearAll: () => void;
  audioEnabled: boolean;
  onToggleAudio: () => void;
  activeToast: CRMNotification | null;
  onCloseToast: () => void;
  paletteOption?: string;
}

// Simple synthesizer tone using browser safe AudioContext (no static assets required)
export function playNotificationChime() {
  try {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    
    // Play dual futuristic sine tone
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc1.type = 'sine';
    osc2.type = 'sine';

    // A sweet corporate chime (C5 & G5)
    osc1.frequency.setValueAtTime(523.25, ctx.currentTime); 
    osc2.frequency.setValueAtTime(783.99, ctx.currentTime); 

    // Slide frequencies up a bit
    osc1.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.15);
    osc2.frequency.exponentialRampToValueAtTime(1046.50, ctx.currentTime + 0.25);

    gainNode.gain.setValueAtTime(0.08, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

    osc1.connect(gainNode);
    osc2.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc1.start();
    osc2.start();
    
    setTimeout(() => {
      osc1.stop();
      osc2.stop();
      ctx.close();
    }, 400);

  } catch (err) {
    console.warn('AudioContext falhou ao emitir sinal sonoro:', err);
  }
}

export default function NotificationFeed({
  leads,
  notifications,
  onMarkRead,
  onClearAll,
  audioEnabled,
  onToggleAudio,
  activeToast,
  onCloseToast,
  paletteOption = 'indigo'
}: NotificationFeedProps) {

  // Sub-tabs: 'tarefas' or 'notificacoes_push'
  const [activeSubTab, setActiveSubTab] = useState<'tarefas' | 'alertas'>('tarefas');

  // Tasks state
  const [tasks, setTasks] = useState<CRMTask[]>([]);
  const [isLoadingTasks, setIsLoadingTasks] = useState(false);
  const [taskFilter, setTaskFilter] = useState<'todas' | 'pendentes' | 'concluidas'>('pendentes');

  // Form states for creating a new Task
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskLeadId, setNewTaskLeadId] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<'alta' | 'media' | 'baixa'>('alta');
  const [newTaskDueDate, setNewTaskDueDate] = useState('');

  // Native notification permission state
  const [notifPermission, setNotifPermission] = useState<string>('default');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setNotifPermission("Notification" in window ? Notification.permission : 'unsupported');
    }
    fetchTasks();
    
    // Poll tasks from backend every 4 seconds
    const interval = setInterval(fetchTasks, 4000);
    return () => clearInterval(interval);
  }, []);

  const fetchTasks = async () => {
    try {
      setIsLoadingTasks(true);
      const res = await fetch('/api/v1/tasks');
      if (res.ok) {
        const data = await res.json();
        setTasks(data.tasks || []);
      }
    } catch (err) {
      console.error('Erro ao buscar tarefas do servidor:', err);
    } finally {
      setIsLoadingTasks(false);
    }
  };

  const handleToggleTask = async (taskId: string) => {
    try {
      const res = await fetch('/api/v1/tasks/toggle-completed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: taskId })
      });
      if (res.ok) {
        // Toggle locally
        setTasks(prev => prev.map(t => t.id === taskId ? { ...t, completed: !t.completed } : t));
        if (audioEnabled) {
          playNotificationChime();
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteTask = async (taskId: string) => {
    try {
      const res = await fetch(`/api/v1/tasks/${taskId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setTasks(prev => prev.filter(t => t.id !== taskId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    // Resolve associated lead name
    let leadName = '';
    if (newTaskLeadId) {
      const matched = leads.find(l => l.id === newTaskLeadId);
      if (matched) leadName = matched.name;
    }

    const newTask: CRMTask = {
      id: `task_${Date.now()}`,
      title: newTaskTitle,
      description: newTaskDesc,
      leadId: newTaskLeadId || undefined,
      leadName: leadName || undefined,
      dueDate: newTaskDueDate || new Date().toISOString().split('T')[0],
      completed: false,
      priority: newTaskPriority,
      createdAt: new Date().toISOString()
    };

    try {
      const res = await fetch('/api/v1/tasks/single-update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTask)
      });
      if (res.ok) {
        setTasks(prev => [newTask, ...prev]);
        setShowAddTask(false);
        // Reset form
        setNewTaskTitle('');
        setNewTaskDesc('');
        setNewTaskLeadId('');
        setNewTaskPriority('alta');
        setNewTaskDueDate('');
        if (audioEnabled) {
          playNotificationChime();
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Browser level request native OS notification
  const requestSystemNotificationPermission = () => {
    if (typeof window !== 'undefined' && "Notification" in window) {
      Notification.requestPermission().then((perm) => {
        setNotifPermission(perm);
        if (perm === 'granted') {
          new Notification("Excelente! 🎉 Notificações Ativadas", {
            body: "Pronto! Você receberá alertas do CRM diretamente em sua barra de tarefas mesmo que o site esteja em segundo plano ou fechado.",
            icon: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150"
          });
        }
      });
    }
  };

  // Filter tasks based on selected state
  const filteredTasks = tasks.filter(task => {
    if (taskFilter === 'pendentes') return !task.completed;
    if (taskFilter === 'concluidas') return task.completed;
    return true;
  });

  const unreadCount = notifications.filter(n => !n.read).length;
  const pendingTasksCount = tasks.filter(t => !t.completed).length;

  return (
    <div className="space-y-6" id="tasks-notification-center">
      
      {/* Intro Header Row */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 shadow-xs flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl text-white ${paletteOption === 'red-metallic' ? 'bg-red-650' : 'bg-indigo-600'}`}>
            <CheckSquare className="w-5.5 h-5.5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-neutral-950 dark:text-neutral-50 flex items-center gap-2">
              Gestão de Tarefas & Avisos Comerciais
            </h2>
            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
              Gerencie seus follow-ups comerciais de leads e configure alertas push do sistema em tempo real.
            </p>
          </div>
        </div>

        {/* Audio control & Add Task Button */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onToggleAudio}
            title={audioEnabled ? 'Mutar avisos de som' : 'Habilitar avisos de som'}
            className={`p-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-center text-xs font-semibold w-10.5 h-10.5
              ${audioEnabled 
                ? 'border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-950/40 dark:bg-indigo-950/20 dark:text-indigo-300' 
                : 'border-neutral-200 bg-neutral-50 text-neutral-500 dark:border-white/5 dark:bg-neutral-900'
              }
            `}
          >
            {audioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setShowAddTask(true)}
            className={`px-3 py-2.5 rounded-xl text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-sm cursor-pointer
              ${paletteOption === 'red-metallic' ? 'bg-red-600 hover:bg-red-650' : 'bg-indigo-600 hover:bg-indigo-650'}
            `}
          >
            <Plus className="w-4 h-4" /> Nova Tarefa
          </button>
        </div>
      </div>

      {/* Sub-navigation selector */}
      <div className="flex border-b border-neutral-200 dark:border-neutral-800 gap-4">
        <button
          onClick={() => setActiveSubTab('tarefas')}
          className={`pb-3 line-height[1.5] text-xs font-extrabold relative transition-colors cursor-pointer flex items-center gap-1.5
            ${activeSubTab === 'tarefas' 
              ? 'text-neutral-900 dark:text-neutral-100 font-extrabold' 
              : 'text-neutral-400 dark:text-neutral-500 hover:text-neutral-600'
            }
          `}
        >
          <ChecklistIcon className="w-4 h-4" /> Tarefas Ativas ({pendingTasksCount})
          {activeSubTab === 'tarefas' && (
            <motion.div 
              layoutId="subtab-indicator" 
              className={`absolute bottom-0 left-0 right-0 h-0.5 rounded-full ${paletteOption === 'red-metallic' ? 'bg-red-650' : 'bg-indigo-600'}`} 
            />
          )}
        </button>
        <button
          onClick={() => setActiveSubTab('alertas')}
          className={`pb-3 line-height[1.5] text-xs font-extrabold relative transition-colors cursor-pointer flex items-center gap-1.5
            ${activeSubTab === 'alertas' 
              ? 'text-neutral-900 dark:text-neutral-100 font-extrabold' 
              : 'text-neutral-400 dark:text-neutral-500 hover:text-neutral-600'
            }
          `}
        >
          <Bell className="w-4 h-4" /> Alertas do Sistema ({unreadCount})
          {unreadCount > 0 && (
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>
          )}
          {activeSubTab === 'alertas' && (
            <motion.div 
              layoutId="subtab-indicator" 
              className={`absolute bottom-0 left-0 right-0 h-0.5 rounded-full ${paletteOption === 'red-metallic' ? 'bg-red-650' : 'bg-indigo-600'}`} 
            />
          )}
        </button>
      </div>

      {/* RENDER TASKS SUBTAB */}
      {activeSubTab === 'tarefas' && (
        <div className="space-y-4">
          
          {/* Quick Filter Bar */}
          <div className="flex items-center justify-between bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-850 p-4 rounded-2xl">
            <div className="flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-neutral-450" />
              <span className="text-3xs uppercase font-bold text-neutral-400 tracking-wider">Filtrar Tarefas:</span>
            </div>
            <div className="flex bg-neutral-100 dark:bg-neutral-950 p-0.5 rounded-lg border border-neutral-200 dark:border-neutral-800 text-[10px] font-bold">
              <button
                onClick={() => setTaskFilter('pendentes')}
                className={`px-3 py-1.5 rounded-md cursor-pointer transition-colors ${taskFilter === 'pendentes' ? 'bg-white dark:bg-neutral-850 text-neutral-950 dark:text-neutral-50 shadow-xs' : 'text-neutral-450 hover:text-neutral-600'}`}
              >
                Pendentes
              </button>
              <button
                onClick={() => setTaskFilter('concluidas')}
                className={`px-3 py-1.5 rounded-md cursor-pointer transition-colors ${taskFilter === 'concluidas' ? 'bg-white dark:bg-neutral-850 text-neutral-950 dark:text-neutral-50 shadow-xs' : 'text-neutral-450 hover:text-neutral-600'}`}
              >
                Concluídas
              </button>
              <button
                onClick={() => setTaskFilter('todas')}
                className={`px-3 py-1.5 rounded-md cursor-pointer transition-colors ${taskFilter === 'todas' ? 'bg-white dark:bg-neutral-850 text-neutral-950 dark:text-neutral-50 shadow-xs' : 'text-neutral-450 hover:text-neutral-600'}`}
              >
                Todas
              </button>
            </div>
          </div>

          {/* Task cards list container */}
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl overflow-hidden p-6 space-y-4 max-h-[550px] overflow-y-auto">
            {filteredTasks.length === 0 ? (
              <div className="text-center py-16 flex flex-col items-center justify-center gap-2">
                <ChecklistIcon className="w-12 h-12 text-neutral-300 dark:text-neutral-700 animate-wiggle" />
                <span className="text-xs font-bold text-neutral-400 dark:text-neutral-500">Nenhuma tarefa encontrada</span>
                <span className="text-3xs text-neutral-400 dark:text-neutral-500 max-w-xs mx-auto">
                  Tudo concluído! Crie novas tarefas ou configure o Webhook para receber leads e gerar alertas automaticamente.
                </span>
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {filteredTasks.map((task) => (
                  <motion.div
                    key={task.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={`p-4 rounded-2xl border transition-all relative flex flex-col md:flex-row md:items-center justify-between gap-3
                      ${task.completed 
                        ? 'bg-neutral-50/50 dark:bg-neutral-950/20 border-neutral-100 dark:border-neutral-850 opacity-70' 
                        : 'bg-white border-neutral-200 dark:bg-neutral-900 dark:border-neutral-800 hover:ring-1 hover:ring-indigo-500/10'
                      }
                    `}
                  >
                    {/* Left text and content details */}
                    <div className="flex items-start gap-3.5 flex-grow pr-4">
                      {/* Interactive circular checklist button */}
                      <button
                        onClick={() => handleToggleTask(task.id)}
                        className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center border transition-all cursor-pointer shrink-0 
                          ${task.completed 
                            ? 'bg-emerald-500 border-emerald-500 text-white' 
                            : 'border-neutral-300 hover:border-emerald-500 hover:bg-emerald-50 text-transparent hover:text-emerald-500'
                          }
                        `}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>

                      <div className="space-y-1">
                        <h4 className={`text-xs font-bold leading-snug flex items-center gap-2
                          ${task.completed ? 'line-through text-neutral-450' : 'text-neutral-900 dark:text-neutral-50'}
                        `}>
                          {task.title}
                          
                          {/* Priority Ribbon */}
                          <span className={`text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded-sm shrink-0
                            ${task.priority === 'alta' ? 'bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-400' : ''}
                            ${task.priority === 'media' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400' : ''}
                            ${task.priority === 'baixa' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400' : ''}
                          `}>
                            {task.priority}
                          </span>
                        </h4>
                        
                        <p className={`text-2xs leading-relaxed max-w-xl
                          ${task.completed ? 'text-neutral-400' : 'text-neutral-500 dark:text-neutral-400'}
                        `}>
                          {task.description}
                        </p>

                        {/* Associated Lead, metadata tags */}
                        <div className="flex items-center gap-2 pt-1">
                          {task.leadName && (
                            <span className="text-[9px] bg-neutral-100 dark:bg-neutral-800/80 px-2 py-0.5 rounded-md font-medium text-neutral-600 dark:text-neutral-300 flex items-center gap-1">
                              <Smartphone className="w-2.5 h-2.5 text-neutral-400" />
                              Lead: <strong>{task.leadName}</strong>
                            </span>
                          )}

                          <span className="text-[9px] text-neutral-400 dark:text-neutral-500 flex items-center gap-1 font-mono font-medium uppercase">
                            <Calendar className="w-2.5 h-2.5" />
                            Previsão: {new Date(task.dueDate + 'T12:00:00').toLocaleDateString('pt-BR')}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right action control */}
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="p-1.5 border border-transparent hover:border-rose-100 dark:hover:border-rose-950/30 hover:bg-rose-50 dark:hover:bg-rose-950 text-neutral-450 hover:text-rose-600 rounded-lg transition-colors cursor-pointer self-start md:self-center"
                      title="Excluir tarefa"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>
        </div>
      )}

      {/* RENDER ALERTS & NOTIFICATIONS HUB SUBTAB */}
      {activeSubTab === 'alertas' && (
        <div className="space-y-4">
          
          {/* Big Interactive Native Notifications Permission Card */}
          <div className="bg-gradient-to-br from-neutral-50 to-neutral-100 dark:from-neutral-900/40 dark:to-neutral-900 border border-neutral-250 dark:border-neutral-800 rounded-3xl p-5 space-y-4.5">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-2xl bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-400 shrink-0">
                <Bell className="w-5 h-5 animate-bounce" />
              </div>
              <div className="space-y-1">
                <h4 className="text-xs font-extrabold text-neutral-950 dark:text-neutral-50 flex items-center gap-1.5">
                  Receber Mensagens & Avisos Sem Estar no Site (Avisos do Sistema)
                </h4>
                <p className="text-2xs text-neutral-500 dark:text-neutral-300 leading-normal">
                  Sempre que um cliente enviar uma mensagem por WhatsApp/Instagram ou quando um novo lead entrar em nosso CRM via Webhook, seu computador ou celular poderá mostrar um alerta pop-up na mesma hora. Isto funciona mesmo com o site fechado ou em segundo plano!
                </p>
              </div>
            </div>

            {/* Verification of permissions statuses */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-neutral-200 dark:border-neutral-850">
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold text-neutral-400">Autorização no seu Sistema:</span>
                
                {/* Badge layout depending on permission */}
                {notifPermission === 'granted' && (
                  <span className="text-3xs font-extrabold text-emerald-800 bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400 px-2.5 py-1 rounded-full flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-500" /> ALERTAS ATIVADOS NO SEU PC
                  </span>
                )}
                {notifPermission === 'denied' && (
                  <span className="text-3xs font-extrabold text-rose-800 bg-rose-100 dark:bg-rose-950/40 dark:text-rose-400 px-2.5 py-1 rounded-full flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3 text-rose-500" /> BLOQUEADO PELO NAVEGADOR
                  </span>
                )}
                {notifPermission === 'default' && (
                  <span className="text-3xs font-extrabold text-amber-800 bg-amber-100 dark:bg-amber-950/40 dark:text-amber-400 px-2.5 py-1 rounded-full flex items-center gap-1">
                    <Info className="w-3 h-3 text-amber-500 animate-pulse" /> SOLICITAÇÃO PENDENTE
                  </span>
                )}
                {notifPermission === 'unsupported' && (
                  <span className="text-3xs font-extrabold text-neutral-500 bg-neutral-100 p-1 rounded-md">
                    NÃO SUPORTADO NESTE DISPOSITIVO
                  </span>
                )}
              </div>

              {/* Request Button */}
              {notifPermission !== 'granted' && notifPermission !== 'unsupported' && (
                <button
                  type="button"
                  onClick={requestSystemNotificationPermission}
                  className={`px-4 py-2 rounded-xl text-white font-extrabold text-xs transition-colors cursor-pointer shadow-sm
                    ${paletteOption === 'red-metallic' ? 'bg-red-600 hover:bg-red-650' : 'bg-indigo-650 hover:bg-indigo-750'}
                  `}
                >
                  Ativar Alertas Push do Navegador ⚡
                </button>
              )}

              {notifPermission === 'granted' && (
                <span className="text-3xs text-neutral-400 dark:text-neutral-500 font-medium italic">
                  Tudo pronto! Seu navegador possui autorização ativa.
                </span>
              )}

              {notifPermission === 'denied' && (
                <span className="text-3xs text-rose-500 font-semibold max-w-xs leading-tight">
                  Clique no cadeado ao lado da barra de endereço do navegador e mude o botão "Notificações" para "Permitir"!
                </span>
              )}
            </div>
          </div>

          {/* Normal Alertas notifications list */}
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl overflow-hidden p-6 max-h-[450px] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-850">
              <h4 className="text-xs font-bold text-neutral-900 dark:text-neutral-200 flex items-center gap-1.5">
                <Bell className="w-4 h-4 text-neutral-400" /> Histórico de Alertas Recentes ({unreadCount} não lidas)
              </h4>
              {notifications.length > 0 && (
                <button
                  onClick={onClearAll}
                  className="text-3xs font-bold text-rose-500 hover:text-rose-600 flex items-center gap-1 cursor-pointer"
                >
                  <Trash className="w-3 h-3" /> Limpar Histórico
                </button>
              )}
            </div>

            {notifications.length === 0 ? (
              <div className="text-center py-10 flex flex-col items-center justify-center gap-1">
                <Bell className="w-10 h-10 text-neutral-200 dark:text-neutral-800" />
                <span className="text-3xs font-medium text-neutral-400 dark:text-neutral-500">Histórico de alertas vazio</span>
              </div>
            ) : (
              <AnimatePresence initial={false}>
                {notifications.map((notif) => (
                  <motion.div
                    key={notif.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    className={`flex gap-3.5 p-3.5 rounded-2xl border transition-all relative
                      ${notif.read 
                        ? 'bg-neutral-50/40 dark:bg-neutral-950/10 border-neutral-100 dark:border-neutral-900 opacity-85' 
                        : 'bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800'
                      }
                    `}
                  >
                    {/* Rounded badge indicator inside notifications */}
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0
                      ${notif.type === 'new_lead' ? 'bg-sky-500' : ''}
                      ${notif.type === 'new_message' ? 'bg-pink-500' : ''}
                      ${notif.type === 'status_change' ? 'bg-purple-500' : ''}
                      ${notif.type === 'automation_fired' ? 'bg-amber-500' : ''}
                    `}>
                      {notif.type === 'new_lead' && <Bell className="w-4 h-4" />}
                      {notif.type === 'new_message' && <Instagram className="w-4 h-4" />}
                      {notif.type === 'status_change' && <Zap className="w-4 h-4" />}
                      {notif.type === 'automation_fired' && <Zap className="w-4 h-4" />}
                    </div>

                    <div className="flex-1 min-w-0 pr-6">
                      <h4 className={`text-xs text-neutral-900 dark:text-neutral-50 leading-snug ${notif.read ? 'font-medium' : 'font-extrabold'}`}>
                        {notif.title}
                      </h4>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 leading-normal mt-0.5 whitespace-pre-line">
                        {notif.body}
                      </p>
                      <span className="text-[9px] text-neutral-400 dark:text-neutral-500 font-mono font-medium block mt-1 uppercase">
                        {new Date(notif.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                    </div>

                    {!notif.read && (
                      <button
                        onClick={() => onMarkRead(notif.id)}
                        className="absolute top-3.5 right-3.5 p-1 rounded-md border border-neutral-200 hover:border-indigo-500 hover:bg-indigo-50 dark:border-white/5 dark:hover:bg-indigo-950/20 text-neutral-450 hover:text-indigo-500 transition-colors cursor-pointer"
                        title="Marcar lida"
                      >
                        <Check className="w-3 h-3" />
                      </button>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>
        </div>
      )}

      {/* CREATE NEW TASK MODAL DIALOG */}
      <AnimatePresence>
        {showAddTask && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs select-none">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-neutral-900 p-6 rounded-3xl border border-neutral-200 dark:border-neutral-800 w-full max-w-md shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-neutral-950 dark:text-neutral-50 flex items-center gap-1.5">
                  <CheckSquare className="w-4.5 h-4.5 text-indigo-500" /> Criar Nova Tarefa CRM
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAddTask(false)}
                  className="p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400 rounded-md transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateTask} className="space-y-3.5">
                {/* Title */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-neutral-450">Título da Tarefa</label>
                  <input
                    type="text"
                    required
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder="Ex: Enviar contrato de prestação"
                    className="w-full text-xs px-3 py-2 border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-150 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
                  />
                </div>

                {/* Description */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-neutral-450 flex items-center justify-between">
                    <span>Descrição / Instruções</span>
                    <span className="text-[9px] text-amber-500 font-semibold flex items-center gap-0.5"><Sparkles className="w-2.5 h-2.5" /> Dica comercial</span>
                  </label>
                  <textarea
                    value={newTaskDesc}
                    onChange={(e) => setNewTaskDesc(e.target.value)}
                    placeholder="Detalhes ou observações necessárias."
                    rows={2}
                    className="w-full text-xs px-3 py-2 border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-150 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-indigo-500 resize-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3.5">
                  {/* Select Lead link */}
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-neutral-450">Vincular Lead (Opcional)</label>
                    <select
                      value={newTaskLeadId}
                      onChange={(e) => setNewTaskLeadId(e.target.value)}
                      className="w-full text-xs px-2.5 py-2 border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-150 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                    >
                      <option value="">Nenhum lead</option>
                      {leads.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Priority level */}
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-neutral-450">Prioridade</label>
                    <select
                      value={newTaskPriority}
                      onChange={(e) => setNewTaskPriority(e.target.value as any)}
                      className="w-full text-xs px-2.5 py-2 border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-150 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                    >
                      <option value="alta">Alta</option>
                      <option value="media">Média</option>
                      <option value="baixa">Baixa</option>
                    </select>
                  </div>
                </div>

                {/* Due date selector */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-neutral-450 font-sans">Data Limite (Prazo Máximo)</label>
                  <input
                    type="date"
                    value={newTaskDueDate}
                    onChange={(e) => setNewTaskDueDate(e.target.value)}
                    className="w-full text-xs px-3 py-2 border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-150 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                  />
                </div>

                {/* Submit actions */}
                <div className="flex gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddTask(false)}
                    className="flex-1 py-2 rounded-xl text-neutral-500 bg-neutral-100 hover:bg-neutral-150 dark:bg-neutral-800 dark:hover:bg-neutral-750 dark:text-neutral-350 font-bold text-xs cursor-pointer transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className={`flex-1 py-2 rounded-xl text-white font-bold text-xs cursor-pointer transition-colors shadow-sm
                      ${paletteOption === 'red-metallic' ? 'bg-red-650 hover:bg-red-750' : 'bg-indigo-600 hover:bg-indigo-700'}
                    `}
                  >
                    Salvar Tarefa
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
