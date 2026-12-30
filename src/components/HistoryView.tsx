import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Eye, FileText, Search, Trash2 } from 'lucide-react';
import { GeneratedNF } from '../types/fiscal';
import { formatCurrency } from '../utils/fiscalEngine';

interface HistoryViewProps {
  history: GeneratedNF[];
  onInspect: (nf: GeneratedNF) => void;
  onClearHistory: () => void;
  onGoToEmit: () => void;
}

export function HistoryView({
  history,
  onInspect,
  onClearHistory,
  onGoToEmit,
}: HistoryViewProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'validada' | 'nao_validada'>('all');

  const filtered = history.filter((nf) => {
    if (filter !== 'all' && nf.status !== filter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      nf.destinatario.nomeRazaoSocial.toLowerCase().includes(q) ||
      String(nf.numero).includes(q) ||
      nf.chaveAcesso.includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Histórico de NFs Geradas
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Registro das Notas Fiscais validadas e tentativas bloqueadas por erro de parametrização.
          </p>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={onClearHistory}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Limpar histórico
          </button>
        )}
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1 rounded-lg bg-slate-200/70 p-1 w-fit">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filter === 'all'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Todas ({history.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('validada')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filter === 'validada'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Validadas ({history.filter((n) => n.status === 'validada').length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('nao_validada')}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filter === 'nao_validada'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            NF não validada ({history.filter((n) => n.status === 'nao_validada').length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por destinatário ou número..."
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15"
          />
        </div>
      </div>

      {/* Empty State or Data Table */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <FileText className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 text-sm font-semibold text-slate-900">
            {history.length === 0
              ? 'Nenhuma Nota Fiscal gerada ainda'
              : 'Nenhum registro encontrado para este filtro'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {history.length === 0
              ? 'Clique em "Gerar NF" na tela de emissão para testar uma geração válida ou uma parametrização incorreta.'
              : 'Tente alterar o filtro ou limpar o campo de busca.'}
          </p>
          {history.length === 0 && (
            <button
              type="button"
              onClick={onGoToEmit}
              className="mt-4 inline-flex items-center rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 transition-colors cursor-pointer"
            >
              Ir para Emissão de NF
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-medium">Número / Série</th>
                <th className="px-4 py-3 font-medium">Data e Hora</th>
                <th className="px-4 py-3 font-medium">Destinatário</th>
                <th className="px-4 py-3 font-medium">Situação</th>
                <th className="px-4 py-3 text-right font-medium">Valor Total</th>
                <th className="px-4 py-3 text-right font-medium">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((nf) => {
                const isInvalid = nf.status === 'nao_validada';
                return (
                  <tr key={nf.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3 font-mono font-medium text-slate-900 tabular-nums whitespace-nowrap">
                      {String(nf.numero).padStart(6, '0')} / S{nf.serie}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-600 tabular-nums whitespace-nowrap">
                      {new Date(nf.dataEmissao).toLocaleString('pt-BR')}
                    </td>
                    <td className="px-4 py-3 text-slate-900 max-w-xs truncate">
                      {nf.destinatario.nomeRazaoSocial || 'Não identificado'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {isInvalid ? (
                        <span className="inline-flex items-center gap-1.5 font-medium text-red-700">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          NF não validada ({nf.validationIssues.length}{' '}
                          {nf.validationIssues.length === 1 ? 'erro' : 'erros'})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Validada ({nf.ambiente === 'producao' ? 'Produção' : 'Homologação'})
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-medium text-slate-900 tabular-nums whitespace-nowrap">
                      {formatCurrency(nf.totais.valorTotalNf)}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onInspect(nf)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Visualizar
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
