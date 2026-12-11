import type { BoardEntry, Cabinet, Operator, Service, Ticket } from '@/types';
import {
  mockBoardEntries,
  mockCabinets,
  mockOperators,
  mockServices,
  mockTickets,
} from '@/mocks/data';

const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));

const counters: Record<string, number> = {};

const todayKey = () => new Date().toISOString().slice(0, 10);

const nextTicketNumber = (prefix: string): string => {
  const key = `${todayKey()}:${prefix}`;
  counters[key] = (counters[key] ?? 0) + 1;
  return `${prefix}-${String(counters[key]).padStart(3, '0')}`;
};

let services = [...mockServices];
let cabinets = [...mockCabinets];
let operators = [...mockOperators];
let tickets = [...mockTickets];
let boardEntries = [...mockBoardEntries];

let idSeed = 1000;
const nextId = () => ++idSeed;

const listeners = new Set<() => void>();

const notify = () => listeners.forEach((l) => l());

export const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const getSnapshot = () => ({ boardEntries });

// ---------- Services ----------
export const api = {
  async getServices(): Promise<Service[]> {
    await delay();
    return services.filter((s) => s.isActive);
  },
  async getAllServices(): Promise<Service[]> {
    await delay();
    return [...services];
  },
  async createService(data: Omit<Service, 'id' | 'isActive'>): Promise<Service> {
    await delay();
    const item: Service = { ...data, id: nextId(), isActive: true };
    services.push(item);
    notify();
    return item;
  },
  async updateService(id: number, data: Partial<Service>): Promise<void> {
    await delay();
    services = services.map((s) => (s.id === id ? { ...s, ...data } : s));
    notify();
  },
  async deleteService(id: number): Promise<void> {
    await delay();
    services = services.filter((s) => s.id !== id);
    notify();
  },

  // ---------- Cabinets ----------
  async getCabinets(): Promise<Cabinet[]> {
    await delay();
    return [...cabinets];
  },
  async createCabinet(data: Omit<Cabinet, 'id' | 'isActive'>): Promise<Cabinet> {
    await delay();
    const item: Cabinet = { ...data, id: nextId(), isActive: true };
    cabinets.push(item);
    notify();
    return item;
  },
  async updateCabinet(id: number, data: Partial<Cabinet>): Promise<void> {
    await delay();
    cabinets = cabinets.map((c) => (c.id === id ? { ...c, ...data } : c));
    notify();
  },
  async deleteCabinet(id: number): Promise<void> {
    await delay();
    cabinets = cabinets.filter((c) => c.id !== id);
    notify();
  },

  // ---------- Operators ----------
  async getOperators(): Promise<Operator[]> {
    await delay();
    return [...operators];
  },
  async createOperator(data: Omit<Operator, 'id' | 'isActive' | 'status'>): Promise<Operator> {
    await delay();
    const item: Operator = { ...data, id: nextId(), isActive: true, status: 'available' };
    operators.push(item);
    notify();
    return item;
  },
  async updateOperator(id: number, data: Partial<Operator>): Promise<void> {
    await delay();
    operators = operators.map((o) => (o.id === id ? { ...o, ...data } : o));
    notify();
  },
  async deleteOperator(id: number): Promise<void> {
    await delay();
    operators = operators.filter((o) => o.id !== id);
    notify();
  },

  // ---------- Operator login ----------
  async loginOperator(login: string): Promise<Operator> {
    await delay();
    const op = operators.find((o) => o.login.toLowerCase() === login.trim().toLowerCase());
    if (!op) throw new Error('Оператор с таким логином не найден');
    return op;
  },

  // ---------- Tickets ----------
  async createTicket(serviceId: number): Promise<Ticket> {
    await delay();
    const service = services.find((s) => s.id === serviceId && s.isActive);
    if (!service) throw new Error('Услуга недоступна');
    const ticket: Ticket = {
      id: nextId(),
      number: nextTicketNumber(service.ticketPrefix),
      serviceId,
      operatorId: null,
      status: 'waiting',
      createdAt: new Date().toISOString(),
      ticketDate: todayKey(),
    };
    tickets = [...tickets, ticket];
    notify();
    return ticket;
  },
  async getWaitingTickets(): Promise<Ticket[]> {
    await delay(100);
    return tickets
      .filter((t) => t.status === 'waiting')
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  },
  async callNext(operator: Operator): Promise<Ticket> {
    await delay();
    if (operator.status !== 'available') throw new Error('Оператор не в статусе "Доступен"');
    const candidate = tickets
      .filter((t) => t.status === 'waiting' && operator.serviceIds.includes(t.serviceId))
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))[0];
    if (!candidate) throw new Error('Очередь пуста');
    tickets = tickets.map((t) =>
      t.id === candidate.id
        ? {
            ...t,
            status: 'called' as const,
            operatorId: operator.id,
            calledAt: new Date().toISOString(),
          }
        : t
    );
    const cabinet = cabinets.find((c) => c.id === operator.cabinetId);
    boardEntries = [
      {
        ticketNumber: candidate.number,
        cabinetNumber: cabinet?.number ?? '—',
        calledAt: new Date().toISOString(),
      },
      ...boardEntries,
    ].slice(0, 8);
    notify();
    return { ...candidate, status: 'called', operatorId: operator.id };
  },
  async completeTicket(ticketId: number): Promise<void> {
    await delay();
    tickets = tickets.map((t) =>
      t.id === ticketId ? { ...t, status: 'finished' as const, finishedAt: new Date().toISOString() } : t
    );
    boardEntries = boardEntries.filter((b) => b.ticketNumber !== tickets.find((t) => t.id === ticketId)?.number);
    notify();
  },
  async cancelTicket(ticketId: number): Promise<void> {
    await delay();
    tickets = tickets.map((t) =>
      t.id === ticketId ? { ...t, status: 'cancelled' as const } : t
    );
    notify();
  },
  async getCurrentTicket(operatorId: number): Promise<Ticket | null> {
    await delay(100);
    return (
      tickets.find((t) => t.operatorId === operatorId && (t.status === 'called' || t.status === 'serving')) ??
      null
    );
  },
  async startServing(ticketId: number): Promise<void> {
    await delay();
    tickets = tickets.map((t) =>
      t.id === ticketId && t.status === 'called' ? { ...t, status: 'serving' as const } : t
    );
    notify();
  },

  // ---------- Board ----------
  async getBoard(): Promise<BoardEntry[]> {
    await delay(100);
    return [...boardEntries];
  },
  async getWaitingPreview(): Promise<Ticket[]> {
    await delay(100);
    return tickets.filter((t) => t.status === 'waiting');
  },
};
