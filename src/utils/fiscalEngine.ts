import {
  Destinatario,
  FiscalParameterization,
  GeneratedNF,
  NFDadosOperacao,
  NFItem,
  ValidationIssue,
} from '../types/fiscal';

export const UF_CODES: Record<string, string> = {
  RO: '11', AC: '12', AM: '13', RR: '14', PA: '15', AP: '16', TO: '17',
  MA: '21', PI: '22', CE: '23', RN: '24', PB: '25', PE: '26', AL: '27',
  SE: '28', BA: '29', MG: '31', ES: '32', RJ: '33', SP: '35', PR: '41',
  SC: '42', RS: '43', MS: '50', MT: '51', GO: '52', DF: '53',
};

export const UF_LIST = Object.keys(UF_CODES).sort();

export const CSOSN_VALIDOS = new Set(['101', '102', '103', '201', '202', '203', '300', '400', '500', '900']);
export const CST_VALIDOS = new Set(['00', '10', '20', '30', '40', '41', '50', '51', '60', '70', '90']);

export function onlyDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function formatCnpj(value: string): string {
  const digits = onlyDigits(value).slice(0, 14);
  return digits
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
}

export function formatCpf(value: string): string {
  const digits = onlyDigits(value).slice(0, 11);
  return digits
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

export function formatCpfCnpj(value: string): string {
  const digits = onlyDigits(value);
  return digits.length <= 11 ? formatCpf(digits) : formatCnpj(digits);
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number.isFinite(value) ? value : 0);
}

export function isValidCnpj(cnpj: string): boolean {
  const digits = onlyDigits(cnpj);
  if (digits.length !== 14) return false;
  if (/^(\d)\1{13}$/.test(digits)) return false;

  const calcDigit = (slice: string, weights: number[]) => {
    const sum = slice
      .split('')
      .reduce((acc, num, idx) => acc + Number(num) * weights[idx], 0);
    const mod = sum % 11;
    return mod < 2 ? 0 : 11 - mod;
  };

  const w1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const w2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

  const d1 = calcDigit(digits.slice(0, 12), w1);
  const d2 = calcDigit(digits.slice(0, 12) + d1, w2);

  return Number(digits[12]) === d1 && Number(digits[13]) === d2;
}

export function isValidCpf(cpf: string): boolean {
  const digits = onlyDigits(cpf);
  if (digits.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(digits)) return false;

  const calcDigit = (slice: string, factor: number) => {
    let sum = 0;
    for (let i = 0; i < slice.length; i++) {
      sum += Number(slice[i]) * (factor - i);
    }
    const mod = (sum * 10) % 11;
    return mod === 10 ? 0 : mod;
  };

  const d1 = calcDigit(digits.slice(0, 9), 10);
  const d2 = calcDigit(digits.slice(0, 10), 11);

  return Number(digits[9]) === d1 && Number(digits[10]) === d2;
}

export function isValidCpfOrCnpj(doc: string): boolean {
  const digits = onlyDigits(doc);
  if (digits.length === 11) return isValidCpf(digits);
  if (digits.length === 14) return isValidCnpj(digits);
  return false;
}

export function formatChaveAcesso(chave: string): string {
  const digits = onlyDigits(chave);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function calcMod11DV(base43: string): string {
  let weight = 2;
  let sum = 0;
  for (let i = base43.length - 1; i >= 0; i--) {
    sum += Number(base43[i]) * weight;
    weight = weight === 9 ? 2 : weight + 1;
  }
  const mod = sum % 11;
  const dv = mod === 0 || mod === 1 ? 0 : 11 - mod;
  return String(dv);
}

export function generateChaveAcesso(
  uf: string,
  cnpj: string,
  modelo: string,
  serie: number,
  numero: number,
  date: Date
): string {
  const cUF = UF_CODES[uf] || '35';
  const yy = String(date.getFullYear()).slice(-2);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const aamm = `${yy}${mm}`;
  const cnpj14 = onlyDigits(cnpj).padStart(14, '0').slice(0, 14);
  const mod = modelo.padStart(2, '0');
  const ser = String(serie).padStart(3, '0');
  const nNF = String(numero).padStart(9, '0');
  const tpEmis = '1';
  const cNF = String(Math.floor(10000000 + Math.random() * 89999999));

  const base43 = `${cUF}${aamm}${cnpj14}${mod}${ser}${nNF}${tpEmis}${cNF}`;
  const dv = calcMod11DV(base43);
  return `${base43}${dv}`;
}

export function validateFiscalGeneration(
  params: FiscalParameterization,
  destinatario: Destinatario,
  operacao: NFDadosOperacao,
  itens: NFItem[]
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  // 1. Parametrização do Emitente
  if (!params.emitenteRazaoSocial.trim()) {
    issues.push({
      id: 'emit-razao',
      section: 'parametrizacao',
      field: 'emitenteRazaoSocial',
      title: 'Razão Social do emitente ausente',
      description: 'Informe a Razão Social do emitente na parametrização fiscal.',
    });
  }

  if (!isValidCnpj(params.emitenteCnpj)) {
    issues.push({
      id: 'emit-cnpj',
      section: 'parametrizacao',
      field: 'emitenteCnpj',
      title: 'CNPJ do emitente inválido',
      description: 'O CNPJ parametrizado precisa conter 14 dígitos válidos com dígito verificador correto.',
    });
  }

  if (!UF_CODES[params.emitenteUf]) {
    issues.push({
      id: 'emit-uf',
      section: 'parametrizacao',
      field: 'emitenteUf',
      title: 'UF do emitente não parametrizada',
      description: 'Selecione uma Unidade Federativa (UF) válida para o emitente.',
    });
  }

  if (!params.emitenteIeIsento && onlyDigits(params.emitenteIe).length < 8) {
    issues.push({
      id: 'emit-ie',
      section: 'parametrizacao',
      field: 'emitenteIe',
      title: 'Inscrição Estadual (IE) incompleta',
      description: 'Informe uma Inscrição Estadual válida (mín. 8 dígitos) ou marque a opção Isento.',
    });
  }

  if (!params.regimeTributario) {
    issues.push({
      id: 'emit-regime',
      section: 'parametrizacao',
      field: 'regimeTributario',
      title: 'Regime tributário não selecionado',
      description: 'Defina o Regime Tributário (Simples Nacional, Lucro Presumido ou Lucro Real).',
    });
  }

  // 2. Parametrização de Numeração, Série e Segurança
  const serieNum = Number(params.serie);
  if (!Number.isInteger(serieNum) || serieNum < 1 || serieNum > 999) {
    issues.push({
      id: 'param-serie',
      section: 'parametrizacao',
      field: 'serie',
      title: 'Série fiscal inválida',
      description: 'A série para geração da NF deve ser um número inteiro entre 1 e 999.',
    });
  }

  const proxNum = Number(params.proximoNumero);
  if (!Number.isInteger(proxNum) || proxNum < 1) {
    issues.push({
      id: 'param-numero',
      section: 'parametrizacao',
      field: 'proximoNumero',
      title: 'Numeração inicial da NF inválida',
      description: 'O próximo número da NF deve ser um inteiro maior ou igual a 1.',
    });
  }

  const today = new Date().toISOString().slice(0, 10);
  if (params.certificadoStatus === 'nao_configurado') {
    issues.push({
      id: 'param-cert-missing',
      section: 'parametrizacao',
      field: 'certificadoStatus',
      title: 'Certificado Digital não configurado',
      description: 'Configure um Certificado Digital A1/A3 ativo para assinar a Nota Fiscal.',
    });
  } else if (
    params.certificadoStatus === 'expirado' ||
    (params.certificadoValidade && params.certificadoValidade < today)
  ) {
    issues.push({
      id: 'param-cert-expired',
      section: 'parametrizacao',
      field: 'certificadoValidade',
      title: 'Certificado Digital expirado',
      description: 'A data de validade do Certificado Digital está vencida. Atualize o certificado na parametrização.',
    });
  }

  if ((operacao.modelo === '65' || params.ambiente === 'producao') && (!params.cscId.trim() || !params.cscToken.trim())) {
    issues.push({
      id: 'param-csc',
      section: 'parametrizacao',
      field: 'cscToken',
      title: 'Credencial CSC / Token não parametrizada',
      description: `Para emissão em ${params.ambiente === 'producao' ? 'Ambiente de Produção' : 'NFC-e (Modelo 65)'}, o ID do CSC e o Código Token são obrigatórios.`,
    });
  }

  const cfopInt = onlyDigits(params.cfopInternoPadrao);
  const cfopExt = onlyDigits(params.cfopInterestadualPadrao);
  if (cfopInt.length !== 4 || !['1', '5'].includes(cfopInt[0])) {
    issues.push({
      id: 'param-cfop-int',
      section: 'parametrizacao',
      field: 'cfopInternoPadrao',
      title: 'CFOP padrão interno inconsistente',
      description: 'O CFOP padrão para operação interna deve ter 4 dígitos e iniciar com 5 (saída) ou 1 (entrada).',
    });
  }
  if (cfopExt.length !== 4 || !['2', '6'].includes(cfopExt[0])) {
    issues.push({
      id: 'param-cfop-ext',
      section: 'parametrizacao',
      field: 'cfopInterestadualPadrao',
      title: 'CFOP padrão interestadual inconsistente',
      description: 'O CFOP padrão para operação interestadual deve ter 4 dígitos e iniciar com 6 (saída) ou 2 (entrada).',
    });
  }

  // 3. Destinatário e Operação
  if (!operacao.naturezaOperacao.trim()) {
    issues.push({
      id: 'op-natureza',
      section: 'destinatario',
      field: 'naturezaOperacao',
      title: 'Natureza da operação não informada',
      description: 'Informe a Natureza da Operação (ex.: Venda de mercadoria).',
    });
  }

  if (operacao.modelo === '55' && !destinatario.nomeRazaoSocial.trim()) {
    issues.push({
      id: 'dest-nome',
      section: 'destinatario',
      field: 'nomeRazaoSocial',
      title: 'Destinatário não identificado',
      description: 'Para NF-e (Modelo 55), a Razão Social ou Nome do destinatário é obrigatória.',
    });
  }

  if (operacao.modelo === '55' || destinatario.documento.trim().length > 0) {
    if (!isValidCpfOrCnpj(destinatario.documento)) {
      issues.push({
        id: 'dest-doc',
        section: 'destinatario',
        field: 'documento',
        title: 'CPF/CNPJ do destinatário inválido',
        description: 'Informe um CPF (11 dígitos) ou CNPJ (14 dígitos) válido para o destinatário.',
      });
    }
  }

  if (operacao.modelo === '55' && !UF_CODES[destinatario.uf]) {
    issues.push({
      id: 'dest-uf',
      section: 'destinatario',
      field: 'uf',
      title: 'UF do destinatário ausente',
      description: 'Selecione a UF do destinatário para determinar a tributação interna ou interestadual.',
    });
  }

  // 4. Itens e Regras CFOP / NCM / CSOSN-CST
  if (itens.length === 0) {
    issues.push({
      id: 'itens-empty',
      section: 'itens',
      field: 'itens',
      title: 'Nenhum item adicionado à NF',
      description: 'Adicione ao menos um produto ou serviço para gerar a Nota Fiscal.',
    });
  }

  const isOperacaoInterna =
    Boolean(params.emitenteUf && destinatario.uf) && params.emitenteUf === destinatario.uf;
  const expectedCfopPrefix =
    operacao.tipoOperacao === '1'
      ? isOperacaoInterna
        ? '5'
        : '6'
      : isOperacaoInterna
      ? '1'
      : '2';

  itens.forEach((item, index) => {
    const pos = index + 1;
    if (!item.descricao.trim()) {
      issues.push({
        id: `item-${item.id}-desc`,
        section: 'itens',
        field: `item-${item.id}`,
        title: `Item ${pos}: Descrição ausente`,
        description: `Preencha a descrição do produto/serviço no item ${pos}.`,
      });
    }

    const ncmDigits = onlyDigits(item.ncm);
    if (ncmDigits.length !== 8) {
      issues.push({
        id: `item-${item.id}-ncm`,
        section: 'itens',
        field: `item-${item.id}`,
        title: `Item ${pos}: NCM inválido`,
        description: `O NCM do item ${pos} deve conter exatamente 8 dígitos numéricos.`,
      });
    }

    const cfopDigits = onlyDigits(item.cfop);
    if (cfopDigits.length !== 4) {
      issues.push({
        id: `item-${item.id}-cfop-len`,
        section: 'itens',
        field: `item-${item.id}`,
        title: `Item ${pos}: CFOP inválido`,
        description: `O CFOP do item ${pos} deve conter 4 dígitos numéricos.`,
      });
    } else if (params.emitenteUf && destinatario.uf && cfopDigits[0] !== expectedCfopPrefix) {
      issues.push({
        id: `item-${item.id}-cfop-prefix`,
        section: 'itens',
        field: `item-${item.id}`,
        title: `Item ${pos}: CFOP incompatível com UF (${cfopDigits})`,
        description: `Para operação ${isOperacaoInterna ? 'interna' : 'interestadual'} (${params.emitenteUf} → ${destinatario.uf}) de ${
          operacao.tipoOperacao === '1' ? 'saída' : 'entrada'
        }, o CFOP deve iniciar com "${expectedCfopPrefix}".`,
      });
    }

    const tribDigits = onlyDigits(item.cstCsosn);
    if (params.regimeTributario === 'simples_nacional' && !CSOSN_VALIDOS.has(tribDigits)) {
      issues.push({
        id: `item-${item.id}-csosn`,
        section: 'itens',
        field: `item-${item.id}`,
        title: `Item ${pos}: CSOSN incompatível com Simples Nacional`,
        description: `No regime Simples Nacional, utilize um CSOSN de 3 dígitos válido (ex.: 102, 500). Valor atual: "${item.cstCsosn || 'vazio'}".`,
      });
    } else if (
      (params.regimeTributario === 'lucro_presumido' || params.regimeTributario === 'lucro_real') &&
      !CST_VALIDOS.has(tribDigits)
    ) {
      issues.push({
        id: `item-${item.id}-cst`,
        section: 'itens',
        field: `item-${item.id}`,
        title: `Item ${pos}: CST incompatível com Regime Normal`,
        description: `No regime ${params.regimeTributario === 'lucro_presumido' ? 'Lucro Presumido' : 'Lucro Real'}, utilize um CST de 2 dígitos válido (ex.: 00, 20, 40).`,
      });
    }

    if (!(item.quantidade > 0) || !(item.valorUnitario > 0)) {
      issues.push({
        id: `item-${item.id}-valor`,
        section: 'itens',
        field: `item-${item.id}`,
        title: `Item ${pos}: Quantidade ou valor zerado`,
        description: `Quantidade e valor unitário do item ${pos} devem ser maiores que zero.`,
      });
    }
  });

  return issues;
}

export function calculateTotals(itens: NFItem[]) {
  let valorProdutos = 0;
  let baseCalculoIcms = 0;
  let valorIcms = 0;

  for (const item of itens) {
    const subtotal = item.quantidade * item.valorUnitario;
    valorProdutos += subtotal;
    if (item.aliquotaIcms > 0) {
      baseCalculoIcms += subtotal;
      valorIcms += subtotal * (item.aliquotaIcms / 100);
    }
  }

  return {
    baseCalculoIcms: Number(baseCalculoIcms.toFixed(2)),
    valorIcms: Number(valorIcms.toFixed(2)),
    valorProdutos: Number(valorProdutos.toFixed(2)),
    valorTotalNf: Number(valorProdutos.toFixed(2)),
  };
}

export function buildNotaFiscal(
  params: FiscalParameterization,
  destinatario: Destinatario,
  operacao: NFDadosOperacao,
  itens: NFItem[]
): GeneratedNF {
  const issues = validateFiscalGeneration(params, destinatario, operacao, itens);
  const now = new Date();
  const numero = Math.max(1, Number(params.proximoNumero) || 1);
  const serie = Math.max(1, Number(params.serie) || 1);
  const totais = calculateTotals(itens);

  const isValid = issues.length === 0;
  const chaveAcesso = isValid
    ? generateChaveAcesso(
        params.emitenteUf,
        params.emitenteCnpj,
        operacao.modelo,
        serie,
        numero,
        now
      )
    : '';

  const protocoloAutorizacao = isValid
    ? `${UF_CODES[params.emitenteUf] || '35'}${String(now.getFullYear()).slice(-2)}${String(
        Math.floor(10000000000 + Math.random() * 89999999999)
      )}`
    : '';

  return {
    id: `nf-${now.getTime()}`,
    status: isValid ? 'validada' : 'nao_validada',
    statusMensagem: isValid
      ? 'NF validada e gerada com sucesso'
      : 'NF não validada — parametrização para geração incorreta',
    numero,
    serie,
    modelo: operacao.modelo,
    ambiente: params.ambiente,
    chaveAcesso,
    protocoloAutorizacao,
    dataEmissao: now.toISOString(),
    emitente: {
      razaoSocial: params.emitenteRazaoSocial,
      nomeFantasia: params.emitenteNomeFantasia,
      cnpj: params.emitenteCnpj,
      ie: params.emitenteIeIsento ? 'ISENTO' : params.emitenteIe,
      uf: params.emitenteUf,
      municipio: params.emitenteMunicipio,
      endereco: params.emitenteEndereco,
      regimeTributario: params.regimeTributario,
    },
    destinatario: { ...destinatario },
    operacao: { ...operacao },
    itens: itens.map((item) => ({ ...item })),
    totais,
    validationIssues: issues,
  };
}

export function generateStandaloneDanfeHtml(nf: GeneratedNF): string {
  const dataFormatada = new Date(nf.dataEmissao).toLocaleString('pt-BR');
  const rowsHtml = nf.itens
    .map(
      (item, idx) => `
      <tr>
        <td>${String(idx + 1).padStart(3, '0')}</td>
        <td>${escapeHtml(item.codigo || '-')}</td>
        <td>${escapeHtml(item.descricao)}</td>
        <td>${escapeHtml(onlyDigits(item.ncm))}</td>
        <td>${escapeHtml(item.cstCsosn)}</td>
        <td>${escapeHtml(onlyDigits(item.cfop))}</td>
        <td>${escapeHtml(item.unidade)}</td>
        <td style="text-align:right">${item.quantidade.toFixed(2)}</td>
        <td style="text-align:right">${formatCurrency(item.valorUnitario)}</td>
        <td style="text-align:right">${formatCurrency(item.quantidade * item.valorUnitario)}</td>
        <td style="text-align:right">${item.aliquotaIcms.toFixed(1)}%</td>
      </tr>`
    )
    .join('');

  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title>DANFE NF-e Nº ${String(nf.numero).padStart(9, '0')} - Série ${nf.serie}</title>
  <style>
    body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; margin: 24px; font-size: 12px; }
    .box { border: 1px solid #334155; margin-bottom: 10px; padding: 8px 10px; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
    .label { font-size: 10px; text-transform: uppercase; color: #475569; display: block; margin-bottom: 2px; }
    .val { font-weight: 600; font-size: 12px; }
    .mono { font-family: monospace; letter-spacing: 0.4px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
    th, td { border: 1px solid #475569; padding: 5px 6px; font-size: 11px; }
    th { background: #f1f5f9; text-align: left; }
    .banner-invalid { border: 2px solid #dc2626; background: #fef2f2; color: #991b1b; padding: 10px; font-weight: 700; margin-bottom: 12px; }
  </style>
</head>
<body>
  ${
    nf.status === 'nao_validada'
      ? `<div class="banner-invalid">NF NÃO VALIDADA — DOCUMENTO SEM VALOR FISCAL (PARAMETRIZAÇÃO INCORRETA)</div>`
      : ''
  }
  <div class="box">
    <div class="grid">
      <div>
        <span class="label">Emitente</span>
        <span class="val">${escapeHtml(nf.emitente.razaoSocial || 'Não informado')}</span><br/>
        <span>CNPJ: ${escapeHtml(formatCnpj(nf.emitente.cnpj) || '—')} | IE: ${escapeHtml(nf.emitente.ie || '—')}</span><br/>
        <span>${escapeHtml(nf.emitente.endereco)} — ${escapeHtml(nf.emitente.municipio)}/${escapeHtml(nf.emitente.uf)}</span>
      </div>
      <div style="text-align:center">
        <span class="label">DANFE - Documento Auxiliar da Nota Fiscal</span>
        <span class="val" style="font-size:15px">Modelo ${nf.modelo} · Nº ${String(nf.numero).padStart(9, '0')} · Série ${nf.serie}</span><br/>
        <span>Ambiente: ${nf.ambiente === 'producao' ? 'Produção' : 'Homologação'}</span>
      </div>
      <div>
        <span class="label">Chave de Acesso</span>
        <span class="val mono">${nf.chaveAcesso ? escapeHtml(formatChaveAcesso(nf.chaveAcesso)) : 'Não gerada (NF não validada)'}</span><br/>
        <span class="label" style="margin-top:6px">Protocolo de Autorização</span>
        <span class="val mono">${escapeHtml(nf.protocoloAutorizacao || '—')}</span>
      </div>
    </div>
  </div>
  <div class="box">
    <div class="grid">
      <div><span class="label">Natureza da Operação</span><span class="val">${escapeHtml(nf.operacao.naturezaOperacao)}</span></div>
      <div><span class="label">Destinatário</span><span class="val">${escapeHtml(nf.destinatario.nomeRazaoSocial || 'Consumidor não identificado')}</span></div>
      <div><span class="label">Data de Emissão</span><span class="val">${escapeHtml(dataFormatada)}</span></div>
      <div><span class="label">CPF/CNPJ Destinatário</span><span class="val mono">${escapeHtml(formatCpfCnpj(nf.destinatario.documento) || '—')}</span></div>
      <div><span class="label">Município / UF</span><span class="val">${escapeHtml(nf.destinatario.municipio)} / ${escapeHtml(nf.destinatario.uf)}</span></div>
      <div><span class="label">Valor Total da NF</span><span class="val">${escapeHtml(formatCurrency(nf.totais.valorTotalNf))}</span></div>
    </div>
  </div>
  <table>
    <thead>
      <tr>
        <th>#</th><th>Cód.</th><th>Descrição</th><th>NCM</th><th>CST/CSOSN</th><th>CFOP</th><th>UN</th><th>Qtd.</th><th>V. Unit.</th><th>V. Total</th><th>ICMS</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
</body>
</html>`;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
