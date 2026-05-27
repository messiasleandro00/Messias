import React, { useState, useRef, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { Lead, LeadStatus, LeadSource } from '../types';
import { 
  Upload, 
  FileSpreadsheet, 
  FileText, 
  AlertCircle, 
  CheckCircle2, 
  HelpCircle, 
  Info, 
  Trash2, 
  User, 
  Sparkles,
  Link2,
  ListRestart
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LeadImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportLeads: (newLeads: Lead[]) => void;
  paletteOption?: string;
}

interface ColumnMapping {
  name: string;
  phone: string;
  email: string;
  status: string;
  source: string;
  value: string;
  segment: string;
  notes: string;
  handle: string;
  secretary: string;
}

export default function LeadImportModal({ isOpen, onClose, onImportLeads, paletteOption = 'red-metallic' }: LeadImportModalProps) {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [parsedRows, setParsedRows] = useState<any[]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [mapping, setMapping] = useState<ColumnMapping>({
    name: '',
    phone: '',
    email: '',
    status: '',
    source: '',
    value: '',
    segment: '',
    notes: '',
    handle: '',
    secretary: '',
  });

  // Global fallbacks for columns not present in the spreadsheet
  const [defaultStatus, setDefaultStatus] = useState<LeadStatus>('novo');
  const [defaultSource, setDefaultSource] = useState<LeadSource>('manual');
  const [defaultSegment, setDefaultSegment] = useState<string>('Geral');
  const [importOption, setImportOption] = useState<'sheet' | 'text'>('sheet');

  // Text container copy-paste model
  const [pasteData, setPasteData] = useState<string>('');
  
  // Feedback alerts
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successCount, setSuccessCount] = useState<number>(-1);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setFile(null);
      setParsedRows([]);
      setHeaders([]);
      setSuccessCount(-1);
      setErrorMsg('');
      setPasteData('');
      setMapping({
        name: '',
        phone: '',
        email: '',
        status: '',
        source: '',
        value: '',
        segment: '',
        notes: '',
        handle: '',
        secretary: '',
      });
    }
  }, [isOpen]);

  // Attempt automatic matching of header names to appropriate lead properties
  const guessMapping = (sheetHeaders: string[]) => {
    const newMapping = { ...mapping };
    const headersLower = sheetHeaders.map(h => h.toLowerCase().trim());

    headersLower.forEach((h, idx) => {
      const originalHeader = sheetHeaders[idx];
      
      // Name patterns
      if (h === 'nome' || h === 'name' || h === 'cliente' || h === 'lead_name' || h === 'nome completo') {
        newMapping.name = originalHeader;
      }
      // Phone patterns
      else if (h === 'telefone' || h === 'phone' || h === 'celular' || h === 'whatsapp' || h === 'tel' || h === 'user_phone') {
        newMapping.phone = originalHeader;
      }
      // Email patterns
      else if (h === 'email' || h === 'e-mail' || h === 'contato' || h === 'user_email' || h === 'mail') {
        newMapping.email = originalHeader;
      }
      // Status
      else if (h === 'status' || h === 'fase' || h === 'etapa' || h === 'estágio' || h === 'situacao' || h === 'situação') {
        newMapping.status = originalHeader;
      }
      // Source
      else if (h === 'origem' || h === 'source' || h === 'canal' || h === 'meio' || h === 'plataforma') {
        newMapping.source = originalHeader;
      }
      // Value
      else if (h === 'valor' || h === 'value' || h === 'faturamento' || h === 'potencial' || h === 'preço' || h === 'preco') {
        newMapping.value = originalHeader;
      }
      // Segment
      else if (h === 'segmento' || h === 'nicho' || h === 'segment' || h === 'setor' || h === 'empresa_setor') {
        newMapping.segment = originalHeader;
      }
      // Notes
      else if (h === 'notas' || h === 'anotações' || h === 'obs' || h === 'observações' || h === 'observacoes' || h === 'notes' || h === 'info') {
        newMapping.notes = originalHeader;
      }
      // Handle
      else if (h === 'handle' || h === 'arroba' || h === 'perfil' || h === 'instagram' || h === 'redes' || h === 'social') {
        newMapping.handle = originalHeader;
      }
      // Secretary
      else if (h === 'secretaria' || h === 'secretária' || h === 'assessor' || h === 'atendente' || h === 'secretary') {
        newMapping.secretary = originalHeader;
      }
    });

    setMapping(newMapping);
  };

  // Process selected file
  const handleFileProcess = (incomingFile: File) => {
    setFile(incomingFile);
    setErrorMsg('');
    setSuccessCount(-1);

    const isExcelOrCsv = 
      incomingFile.name.endsWith('.xlsx') || 
      incomingFile.name.endsWith('.xls') || 
      incomingFile.name.endsWith('.csv') ||
      incomingFile.type === 'text/csv' ||
      incomingFile.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

    if (!isExcelOrCsv) {
      // If it's a plain txt/json, we can support text reading
      if (incomingFile.type === 'text/plain' || incomingFile.name.endsWith('.txt') || incomingFile.name.endsWith('.json')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const contents = e.target?.result as string;
          if (incomingFile.name.endsWith('.json')) {
            try {
              const parsed = JSON.parse(contents);
              const dataArray = Array.isArray(parsed) ? parsed : [parsed];
              if (dataArray.length > 0) {
                const calculatedHeaders = Object.keys(dataArray[0]);
                setHeaders(calculatedHeaders);
                setParsedRows(dataArray);
                guessMapping(calculatedHeaders);
              }
            } catch (err) {
              setErrorMsg('Erro ao decodificar JSON. Verifique a formatação do arquivo.');
            }
          } else {
            // Text plain import option fallback
            setImportOption('text');
            setPasteData(contents);
          }
        };
        reader.readAsText(incomingFile);
        return;
      }

      setErrorMsg('Arquivo inválido. Por favor envie planilhas .xlsx, .xls ou arquivos formatados em .csv/.txt/.json');
      return;
    }

    // Modern ArrayBuffer Reading for Excel & CSV (Universal compat)
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        if (!data) return;

        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Raw conversion keeping all properties
        const jsonData = XLSX.utils.sheet_to_json<any>(worksheet, { defval: '' });

        if (!jsonData || jsonData.length === 0) {
          setErrorMsg('A planilha está vazia ou não possui linhas utilizáveis.');
          return;
        }

        // Extract column keys
        const sheetHeaders = Object.keys(jsonData[0]);
        setHeaders(sheetHeaders);
        setParsedRows(jsonData);
        guessMapping(sheetHeaders);
      } catch (err: any) {
        setErrorMsg(`Erro de processamento: ${err?.message || 'Arquivo corrompido ou formato incompatível.'}`);
      }
    };
    reader.readAsArrayBuffer(incomingFile);
  };

  // Drag and Drop files events
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  // Parse quick copy-pasted block data as CSV-like tabular matrix
  const handleProcessPastedText = () => {
    setErrorMsg('');
    if (!pasteData.trim()) {
      setErrorMsg('Cole os dados ou insira linhas válidas de texto correspondente.');
      return;
    }

    try {
      // Direct JSON block detection
      if (pasteData.trim().startsWith('[') || pasteData.trim().startsWith('{')) {
        const parsed = JSON.parse(pasteData);
        const arr = Array.isArray(parsed) ? parsed : [parsed];
        if (arr.length > 0) {
          const keys = Object.keys(arr[0]);
          setHeaders(keys);
          setParsedRows(arr);
          guessMapping(keys);
          return;
        }
      }

      // Tab or Comma separated rows
      const lines = pasteData.split('\n').filter(l => l.trim() !== '');
      if (lines.length === 0) {
        setErrorMsg('Nenhuma informação legível foi encontrada.');
        return;
      }

      // Inspect delimiter
      const firstLine = lines[0];
      let separator = '\t';
      if (firstLine.includes(';')) separator = ';';
      else if (firstLine.includes(',') && !firstLine.includes('\t')) separator = ',';

      const rawHeaders = firstLine.split(separator).map(h => h.replace(/^["']|["']$/g, '').trim());
      const rows: any[] = [];

      for (let i = 1; i < lines.length; i++) {
        const cells = lines[i].split(separator).map(c => c.replace(/^["']|["']$/g, '').trim());
        const rowObj: any = {};
        rawHeaders.forEach((hdr, idx) => {
          rowObj[hdr] = cells[idx] || '';
        });
        rows.push(rowObj);
      }

      setHeaders(rawHeaders);
      setParsedRows(rows);
      guessMapping(rawHeaders);
    } catch (err) {
      setErrorMsg('Erro ao fatiar ou entender o texto inserido. Formatos ideais: planilhas copiadas ou JSON.');
    }
  };

  const executeLeadsImport = () => {
    setErrorMsg('');
    
    // Safety check
    if (!mapping.name && !headers.includes(mapping.name)) {
      setErrorMsg('O campo crucial "Nome do Lead" precisa estar devidamente mapeado a uma coluna para continuar!');
      return;
    }

    try {
      const isRedScheme = paletteOption === 'red-metallic';
      const createdLeads: Lead[] = parsedRows.map((row, index) => {
        // Raw fields from mapping or empty values
        const rawName = row[mapping.name] ? String(row[mapping.name]).trim() : '';
        if (!rawName) return null; // Filter out rows without name

        const rawPhone = row[mapping.phone] ? String(row[mapping.phone]).trim() : '';
        const rawEmail = row[mapping.email] ? String(row[mapping.email]).trim() : '';
        const rawNotes = row[mapping.notes] ? String(row[mapping.notes]).trim() : '';
        const rawSegment = row[mapping.segment] ? String(row[mapping.segment]).trim() : defaultSegment;
        const rawSecretary = row[mapping.secretary] ? String(row[mapping.secretary]).trim() : '';
        const rawValStr = row[mapping.value] ? String(row[mapping.value]).replace(/[^0-9.,]/g, '') : '';
        
        let parsedValue = parseFloat(rawValStr.replace(',', '.'));
        if (isNaN(parsedValue)) parsedValue = 0;

        // Custom handles or generate beautiful automatic standard details
        let parsedHandle = row[mapping.handle] ? String(row[mapping.handle]).trim() : '';
        if (!parsedHandle) {
          if (rawEmail) {
            parsedHandle = `@${rawEmail.split('@')[0]}`;
          } else if (rawPhone) {
            parsedHandle = rawPhone;
          } else {
            parsedHandle = `@${rawName.toLowerCase().replace(/\s+/g, '_')}`;
          }
        }

        // Map status cleanly
        let parsedStatus: LeadStatus = defaultStatus;
        const rowStatus = row[mapping.status] ? String(row[mapping.status]).toLowerCase().trim() : '';
        if (rowStatus.includes('nov') || rowStatus.includes('new') || rowStatus.includes('inicial')) {
          parsedStatus = 'novo';
        } else if (rowStatus.includes('contat') || rowStatus.includes('convers') || rowStatus.includes('falando')) {
          parsedStatus = 'contato';
        } else if (rowStatus.includes('nego') || rowStatus.includes('propos') || rowStatus.includes('analis')) {
          parsedStatus = 'negociacao';
        } else if (rowStatus.includes('ganh') || rowStatus.includes('fech') || rowStatus.includes('vend') || rowStatus.includes('win')) {
          parsedStatus = 'ganho';
        } else if (rowStatus.includes('perd') || rowStatus.includes('desis') || rowStatus.includes('lost') || rowStatus.includes('arquiv')) {
          parsedStatus = 'perdido';
        }

        // Map source channels
        let parsedSource: LeadSource = defaultSource;
        const rowSource = row[mapping.source] ? String(row[mapping.source]).toLowerCase().trim() : '';
        if (rowSource.includes('insta') || rowSource.includes('ig') || rowSource.includes('social')) {
          parsedSource = 'instagram';
        } else if (rowSource.includes('whats') || rowSource.includes('wpp') || rowSource.includes('zap') || rowSource.includes('cel') || rowSource.includes('fone')) {
          parsedSource = 'whatsapp';
        } else if (rowSource.includes('org') || rowSource.includes('pesqu') || rowSource.includes('site') || rowSource.includes('google')) {
          parsedSource = 'organico';
        } else if (rowSource.includes('man') || rowSource.includes('cadastr') || rowSource.includes('excel')) {
          parsedSource = 'manual';
        }

        // Create random nice avatar hue
        const colorHues = isRedScheme 
          ? ['E51C23', '9C27B0', '000000', '3F51B5', 'FF5722', 'E91E63']
          : ['6366F1', '06B6D4', '10B981', 'F59E0B', 'EC4899', '8B5CF6'];
        const chosenHue = colorHues[Math.abs(rawName.length * (index + 7)) % colorHues.length];
        const generatedAvatar = `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(rawName)}&backgroundColor=${chosenHue}&fontFamily=Arial&bold=true`;

        const newLead: Lead = {
          id: `lead_import_${Date.now()}_${index}`,
          name: rawName,
          avatar: generatedAvatar,
          source: parsedSource,
          handle: parsedHandle,
          phone: rawPhone || '+55 (11) 9' + Math.floor(1000 + Math.random() * 9000) + '-' + Math.floor(1000 + Math.random() * 9000),
          email: rawEmail || `${rawName.toLowerCase().replace(/\s+/g, '')}@import-leads.com.br`,
          status: parsedStatus,
          value: parsedValue || Math.floor(250 + Math.random() * 5000),
          createdAt: new Date().toISOString(),
          lastInteraction: new Date().toISOString(),
          notes: rawNotes ? `[Planilha Importada]: ${rawNotes}` : 'Lead adicionado em lote através do painel de importação do CRM.',
          diagnostic: null,
          secretary: rawSecretary,
          rating: Math.floor(3 + Math.random() * 3), // 3 to 5 stars
          segment: rawSegment,
          conversation: [
            {
              id: `msg_import_init_${Date.now()}_${index}`,
              text: `[ℹ️ Sistema] Lead cadastrado via importação de planilhas e documentos com sucesso!`,
              sender: 'system',
              timestamp: new Date().toISOString(),
              platform: parsedSource === 'instagram' ? 'instagram' : 'whatsapp',
              read: true
            }
          ]
        };

        return newLead;
      }).filter((l): l is Lead => l !== null);

      if (createdLeads.length === 0) {
        setErrorMsg('Nenhum lead elegível com nome válido foi encontrado na lista processada.');
        return;
      }

      // Add leads to app
      onImportLeads(createdLeads);
      setSuccessCount(createdLeads.length);
    } catch (err: any) {
      setErrorMsg(`Erro na conversão: ${err?.message || 'Falha ao processar os campos correspondentes.'}`);
    }
  };

  const isRed = paletteOption === 'red-metallic';

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop screen */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-neutral-950/80 backdrop-blur-md"
          />

          {/* Modal Container Workspace */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 30 }}
            className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-white/5 rounded-3xl shadow-3xl w-full max-w-4xl relative z-10 max-h-[92vh] flex flex-col overflow-hidden"
          >
            {/* Header section */}
            <div className={`p-6 border-b border-neutral-150 dark:border-white/5 flex items-center justify-between bg-neutral-50/50 dark:bg-neutral-950/20`}>
              <div>
                <h3 className="text-lg font-display font-bold text-neutral-900 dark:text-neutral-50 flex items-center gap-2">
                  <span className={`inline-block w-3 h-3 rounded-md rotate-45 ${isRed ? 'bg-red-650' : 'bg-indigo-600'}`}></span>
                  Importar Leads em Lote
                </h3>
                <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1">
                  Adicione leads instantaneamente enviando planilhas do Excel (.xlsx, .xls), arquivos .csv ou colando blocos de texto/JSON.
                </p>
              </div>
              <button 
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-neutral-150 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400 flex items-center justify-center text-xs font-bold transition-transform hover:rotate-90 duration-200 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Main content grid split */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* Selector for upload channel */}
              <div className="flex bg-neutral-100 dark:bg-neutral-950 p-1.5 rounded-2xl w-fit gap-2">
                <button
                  type="button"
                  onClick={() => { setImportOption('sheet'); setFile(null); setParsedRows([]); setHeaders([]); setSuccessCount(-1); }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${importOption === 'sheet' ? (isRed ? 'bg-red-600 text-white shadow-md' : 'bg-indigo-600 text-white shadow-md') : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'}`}
                >
                  <FileSpreadsheet className="w-4 h-4" /> Planilha ou Documento (.xlsx, .csv, .json)
                </button>
                <button
                  type="button"
                  onClick={() => { setImportOption('text'); setFile(null); setParsedRows([]); setHeaders([]); setSuccessCount(-1); }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${importOption === 'text' ? (isRed ? 'bg-red-600 text-white shadow-md' : 'bg-indigo-600 text-white shadow-md') : 'text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200'}`}
                >
                  <FileText className="w-4 h-4" /> Copiar & Colar Texto Tabular / CSV
                </button>
              </div>

              {/* Status banner / Alert */}
              {errorMsg && (
                <div className="bg-red-500/10 dark:bg-red-500/5 border border-red-500/20 rounded-2xl p-4 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                  <div className="text-xs">
                    <span className="font-bold text-red-605 dark:text-red-400 block mb-0.5">Falha de Validação</span>
                    <span className="text-neutral-500 dark:text-neutral-400 font-medium leading-relaxed">{errorMsg}</span>
                  </div>
                </div>
              )}

              {successCount > -1 ? (
                <div className={`p-6 rounded-3xl border text-center flex flex-col items-center justify-center gap-3.5 ${isRed ? 'bg-green-500/5 border-green-500/25' : 'bg-emerald-500/5 border-emerald-500/25'}`}>
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center text-white ${isRed ? 'bg-red-600 shadow-lg shadow-red-500/20' : 'bg-emerald-600 shadow-lg shadow-emerald-500/20'}`}>
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-neutral-900 dark:text-neutral-50">Sincronização Comercial Concluída!</h4>
                    <p className="text-xs text-neutral-400 dark:text-neutral-500 mt-1 max-w-md">
                      Parabéns! <strong className="text-neutral-900 dark:text-neutral-100">{successCount} leads</strong> adicionados e indexados com sucesso ao seu funil comercial e painéis de conversão.
                    </p>
                  </div>
                  <button
                    onClick={onClose}
                    className={`px-5 py-2.5 rounded-xl text-xs font-bold text-white transition-all cursor-pointer ${isRed ? 'bg-red-650 hover:bg-red-700' : 'bg-indigo-650 hover:bg-indigo-700'}`}
                  >
                    Voltar aos Leads
                  </button>
                </div>
              ) : (
                <>
                  {/* Step 1 Input details */}
                  {importOption === 'sheet' && (
                    <div 
                      onDragEnter={handleDrag}
                      onDragOver={handleDrag}
                      onDragLeave={handleDrag}
                      onDrop={handleDrop}
                      className={`border-2 border-dashed rounded-3xl p-8 text-center flex flex-col items-center justify-center gap-4 transition-all min-h-[220px] ${dragActive ? (isRed ? 'border-red-500 bg-red-50/10' : 'border-indigo-500 bg-indigo-50/10') : 'border-neutral-250 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950/50'}`}
                    >
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border border-neutral-200/50 dark:border-white/10 ${file ? (isRed ? 'bg-red-600 text-white' : 'bg-indigo-600 text-white') : 'bg-white dark:bg-neutral-900 text-neutral-400'}`}>
                        {file ? <CheckCircle2 className="w-6 h-6 animate-pulse" /> : <Upload className="w-5 h-5" />}
                      </div>

                      <div>
                        {file ? (
                          <>
                            <h4 className="font-bold text-xs text-neutral-900 dark:text-neutral-100">Arquivo Carregado</h4>
                            <p className="text-[11px] text-neutral-400 dark:text-neutral-500 mt-1">
                              {file.name} ({(file.size / 1024).toFixed(1)} KB)
                            </p>
                          </>
                        ) : (
                          <>
                            <h4 className="font-bold text-xs text-neutral-900 dark:text-neutral-100">Arraste sua planilha comercial aqui</h4>
                            <p className="text-[11px] text-neutral-400 dark:text-neutral-500 mt-1 max-w-sm mx-auto leading-relaxed">
                              Compatível com formatos de exportação de softwares de marketing e CRM populares: **MS Excel (.xlsx, .xls)** ou **CSV unificado**.
                            </p>
                          </>
                        )}
                      </div>

                      <div className="flex gap-2.5">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              handleFileProcess(e.target.files[0]);
                            }
                          }}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className={`px-4 py-2 rounded-xl text-xs font-bold font-display cursor-pointer transition-all ${isRed ? 'bg-red-605 text-white hover:bg-red-700' : 'bg-indigo-605 text-white hover:bg-indigo-700'}`}
                        >
                          {file ? 'Escolher Outro Arquivo' : 'Selecionar Arquivo'}
                        </button>
                      </div>
                    </div>
                  )}

                  {importOption === 'text' && (
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between">
                        <label className="text-[10px] uppercase font-bold tracking-widest text-neutral-400 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-yellow-500" /> Cola Rápida de Leads
                        </label>
                        <button
                          type="button"
                          onClick={() => setPasteData(`Nome\tTelefone\tE-mail\tFaturamento\nJuliana Silva\t+5511999998888\tjuliana@loja.com\t2500\nPaulo Alencar\t+5521988887777\tpaulo@it.com\t1400`)}
                          className="text-[10px] text-red-650 dark:text-red-400 font-bold hover:underline cursor-pointer"
                        >
                          Preencher Exemplo
                        </button>
                      </div>

                      <textarea
                        value={pasteData}
                        onChange={(e) => setPasteData(e.target.value)}
                        placeholder={`Copie as colunas da sua planilha atual (pode conter cabeçalho) e cole aqui direto.\n\nExemplo:\nNome\tCelular\tEmail\tNicho\nRoberto Santos\t+5511988776655\troberto@empresa.com\tInfoprodutos`}
                        rows={6}
                        className="w-full rounded-2xl border border-neutral-250 dark:border-neutral-805 bg-neutral-50 dark:bg-neutral-950 font-mono text-[11px] p-4 text-neutral-800 dark:text-neutral-200 outline-hidden focus:border-red-500 focus:ring-0 leading-relaxed"
                      />

                      <button
                        type="button"
                        onClick={handleProcessPastedText}
                        className={`px-4 py-2 rounded-xl text-xs font-bold text-white transition-all cursor-pointer ${isRed ? 'bg-red-600 hover:bg-red-700' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                      >
                        Processar e Detectar Colunas
                      </button>
                    </div>
                  )}

                  {/* Step 2 Column Mapping & Overrides (Only displays if row data has been loaded) */}
                  {parsedRows.length > 0 && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-5 border-t border-dashed border-neutral-200 dark:border-neutral-800 pt-6"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <span className="text-[10px] uppercase font-bold tracking-widest text-neutral-400 flex items-center gap-1.5">
                          <Link2 className="w-3.5 h-3.5" /> Mapeamento de Colunas Detectadas ({parsedRows.length} registros lidos)
                        </span>
                        
                        <div className="flex items-center gap-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-bold px-2.5 py-1 rounded-lg">
                          <Info className="w-3.5 h-3.5 shrink-0" /> Mapeamos automaticamente. Ajuste se necessário!
                        </div>
                      </div>

                      {/* Mapping Setup grid */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        
                        {/* Essential fields */}
                        <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-white/5 space-y-3.5">
                          <span className="text-3xs uppercase font-extrabold tracking-widest text-neutral-500 block border-b border-neutral-200 dark:border-white/5 pb-1">Fundamentais</span>

                          <div className="space-y-1.5">
                            <label className="text-3xs font-extrabold text-neutral-500 dark:text-neutral-400 block pb-0.5">NOME DO LEAD *</label>
                            <select
                              value={mapping.name}
                              onChange={(e) => setMapping({ ...mapping, name: e.target.value })}
                              className="w-full text-xs font-semibold py-1.5 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg outline-hidden text-neutral-850 dark:text-neutral-150"
                            >
                              <option value="">-- Ignorar ou Não Encontrado --</option>
                              {headers.map(h => <option key={h} value={h}>{h}</option>)}
                            </select>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-3xs font-extrabold text-neutral-500 dark:text-neutral-400 block pb-0.5">ZAP / FONE / CELULAR</label>
                            <select
                              value={mapping.phone}
                              onChange={(e) => setMapping({ ...mapping, phone: e.target.value })}
                              className="w-full text-xs font-semibold py-1.5 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg outline-hidden text-neutral-850 dark:text-neutral-150"
                            >
                              <option value="">-- Ignorar ou Não Encontrado --</option>
                              {headers.map(h => <option key={h} value={h}>{h}</option>)}
                            </select>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-3xs font-extrabold text-neutral-500 dark:text-neutral-400 block pb-0.5">E-MAIL</label>
                            <select
                              value={mapping.email}
                              onChange={(e) => setMapping({ ...mapping, email: e.target.value })}
                              className="w-full text-xs font-semibold py-1.5 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg outline-hidden text-neutral-850 dark:text-neutral-150"
                            >
                              <option value="">-- Ignorar ou Não Encontrado --</option>
                              {headers.map(h => <option key={h} value={h}>{h}</option>)}
                            </select>
                          </div>
                        </div>

                        {/* Additional Attributes */}
                        <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-white/5 space-y-3.5">
                          <span className="text-3xs uppercase font-extrabold tracking-widest text-neutral-500 block border-b border-neutral-200 dark:border-white/5 pb-1">Segmentação & Canal</span>

                          <div className="space-y-1.5">
                            <label className="text-3xs font-extrabold text-neutral-500 dark:text-neutral-400 block pb-0.5">VALOR COMERCIAL ($)</label>
                            <select
                              value={mapping.value}
                              onChange={(e) => setMapping({ ...mapping, value: e.target.value })}
                              className="w-full text-xs font-semibold py-1.5 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg outline-hidden text-neutral-850 dark:text-neutral-150"
                            >
                              <option value="">-- Ignorar ou Não Encontrado --</option>
                              {headers.map(h => <option key={h} value={h}>{h}</option>)}
                            </select>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-3xs font-extrabold text-neutral-500 dark:text-neutral-400 block pb-0.5 font-sans">NICHO / MERCADO CORRESPONDENTE</label>
                            <select
                              value={mapping.segment}
                              onChange={(e) => setMapping({ ...mapping, segment: e.target.value })}
                              className="w-full text-xs font-semibold py-1.5 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg outline-hidden text-neutral-850 dark:text-neutral-150"
                            >
                              <option value="">-- Ignorar ou Não Encontrado --</option>
                              {headers.map(h => <option key={h} value={h}>{h}</option>)}
                            </select>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-3xs font-extrabold text-neutral-500 dark:text-neutral-400 block pb-0.5 font-sans">ARROBA INSTAGRAM / REDE</label>
                            <select
                              value={mapping.handle}
                              onChange={(e) => setMapping({ ...mapping, handle: e.target.value })}
                              className="w-full text-xs font-semibold py-1.5 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg outline-hidden text-neutral-850 dark:text-neutral-150"
                            >
                              <option value="">-- Ignorar ou Não Encontrado --</option>
                              {headers.map(h => <option key={h} value={h}>{h}</option>)}
                            </select>
                          </div>
                        </div>

                        {/* Defaults overrides */}
                        <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-white/5 space-y-3.5">
                          <span className="text-3xs uppercase font-extrabold tracking-widest text-neutral-500 block border-b border-neutral-200 dark:border-white/5 pb-1">Configuração Geral Padrão</span>

                          <div className="space-y-1.5">
                            <label className="text-3xs font-extrabold text-neutral-400 block pb-0.5">STATUS EM CASO DE AUSÊNCIA</label>
                            <div className="grid grid-cols-2 gap-1.5">
                              {['novo', 'contato', 'negociacao', 'ganho', 'perdido'].map((optSt) => (
                                <button
                                  key={optSt}
                                  type="button"
                                  onClick={() => setDefaultStatus(optSt as LeadStatus)}
                                  className={`px-2 py-1 rounded text-[10px] font-black uppercase text-center border transition-all ${defaultStatus === optSt ? (isRed ? 'bg-red-500/10 border-red-500 text-red-655' : 'bg-indigo-550/10 border-indigo-500 text-indigo-650') : 'bg-white dark:bg-neutral-900 text-neutral-500 border-neutral-200 dark:border-neutral-800'}`}
                                >
                                  {optSt}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-3xs font-extrabold text-neutral-400 block pb-0.5">ORIGEM / CANAL COMERCIAL</label>
                            <select
                              value={defaultSource}
                              onChange={(e) => setDefaultSource(e.target.value as LeadSource)}
                              className="w-full text-xs font-semibold py-1 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg outline-hidden text-neutral-850 dark:text-neutral-150"
                            >
                              <option value="manual">Cadastro Manual (Excel)</option>
                              <option value="whatsapp">Instagram Direct</option>
                              <option value="whatsapp">WhatsApp Business</option>
                              <option value="organico">Busca Orgânica</option>
                            </select>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-3xs font-extrabold text-neutral-450 block pb-0.5">SETOR PADRÃO</label>
                            <input
                              type="text"
                              value={defaultSegment}
                              onChange={(e) => setDefaultSegment(e.target.value)}
                              placeholder="E.g. Vendas, Moda"
                              className="w-full text-xs font-semibold px-2 py-1 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg outline-hidden text-neutral-850 dark:text-neutral-150"
                            />
                          </div>
                        </div>

                      </div>

                      {/* Mapping Setup Details Extra Column Fields */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-3xs font-extrabold text-neutral-550 block">PLANILHA CORRESPONDENTE A ANOTAÇÕES (NOTES)</label>
                          <select
                            value={mapping.notes}
                            onChange={(e) => setMapping({ ...mapping, notes: e.target.value })}
                            className="w-full text-xs font-semibold py-1.5 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg outline-hidden text-neutral-850"
                          >
                            <option value="">-- Ignorar ou Não Encontrado --</option>
                            {headers.map(h => <option key={h} value={h}>{h}</option>)}
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-3xs font-extrabold text-neutral-550 block">SECRETÁRIA / ASSISTENTE</label>
                          <select
                            value={mapping.secretary}
                            onChange={(e) => setMapping({ ...mapping, secretary: e.target.value })}
                            className="w-full text-xs font-semibold py-1.5 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg outline-hidden text-neutral-850"
                          >
                            <option value="">-- Ignorar ou Não Encontrado --</option>
                            {headers.map(h => <option key={h} value={h}>{h}</option>)}
                          </select>
                        </div>
                      </div>

                      {/* Preview section */}
                      <div className="space-y-2 border border-neutral-200/60 dark:border-neutral-800/60 rounded-2xl overflow-hidden">
                        <div className="bg-neutral-50 dark:bg-neutral-950 px-4 py-2 border-b border-neutral-200 dark:border-white/5 flex justify-between items-center text-xs">
                          <span className="font-bold text-neutral-700 dark:text-neutral-350">Pré-visualização da Importação</span>
                          <span className="text-[10px] text-neutral-400">Exibindo os primeiros 3 registros lidos</span>
                        </div>
                        <div className="overflow-x-auto max-w-full">
                          <table className="w-full border-collapse text-left text-xs text-neutral-500 dark:text-neutral-400">
                            <thead>
                              <tr className="border-b border-neutral-100 dark:border-white/5 bg-neutral-50/50 dark:bg-neutral-950/20 text-neutral-700 dark:text-neutral-350 font-bold">
                                <th className="p-2.5">Nome do Lead</th>
                                <th className="p-2.5">Celular</th>
                                <th className="p-2.5">E-mail</th>
                                <th className="p-2.5">Valor Comercial</th>
                                <th className="p-2.5">Segmento</th>
                              </tr>
                            </thead>
                            <tbody>
                              {parsedRows.slice(0, 3).map((row, idx) => {
                                const parsedName = row[mapping.name] || 'N/A';
                                const parsedPhone = row[mapping.phone] || 'N/A';
                                const parsedEmail = row[mapping.email] || 'N/A';
                                const parsedValue = row[mapping.value] || 'N/A';
                                const parsedSegment = row[mapping.segment] || 'N/A';
                                return (
                                  <tr key={idx} className="border-b border-neutral-100 dark:border-white/5 last:border-none font-medium">
                                    <td className="p-2.5 text-neutral-900 dark:text-neutral-100 font-bold">{String(parsedName)}</td>
                                    <td className="p-2.5">{String(parsedPhone)}</td>
                                    <td className="p-2.5 truncate max-w-[150px]">{String(parsedEmail)}</td>
                                    <td className="p-2.5 text-red-650 dark:text-red-405 font-bold">{String(parsedValue)}</td>
                                    <td className="p-2.5">{String(parsedSegment)}</td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>

                    </motion.div>
                  )}
                </>
              )}

            </div>

            {/* Footer Control Panel */}
            {successCount === -1 && (
              <div className="p-5 border-t border-neutral-150 dark:border-neutral-850 flex sm:justify-between items-center gap-3 bg-neutral-50/50 dark:bg-neutral-955/40 text-xs">
                <div className="hidden sm:flex items-center gap-2 text-neutral-400 dark:text-neutral-500">
                  <HelpCircle className="w-4 h-4 text-neutral-400" />
                  <span>Campos essenciais precisam de título próprio</span>
                </div>

                <div className="flex gap-2 w-full sm:w-auto justify-end">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl text-neutral-600 border border-neutral-250 dark:border-neutral-800 bg-white hover:bg-neutral-55 dark:bg-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 font-semibold cursor-pointer select-none transition-all"
                  >
                    Cancelar
                  </button>
                  {parsedRows.length > 0 && (
                    <button
                      type="button"
                      onClick={executeLeadsImport}
                      className={`px-5 py-2.5 rounded-xl font-bold text-white transition-all shadow-md cursor-pointer ${isRed ? 'bg-red-650 hover:bg-red-700 shadow-red-500/10' : 'bg-indigo-650 hover:bg-indigo-700 shadow-indigo-500/10'}`}
                    >
                      Processar {parsedRows.length} Leads para o CRM
                    </button>
                  )}
                </div>
              </div>
            )}

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
