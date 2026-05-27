export type LeadStatus = 'novo' | 'contato' | 'negociacao' | 'ganho' | 'perdido';
export type LeadSource = 'instagram' | 'whatsapp' | 'organico' | 'manual';

export interface Message {
  id: string;
  text: string;
  sender: 'lead' | 'user' | 'system' | 'bot';
  timestamp: string; // ISO string
  platform: 'instagram' | 'whatsapp';
  read: boolean;
}

export interface Lead {
  id: string;
  name: string;
  avatar: string;
  source: LeadSource;
  handle: string; // e.g., @juliana_sales or +55 11 99999-9999
  phone: string;
  email: string;
  status: LeadStatus;
  value: number; // Potential monetary value
  createdAt: string; // ISO string
  lastInteraction: string; // ISO string
  conversation: Message[];
  diagnostic: string | null;
  notes: string;
  secretary?: string; // Name of the secretary or assistant registered for the lead
  rating: number; // 1 to 5 stars
  segment: string; // e.g., 'Moda', 'Tecnologia', 'Serviços'
}

export interface AutomationRule {
  id: string;
  name: string;
  triggerEvent: 'on_new_lead' | 'on_status_change' | 'on_no_reply_24h' | 'on_keyword_match';
  keyword?: string; // e.g., "valores", "ajuda", "preço"
  actionType: 'send_whatsapp' | 'send_instagram' | 'change_status' | 'create_notification';
  actionContent: string;
  delayMinutes: number;
  active: boolean;
  messagesSent: number;
}

export interface CRMNotification {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  leadId: string;
  read: boolean;
  type: 'new_lead' | 'new_message' | 'status_change' | 'automation_fired';
}

export interface CRMTask {
  id: string;
  title: string;
  description: string;
  leadId?: string;
  leadName?: string;
  dueDate: string;
  completed: boolean;
  priority: 'alta' | 'media' | 'baixa';
  createdAt: string;
}

export interface MotivationalQuote {
  id: string;
  text: string;
  author: string;
}

export interface CRMSyncConfig {
  rdStation: { connected: boolean; lastSync: string | null; autoSync: boolean };
  hubspot: { connected: boolean; lastSync: string | null; autoSync: boolean };
  pipefy: { connected: boolean; lastSync: string | null; autoSync: boolean };
}
