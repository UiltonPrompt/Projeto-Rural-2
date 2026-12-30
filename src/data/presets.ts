import {
  Destinatario,
  FiscalParameterization,
  NFDadosOperacao,
  NFItem,
} from '../types/fiscal';

export const DEFAULT_VALID_PARAMS: FiscalParameterization = {
  emitenteRazaoSocial: 'Horizonte Comércio e Tecnologia Ltda.',
  emitenteNomeFantasia: 'Horizonte Tech',
  emitenteCnpj: '11.222.333/0001-81',
  emitenteIe: '110.042.490.114',
  emitenteIeIsento: false,
  emitenteUf: 'SP',
  emitenteMunicipio: 'São Paulo',
  emitenteEndereco: 'Av. Paulista, 1430 — Bela Vista',
  regimeTributario: 'simples_nacional',
  modeloPadrao: '55',
  ambiente: 'homologacao',
  serie: '1',
  proximoNumero: '1042',
  naturezaOperacaoPadrao: 'Venda de mercadoria adquirida ou recebida de terceiros',
  cfopInternoPadrao: '5102',
  cfopInterestadualPadrao: '6102',
  aliquotaIcmsPadrao: 18,
  certificadoStatus: 'ativo',
  certificadoValidade: '2027-12-31',
  cscId: '000001',
  cscToken: 'A8F3C91D-44B2-49E1-9F10-81D2B4E9C001',
};

export const INVALID_SAMPLE_PARAMS: FiscalParameterization = {
  ...DEFAULT_VALID_PARAMS,
  emitenteCnpj: '11.222.333/0001-00', // Dígito verificador inválido
  serie: '0', // Série inválida (deve ser >= 1)
  certificadoStatus: 'expirado',
  certificadoValidade: '2024-01-15',
  cfopInternoPadrao: '6102', // CFOP interestadual colocado como padrão interno
  ambiente: 'producao',
  cscToken: '', // Token CSC ausente para ambiente de produção
};

export const DEFAULT_DESTINATARIO: Destinatario = {
  nomeRazaoSocial: 'Norte Sul Distribuidora de Equipamentos S.A.',
  documento: '45.997.418/0001-53',
  ie: '283.910.442.118',
  isentoIe: false,
  uf: 'SP',
  municipio: 'Campinas',
  endereco: 'Rua Barão de Jaguara, 912 — Centro',
  email: 'fiscal@nortesul.com.br',
};

export const DEFAULT_OPERACAO: NFDadosOperacao = {
  modelo: '55',
  tipoOperacao: '1',
  finalidade: '1',
  naturezaOperacao: 'Venda de mercadoria adquirida ou recebida de terceiros',
  informacoesComplementares:
    'Documento emitido nos termos da legislação fiscal vigente. Valores aproximados dos tributos conforme Lei 12.741/2012.',
};

export const DEFAULT_ITENS: NFItem[] = [
  {
    id: 'item-1',
    codigo: 'PRD-0142',
    descricao: 'Leitor Óptico Industrial USB-C Série K4',
    ncm: '84719012',
    cfop: '5102',
    cstCsosn: '102',
    unidade: 'UN',
    quantidade: 4,
    valorUnitario: 485.0,
    aliquotaIcms: 18,
  },
  {
    id: 'item-2',
    codigo: 'PRD-0288',
    descricao: 'Etiqueta Térmica Adesiva 100x50mm (Rolo 1000 un)',
    ncm: '48211000',
    cfop: '5102',
    cstCsosn: '102',
    unidade: 'RL',
    quantidade: 12,
    valorUnitario: 42.5,
    aliquotaIcms: 18,
  },
];
