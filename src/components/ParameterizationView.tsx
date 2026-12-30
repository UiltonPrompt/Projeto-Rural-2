import { AlertTriangle, CheckCircle2, RotateCcw, ShieldAlert } from 'lucide-react';
import { FiscalParameterization, ValidationIssue } from '../types/fiscal';
import { UF_LIST, formatCnpj, isValidCnpj, onlyDigits } from '../utils/fiscalEngine';

interface ParameterizationViewProps {
  params: FiscalParameterization;
  onChange: (next: FiscalParameterization) => void;
  onLoadValidPreset: () => void;
  onLoadInvalidPreset: () => void;
  paramIssues: ValidationIssue[];
  highlightedField: string | null;
}

export function ParameterizationView({
  params,
  onChange,
  onLoadValidPreset,
  onLoadInvalidPreset,
  paramIssues,
  highlightedField,
}: ParameterizationViewProps) {
  const update = <K extends keyof FiscalParameterization>(
    key: K,
    value: FiscalParameterization[K]
  ) => {
    onChange({ ...params, [key]: value });
  };

  const fieldHasError = (field: string) =>
    paramIssues.some((issue) => issue.field === field);

  const inputClass = (field: string) =>
    `w-full rounded-lg border px-3 py-2 text-sm bg-white text-slate-900 transition-colors focus:outline-none focus:ring-2 ${
      fieldHasError(field)
        ? 'border-red-400 focus:border-red-500 focus:ring-red-500/20'
        : highlightedField === field
        ? 'border-blue-500 ring-2 ring-blue-500/20'
        : 'border-slate-200 focus:border-blue-600 focus:ring-blue-600/15'
    }`;

  return (
    <div className="space-y-8">
      {/* Header & Quick Test Actions */}
      <div className="flex flex-col gap-4 border-b border-slate-200 pb-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Parametrização Fiscal para Geração de NF
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Defina os dados do emitente, série, ambiente, regras de CFOP e certificado digital. Caso alguma regra esteja incorreta, a geração retornará{' '}
            <span className="font-semibold text-red-700">NF não validada</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onLoadInvalidPreset}
            className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-800 hover:bg-red-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShieldAlert className="h-4 w-4" />
            Simular erro de parametrização
          </button>
          <button
            type="button"
            onClick={onLoadValidPreset}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Restaurar parametrização válida
          </button>
        </div>
      </div>

      {/* Live Parameterization Validation Summary */}
      <div
        className={`rounded-xl border px-5 py-4 ${
          paramIssues.length === 0
            ? 'border-emerald-200 bg-emerald-50/60'
            : 'border-red-200 bg-red-50/70'
        }`}
      >
        <div className="flex items-start gap-3">
          {paramIssues.length === 0 ? (
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
          ) : (
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" />
          )}
          <div className="min-w-0 flex-1">
            <p
              className={`text-sm font-semibold ${
                paramIssues.length === 0 ? 'text-emerald-900' : 'text-red-900'
              }`}
            >
              {paramIssues.length === 0
                ? 'Parametrização válida — pronta para gerar NF'
                : `Parametrização inconsistente (${paramIssues.length} ${
                    paramIssues.length === 1 ? 'pendência' : 'pendências'
                  }) — geração resultará em "NF não validada"`}
            </p>
            {paramIssues.length > 0 && (
              <ul className="mt-2 space-y-1 text-xs text-red-800">
                {paramIssues.map((issue) => (
                  <li key={issue.id} className="flex items-baseline gap-2">
                    <span aria-hidden="true">·</span>
                    <span>
                      <strong className="font-semibold">{issue.title}:</strong>{' '}
                      {issue.description}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {/* Section 1: Dados do Emitente */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-5 border-b border-slate-100 pb-3">
          <h2 className="text-base font-semibold text-slate-900">
            01. Dados do Emitente e Enquadramento Tributário
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Identificação jurídica obrigatória usada na composição da Chave de Acesso e validação do CST/CSOSN.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Razão Social *
            </label>
            <input
              type="text"
              value={params.emitenteRazaoSocial}
              onChange={(e) => update('emitenteRazaoSocial', e.target.value)}
              placeholder="Razão social da empresa emitente"
              className={inputClass('emitenteRazaoSocial')}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Nome Fantasia
            </label>
            <input
              type="text"
              value={params.emitenteNomeFantasia}
              onChange={(e) => update('emitenteNomeFantasia', e.target.value)}
              placeholder="Nome comercial"
              className={inputClass('emitenteNomeFantasia')}
            />
          </div>

          <div>
            <label className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-700">
              <span>CNPJ do Emitente *</span>
              {params.emitenteCnpj && (
                <span
                  className={`font-mono text-[11px] ${
                    isValidCnpj(params.emitenteCnpj)
                      ? 'text-emerald-700'
                      : 'text-red-600'
                  }`}
                >
                  {isValidCnpj(params.emitenteCnpj) ? 'CNPJ válido' : 'Dígito inválido'}
                </span>
              )}
            </label>
            <input
              type="text"
              value={params.emitenteCnpj}
              onChange={(e) => update('emitenteCnpj', formatCnpj(e.target.value))}
              placeholder="00.000.000/0001-00"
              className={`${inputClass('emitenteCnpj')} font-mono tabular-nums`}
            />
          </div>

          <div>
            <label className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-700">
              <span>Inscrição Estadual (IE) *</span>
              <label className="inline-flex items-center gap-1.5 font-normal text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={params.emitenteIeIsento}
                  onChange={(e) => update('emitenteIeIsento', e.target.checked)}
                  className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
                Isento
              </label>
            </label>
            <input
              type="text"
              disabled={params.emitenteIeIsento}
              value={params.emitenteIeIsento ? 'ISENTO' : params.emitenteIe}
              onChange={(e) => update('emitenteIe', e.target.value)}
              placeholder="Ex.: 110.042.490.114"
              className={`${inputClass('emitenteIe')} font-mono tabular-nums disabled:bg-slate-50 disabled:text-slate-500`}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Regime Tributário *
            </label>
            <select
              value={params.regimeTributario}
              onChange={(e) =>
                update(
                  'regimeTributario',
                  e.target.value as FiscalParameterization['regimeTributario']
                )
              }
              className={inputClass('regimeTributario')}
            >
              <option value="">Selecione o regime...</option>
              <option value="simples_nacional">Simples Nacional (exige CSOSN 3 dígitos)</option>
              <option value="lucro_presumido">Lucro Presumido (exige CST 2 dígitos)</option>
              <option value="lucro_real">Lucro Real (exige CST 2 dígitos)</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              UF do Emitente *
            </label>
            <select
              value={params.emitenteUf}
              onChange={(e) => update('emitenteUf', e.target.value)}
              className={inputClass('emitenteUf')}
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
              value={params.emitenteMunicipio}
              onChange={(e) => update('emitenteMunicipio', e.target.value)}
              className={inputClass('emitenteMunicipio')}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Endereço Completo
            </label>
            <input
              type="text"
              value={params.emitenteEndereco}
              onChange={(e) => update('emitenteEndereco', e.target.value)}
              className={inputClass('emitenteEndereco')}
            />
          </div>
        </div>
      </section>

      {/* Section 2: Numeração, Ambiente e CFOP */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-5 border-b border-slate-100 pb-3">
          <h2 className="text-base font-semibold text-slate-900">
            02. Numeração, Ambiente e Regras de CFOP
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Controle de sequência fiscal, ambiente SEFAZ e CFOPs padrão para validação automática dos itens.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Modelo Padrão
            </label>
            <select
              value={params.modeloPadrao}
              onChange={(e) =>
                update('modeloPadrao', e.target.value as FiscalParameterization['modeloPadrao'])
              }
              className={inputClass('modeloPadrao')}
            >
              <option value="55">55 — NF-e (Nota Fiscal Eletrônica)</option>
              <option value="65">65 — NFC-e (Consumidor)</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Ambiente de Emissão
            </label>
            <select
              value={params.ambiente}
              onChange={(e) =>
                update('ambiente', e.target.value as FiscalParameterization['ambiente'])
              }
              className={inputClass('ambiente')}
            >
              <option value="homologacao">Homologação (Testes)</option>
              <option value="producao">Produção (Validade Jurídica)</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Série (1 a 999) *
            </label>
            <input
              type="number"
              min={0}
              max={999}
              value={params.serie}
              onChange={(e) => update('serie', e.target.value)}
              className={`${inputClass('serie')} font-mono tabular-nums`}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Próximo Número da NF *
            </label>
            <input
              type="number"
              min={0}
              value={params.proximoNumero}
              onChange={(e) => update('proximoNumero', e.target.value)}
              className={`${inputClass('proximoNumero')} font-mono tabular-nums`}
            />
          </div>

          <div className="lg:col-span-2">
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Natureza da Operação Padrão
            </label>
            <input
              type="text"
              value={params.naturezaOperacaoPadrao}
              onChange={(e) => update('naturezaOperacaoPadrao', e.target.value)}
              className={inputClass('naturezaOperacaoPadrao')}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              CFOP Padrão Interno (1xxx / 5xxx) *
            </label>
            <input
              type="text"
              maxLength={4}
              value={params.cfopInternoPadrao}
              onChange={(e) => update('cfopInternoPadrao', onlyDigits(e.target.value))}
              placeholder="5102"
              className={`${inputClass('cfopInternoPadrao')} font-mono tabular-nums`}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              CFOP Padrão Interestadual (2xxx / 6xxx) *
            </label>
            <input
              type="text"
              maxLength={4}
              value={params.cfopInterestadualPadrao}
              onChange={(e) => update('cfopInterestadualPadrao', onlyDigits(e.target.value))}
              placeholder="6102"
              className={`${inputClass('cfopInterestadualPadrao')} font-mono tabular-nums`}
            />
          </div>
        </div>
      </section>

      {/* Section 3: Certificado Digital & CSC */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-5 border-b border-slate-100 pb-3">
          <h2 className="text-base font-semibold text-slate-900">
            03. Certificado Digital e Credenciais CSC
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Assinatura digital e código de segurança exigidos para validar a emissão junto à SEFAZ.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Status do Certificado Digital *
            </label>
            <select
              value={params.certificadoStatus}
              onChange={(e) =>
                update(
                  'certificadoStatus',
                  e.target.value as FiscalParameterization['certificadoStatus']
                )
              }
              className={inputClass('certificadoStatus')}
            >
              <option value="ativo">Ativo (A1/A3 instalado)</option>
              <option value="expirado">Expirado</option>
              <option value="nao_configurado">Não configurado</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Validade do Certificado *
            </label>
            <input
              type="date"
              value={params.certificadoValidade}
              onChange={(e) => update('certificadoValidade', e.target.value)}
              className={`${inputClass('certificadoValidade')} font-mono tabular-nums`}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              ID do CSC {params.ambiente === 'producao' || params.modeloPadrao === '65' ? '*' : '(Opcional em Homologação NF-e)'}
            </label>
            <input
              type="text"
              value={params.cscId}
              onChange={(e) => update('cscId', e.target.value)}
              placeholder="000001"
              className={`${inputClass('cscToken')} font-mono tabular-nums`}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-700">
              Token / Código CSC {params.ambiente === 'producao' || params.modeloPadrao === '65' ? '*' : ''}
            </label>
            <input
              type="text"
              value={params.cscToken}
              onChange={(e) => update('cscToken', e.target.value)}
              placeholder="Token alfanumérico"
              className={`${inputClass('cscToken')} font-mono`}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
