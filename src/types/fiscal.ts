export type RegimeTributario = 'simples_nacional' | 'lucro_presumido' | 'lucro_real';
export type AmbienteFiscal = 'homologacao' | 'producao';
export type ModeloNF = '55' | '65';
export type TipoOperacao = '1' | '0'; // 1 = Saída, 0 = Entrada
export type FinalidadeNF = '1' | '2' | '3' | '4'; // 1=Normal, 2=Complementar, 3=Ajuste, 4=Devolução
export type StatusCertificado = 'ativo' | 'expirado' | 'nao_configurado';

export interface FiscalParameterization {
  emitenteRazaoSocial: string;
  emitenteNomeFantasia: string;
  emitenteCnpj: string;
  emitenteIe: string;
  emitenteIeIsento: boolean;
  emitenteUf: string;
  emitenteMunicipio: string;
  emitenteEndereco: string;
  regimeTributario: RegimeTributario | '';
  modeloPadrao: ModeloNF;
  ambiente: AmbienteFiscal;
  serie: string;
  proximoNumero: string;
  naturezaOperacaoPadrao: string;
  cfopInternoPadrao: string;
  cfopInterestadualPadrao: string;
  aliquotaIcmsPadrao: number;
  certificadoStatus: StatusCertificado;
  certificadoValidade: string;
  cscId: string;
  cscToken: string;
}

export interface Destinatario {
  nomeRazaoSocial: string;
  documento: string; // CPF ou CNPJ
  ie: string;
  isentoIe: boolean;
  uf: string;
  municipio: string;
  endereco: string;
  email: string;
}

export interface NFItem {
  id: string;
  codigo: string;
  descricao: string;
  ncm: string;
  cfop: string;
  cstCsosn: string;
  unidade: string;
  quantidade: number;
  valorUnitario: number;
  aliquotaIcms: number;
}

export interface NFDadosOperacao {
  modelo: ModeloNF;
  tipoOperacao: TipoOperacao;
  finalidade: FinalidadeNF;
  naturezaOperacao: string;
  informacoesComplementares: string;
}

export interface ValidationIssue {
  id: string;
  section: 'parametrizacao' | 'destinatario' | 'itens';
  field: string;
  title: string;
  description: string;
}

export interface GeneratedNF {
  id: string;
  status: 'validada' | 'nao_validada';
  statusMensagem: string;
  numero: number;
  serie: number;
  modelo: ModeloNF;
  ambiente: AmbienteFiscal;
  chaveAcesso: string;
  protocoloAutorizacao: string;
  dataEmissao: string;
  emitente: {
    razaoSocial: string;
    nomeFantasia: string;
    cnpj: string;
    ie: string;
    uf: string;
    municipio: string;
    endereco: string;
    regimeTributario: RegimeTributario | '';
  };
  destinatario: Destinatario;
  operacao: NFDadosOperacao;
  itens: NFItem[];
  totais: {
    baseCalculoIcms: number;
    valorIcms: number;
    valorProdutos: number;
    valorTotalNf: number;
  };
  validationIssues: ValidationIssue[];
}
