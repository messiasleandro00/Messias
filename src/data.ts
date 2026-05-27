import { Lead, AutomationRule, MotivationalQuote } from './types';

export const INITIAL_MOTIVATIONAL_QUOTES: MotivationalQuote[] = [
  {
    id: '1',
    text: "O sucesso não consiste em nunca errar, mas em nunca cometer o mesmo erro uma segunda vez.",
    author: "George Bernard Shaw"
  },
  {
    id: '2',
    text: "A determinação de hoje é o sucesso de amanhã. Continue convertendo seus leads!",
    author: "CRM Coach"
  },
  {
    id: '3',
    text: "Clientes não compram o que você faz, eles compram o porquê de você fazer.",
    author: "Simon Sinek"
  },
  {
    id: '4',
    text: "Grandes coisas são feitas por um conjunto de pequenas coisas reunidas.",
    author: "Vincent Van Gogh"
  },
  {
    id: '5',
    text: "A melhor maneira de prever o futuro é criá-lo. Cada contato é uma oportunidade.",
    author: "Peter Drucker"
  },
  {
    id: '6',
    text: "Vender é construir relacionamentos de confiança. Dedique tempo a entender a dor do seu lead.",
    author: "Especialista em Vendas"
  }
];

export const INITIAL_LEADS: Lead[] = [
  {
    id: 'lead_1',
    name: 'Mariana Costa',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    source: 'instagram',
    handle: '@mari_costa_design',
    phone: '+55 (11) 98765-4321',
    email: 'mariana.costa@gmail.com',
    status: 'novo',
    value: 2500,
    createdAt: '2026-05-27T08:30:00Z',
    lastInteraction: '2026-05-27T14:15:00Z',
    segment: 'Marketing & Design',
    rating: 4,
    notes: 'Demonstrou muito interesse no pacote premium de branding. Veio através de um Story do Instagram sobre automação.',
    diagnostic: 'Lead altamente qualificado. Mariana possui uma agência de design boutique em expansão e precisa padronizar o funil de atendimento dos clientes dela. Demonstrou urgência, pois está perdendo contatos no direct. Recomendado ofertar o plano Corporate com fluxo personalizado.',
    conversation: [
      {
        id: 'msg_1_1',
        text: 'Olá! Vi o post de vocês sobre CRM com IA e gostaria de saber as tabelas de valores.',
        sender: 'lead',
        timestamp: '2026-05-27T08:30:00Z',
        platform: 'instagram',
        read: true
      },
      {
        id: 'msg_1_2',
        text: 'Olá Mariana! Que ótimo ter você por aqui. Nosso CRM possui planos que variam de acordo com o número de leads e integrações ativas. Para te dar a melhor solução, qual o seu segmento hoje?',
        sender: 'user',
        timestamp: '2026-05-27T08:35:00Z',
        platform: 'instagram',
        read: true
      },
      {
        id: 'msg_1_3',
        text: 'Nós somos uma agência de branding/design. Temos cerca de 50 novas conversas por dia no Instagram e estamos com dificuldades de acompanhar tudo de forma organizada.',
        sender: 'lead',
        timestamp: '2026-05-27T08:42:00Z',
        platform: 'instagram',
        read: true
      },
      {
        id: 'msg_1_4',
        text: 'Entendi perfeitamente! 50 conversações diárias sem um CRM integrado causam muita perda de lead. Vocês já usam alguma ferramenta para disparos ou atendimento?',
        sender: 'user',
        timestamp: '2026-05-27T08:45:00Z',
        platform: 'instagram',
        read: true
      },
      {
        id: 'msg_1_5',
        text: 'Não estamos usando nenhuma agora. Perco muito tempo digitando as mesmas coisas.',
        sender: 'lead',
        timestamp: '2026-05-27T14:15:00Z',
        platform: 'instagram',
        read: false
      }
    ]
  },
  {
    id: 'lead_2',
    name: 'Lucas Martins',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    source: 'whatsapp',
    handle: '+55 (21) 99888-7777',
    phone: '+55 (21) 99888-7777',
    email: 'lucas.martins@outlook.com',
    status: 'negociacao',
    value: 5400,
    createdAt: '2026-05-25T11:00:00Z',
    lastInteraction: '2026-05-27T10:20:00Z',
    segment: 'E-commerce',
    rating: 5,
    notes: 'Quer integrar a loja de dropshipping com WhatsApp automático para recuperação de carrinhos abandonados.',
    diagnostic: 'Lucas possui tíquete médio de R$ 320 e taxa de carrinhos abandonados de 68%. O diagnóstico indica que recuperações rápidas por WhatsApp dentro dos primeiros 15 minutos aumentam a conversão dele em até 22%. Proposta comercial enviada.',
    conversation: [
      {
        id: 'msg_2_1',
        text: 'Preciso de uma automação de WhatsApp que conecte no meu e-commerce Shopify para enviar boleto e pix pendente.',
        sender: 'lead',
        timestamp: '2026-05-25T11:00:00Z',
        platform: 'whatsapp',
        read: true
      },
      {
        id: 'msg_2_2',
        text: 'Olá Lucas! Sim, nossa plataforma faz exatamente isso de forma nativa e em tempo real. Sempre que um carrinho for abandonado ou PIX gerado, dispararemos o fluxo correto com link dinâmico.',
        sender: 'user',
        timestamp: '2026-05-25T11:05:00Z',
        platform: 'whatsapp',
        read: true
      },
      {
        id: 'msg_2_3',
        text: 'Show! Qual o preço desse setup? E o custo mensal?',
        sender: 'lead',
        timestamp: '2026-05-25T11:12:00Z',
        platform: 'whatsapp',
        read: true
      },
      {
        id: 'msg_2_4',
        text: 'O setup inicial com mapeamento das triggers é R$ 400 (taxa única) e a mensalidade é R$ 199. Vou te enviar a proposta formal por PDF.',
        sender: 'user',
        timestamp: '2026-05-25T11:18:00Z',
        platform: 'whatsapp',
        read: true
      },
      {
        id: 'msg_2_5',
        text: 'Excelente, acabei de ler a proposta e gostei bastante. Vou formalizar com meu sócio e te dou a resposta final hoje a tarde!',
        sender: 'lead',
        timestamp: '2026-05-27T10:20:00Z',
        platform: 'whatsapp',
        read: false
      }
    ]
  },
  {
    id: 'lead_3',
    name: 'Camila Oliveira',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
    source: 'instagram',
    handle: '@camila_oliveira_semijoias',
    phone: '+55 (31) 98877-6655',
    email: 'contato@camilaoliveira.com.br',
    status: 'contato',
    value: 1200,
    createdAt: '2026-05-26T16:45:00Z',
    lastInteraction: '2026-05-26T17:10:00Z',
    segment: 'Moda & Varejo',
    rating: 3,
    notes: 'Dúvidas sobre o funcionamento de respostas automáticas do Instagram e respostas rápidas guiadas por botões.',
    diagnostic: 'Camila vende semijoias de luxo pelo direct. Tem gargalo nas respostas de preço. Indicado criar botões rápidos no WhatsApp e Instagram detalhando catálogo de coleções para filtrar leads curiosos.',
    conversation: [
      {
        id: 'msg_3_1',
        text: 'Olá! Como funciona a integração de direct do Instagram? Consigo disparar respostas se a pessoa comentar "QUERO" num post?',
        sender: 'lead',
        timestamp: '2026-05-26T16:45:00Z',
        platform: 'instagram',
        read: true
      },
      {
        id: 'msg_3_2',
        text: 'Olá Camila! Com certeza! Nosso sistema tem gatilho por palavras-chave comentadas em posts ou mandadas no direct. O robô inicia o diálogo enviando o link do catálogo na hora.',
        sender: 'user',
        timestamp: '2026-05-26T16:55:00Z',
        platform: 'instagram',
        read: true
      },
      {
        id: 'msg_3_3',
        text: 'Nossa, perfeito! Isso ajudaria demais, eu tenho muitos posts que viralizam e não dou conta manual.',
        sender: 'lead',
        timestamp: '2026-05-26T17:10:00Z',
        platform: 'instagram',
        read: true
      }
    ]
  },
  {
    id: 'lead_4',
    name: 'Bruno Ramos',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150',
    source: 'organico',
    handle: '+55 (81) 97766-5544',
    phone: '+55 (81) 97766-5544',
    email: 'bruno_ramos@gmail.com',
    status: 'ganho',
    value: 3900,
    createdAt: '2026-05-20T10:00:00Z',
    lastInteraction: '2026-05-24T15:30:00Z',
    segment: 'Educação / Cursos',
    rating: 5,
    notes: 'Fechou o plano anual completo da ferramenta para sua equipe de 5 atendentes.',
    diagnostic: 'Lead Ganho. Sincronizado com sucesso com o RD Station. Bruno contratou o Plano Executivo com 5 licenças. Onboarding finalizado.',
    conversation: [
      {
        id: 'msg_4_1',
        text: 'Quero fechar a contratação anual para minha equipe. Qual link de pagamento ou PIX?',
        sender: 'lead',
        timestamp: '2026-05-24T14:45:00Z',
        platform: 'whatsapp',
        read: true
      },
      {
        id: 'msg_4_2',
        text: 'Excelente decisão, Bruno! Geramos o faturamento anual com 20% de desconto. Segue o link seguro para pagamento via PIX ou Cartão: https://pagamento.crm/fatura_anual',
        sender: 'user',
        timestamp: '2026-05-24T15:10:00Z',
        platform: 'whatsapp',
        read: true
      },
      {
        id: 'msg_4_3',
        text: 'Prontinho! Pago! Como liberamos os acessos para meu time?',
        sender: 'lead',
        timestamp: '2026-05-24T15:25:00Z',
        platform: 'whatsapp',
        read: true
      },
      {
        id: 'msg_4_4',
        text: 'Pagamento confirmado! Enviamos no seu e-mail do Onboarding as credenciais administrativas. Parabéns e vamos às vendas!',
        sender: 'user',
        timestamp: '2026-05-24T15:30:00Z',
        platform: 'whatsapp',
        read: true
      }
    ]
  },
  {
    id: 'lead_5',
    name: 'Carla Dias',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    source: 'manual',
    handle: '+55 (19) 97234-5678',
    phone: '+55 (19) 97234-5678',
    email: 'carla_dias@yahoo.com.br',
    status: 'perdido',
    value: 1500,
    createdAt: '2026-05-15T09:12:00Z',
    lastInteraction: '2026-05-18T11:00:00Z',
    segment: 'Serviços Médicos',
    rating: 2,
    notes: 'Buscando solução para agendamento de clínica, mas achou o modelo de conversações muito focado em e-commerce e vendas ativas de infoprodutos.',
    diagnostic: 'Lead perdido devido ao fit de produto. Carla necessitava de software dedicado a Prontuário Médico Eletrônico integrado com CRM, o que foge do nosso core empresarial de automação WhatsApp direta do varejo/social. Registrado no funil de perdas.',
    conversation: [
      {
        id: 'msg_5_1',
        text: 'Vocês têm integração com prontuário médico TISS?',
        sender: 'lead',
        timestamp: '2026-05-18T10:30:00Z',
        platform: 'whatsapp',
        read: true
      },
      {
        id: 'msg_5_2',
        text: 'Olá Carla! Infelizmente não temos integração específica para prontuários de planos de saúde médicos sob padrões TISS/TUSS de forma direta na plataforma. Nosso foco é automação comercial de leads sociais e vendas.',
        sender: 'user',
        timestamp: '2026-05-18T11:00:00Z',
        platform: 'whatsapp',
        read: true
      }
    ]
  }
];

export const DEFAULT_AUTOMATION_RULES: AutomationRule[] = [
  {
    id: 'rule_1',
    name: 'Boas-vindas - Direct Instagram',
    triggerEvent: 'on_new_lead',
    actionType: 'send_instagram',
    actionContent: 'Olá! Que ótimo ter você por aqui. Sou o robô de vendas. Como podemos impulsionar o seu negócio hoje? Escolha: \n1 - Conhecer Planos\n2 - Falar com consultor',
    delayMinutes: 0,
    active: true,
    messagesSent: 142
  },
  {
    id: 'rule_2',
    name: 'Gatilho de Valores - WhatsApp',
    triggerEvent: 'on_keyword_match',
    keyword: 'valores',
    actionType: 'send_whatsapp',
    actionContent: 'Nosso plano Starter inicia em apenas R$ 99/mês com até 500 leads ativos e fluxo de resposta automático no Instagram Direct e WhatsApp! Deseja que eu gere uma proposta cortesia?',
    delayMinutes: 1,
    active: true,
    messagesSent: 89
  },
  {
    id: 'rule_3',
    name: 'Lembrete Amigável de Vendas',
    triggerEvent: 'on_no_reply_24h',
    actionType: 'send_whatsapp',
    actionContent: 'Olá! Passando para ver se ficou com alguma dúvida sobre a proposta que te enviei ontem. Tenho uma condição especial de setup gratuito para você fechar hoje!',
    delayMinutes: 1440,
    active: false,
    messagesSent: 35
  },
  {
    id: 'rule_4',
    name: 'Notificação Direta para o Dono',
    triggerEvent: 'on_status_change',
    actionType: 'create_notification',
    actionContent: 'O Lead mudou de status para Negociação! Envie a proposta comercial no WhatsApp agora!',
    delayMinutes: 0,
    active: true,
    messagesSent: 54
  }
];
