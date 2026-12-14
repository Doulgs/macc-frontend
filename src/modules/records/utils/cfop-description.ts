// Descriptions of the most common CFOP codes, keyed by the last three digits. The first digit only says
// where the operation happens (1-3 entries, 5-7 exits), so the same text serves state, interstate and abroad.
const entries: Record<string, string> = {
  '101': 'Compra para industrialização ou produção rural',
  '102': 'Compra para comercialização',
  '202': 'Devolução de venda de mercadoria adquirida ou recebida de terceiros',
  '403':
    'Compra para comercialização em operação com mercadoria sujeita ao regime de substituição tributária',
  '407': 'Compra de mercadoria para uso ou consumo sujeita ao regime de substituição tributária',
  '551': 'Compra de bem para o ativo imobilizado',
  '556': 'Compra de material para uso ou consumo',
  '949': 'Outra entrada de mercadoria ou prestação de serviço não especificada',
};

const exits: Record<string, string> = {
  '101': 'Venda de produção do estabelecimento',
  '102': 'Venda de mercadoria adquirida ou recebida de terceiros',
  '108': 'Venda de mercadoria adquirida ou recebida de terceiros, destinada a não contribuinte',
  '202': 'Devolução de compra para comercialização',
  '401':
    'Venda de produção do estabelecimento sujeita ao regime de substituição tributária, como contribuinte substituto',
  '403':
    'Venda de mercadoria de terceiros sujeita ao regime de substituição tributária, como contribuinte substituto',
  '405':
    'Venda de mercadoria de terceiros sujeita ao regime de substituição tributária, como contribuinte substituído',
  '411': 'Devolução de compra para comercialização sujeita ao regime de substituição tributária',
  '910': 'Remessa em bonificação, doação ou brinde',
  '915': 'Remessa de mercadoria ou bem para conserto ou reparo',
  '933': 'Prestação de serviço tributado pelo ISSQN',
  '949': 'Outra saída de mercadoria ou prestação de serviço não especificado',
};

const groups: Record<string, string> = {
  '1': 'Entrada ou aquisição de serviço do estado',
  '2': 'Entrada ou aquisição de serviço de outro estado',
  '3': 'Entrada ou aquisição de serviço do exterior',
  '5': 'Saída ou prestação de serviço para o estado',
  '6': 'Saída ou prestação de serviço para outro estado',
  '7': 'Saída ou prestação de serviço para o exterior',
};

/** Description of a CFOP code; codes missing from the list fall back to their group. Empty when invalid. */
export function cfopDescription(code: string | undefined) {
  const digits = (code ?? '').replace(/\D/g, '');
  if (!/^[1-35-7]\d{3}$/.test(digits)) return '';
  const group = digits[0];
  const known = (Number(group) < 5 ? entries : exits)[digits.slice(1)];
  return known ?? groups[group];
}
