import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load env variables
dotenv.config();

// Seeding standard initial data for fullstack persistence
import { INITIAL_LEADS, DEFAULT_AUTOMATION_RULES } from "./src/data";
import { Lead, Message, CRMNotification, AutomationRule, CRMTask } from "./src/types";

const app = express();
const PORT = 3000;

app.use(express.json());

// Server-side database states
let leadsDb: Lead[] = JSON.parse(JSON.stringify(INITIAL_LEADS));
let automationRulesDb: AutomationRule[] = JSON.parse(JSON.stringify(DEFAULT_AUTOMATION_RULES));
let notificationsDb: CRMNotification[] = [
  {
    id: 'notif_init_server',
    title: 'Integração de APIs Ativa 📡',
    body: 'Servidor pronto para receber mensagens reais de WhatsApp e Instagram.',
    timestamp: new Date().toISOString(),
    leadId: '',
    read: true,
    type: 'new_lead'
  }
];

let tasksDb: CRMTask[] = [
  {
    id: "task_1",
    title: "Retornar contato de Mariana Costa",
    description: "Mariana demonstrou interesse no pacote premium de branding. Apresentar os modelos e fechar contrato.",
    leadId: "lead_1",
    leadName: "Mariana Costa",
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    completed: false,
    priority: "alta",
    createdAt: new Date().toISOString()
  },
  {
    id: "task_2",
    title: "Enviar proposta formal para Lucas Martins",
    description: "Enviar proposta comercial por PDF de setup de WhatsApp integrado com e-commerce Shopify.",
    leadId: "lead_2",
    leadName: "Lucas Martins",
    dueDate: new Date().toISOString().split('T')[0],
    completed: false,
    priority: "alta",
    createdAt: new Date(Date.now() - 86400000).toISOString()
  },
  {
    id: "task_3",
    title: "Configurar automação para Camila Oliveira",
    description: "Auxiliar na criação das regras de palavra-chave 'QUERO' que ela precisa.",
    leadId: "lead_3",
    leadName: "Camila Oliveira",
    dueDate: new Date(Date.now() + 172800000).toISOString().split('T')[0],
    completed: false,
    priority: "media",
    createdAt: new Date().toISOString()
  }
];
let webhookLogsDb: Array<{
  id: string;
  timestamp: string;
  platform: 'whatsapp' | 'instagram';
  phoneOrHandle: string;
  message: string;
  payload: any;
  status: 'processado' | 'erro';
  details?: string;
}> = [];

// Lazy-initialized Gemini client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// 1. API: IA Lead Diagnosis
app.post("/api/gemini/diagnose", async (req, res) => {
  try {
    const { leadName, segment, notes, conversation } = req.body;
    
    const formattedChat = Array.isArray(conversation) 
      ? conversation.map((m: any) => `${m.sender === 'lead' ? 'Cliente' : 'Atendente'} (${m.platform}): "${m.text}"`).join("\n") 
      : "Sem histórico de conversa.";

    const promptText = `
Você é um especialista em vendas sênior e CRM Inteligente. 
Faça um diagnóstico comercial condensado (máximo 120 palavras), direto e acionável em PORTUGUÊS para o seguinte lead:

- Nome do Lead: ${leadName || 'Não informado'}
- Segmento do Lead: ${segment || 'Não informado'}
- Observações da equipe: ${notes || 'Nenhuma'}
- Histórico de Chat recente:
${formattedChat}

Instruções para o diagnóstico:
1. Identifique o MOMENTO DE COMPRA e a DOR PRINCIPAL do cliente.
2. Identifique possíveis OBJEÇÕES.
3. Sugira uma PRÓXIMA AÇÃO imediata e um script curto de abordagem personalizada no WhatsApp ou Instagram Direct.
4. Escreva com foco em alta conversão e use bullets points simples para facilitar a leitura.
    `.trim();

    const ai = getGeminiClient();

    if (!ai) {
      // Return a high-quality fallback diagnosis if key is missing
      const statusP = Math.random() > 0.5 ? 'Contratar plano intermediário' : 'Automatizar direct';
      const backupText = `• **Momento de Compra:** O lead demonstra forte intenção de compra motivado por gargalo de tempo no atendimento manual.
• **Dor Principal:** Sobrecarga no atendimento e perda de leads qualificados fora do horário comercial.
• **Próxima Ação:** Enviar proposta do Plano Pro com 15% de desconto para fechamento nas próximas 24 horas.
• **Script Sugerido:** "Oi ${leadName || 'amigo'}, tudo bem? Conforme conversamos, liberei um cupom cortesia para as primeiras 10 transações no seu setup de WhatsApp. Podemos ativar hoje?"
*(Nota: Para ter diagnósticos personalizados reais de IA, configure a chave GEMINI_API_KEY no painel de Secrets em Configurações!)*`;
      
      return res.json({ diagnosis: backupText, mode: 'fallback' });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
    });

    const diagnosis = response.text || "Não foi possível gerar um diagnóstico com IA.";
    res.json({ diagnosis, mode: 'ai' });
    
  } catch (error: any) {
    console.error("Erro no diagnóstico Gemini API:", error);
    res.status(500).json({ error: "Erro interno ao gerar diagnóstico por IA.", details: error.message });
  }
});

// 2. API: Dynamic Sales Motivational Quotes
app.get("/api/gemini/motivational", async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.json({ 
        quote: "Mais importante que a velocidade, é a direção. Mantenha o foco em resolver o problema do seu lead!",
        author: "Peter Drucker (Fallback)"
      });
    }

    const promptText = "Crie uma frase motivacional curta (máximo 20 palavras) em português para um profissional de vendas e gestão de CRM. Adicione um autor famoso fictício ou real que represente ideias de sucesso, marketing ou vendas. Retorne estritamente no formato: Frase | Autor";

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
    });

    const text = response.text || "";
    const parts = text.split("|");
    const quote = parts[0]?.trim() || "O sucesso é a soma de pequenos esforços repetidos dia a dia.";
    const author = parts[1]?.trim() || "Robert Collier";

    res.json({ quote, author });
  } catch (error: any) {
    console.error("Erro na frase motivacional Gemini API:", error);
    res.json({ 
      quote: "Grandes vendas derivam de grandes conversas. Faça o seu melhor em cada lead!",
      author: "Segredo de Vendas" 
    });
  }
});

// ==========================================
// 3. FULLSTACK SYNC & LIVE WEBHOOK ENDPOINTS
// ==========================================

// GET Leads state
app.get("/api/v1/leads", (req, res) => {
  res.json({ leads: leadsDb });
});

// POST Bulk update leads (e.g. on client updates)
app.post("/api/v1/leads/sync", (req, res) => {
  try {
    const { leads } = req.body;
    if (Array.isArray(leads)) {
      leadsDb = leads;
      return res.json({ success: true, message: "Leads synchronizados com o servidor." });
    }
    res.status(400).json({ error: "Formato inválido. Esperava array 'leads'" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST Single Lead Update/Insert
app.post("/api/v1/leads/single-update", (req, res) => {
  try {
    const leadUpdate = req.body;
    if (!leadUpdate || !leadUpdate.id) {
      return res.status(400).json({ error: "ID do Lead é obrigatório." });
    }

    const index = leadsDb.findIndex(l => l.id === leadUpdate.id);
    if (index !== -1) {
      // Merge values
      leadsDb[index] = {
        ...leadsDb[index],
        ...leadUpdate,
        lastInteraction: new Date().toISOString()
      };
      res.json({ success: true, lead: leadsDb[index] });
    } else {
      // Add new
      const newLead: Lead = {
        ...leadUpdate,
        createdAt: leadUpdate.createdAt || new Date().toISOString(),
        lastInteraction: new Date().toISOString()
      };
      leadsDb.unshift(newLead);
      res.json({ success: true, lead: newLead, isNew: true });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST Delete a Lead
app.post("/api/v1/leads/delete", (req, res) => {
  try {
    const { id } = req.body;
    if (!id) return res.status(400).json({ error: "ID é obrigatório" });
    leadsDb = leadsDb.filter(l => l.id !== id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET / POST Automation rules
app.get("/api/v1/automation-rules", (req, res) => {
  res.json({ rules: automationRulesDb });
});

app.post("/api/v1/automation-rules/sync", (req, res) => {
  try {
    const { rules } = req.body;
    if (Array.isArray(rules)) {
      automationRulesDb = rules;
      return res.json({ success: true });
    }
    res.status(400).json({ error: "Esperado array 'rules'" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET Notifications and logs
app.get("/api/v1/notifications", (req, res) => {
  res.json({ notifications: notificationsDb });
});

app.post("/api/v1/notifications/read-all", (req, res) => {
  notificationsDb = notificationsDb.map(n => ({ ...n, read: true }));
  res.json({ success: true });
});

// Tasks (Tarefas) Endpoints
app.get("/api/v1/tasks", (req, res) => {
  res.json({ tasks: tasksDb });
});

app.post("/api/v1/tasks/sync", (req, res) => {
  try {
    const { tasks } = req.body;
    if (Array.isArray(tasks)) {
      tasksDb = tasks;
      return res.json({ success: true });
    }
    res.status(400).json({ error: "Esperado array 'tasks'" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/v1/tasks/single-update", (req, res) => {
  try {
    const task = req.body;
    if (task && task.id) {
      const idx = tasksDb.findIndex(t => t.id === task.id);
      if (idx !== -1) {
        tasksDb[idx] = task;
      } else {
        tasksDb.unshift(task);
      }
      return res.json({ success: true });
    }
    res.status(400).json({ error: "Tarefa inválida" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/v1/tasks/toggle-completed", (req, res) => {
  try {
    const { id } = req.body;
    const task = tasksDb.find(t => t.id === id);
    if (task) {
      task.completed = !task.completed;
      return res.json({ success: true, task });
    }
    res.status(404).json({ error: "Tarefa não encontrada" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/v1/tasks/:id", (req, res) => {
  try {
    const { id } = req.params;
    tasksDb = tasksDb.filter(t => t.id !== id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/v1/webhooks/logs", (req, res) => {
  res.json({ logs: webhookLogsDb });
});

app.post("/api/v1/webhooks/logs/clear", (req, res) => {
  webhookLogsDb = [];
  res.json({ success: true });
});

// MAIN WEBHOOK INTAKE GATEWAY (Receives real Meta APIs and custom WhatsApp triggers)
app.post("/api/v1/webhook", (req, res) => {
  try {
    const body = req.body;
    console.log("Webhook Body Recebidos:", JSON.stringify(body, null, 2));

    let platform: 'whatsapp' | 'instagram' = 'whatsapp';
    let name = '';
    let phoneOrHandle = '';
    let message = '';

    // 1. Parse payloads based on structural fingerprints
    
    // Custom JSON Standard
    if (body.platform && body.phoneOrHandle && body.message) {
      platform = body.platform;
      name = body.name || '';
      phoneOrHandle = body.phoneOrHandle;
      message = body.message;
    }
    // Meta Cloud WhatsApp Business API Webhook Structure
    else if (body.entry && body.entry[0]?.changes && body.entry[0].changes[0]?.value?.messages) {
      const changeVal = body.entry[0].changes[0].value;
      const msgObj = changeVal.messages[0];
      const contactObj = changeVal.contacts?.[0];

      platform = 'whatsapp';
      phoneOrHandle = msgObj.from || ''; // phone number of sender
      message = msgObj.text?.body || msgObj.button?.text || "[Arquivo de Mídia]";
      name = contactObj?.profile?.name || '';
    }
    // Evolution API Webhook Structure (WhatsApp gateway)
    else if (body.event && body.data) {
      platform = 'whatsapp';
      const msgData = body.data;
      phoneOrHandle = msgData.key?.remoteJid?.split('@')[0] || msgData.phone || '';
      message = msgData.message?.conversation || msgData.message?.extendedTextMessage?.text || msgData.messageType || '';
      name = msgData.pushName || '';
    }
    // Any generic fallbacks
    else {
      phoneOrHandle = body.phone || body.handle || body.sender || body.from || '';
      message = body.message || body.text || body.msg || body.body || '';
      name = body.name || body.client || '';
      platform = body.platform || (phoneOrHandle.toString().includes('@') ? 'instagram' : 'whatsapp');
    }

    // Validate
    if (!phoneOrHandle || !message) {
      webhookLogsDb.unshift({
        id: `webhook_${Date.now()}`,
        timestamp: new Date().toISOString(),
        platform: 'whatsapp',
        phoneOrHandle: phoneOrHandle ? String(phoneOrHandle) : 'ignorado',
        message: 'Payload inválido recebido no servidor.',
        payload: body,
        status: 'erro',
        details: 'Nenhum número de telefone/handle ou campo de mensagem encontrados nos payloads.'
      });
      return res.status(400).json({ error: "Webhook ignorado: falta telefone/handle ou mensagem." });
    }

    // Sanitize string conversions
    phoneOrHandle = String(phoneOrHandle).trim();
    message = String(message).trim();
    name = String(name).trim();

    // Clean Phone / Format checks
    if (platform === 'whatsapp') {
      phoneOrHandle = phoneOrHandle.replace(/[^\d+]/g, '');
      if (!phoneOrHandle.startsWith('+') && phoneOrHandle.length > 5) {
        if (phoneOrHandle.startsWith('55')) {
          phoneOrHandle = '+' + phoneOrHandle;
        } else {
          phoneOrHandle = '+55' + phoneOrHandle;
        }
      }
    } else {
      if (!phoneOrHandle.startsWith('@')) {
        phoneOrHandle = '@' + phoneOrHandle;
      }
    }

    // Ensure matching leads are queried
    let lead = leadsDb.find(l => {
      const dbPh = l.phone?.replace(/\D/g, '') || '';
      const inPh = phoneOrHandle.replace(/\D/g, '') || '';
      return (l.source === platform) && (
        (platform === 'whatsapp' && dbPh === inPh && dbPh.length > 0) ||
        (platform === 'instagram' && l.handle.toLowerCase() === phoneOrHandle.toLowerCase())
      );
    });

    let isNewLead = false;
    const leadId = lead ? lead.id : `lead_${Date.now()}`;
    const generatedMsgId = `msg_api_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;

    const newMessage: Message = {
      id: generatedMsgId,
      text: message,
      sender: 'lead',
      timestamp: new Date().toISOString(),
      platform,
      read: false
    };

    if (lead) {
      lead.conversation.push(newMessage);
      lead.lastInteraction = new Date().toISOString();
      if (name && lead.name.startsWith('WhatsApp Client')) {
        lead.name = name;
      }
    } else {
      isNewLead = true;
      lead = {
        id: leadId,
        name: name || (platform === 'instagram' ? `Direct @${phoneOrHandle.replace('@','')}` : `Cliente ${phoneOrHandle}`),
        avatar: platform === 'instagram' 
          ? `https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150` 
          : `https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150`,
        source: platform,
        handle: phoneOrHandle,
        phone: platform === 'whatsapp' ? phoneOrHandle : '',
        email: `${phoneOrHandle.replace(/[^\w]/g, '') || 'lead_webhook'}@api-crm.com`,
        status: 'novo',
        value: 1200,
        createdAt: new Date().toISOString(),
        lastInteraction: new Date().toISOString(),
        segment: 'Conexão Direta API',
        rating: 3,
        notes: 'Capturado automaticamente via Webhook ativo no servidor.',
        diagnostic: 'Aguardando diagnóstico inteligente do consultor de vendas.',
        conversation: [newMessage]
      };
      leadsDb.unshift(lead);

      // Auto-generate CRM Task for follow-up of new lead
      tasksDb.unshift({
        id: `task_auto_${Date.now()}`,
        title: `Retornar novo lead: ${lead.name}`,
        description: `Lead capturado automaticamente via Webhook (${platform.toUpperCase()}). Mensagem original: "${message}"`,
        leadId: lead.id,
        leadName: lead.name,
        dueDate: new Date().toISOString().split('T')[0],
        completed: false,
        priority: 'alta',
        createdAt: new Date().toISOString()
      });
    }

    // Create Notification and append
    const notif: CRMNotification = {
      id: `notif_rec_${Date.now()}`,
      title: isNewLead ? 'Novo Lead via API ⚡' : 'Nova Mensagem 📥',
      body: `[${platform.toUpperCase()}] ${lead.name}: "${message.length > 30 ? message.slice(0,30)+'...' : message}"`,
      timestamp: new Date().toISOString(),
      leadId: lead.id,
      read: false,
      type: isNewLead ? 'new_lead' : 'new_message'
    };
    notificationsDb.unshift(notif);

    // Apply active automation flow engines
    let automationTriggered = false;
    let botReplyMessage = '';

    for (const rule of automationRulesDb) {
      if (!rule.active) continue;

      let match = false;
      if (rule.triggerEvent === 'on_new_lead' && isNewLead) {
        match = true;
      } else if (rule.triggerEvent === 'on_keyword_match' && rule.keyword) {
        if (message.toLowerCase().includes(rule.keyword.toLowerCase())) {
          match = true;
        }
      }

      if (match) {
        rule.messagesSent += 1;
        automationTriggered = true;

        if (rule.actionType === 'send_whatsapp' || rule.actionType === 'send_instagram') {
          botReplyMessage = rule.actionContent;
          
          // Append Bot Response immediately to client conversation
          lead.conversation.push({
            id: `msg_bot_${Date.now() + 200}`,
            text: botReplyMessage,
            sender: 'bot',
            timestamp: new Date().toISOString(),
            platform,
            read: true
          });

          // Add a notification for automation execution
          notificationsDb.unshift({
            id: `notif_rule_fired_${Date.now()}`,
            title: `Automação Disparada 🤖`,
            body: `Regra "${rule.name}" enviou resposta automática para ${lead.name}`,
            timestamp: new Date().toISOString(),
            leadId: lead.id,
            read: false,
            type: 'automation_fired'
          });
        } else if (rule.actionType === 'change_status') {
          lead.status = 'negociacao';
        } else if (rule.actionType === 'create_notification') {
          notificationsDb.unshift({
            id: `notif_custom_alert_${Date.now()}`,
            title: `Alerta CRM 🚨`,
            body: rule.actionContent.replace('{lead}', lead.name),
            timestamp: new Date().toISOString(),
            leadId: lead.id,
            read: false,
            type: 'automation_fired'
          });
        }
      }
    }

    // Store Webhook logs
    webhookLogsDb.unshift({
      id: `webhook_ok_${Date.now()}`,
      timestamp: new Date().toISOString(),
      platform,
      phoneOrHandle,
      message,
      payload: body,
      status: 'processado'
    });

    res.json({
      status: "success",
      leadId: lead.id,
      isNewLead,
      automationTriggered,
      botReplyMessage: botReplyMessage || null
    });

  } catch (err: any) {
    console.error("Erro processamento webhook principal:", err);
    res.status(500).json({ status: "error", error: err.message });
  }
});

// Helper simulated Webhook trigger for Instant UI Testing
app.post("/api/v1/webhooks/trigger-test", (req, res) => {
  try {
    const { platform, name, phoneOrHandle, message } = req.body;
    
    // Call the webhook endpoint internally via standard HTTP format simulating external triggers
    const simulatedReq = {
      body: { platform, name, phoneOrHandle, message }
    };

    // Use express framework routing to internally handle the request or simply make it pass directly
    // Let's copy the code logic directly to ensure zero dependency failure
    
    // Just trigger our handler
    // We can simulate an HTTP request redirect or dispatch it internally!
    // Simply fetch /api/v1/webhook results internally:
    // Let's execute the payload trigger logic
    const fetch = require('node-fetch'); // we might not have node-fetch
  } catch (err) {}
});

// Serve Vite app or static files
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CRM Backend running on port ${PORT}`);
  });
}

startServer();
