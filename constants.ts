
import { OSStatus } from './types';

export const CAPACITY_LIMITS: Record<string, number> = {
  [OSStatus.PRE_PRESS]: 10,
  [OSStatus.PRINTING]: 5,
  [OSStatus.CUTTING]: 8,
  [OSStatus.FINISHING]: 12,
  [OSStatus.SHIPPING]: 20,
};

export const CHECKLISTS: Record<string, string[]> = {
  [OSStatus.PRE_PRESS]: [
    'Receber arquivo do cliente',
    'Conferir formato e dimensões',
    'Ajustar layout conforme especificação',
    'Conferir resolução das imagens',
    'Ajustar cores e margens',
    'Verificar sangria e marcas de corte',
    'Conferir fontes e textos',
    'Validar versão final do arquivo',
    'Registrar liberação para impressão'
  ],
  [OSStatus.PRINTING]: [
    'Receber arquivo liberado da pré-impressão',
    'Conferir especificações do material',
    'Configurar máquina de impressão',
    'Realizar teste de impressão',
    'Avaliar qualidade do teste (cor, alinhamento)',
    'Ajustar parâmetros, se necessário',
    'Executar impressão do lote',
    'Conferir qualidade final da impressão',
    'Liberar material para corte'
  ],
  [OSStatus.CUTTING]: [
    'Receber material impresso',
    'Conferir quantidade recebida',
    'Ajustar equipamento de corte',
    'Realizar corte conforme especificação',
    'Conferir medidas e acabamento do corte',
    'Separar refugos, se houver',
    'Organizar material cortado',
    'Liberar material para acabamento'
  ],
  [OSStatus.FINISHING]: [
    'Receber material cortado',
    'Conferir tipo de acabamento solicitado',
    'Preparar equipamentos e insumos',
    'Executar acabamento (laminação, dobra, etc)',
    'Conferir qualidade do acabamento',
    'Ajustar falhas, se necessário',
    'Organizar produtos finalizados',
    'Liberar material para expedição'
  ],
  [OSStatus.SHIPPING]: [
    'Receber produto finalizado',
    'Conferir quantidade final',
    'Conferir qualidade visual',
    'Separar conforme pedido do cliente',
    'Embalar corretamente',
    'Identificar volumes',
    'Registrar conclusão da O.S.',
    'Preparar para entrega ou retirada'
  ],
};

export const STAGES_ORDER = [
  OSStatus.PRE_PRESS,
  OSStatus.PRINTING,
  OSStatus.CUTTING,
  OSStatus.FINISHING,
  OSStatus.SHIPPING,
  OSStatus.COMPLETED
];
