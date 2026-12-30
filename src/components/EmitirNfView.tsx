import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Download,
  Eye,
  FileCheck2,
  Plus,
  Settings2,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import {
  Destinatario,
  FiscalParameterization,
  GeneratedNF,
  NFDadosOperacao,
  NFItem,
} from '../types/fiscal';
import {
  UF_LIST,
  calculateTotals,
  formatChaveAcesso,
  formatCnpj,
  formatCpfCnpj,
  formatCurrency,
  generateStandaloneDanfeHtml,
  isValidCpfOrCnpj,
  onlyDigits,
} from '../utils/fiscalEngine';

interface EmitirNfViewProps {
  params: FiscalParameterization;
  destinatario: Destinatario;
  operacao: NFDadosOperacao;
  itens: NFItem[];
  lastResult: GeneratedNF | null;
  onChangeDestinatario: (next: Destinatario) => void;
  onChangeOperacao: (next: NFDadosOperacao) => void;
  onChangeItens: (next: NFItem[]) => void;
  onGenerateNf: () => void;
  onOpenDanfe: (nf: GeneratedNF) => void;
  onGoToParameterization: (field?: string) => void;
  onLoadInvalidPreset: () => void;
  onLoadValidPreset: () => void;
  hasParamErrors: boolean;
}

export function EmitirNfView({
  params,
  destinatario,
  operacao,
  itens,
  lastResult,
  onChangeDestinatario,
  onChangeOperacao,
  onChangeItens,
  onGenerateNf,
  onOpenDanfe,
  onGoToParameterization,
  onLoadInvalidPreset,
  onLoadValidPreset,
  hasParamErrors,
}: EmitirNfViewProps) {
  const totals = calculateTotals(itens);

  const addItem = () => {
    const isInterna = params.emitenteUf && destinatario.uf && params.emitenteUf === destinatario.uf;
    const defaultCfop = isInterna
      ? params.cfopInternoPadrao || '5102'
      : params.cfopInterestadualPadrao || '6102';
    const defaultTrib = params.regimeTributario === 'simples_nacional' ? '102' : '00';

    onChangeItens([
      ...itens,
      {
        id: `item-${Date.now()}`,
        codigo: `PRD-${String(itens.length + 1).padStart(4, '0')}`,
        descricao: '',
        ncm: '84719012',
        cfop: defaultCfop,
        cstCsosn: defaultTrib,
        unidade: 'UN',
        quantidade: 1,
        valorUnitario: 0,
        aliquotaIcms: params.aliquotaIcmsPadrao || 18,
      },
    ]);
  };

  const updateItem = <K extends keyof NFItem>(id: string, field: K, value: NFItem[K]) => {
    onChangeItens(
      itens.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const removeItem = (id: string) => {
    onChangeItens(itens.filter((item) => item.id !== id));
  };

  const syncCfopByUf = () => {
    const isInterna = params.emitenteUf && destinatario.uf && params.emitenteUf === destinatario.uf;
    const targetCfop = isInterna
      ? params.cfopInternoPadrao || '5102'
      : params.cfopInterestadualPadrao || '6102';
    onChangeItens(itens.map((item) => ({ ...item, cfop: targetCfop })));
  };

  const handleDownloadLastHtml = (nf: GeneratedNF) => {
    const html = generateStandaloneDanfeHtml(nf);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DANFE_NF_${String(nf.numero).padStart(6, '0')}_S${nf.serie}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Parameterization Quick Bar */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Emissão e Geração de Nota Fiscal
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-600 font-mono tabular-nums">
            <span>Emitente: {formatCnpj(params.emitenteCnpj) || 'Não definido'}</span>
            <span aria-hidden="true">·</span>
            <span>Série {params.serie || '—'}</span>
            <span aria-hidden="true">·</span>
            <span>Próx. NF {params.proximoNumero || '—'}</span>
            <span aria-hidden="true">·</span>
            <span>{params.ambiente === 'producao' ? 'Produção' : 'Homologação'}</span>
            <span aria-hidden="true">·</span>
            <span className={hasParamErrors ? 'font-semibold text-red-700' : 'text-emerald-700 font-semibold'}>
              {hasParamErrors ? 'Parametrização com erro' : 'Parametrização pronta'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {hasParamErrors ? (
            <button
              type="button"
              onClick={onLoadValidPreset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 hover:bg-emerald-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Corrigir parametrização
            </button>
          ) : (
            <button
              type="button"
              onClick={onLoadInvalidPreset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
              Simular parametrização incorreta
            </button>
          )}

          <button
            type="button"
            onClick={() => onGoToParameterization()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Settings2 className="h-3.5 w-3.5" />
            Parametrização
          </button>

          <button
            type="button"
            onClick={onGenerateNf}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileCheck2 className="h-4 w-4" />
            Gerar NF
          </button>
        </div>
      </div>

      {/* Generation Feedback Banner ("NF não validada" OR "NF validada") */}
      {lastResult && lastResult.status === 'nao_validada' && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 p-5"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" />
              <div>
                <h2 className="text-base font-bold text-red-900">
                  NF não validada
                </h2>
                <p className="mt-1 text-xs text-red-800">
                  A parametrização para a geração não está correta. A Nota Fiscal não foi autorizada e não possui validade fiscal até que os pontos abaixo sejam corrigidos:
                </p>

                <ul className="mt-3 space-y-1.5 text-xs text-red-900">
                  {lastResult.validationIssues.map((issue) => (
                    <li key={issue.id} className="flex flex-wrap items-baseline gap-2">
                      <span aria-hidden="true">·</span>
                      <span>
                        <strong className="font-semibold">{issue.title}:</strong>{' '}
                        {issue.description}
                      </span>
                      {issue.section === 'parametrizacao' && (
                        <button
                          type="button"
                          onClick={() => onGoToParameterization(issue.field)}
                          className="inline-flex items-center gap-1 font-semibold text-red-700 underline underline-offset-2 hover:text-red-900 cursor-pointer"
                        >
                          Ajustar parâmetro
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onGoToParameterization(lastResult.validationIssues[0]?.field)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-red-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Settings2 className="h-3.5 w-3.5" />
                Corrigir na parametrização
              </button>
              <button
                type="button"
                onClick={() => onOpenDanfe(lastResult)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-2 text-xs font-medium text-red-800 hover:bg-red-100/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5" />
                Ver espelho não validado
              </button>
            </div>
          </div>
        </div>
      )}

      {lastResult && lastResult.status === 'validada' && (
        <div
          role="status"
          className="rounded-xl border border-emerald-300 bg-emerald-50/80 p-5"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
              <div>
                <h2 className="text-base font-semibold text-emerald-950">
                  NF Nº {String(lastResult.numero).padStart(6, '0')} gerada e validada
                </h2>
                <p className="mt-1 font-mono text-xs text-emerald-900 tabular-nums">
                  Chave de Acesso: {formatChaveAcesso(lastResult.chaveAcesso)}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleDownloadLastHtml(lastResult)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-white px-3 py-2 text-xs font-medium text-emerald-900 hover:bg-emerald-100/60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Baixar HTML
              </button>
              <button
                type="button"
                onClick={() => onOpenDanfe(lastResult)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5" />
                Visualizar DANFE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Form Grid: Operação + Destinatário */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Operação */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
          <h2 className="border-b border-slate-100 pb-3 text-base font-semibold text-slate-900">
            01. Dados da Operação
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Modelo Fiscal
              </label>
              <select
                value={operacao.modelo}
                onChange={(e) =>
                  onChangeOperacao({
                    ...operacao,
                    modelo: e.target.value as NFDadosOperacao['modelo'],
                  })
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              >
                <option value="55">55 — NF-e</option>
                <option value="65">65 — NFC-e</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Tipo de Operação
              </label>
              <select
                value={operacao.tipoOperacao}
                onChange={(e) =>
                  onChangeOperacao({
                    ...operacao,
                    tipoOperacao: e.target.value as NFDadosOperacao['tipoOperacao'],
                  })
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              >
                <option value="1">1 — Saída</option>
                <option value="0">0 — Entrada</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Natureza da Operação *
              </label>
              <input
                type="text"
                value={operacao.naturezaOperacao}
                onChange={(e) =>
                  onChangeOperacao({ ...operacao, naturezaOperacao: e.target.value })
                }
                placeholder="Ex.: Venda de mercadoria"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Informações Complementares
              </label>
              <textarea
                rows={2}
                value={operacao.informacoesComplementares}
                onChange={(e) =>
                  onChangeOperacao({
                    ...operacao,
                    informacoesComplementares: e.target.value,
                  })
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>
          </div>
        </section>

        {/* Destinatário */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
          <h2 className="border-b border-slate-100 pb-3 text-base font-semibold text-slate-900">
            02. Destinatário / Tomador
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Razão Social / Nome Completo *
              </label>
              <input
                type="text"
                value={destinatario.nomeRazaoSocial}
                onChange={(e) =>
                  onChangeDestinatario({ ...destinatario, nomeRazaoSocial: e.target.value })
                }
                placeholder="Nome ou Razão Social do cliente"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <div>
              <label className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-700">
                <span>CPF ou CNPJ *</span>
                {destinatario.documento && (
                  <span
                    className={`font-mono text-[11px] ${
                      isValidCpfOrCnpj(destinatario.documento)
                        ? 'text-emerald-700'
                        : 'text-red-600'
                    }`}
                  >
                    {isValidCpfOrCnpj(destinatario.documento) ? 'Válido' : 'Inválido'}
                  </span>
                )}
              </label>
              <input
                type="text"
                value={destinatario.documento}
                onChange={(e) =>
                  onChangeDestinatario({
                    ...destinatario,
                    documento: formatCpfCnpj(e.target.value),
                  })
                }
                placeholder="CPF ou CNPJ"
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                UF Destino *
              </label>
              <select
                value={destinatario.uf}
                onChange={(e) =>
                  onChangeDestinatario({ ...destinatario, uf: e.target.value })
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              >
                <option value="">Selecione...</option>
                {UF_LIST.map((uf) => (
                  <option key={uf} value={uf}>
                    {uf}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Município
              </label>
              <input
                type="text"
                value={destinatario.municipio}
                onChange={(e) =>
                  onChangeDestinatario({ ...destinatario, municipio: e.target.value })
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Inscrição Estadual
              </label>
              <input
                type="text"
                value={destinatario.ie}
                onChange={(e) =>
                  onChangeDestinatario({ ...destinatario, ie: e.target.value })
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="mb-1.5 block text-xs font-medium text-slate-700">
                Endereço
              </label>
              <input
                type="text"
                value={destinatario.endereco}
                onChange={(e) =>
                  onChangeDestinatario({ ...destinatario, endereco: e.target.value })
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
              />
            </div>
          </div>
        </section>
      </div>

      {/* Items Table */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              03. Produtos e Serviços da Nota Fiscal
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Cada item é validado quanto a NCM (8 dígitos), CFOP compatível com UF ({params.emitenteUf || '—'} → {destinatario.uf || '—'}) e CST/CSOSN do regime.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={syncCfopByUf}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sincronizar CFOP por UF
            </button>
            <button
              type="button"
              onClick={addItem}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Adicionar item
            </button>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-2.5 py-2.5 font-medium">Cód.</th>
                <th className="px-2.5 py-2.5 font-medium">Descrição *</th>
                <th className="px-2.5 py-2.5 font-medium w-28">NCM (8d) *</th>
                <th className="px-2.5 py-2.5 font-medium w-20">CFOP *</th>
                <th className="px-2.5 py-2.5 font-medium w-24">
                  {params.regimeTributario === 'simples_nacional' ? 'CSOSN *' : 'CST *'}
                </th>
                <th className="px-2.5 py-2.5 font-medium w-16">UN</th>
                <th className="px-2.5 py-2.5 font-medium text-right w-20">Qtd.</th>
                <th className="px-2.5 py-2.5 font-medium text-right w-28">V. Unit.</th>
                <th className="px-2.5 py-2.5 font-medium text-right w-20">ICMS %</th>
                <th className="px-2.5 py-2.5 font-medium text-right w-28">Subtotal</th>
                <th className="px-2.5 py-2.5 w-10"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {itens.map((item) => {
                const subtotal = item.quantidade * item.valorUnitario;
                return (
                  <tr key={item.id} className="hover:bg-slate-50/60">
                    <td className="px-2 py-2">
                      <input
                        type="text"
                        value={item.codigo}
                        onChange={(e) => updateItem(item.id, 'codigo', e.target.value)}
                        className="w-20 rounded border border-slate-200 px-2 py-1.5 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </td>
                    <td className="px-2 py-2">
                      <input
                        type="text"
                        value={item.descricao}
                        onChange={(e) => updateItem(item.id, 'descricao', e.target.value)}
                        placeholder="Descrição do produto ou serviço"
                        className="w-full min-w-[180px] rounded border border-slate-200 px-2 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </td>
                    <td className="px-2 py-2">
                      <input
                        type="text"
                        maxLength={8}
                        value={item.ncm}
                        onChange={(e) => updateItem(item.id, 'ncm', onlyDigits(e.target.value))}
                        className="w-24 rounded border border-slate-200 px-2 py-1.5 font-mono text-xs text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
                      />
                    </td>
                    <td className="px-2 py-2">
                      <input
                        type="text"
                        maxLength={4}
                        value={item.cfop}
                        onChange={(e) => updateItem(item.id, 'cfop', onlyDigits(e.target.value))}
                        className="w-16 rounded border border-slate-200 px-2 py-1.5 font-mono text-xs text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
                      />
                    </td>
                    <td className="px-2 py-2">
                      <input
                        type="text"
                        maxLength={3}
                        value={item.cstCsosn}
                        onChange={(e) =>
                          updateItem(item.id, 'cstCsosn', onlyDigits(e.target.value))
                        }
                        className="w-20 rounded border border-slate-200 px-2 py-1.5 font-mono text-xs text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
                      />
                    </td>
                    <td className="px-2 py-2">
                      <input
                        type="text"
                        maxLength={4}
                        value={item.unidade}
                        onChange={(e) =>
                          updateItem(item.id, 'unidade', e.target.value.toUpperCase())
                        }
                        className="w-14 rounded border border-slate-200 px-2 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
                      />
                    </td>
                    <td className="px-2 py-2">
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={item.quantidade}
                        onChange={(e) =>
                          updateItem(item.id, 'quantidade', Number(e.target.value) || 0)
                        }
                        className="w-18 rounded border border-slate-200 px-2 py-1.5 text-right font-mono text-xs text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
                      />
                    </td>
                    <td className="px-2 py-2">
                      <input
                        type="number"
                        min={0}
                        step="0.01"
                        value={item.valorUnitario}
                        onChange={(e) =>
                          updateItem(item.id, 'valorUnitario', Number(e.target.value) || 0)
                        }
                        className="w-24 rounded border border-slate-200 px-2 py-1.5 text-right font-mono text-xs text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
                      />
                    </td>
                    <td className="px-2 py-2">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        step="0.5"
                        value={item.aliquotaIcms}
                        onChange={(e) =>
                          updateItem(item.id, 'aliquotaIcms', Number(e.target.value) || 0)
                        }
                        className="w-16 rounded border border-slate-200 px-2 py-1.5 text-right font-mono text-xs text-slate-900 tabular-nums focus:border-blue-600 focus:outline-none"
                      />
                    </td>
                    <td className="px-2.5 py-2 text-right font-mono font-medium text-slate-900 tabular-nums whitespace-nowrap">
                      {formatCurrency(subtotal)}
                    </td>
                    <td className="px-2 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label={`Remover item ${item.descricao || item.codigo}`}
                        className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Bottom Totals & Primary Action */}
        <div className="mt-6 flex flex-col gap-4 border-t border-slate-200 pt-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            <div>
              <p className="text-xs text-slate-500">Base de Cálculo ICMS</p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {formatCurrency(totals.baseCalculoIcms)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Valor do ICMS</p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {formatCurrency(totals.valorIcms)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Total Produtos</p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {formatCurrency(totals.valorProdutos)}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Total Geral da NF</p>
              <p className="mt-0.5 font-mono text-base font-bold text-slate-900 tabular-nums">
                {formatCurrency(totals.valorTotalNf)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onGenerateNf}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileCheck2 className="h-4 w-4" />
            Gerar NF
          </button>
        </div>
      </section>
    </div>
  );
}
