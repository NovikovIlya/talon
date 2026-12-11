export type TicketStatus = 'waiting' | 'called' | 'serving' | 'finished' | 'cancelled';

export type OperatorStatus = 'available' | 'pause' | 'serving';

export interface Service {
  id: number;
  name: string;
  ticketPrefix: string;
  description?: string;
  isActive: boolean;
}

export interface Cabinet {
  id: number;
  number: string;
  location?: string;
  isActive: boolean;
}

export interface Operator {
  id: number;
  login: string;
  fullName: string;
  cabinetId: number | null;
  status: OperatorStatus;
  isActive: boolean;
  serviceIds: number[];
}

export interface Ticket {
  id: number;
  number: string;
  serviceId: number;
  operatorId: number | null;
  status: TicketStatus;
  createdAt: string;
  calledAt?: string;
  finishedAt?: string;
  ticketDate: string;
}

export interface BoardEntry {
  ticketNumber: string;
  cabinetNumber: string;
  calledAt: string;
}
