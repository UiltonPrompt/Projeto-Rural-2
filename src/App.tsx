import { useEffect, useMemo, useState } from 'react';
import { FileCheck2, History, Menu, Settings2, X } from 'lucide-react';
import { DanfeModal } from './components/DanfeModal';
import { EmitirNfView } from './components/EmitirNfView';
import { HistoryView } from './components/HistoryView';
import { ParameterizationView } from './components/ParameterizationView';
import {
  DEFAULT_DESTINATARIO,
  DEFAULT_ITENS,
  DEFAULT_OPERACAO,
  DEFAULT_VALID_PARAMS,
  INVALID_SAMPLE_PARAMS,
} from './data/presets';
import {
  Destinatario,
  FiscalParameterization,
  GeneratedNF,
  NFDadosOperacao,
  NFItem,
} from './types/fiscal';
import { buildNotaFiscal, validateFiscalGeneration } from './utils/fiscalEngine';

type TabKey = 'emitir' | 'parametrizacao' | 'historico';

const STORAGE_PARAMS_KEY = 'emissor_nf_params_v1';
const STORAGE_HISTORY_KEY = 'emissor_nf_history_v1';

function loadStoredParams(): FiscalParameterization {
  try {
    const raw = localStorage.getItem(STORAGE_PARAMS_KEY);
    if (raw) {
      return { ...DEFAULT_VALID_PARAMS, ...JSON.parse(raw) };
    }
  } catch {
    // fallback to default
  }
  return DEFAULT_VALID_PARAMS;
}

function loadStoredHistory(): GeneratedNF[] {
  try {
    const raw = localStorage.getItem(STORAGE_HISTORY_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // fallback to empty
  }
  return [];
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('emitir');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [params, setParams] = useState<FiscalParameterization>(loadStoredParams);
  const [destinatario, setDestinatario] = useState<Destinatario>(DEFAULT_DESTINATARIO);
  const [operacao, setOperacao] = useState<NFDadosOperacao>(DEFAULT_OPERACAO);
  const [itens, setItens] = useState<NFItem[]>(DEFAULT_ITENS);
  const [history, setHistory] = useState<GeneratedNF[]>(loadStoredHistory);

  const [lastResult, setLastResult] = useState<GeneratedNF | null>(null);
  const [inspectingNf, setInspectingNf] = useState<GeneratedNF | null>(null);
  const [highlightedField, setHighlightedField] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PARAMS_KEY, JSON.stringify(params));
    } catch {
      // ignore storage errors
    }
  }, [params]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(history));
    } catch {
      // ignore storage errors
    }
  }, [history]);

  const liveParamIssues = useMemo(() => {
    return validateFiscalGeneration(params, destinatario, operacao, itens).filter(
      (issue) => issue.section === 'parametrizacao'
    );
  }, [params, destinatario, operacao, itens]);

  const handleGenerateNf = () => {
    const nf = buildNotaFiscal(params, destinatario, operacao, itens);
    setLastResult(nf);
    setHistory((prev) => [nf, ...prev]);

    if (nf.status === 'validada') {
      // Auto-increment next NF number when successfully validated
      setParams((prev) => ({
        ...prev,
        proximoNumero: String((Number(prev.proximoNumero) || 1) + 1),
      }));
    }

    if (activeTab !== 'emitir') {
      setActiveTab('emitir');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadInvalidPreset = () => {
    setParams(INVALID_SAMPLE_PARAMS);
    setLastResult(null);
  };

  const handleLoadValidPreset = () => {
    setParams(DEFAULT_VALID_PARAMS);
    setLastResult(null);
  };

  const handleGoToParameterization = (field?: string) => {
    setActiveTab('parametrizacao');
    setHighlightedField(field || null);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const breadcrumbLabel =
    activeTab === 'emitir'
      ? 'Emissão de NF'
      : activeTab === 'parametrizacao'
      ? 'Parametrização Fiscal'
      : 'Histórico de NFs';

  const navItems: Array<{ key: TabKey; label: string; icon: typeof FileCheck2; count?: number }> = [
    { key: 'emitir', label: 'Emissão de NF', icon: FileCheck2 },
    {
      key: 'parametrizacao',
      label: 'Parametrização',
      icon: Settings2,
      count: liveParamIssues.length > 0 ? liveParamIssues.length : undefined,
    },
    {
      key: 'historico',
      label: 'Histórico',
      icon: History,
      count: history.length > 0 ? history.length : undefined,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col lg:flex-row">
      {/* Desktop Sidebar (260px) */}
      <aside className="no-print hidden lg:flex lg:w-[260px] lg:shrink-0 lg:flex-col lg:border-r lg:border-slate-200 lg:bg-white">
        <div className="flex h-16 items-center border-b border-slate-200 px-6">
          <span className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
            Emissor Fiscal NF
          </span>
        </div>

        <nav className="flex-1 space-y-1 p-4" aria-label="Navegação principal">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setActiveTab(item.key);
                  setHighlightedField(null);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.count !== undefined && (
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      active
                        ? 'text-slate-300'
                        : item.key === 'parametrizacao'
                        ? 'font-semibold text-red-600'
                        : 'text-slate-400'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Quiet Parameterization Summary Footer inside Sidebar */}
        <div className="border-t border-slate-200 p-4 text-xs text-slate-500 space-y-1">
          <p className="font-medium text-slate-700 truncate">
            {params.emitenteNomeFantasia || params.emitenteRazaoSocial || 'Emitente não definido'}
          </p>
          <p className="font-mono tabular-nums">
            Série {params.serie || '—'} · Próx. {params.proximoNumero || '—'}
          </p>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-64 flex-col bg-white border-r border-slate-200">
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
              <span className="text-base font-bold tracking-tight text-slate-900">
                Emissor Fiscal NF
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Fechar menu"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.key);
                      setMobileMenuOpen(false);
                      setHighlightedField(null);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {item.count !== undefined && (
                      <span className="font-mono text-xs tabular-nums">{item.count}</span>
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar Contract (3 zones: mobile menu + breadcrumb / primary action) */}
        <header className="no-print sticky top-0 z-30 flex h-16 items-center justify-between gap-8 border-b border-slate-200 bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menu"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm text-slate-500 truncate">
              <span className="hidden sm:inline font-medium text-slate-900 whitespace-nowrap">
                Emissor Fiscal
              </span>
              <span className="hidden sm:inline" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-slate-700 truncate">
                {breadcrumbLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleGenerateNf}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileCheck2 className="h-4 w-4" />
              Gerar NF
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 px-4 py-8 sm:px-8">
          <div className="mx-auto max-w-[1200px]">
            {activeTab === 'emitir' && (
              <EmitirNfView
                params={params}
                destinatario={destinatario}
                operacao={operacao}
                itens={itens}
                lastResult={lastResult}
                onChangeDestinatario={setDestinatario}
                onChangeOperacao={setOperacao}
                onChangeItens={setItens}
                onGenerateNf={handleGenerateNf}
                onOpenDanfe={setInspectingNf}
                onGoToParameterization={handleGoToParameterization}
                onLoadInvalidPreset={handleLoadInvalidPreset}
                onLoadValidPreset={handleLoadValidPreset}
                hasParamErrors={liveParamIssues.length > 0}
              />
            )}

            {activeTab === 'parametrizacao' && (
              <ParameterizationView
                params={params}
                onChange={setParams}
                onLoadValidPreset={handleLoadValidPreset}
                onLoadInvalidPreset={handleLoadInvalidPreset}
                paramIssues={liveParamIssues}
                highlightedField={highlightedField}
              />
            )}

            {activeTab === 'historico' && (
              <HistoryView
                history={history}
                onInspect={setInspectingNf}
                onClearHistory={() => {
                  setHistory([]);
                  setLastResult(null);
                }}
                onGoToEmit={() => setActiveTab('emitir')}
              />
            )}
          </div>
        </main>
      </div>

      {/* DANFE / HTML Preview Modal */}
      {inspectingNf && (
        <DanfeModal
          nf={inspectingNf}
          onClose={() => setInspectingNf(null)}
          onGoToParameterization={() =>
            handleGoToParameterization(inspectingNf.validationIssues[0]?.field)
          }
        />
      )}
    </div>
  );
}
