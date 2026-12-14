import type { ColumnSpec, FieldSpec, Option } from '../types/resource-definitions.types';

export const customerRegistrationFields: ColumnSpec[] = [
  { key: 'code', label: 'Código do cliente' },
  { key: 'personType', label: 'Tipo de pessoa' },
  { key: 'name', label: 'Nome completo / Razão social' },
  { key: 'tradeName', label: 'Nome fantasia' },
  { key: 'documentNumber', label: 'CPF / CNPJ' },
  { key: 'identityDocument', label: 'RG' },
  { key: 'stateRegistration', label: 'Inscrição estadual' },
  { key: 'municipalRegistration', label: 'Inscrição municipal' },
  { key: 'birthDate', label: 'Nascimento', type: 'date' },
  { key: 'foundationDate', label: 'Fundação', type: 'date' },
  { key: 'avatarUrl', label: 'Foto / Logotipo' },
  { key: 'status', label: 'Situação', type: 'status' },
  { key: 'notes', label: 'Observações' },
];

export const customerContactFields: ColumnSpec[] = [
  { key: 'email', label: 'E-mail principal' },
  { key: 'billingEmail', label: 'E-mail financeiro' },
  { key: 'phone', label: 'Telefone' },
  { key: 'mobilePhone', label: 'Celular' },
  { key: 'whatsapp', label: 'WhatsApp' },
  { key: 'website', label: 'Site' },
  { key: 'preferredContactChannel', label: 'Canal de comunicação preferencial' },
];

export const customerAddressFields: ColumnSpec[] = [
  { key: 'address', label: 'Endereço cadastrado' },
  { key: 'label', label: 'Identificação' },
  { key: 'type', label: 'Tipo de endereço' },
  { key: 'zipCode', label: 'CEP' },
  { key: 'street', label: 'Logradouro' },
  { key: 'number', label: 'Número' },
  { key: 'complement', label: 'Complemento' },
  { key: 'neighborhood', label: 'Bairro' },
  { key: 'city', label: 'Cidade' },
  { key: 'state', label: 'Estado' },
  { key: 'country', label: 'País' },
  { key: 'latitude', label: 'Latitude' },
  { key: 'longitude', label: 'Longitude' },
  { key: 'isPrimary', label: 'Endereço principal' },
];

export const customerCommercialFields: ColumnSpec[] = [
  { key: 'source', label: 'Origem' },
  { key: 'segment', label: 'Segmento' },
  { key: 'assignedUserName', label: 'Responsável comercial', aliases: ['assignedUserId'] },
  { key: 'classification', label: 'Classificação comercial' },
  { key: 'lifecycleStage', label: 'Etapa de relacionamento' },
  { key: 'inactiveReason', label: 'Motivo de inativação' },
  { key: 'tags', label: 'Tags' },
  { key: 'marketingOptIn', label: 'Aceita comunicações de marketing' },
];

export const customerFinancialFields: ColumnSpec[] = [
  { key: 'creditLimit', label: 'Limite de crédito', type: 'money' },
  { key: 'minimumMrr', label: 'MRR mínimo', type: 'money' },
  { key: 'defaultDiscount', label: 'Desconto padrão (%)' },
  { key: 'preferredPaymentMethod', label: 'Forma de pagamento preferencial' },
  { key: 'paymentTerm', label: 'Condição de pagamento' },
  { key: 'preferredDueDay', label: 'Dia de vencimento preferencial' },
  { key: 'allowCredit', label: 'Permite compras a prazo' },
  { key: 'financialBlocked', label: 'Bloqueio financeiro' },
  { key: 'financialNotes', label: 'Observações financeiras' },
];

export const customerPersonTypes = [
  { value: 'INDIVIDUAL', label: 'Pessoa física' },
  { value: 'COMPANY', label: 'Pessoa jurídica' },
];

const yesNo = [{ value: 'true', label: 'Sim' }, { value: 'false', label: 'Não' }];
const options = (items: Record<string, string>): Option[] =>
  Object.entries(items).map(([value, label]) => ({ value, label }));

function editable(fields: ColumnSpec[], overrides: Record<string, Partial<FieldSpec>> = {}): FieldSpec[] {
  return fields.map(({ key, label, type }) => ({
    key, label, type: type === 'date' ? 'date' : type === 'money' ? 'amount' : 'text',
    ...overrides[key],
  }));
}

export const registrationEditorFields = editable(customerRegistrationFields.filter(({ key }) =>
  !['code', 'name', 'documentNumber', 'status', 'notes'].includes(key)), {
  personType: { type: 'select', options: customerPersonTypes, required: true },
});
export const contactEditorFields = editable(customerContactFields.filter(({ key }) => !['email', 'phone'].includes(key)), {
  billingEmail: { type: 'email' },
  preferredContactChannel: { type: 'select', options: options({ EMAIL: 'E-mail', PHONE: 'Telefone', WHATSAPP: 'WhatsApp', OTHER: 'Outro' }) },
});
export const addressEditorFields = editable(customerAddressFields.slice(1), {
  label: { required: true },
  type: { type: 'select', required: true, options: options({
    RESIDENTIAL: 'Residencial', BUSINESS: 'Comercial', BILLING: 'Cobrança', SHIPPING: 'Entrega', SERVICE: 'Prestação de serviço',
  }) },
  isPrimary: { type: 'select', options: yesNo, default: 'false' },
});
export const commercialEditorFields = editable(customerCommercialFields.filter(({ key }) => key !== 'tags'), {
  assignedUserName: { key: 'assignedUserId', label: 'ID do responsável comercial' },
  source: { type: 'select', options: options({
    'Indicação': 'Indicação', Instagram: 'Instagram', WhatsApp: 'WhatsApp', Google: 'Google', Site: 'Site',
    'Prospecção ativa': 'Prospecção ativa', Outros: 'Outros',
  }) },
  lifecycleStage: { type: 'select', options: options({
    Lead: 'Lead', Prospecto: 'Prospecto', Cliente: 'Cliente', 'Cliente recorrente': 'Cliente recorrente',
    'Cliente em risco': 'Cliente em risco', 'Cliente perdido': 'Cliente perdido',
  }) },
  marketingOptIn: { type: 'select', options: yesNo, default: 'false' },
});

export const financialEditorFields = editable(customerFinancialFields, {
  creditLimit: { zero: true },
  minimumMrr: { zero: true },
  defaultDiscount: { type: 'amount', zero: true, max: 100 },
  preferredDueDay: { type: 'number', min: 1, max: 31 },
  allowCredit: { type: 'select', options: yesNo, default: 'false' },
  financialBlocked: { type: 'select', options: yesNo, default: 'false' },
  financialNotes: { type: 'textarea', full: true },
});

export const contactPersonFields: FieldSpec[] = [
  { key: 'name', label: 'Nome', required: true },
  { key: 'role', label: 'Cargo' },
  { key: 'email', label: 'E-mail', type: 'email' },
  { key: 'phone', label: 'Telefone' },
  { key: 'whatsapp', label: 'WhatsApp' },
  { key: 'decisionRole', label: 'Papel na decisão', type: 'select', options: options({ Decisor: 'Decisor', Influenciador: 'Influenciador', Usuário: 'Usuário', Outro: 'Outro' }) },
  { key: 'influence', label: 'Grau de influência', type: 'select', options: options({ Alto: 'Alto', Médio: 'Médio', Baixo: 'Baixo' }) },
  { key: 'sentiment', label: 'Sentimento', type: 'select', options: options({ Promotor: 'Promotor', Neutro: 'Neutro', Detrator: 'Detrator' }) },
  { key: 'sponsor', label: 'Patrocina a parceria internamente', type: 'select', options: yesNo, default: 'false' },
];

export const interactionFields: FieldSpec[] = [
  { key: 'occurredAt', label: 'Data do contato', type: 'date', default: 'today', required: true },
  { key: 'channel', label: 'Canal', required: true },
  { key: 'description', label: 'Descrição', type: 'textarea', full: true, required: true },
];

export const attachmentFields: FieldSpec[] = [
  { key: 'name', label: 'Nome do arquivo', required: true },
  { key: 'url', label: 'Link do arquivo (HTTP ou HTTPS)', required: true },
  { key: 'description', label: 'Descrição', type: 'textarea', full: true },
];

export const tagFields: FieldSpec[] = [{ key: 'name', label: 'Nome da tag', required: true }];

export const planFields: FieldSpec[] = [
  { key: 'name', label: 'Nome', required: true },
  { key: 'dueDate', label: 'Prazo', type: 'date', required: true },
  { key: 'completed', label: 'Concluída', type: 'select', options: yesNo, default: 'false' },
];
