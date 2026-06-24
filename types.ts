
export enum UserRole {
  ADMIN = 'Administrador',
  PRE_PRESS = 'Pré-impressão',
  PRINTING = 'Impressão',
  CUTTING = 'Corte',
  FINISHING = 'Acabamento',
  SHIPPING = 'Expedição'
}

export enum OSStatus {
  PRE_PRESS = 'Pré-impressão',
  PRINTING = 'Impressão',
  CUTTING = 'Corte',
  FINISHING = 'Acabamento',
  SHIPPING = 'Expedição',
  COMPLETED = 'Concluído'
}

export interface User {
  id: string;
  name: string;
  role: UserRole;
}

export interface OSLog {
  step: OSStatus;
  action: 'INICIO' | 'FIM' | 'INTERRUPCAO';
  timestamp: string;
  user: string;
}

export interface ChecklistItem {
  id: string;
  label: string;
  completed: boolean;
}

export interface OSComment {
  id: string;
  user: string;
  role: UserRole;
  text: string;
  timestamp: string;
}

export interface OSAlert {
  id: string;
  osId: string;
  stage: OSStatus;
  user: string;
  timestamp: string;
  type: 'ABANDONO' | 'INTERRUPCAO';
}

export interface OSChangeLog {
  id: string;
  user: string;
  role: UserRole;
  timestamp: string;
  description: string;
}

export interface OS {
  id: string;
  customerName: string;
  productType: string;
  quantity: number;
  entryDate: string;
  deliveryDate: string;
  observations: string;
  currentStatus: OSStatus;
  priority: 'BAIXA' | 'MEDIA' | 'ALTA';
  logs: OSLog[];
  checklists: Record<string, ChecklistItem[]>;
  comments: OSComment[];
  changeLogs?: OSChangeLog[];
  
  // Novos campos de controle e KPIs
  operatorPrePress?: string;
  operatorPrinting?: string;
  operatorCutting?: string;
  operatorFinishing?: string;
  operatorShipping?: string;
  isRework: boolean;
  reworkReason?: string;
  reworks?: Record<string, boolean>;
  reworkReasons?: Record<string, string>;
  startTime?: string;
  endTime?: string;
  wastes?: Record<string, number>;
  wasteOperators?: Record<string, string>;
  wasteDescriptions?: Record<string, string>;
}

export type ViewState = 'HOME' | 'DETAILS' | 'NEW_OS' | 'KANBAN' | 'DASHBOARD' | 'LABELS';
