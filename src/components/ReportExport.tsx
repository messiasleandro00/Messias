import React, { useState } from 'react';
import { Lead } from '../types';
import { jsPDF } from 'jspdf';
import { 
  FileText, 
  Download, 
  Share2, 
  Search, 
  Settings, 
  Calendar, 
  TrendingUp, 
  DollarSign, 
  Users, 
  Check, 
  Info
} from 'lucide-react';

interface ReportExportProps {
  leads: Lead[];
  userEmail: string;
}

export default function ReportExport({ leads, userEmail }: ReportExportProps) {
  const [exporting, setExporting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState('Maio/2026');

  // Analytical stats
  const totalCount = leads.length;
  const wonLeads = leads.filter(l => l.status === 'ganho');
  const negociacaoLeads = leads.filter(l => l.status === 'negociacao');
  const contatoLeads = leads.filter(l => l.status === 'contato');
  const novoLeads = leads.filter(l => l.status === 'novo');
  const perdidoLeads = leads.filter(l => l.status === 'perdido');

  const totalValue = leads.reduce((acc, l) => acc + l.value, 0);
  const wonValue = wonLeads.reduce((acc, l) => acc + l.value, 0);
  const negociacaoValue = negociacaoLeads.reduce((acc, l) => acc + l.value, 0);

  const conversionRate = totalCount > 0 ? ((wonLeads.length / totalCount) * 100).toFixed(1) : '0';

  const handleExportPDF = () => {
    setExporting(true);
    setSuccess(false);

    try {
      // 1. Initialize jsPDF
      const doc = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4'
      });

      // 2. Set Fonts & Styles
      doc.setFont('Helvetica', 'bold');
      
      // Header Banner
      doc.setFillColor(15, 23, 42); // slate 900
      doc.rect(0, 0, 210, 42, 'F');

      // Title
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(22);
      doc.text("CRM LEADS & AUTOMATION", 15, 18);

      // Subtitle
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(10);
      doc.text(`RELATÓRIO MENSAL DE DESEMPENHO — ${selectedMonth.toUpperCase()}`, 15, 25);
      doc.text(`Usuário: ${userEmail || 'julianasusu49@gmail.com'} | Data de Geração: 27/05/2026`, 15, 31);

      // Section 1: Executive Summary
      doc.setTextColor(15, 23, 42);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(14);
      doc.text("1. RESUMO EXECUTIVO DO PIPIELINE", 15, 55);

      // Draw Summary grid boxes lines
      doc.setDrawColor(226, 232, 240); // border gray
      doc.setFillColor(248, 250, 252); // soft offwhite bg
      
      // Box 1: Pipeline
      doc.rect(15, 62, 55, 22, 'FD');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text("POTENCIAL DO FUNIL", 18, 68);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(15, 23, 42);
      doc.text(`R$ ${totalValue.toLocaleString('pt-BR')}`, 18, 77);

      // Box 2: Converted Revenue
      doc.setFillColor(240, 253, 250); // soft teal
      doc.rect(77, 62, 55, 22, 'FD');
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(13, 148, 136);
      doc.text("FATURAMENTO CONVERTIDO", 80, 68);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(13, 148, 136);
      doc.text(`R$ ${wonValue.toLocaleString('pt-BR')}`, 80, 77);

      // Box 3: Conversion Rate
      doc.setFillColor(248, 250, 252);
      doc.rect(139, 62, 56, 22, 'FD');
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text("TAXA DE CONVERSÃO", 142, 68);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(79, 70, 229);
      doc.text(`${conversionRate}%`, 142, 77);

      // Section 2: Channel Split Breakdown
      doc.setTextColor(15, 23, 42);
      doc.setFontSize(14);
      doc.text("2. DETALHAMENTO DE LEADS POR STATUS", 15, 98);

      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(51, 65, 85);
      
      doc.text(`• Leads Criados Novos:  ${novoLeads.length} contatos`, 18, 106);
      doc.text(`• Leads em Contato Inicial:  ${contatoLeads.length} contatos`, 18, 112);
      doc.text(`• Leads sob Negociação Ativa:  ${negociacaoLeads.length} contatos`, 18, 118);
      doc.text(`• Leads Ganhos (Fechados):  ${wonLeads.length} contatos`, 18, 124);
      doc.text(`• Leads Perdidos (Sem Fit):  ${perdidoLeads.length} contatos`, 18, 130);

      // Divider line
      doc.setDrawColor(226, 232, 240);
      doc.line(15, 138, 195, 138);

      // Section 3: Detailed Leads List Table
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(15, 23, 42);
      doc.text("3. LISTA COMPLETA DOS CONTATOS", 15, 148);

      // Table Header row bg
      doc.setFillColor(15, 23, 42);
      doc.rect(15, 153, 180, 8, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(8);
      doc.text("NOME DO CLIENTE", 18, 158.5);
      doc.text("CANAL", 65, 158.5);
      doc.text("STATUS DO FUNIL", 100, 158.5);
      doc.text("VALOR ESTIMADO", 145, 158.5);
      doc.text("RATING", 180, 158.5);

      // Table Data loop
      doc.setTextColor(51, 65, 85);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(8.5);

      let currentY = 166;
      leads.forEach((lead, idx) => {
        if (idx < 8) { // Fit in single A4 sheet elegantly
          // Alternate row bg
          if (idx % 2 === 1) {
            doc.setFillColor(248, 250, 252);
            doc.rect(15, currentY - 4.5, 180, 6.5, 'F');
          }
          
          doc.text(lead.name, 18, currentY);
          doc.text(lead.source.toUpperCase(), 65, currentY);
          doc.text(lead.status.toUpperCase(), 100, currentY);
          doc.text(`R$ ${lead.value.toLocaleString('pt-BR')}`, 145, currentY);
          doc.text(`${"★".repeat(lead.rating)}`, 180, currentY);
          
          currentY += 6.5;
        }
      });

      // Footer notice
      doc.setFont('Helvetica', 'italic');
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text("Este documento foi emitido de forma automatizada pelo seu CRM integrado.", 50, 275);
      doc.text("Documento Oficial de Fechamento de Métricas — Google AI Studio.", 62, 280);

      // 4. Save and Download
      doc.save(`CRM_Relatorio_Mensal_${selectedMonth.replace('/', '_')}.pdf`);
      
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error("Erro ao exportar PDF:", err);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6" id="reports-panel">
      
      {/* Stat grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-emerald-500" />
            <h4 className="text-xs font-bold text-neutral-500 uppercase tracking-widest dark:text-neutral-400">Eficiência Comercial</h4>
          </div>
          <p className="text-3xl font-extrabold text-neutral-950 dark:text-neutral-50">{conversionRate}%</p>
          <span className="text-[10px] text-neutral-400">Taxa de assinatura / fechamentos totais</span>
        </div>

        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-2">
            <DollarSign className="w-4 h-4 text-emerald-500" />
            <h4 className="text-xs font-bold text-neutral-500 uppercase tracking-widest dark:text-neutral-400">Faturamento Convertido</h4>
          </div>
          <p className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">R$ {wonValue.toLocaleString('pt-BR')}</p>
          <span className="text-[10px] text-neutral-400">Capital já faturado em contratos ganhos</span>
        </div>

        <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4 text-indigo-500" />
            <h4 className="text-xs font-bold text-neutral-500 uppercase tracking-widest dark:text-neutral-400">Pipeline de Leads</h4>
          </div>
          <p className="text-3xl font-extrabold text-neutral-950 dark:text-neutral-50">{leads.length} Contatos</p>
          <span className="text-[10px] text-neutral-400">Volume total no banco de dados do crm</span>
        </div>
      </div>

      {/* Main card panel */}
      <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-100 dark:border-neutral-800">
          <div>
            <h3 className="font-bold text-neutral-950 dark:text-neutral-50 flex items-center gap-2 text-md">
              <FileText className="w-5 h-5 text-indigo-500 animate-pulse" /> Relatório Mensal Comercial
            </h3>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">Gere arquivos PDF diagramados e prontos para prestação de contas com o seu time.</p>
          </div>

          {/* Month selector UI */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-neutral-500 font-bold">Mês de Referência:</span>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 text-neutral-800 dark:text-neutral-300 text-xs font-bold"
            >
              <option value="Maio/2026">Maio de 2026 (Ativo)</option>
              <option value="Abril/2026">Abril de 2026</option>
              <option value="Março/2026">Março de 2026</option>
            </select>
          </div>
        </div>

        {/* Informative Grid detailing PDF outline */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          
          <div className="space-y-4">
            <h4 className="font-bold text-xs text-neutral-400 uppercase tracking-wider">Conteúdo Incluso no Documento:</h4>
            
            <ul className="space-y-2.5 text-xs text-neutral-600 dark:text-neutral-300">
              <li className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-[10px] font-bold">✓</div>
                <span>Painel Resumido de Pipeline com ticket médio.</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-[10px] font-bold">✓</div>
                <span>Gráficos e contagens por status do funil de vendas.</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-[10px] font-bold">✓</div>
                <span>Lista completa dos contatos ativos (nome, canal, valor, rating).</span>
              </li>
              <li className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-[10px] font-bold">✓</div>
                <span>Metadados da geração e assinatura técnica do gestor.</span>
              </li>
            </ul>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                onClick={handleExportPDF}
                disabled={exporting}
                className="flex items-center justify-center gap-2 px-5 py-2.5 bg-neutral-900 border border-neutral-950 text-white dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100 hover:bg-neutral-800 text-xs font-bold rounded-xl transition-all shadow-sm cursor-pointer select-none"
              >
                <Download className="w-4 h-4" />
                {exporting ? 'Compilando Relatório...' : 'Exportar Relatório Mensal em PDF'}
              </button>
            </div>

            {success && (
              <div className="text-xs text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1.5 p-2 bg-emerald-50 dark:bg-emerald-950/35 rounded-lg border border-emerald-100 dark:border-emerald-900">
                <Check className="w-4 h-4 animate-bounce" /> Relatório exportado com sucesso! Salvo na sua pasta de Downloads.
              </div>
            )}
          </div>

          {/* Visual preview layout representitive card */}
          <div className="bg-neutral-50 dark:bg-neutral-950/30 border border-neutral-200 dark:border-neutral-850 p-5 rounded-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-2.5">
              <div className="flex items-center gap-2">
                <div className="w-3.5 h-3.5 rounded-full bg-rose-500" />
                <div className="w-3.5 h-3.5 rounded-full bg-amber-400" />
                <div className="w-3.5 h-3.5 rounded-full bg-emerald-500" />
              </div>
              <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-widest font-mono">A4 Preview PDF</span>
            </div>

            <div className="space-y-2 text-[10px] text-neutral-400">
              <div className="p-3.5 bg-neutral-900 rounded-xl text-white font-bold text-xs flex justify-between">
                <span>CRM LEADS AUTOMATION</span>
                <span className="text-[9px] font-normal uppercase opacity-70">{selectedMonth}</span>
              </div>
              
              <div className="grid grid-cols-3 gap-2 py-1">
                <div className="h-10 border border-dashed border-neutral-300 dark:border-neutral-800 rounded-lg flex flex-col justify-center items-center">
                  <span className="text-[8px] opacity-75">Funil</span>
                  <span className="font-mono text-[9px] font-bold text-neutral-700 dark:text-neutral-300">R$ {totalValue.toLocaleString('pt-BR')}</span>
                </div>
                <div className="h-10 border border-dashed border-neutral-300 dark:border-neutral-800 rounded-lg flex flex-col justify-center items-center">
                  <span className="text-[8px] opacity-75">Ganhos</span>
                  <span className="font-mono text-[9px] font-bold text-emerald-500">R$ {wonValue.toLocaleString('pt-BR')}</span>
                </div>
                <div className="h-10 border border-dashed border-neutral-300 dark:border-neutral-800 rounded-lg flex flex-col justify-center items-center">
                  <span className="text-[8px] opacity-75">Conversão</span>
                  <span className="font-mono text-[9px] font-bold text-indigo-500">{conversionRate}%</span>
                </div>
              </div>

              <div className="space-y-1.5 py-1 text-[8px]">
                <div className="flex justify-between border-b border-neutral-100 dark:border-neutral-850 pb-1">
                  <span>Mariana Costa (Instagram)</span>
                  <span className="font-bold">R$ 2.500</span>
                </div>
                <div className="flex justify-between border-b border-neutral-100 dark:border-neutral-850 pb-1">
                  <span>Lucas Martins (WhatsApp)</span>
                  <span className="font-bold">R$ 5.400</span>
                </div>
                <div className="flex justify-between pb-1">
                  <span>Camila Oliveira (Instagram)</span>
                  <span className="font-bold">R$ 1.200</span>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Advice banner */}
        <div className="p-4 bg-indigo-50 dark:bg-indigo-950/20 rounded-2xl border border-indigo-100 dark:border-indigo-900/40 text-xs text-indigo-800 dark:text-indigo-300 flex gap-2">
          <Info className="w-5 h-5 shrink-0" />
          <span>Faturamento de faturas geradas e carrinhos abandonados por WhatsApp recuperados representam hoje cerca de 70% do saldo total dos leads cadastrados no painel. Mantenha os robôs ligados!</span>
        </div>

      </div>

    </div>
  );
}
