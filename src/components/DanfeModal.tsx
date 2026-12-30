import { AlertTriangle, CheckCircle2, Download, FileCode2, Printer, X } from 'lucide-react';
import { GeneratedNF } from '../types/fiscal';
import {
  formatChaveAcesso,
  formatCnpj,
  formatCpfCnpj,
  formatCurrency,
  generateStandaloneDanfeHtml,
  onlyDigits,
} from '../utils/fiscalEngine';

interface DanfeModalProps {
  nf: GeneratedNF;
  onClose: () => void;
  onGoToParameterization: () => void;
}

export function DanfeModal({
  nf,
  onClose,
  onGoToParameterization,
}: DanfeModalProps) {
  const handleDownloadHtml = () => {
    const html = generateStandaloneDanfeHtml(nf);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DANFE_NF_${String(nf.numero).padStart(6, '0')}_S${nf.serie}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadXml = () => {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<nfeProc versao="4.00" xmlns="http://www.portalfiscal.inf.br/nfe">
  <NFe>
    <infNFe Id="NFe${nf.chaveAcesso}" versao="4.00">
      <ide>
        <mod>${nf.modelo}</mod>
        <serie>${nf.serie}</serie>
        <nNF>${nf.numero}</nNF>
        <dhEmi>${nf.dataEmissao}</dhEmi>
        <tpAmb>${nf.ambiente === 'producao' ? '1' : '2'}</tpAmb>
        <natOp>${nf.operacao.naturezaOperacao}</natOp>
      </ide>
      <emit>
        <CNPJ>${onlyDigits(nf.emitente.cnpj)}</CNPJ>
        <xNome>${nf.emitente.razaoSocial}</xNome>
        <IE>${nf.emitente.ie}</IE>
      </emit>
      <dest>
        <xNome>${nf.destinatario.nomeRazaoSocial}</xNome>
      </dest>
      <total>
        <ICMSTot>
          <vBC>${nf.totais.baseCalculoIcms.toFixed(2)}</vBC>
          <vICMS>${nf.totais.valorIcms.toFixed(2)}</vICMS>
          <vProd>${nf.totais.valorProdutos.toFixed(2)}</vProd>
          <vNF>${nf.totais.valorTotalNf.toFixed(2)}</vNF>
        </ICMSTot>
      </total>
    </infNFe>
  </NFe>
  <protNFe versao="4.00">
    <infProt>
      <nProt>${nf.protocoloAutorizacao}</nProt>
      <xMotivo>${nf.status === 'validada' ? 'Autorizado o uso da NF-e' : 'NF não validada'}</xMotivo>
    </infProt>
  </protNFe>
</nfeProc>`;
    const blob = new Blob([xml], { type: 'application/xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `NFe_${nf.chaveAcesso || nf.numero}.xml`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const isInvalid = nf.status === 'nao_validada';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Visualização da Nota Fiscal"
    >
      <div className="print-only-sheet flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
        {/* Modal Top Toolbar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-slate-50 px-6 py-4">
          <div className="flex items-center gap-3">
            {isInvalid ? (
              <AlertTriangle className="h-5 w-5 text-red-600 shrink-0" />
            ) : (
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            )}
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {isInvalid
                  ? 'NF não validada (Espelho de Conferência)'
                  : `DANFE — NF-${nf.modelo === '65' ? 'C-e' : 'e'} Nº ${String(nf.numero).padStart(9, '0')}`}
              </h2>
              <p className="text-xs text-slate-500">
                Série {nf.serie} · Ambiente de{' '}
                {nf.ambiente === 'producao' ? 'Produção' : 'Homologação'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isInvalid ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToParameterization();
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-red-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Corrigir parametrização
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleDownloadHtml}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  Baixar HTML
                </button>
                <button
                  type="button"
                  onClick={handleDownloadXml}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <FileCode2 className="h-3.5 w-3.5" />
                  Baixar XML
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Imprimir DANFE
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar visualização"
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-200/70 hover:text-slate-900 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable DANFE Document */}
        <div className="overflow-y-auto p-6 space-y-5">
          {isInvalid && (
            <div className="rounded-lg border border-red-300 bg-red-50 p-4">
              <p className="text-sm font-semibold text-red-900">
                NF não validada — documento sem validade fiscal
              </p>
              <p className="mt-1 text-xs text-red-800">
                A parametrização para geração apresentou {nf.validationIssues.length}{' '}
                inconsistência(s). Corrija os itens abaixo antes de emitir a nota oficial:
              </p>
              <ul className="mt-2 space-y-1 text-xs text-red-800">
                {nf.validationIssues.map((issue) => (
                  <li key={issue.id} className="flex items-baseline gap-2">
                    <span aria-hidden="true">·</span>
                    <span>
                      <strong>{issue.title}:</strong> {issue.description}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* DANFE Top Grid */}
          <div className="grid grid-cols-1 divide-y divide-slate-300 rounded-lg border border-slate-300 md:grid-cols-12 md:divide-x md:divide-y-0">
            <div className="p-4 md:col-span-5">
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                Identificação do Emitente
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {nf.emitente.razaoSocial || 'Emitente não informado'}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {nf.emitente.endereco} — {nf.emitente.municipio}/{nf.emitente.uf}
              </p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-700 font-mono tabular-nums">
                <span>CNPJ: {formatCnpj(nf.emitente.cnpj) || 'Inválido'}</span>
                <span>IE: {nf.emitente.ie || '—'}</span>
              </div>
            </div>

            <div className="flex flex-col justify-center p-4 text-center md:col-span-3">
              <p className="text-xs font-bold tracking-wide text-slate-900">
                DANFE
              </p>
              <p className="text-[11px] text-slate-600">
                Documento Auxiliar da Nota Fiscal Eletrônica
              </p>
              <p className="mt-2 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                Nº {String(nf.numero).padStart(9, '0')}
              </p>
              <p className="font-mono text-xs text-slate-600 tabular-nums">
                Série {nf.serie} · Modelo {nf.modelo}
              </p>
            </div>

            <div className="p-4 md:col-span-4">
              <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
                Chave de Acesso
              </p>
              {/* Simulated Code-128 style bars when validated */}
              {!isInvalid && (
                <div
                  className="mt-2 flex h-7 items-stretch gap-[1.5px] overflow-hidden"
                  aria-hidden="true"
                >
                  {nf.chaveAcesso.split('').map((digit, i) => (
                    <span
                      key={i}
                      className="bg-slate-900"
                      style={{
                        width: Number(digit) % 2 === 0 ? '2px' : '1px',
                        opacity: 0.9,
                      }}
                    />
                  ))}
                </div>
              )}
              <p className="mt-1.5 break-all font-mono text-[11px] font-medium text-slate-900 tabular-nums">
                {nf.chaveAcesso
                  ? formatChaveAcesso(nf.chaveAcesso)
                  : 'NF não validada — chave não gerada'}
              </p>
              <p className="mt-2 text-[11px] text-slate-500">
                Protocolo:{' '}
                <span className="font-mono text-slate-800 tabular-nums">
                  {nf.protocoloAutorizacao || 'Pendente de validação'}
                </span>
              </p>
            </div>
          </div>

          {/* Operation & Recipient */}
          <div className="grid grid-cols-1 gap-4 rounded-lg border border-slate-300 p-4 md:grid-cols-3">
            <div>
              <p className="text-[11px] text-slate-500">Natureza da Operação</p>
              <p className="text-xs font-semibold text-slate-900">
                {nf.operacao.naturezaOperacao || '—'}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Destinatário / Remetente</p>
              <p className="text-xs font-semibold text-slate-900">
                {nf.destinatario.nomeRazaoSocial || 'Não identificado'}
              </p>
              <p className="font-mono text-[11px] text-slate-600 tabular-nums">
                {formatCpfCnpj(nf.destinatario.documento) || 'Documento inválido/ausente'}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Localização e Emissão</p>
              <p className="text-xs font-medium text-slate-900">
                {nf.destinatario.municipio || '—'}/{nf.destinatario.uf || '—'}
              </p>
              <p className="font-mono text-[11px] text-slate-600 tabular-nums">
                {new Date(nf.dataEmissao).toLocaleString('pt-BR')}
              </p>
            </div>
          </div>

          {/* Totals */}
          <div className="grid grid-cols-2 divide-x divide-slate-200 rounded-lg border border-slate-300 bg-slate-50/70 md:grid-cols-4">
            <div className="p-3">
              <p className="text-[11px] text-slate-500">Base Cálculo ICMS</p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {formatCurrency(nf.totais.baseCalculoIcms)}
              </p>
            </div>
            <div className="p-3">
              <p className="text-[11px] text-slate-500">Valor do ICMS</p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {formatCurrency(nf.totais.valorIcms)}
              </p>
            </div>
            <div className="p-3">
              <p className="text-[11px] text-slate-500">Total dos Produtos</p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {formatCurrency(nf.totais.valorProdutos)}
              </p>
            </div>
            <div className="p-3">
              <p className="text-[11px] text-slate-500">Valor Total da NF</p>
              <p className="mt-0.5 font-mono text-sm font-bold text-slate-900 tabular-nums">
                {formatCurrency(nf.totais.valorTotalNf)}
              </p>
            </div>
          </div>

          {/* Items Table */}
          <div className="overflow-x-auto rounded-lg border border-slate-300">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-300 bg-slate-100 text-[11px] text-slate-600">
                <tr>
                  <th className="px-3 py-2 font-medium">Cód.</th>
                  <th className="px-3 py-2 font-medium">Descrição do Produto / Serviço</th>
                  <th className="px-3 py-2 font-medium">NCM</th>
                  <th className="px-3 py-2 font-medium">CST/CSOSN</th>
                  <th className="px-3 py-2 font-medium">CFOP</th>
                  <th className="px-3 py-2 font-medium">UN</th>
                  <th className="px-3 py-2 text-right font-medium">Qtd.</th>
                  <th className="px-3 py-2 text-right font-medium">V. Unit.</th>
                  <th className="px-3 py-2 text-right font-medium">V. Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {nf.itens.map((item) => (
                  <tr key={item.id}>
                    <td className="px-3 py-2 font-mono text-slate-700">{item.codigo || '—'}</td>
                    <td className="px-3 py-2 text-slate-900">{item.descricao}</td>
                    <td className="px-3 py-2 font-mono tabular-nums text-slate-700">
                      {onlyDigits(item.ncm)}
                    </td>
                    <td className="px-3 py-2 font-mono tabular-nums text-slate-700">
                      {item.cstCsosn}
                    </td>
                    <td className="px-3 py-2 font-mono tabular-nums text-slate-700">
                      {onlyDigits(item.cfop)}
                    </td>
                    <td className="px-3 py-2 text-slate-700">{item.unidade}</td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-900">
                      {item.quantidade.toFixed(2)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums text-slate-900">
                      {formatCurrency(item.valorUnitario)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono font-medium tabular-nums text-slate-900">
                      {formatCurrency(item.quantidade * item.valorUnitario)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
