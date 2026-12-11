import type { BoardEntry, Cabinet, Operator, Service, Ticket } from '@/types';

export const mockServices: Service[] = [
  {
    id: 1,
    name: 'Справка об обучении',
    ticketPrefix: 'A',
    description: 'Получение справки о факте обучения',
    isActive: true,
  },
  {
    id: 2,
    name: 'Консультация деканата',
    ticketPrefix: 'B',
    description: 'Консультации по учебным вопросам',
    isActive: true,
  },
  {
    id: 3,
    name: 'Зачисление и переводы',
    ticketPrefix: 'C',
    description: 'Вопросы приёма, перевода и восстановления',
    isActive: true,
  },
  {
    id: 4,
    name: 'Общежитие',
    ticketPrefix: 'D',
    description: 'Заселение и вопросы проживания',
    isActive: false,
  },
];

export const mockCabinets: Cabinet[] = [
  { id: 1, number: '205', location: '2 этаж, корпус А', isActive: true },
  { id: 2, number: '107', location: '1 этаж, корпус Б', isActive: true },
  { id: 3, number: '312', location: '3 этаж, корпус А', isActive: true },
  { id: 4, number: '101', location: '1 этаж, корпус А', isActive: false },
];

export const mockOperators: Operator[] = [
  {
    id: 1,
    login: 'ivanov',
    fullName: 'Иванов И.И.',
    cabinetId: 1,
    status: 'available',
    isActive: true,
    serviceIds: [1, 2],
  },
  {
    id: 2,
    login: 'petrova',
    fullName: 'Петрова А.С.',
    cabinetId: 2,
    status: 'available',
    isActive: true,
    serviceIds: [2, 3],
  },
  {
    id: 3,
    login: 'sidorov',
    fullName: 'Сидоров П.В.',
    cabinetId: 3,
    status: 'pause',
    isActive: true,
    serviceIds: [1, 3],
  },
  {
    id: 4,
    login: 'smirnova',
    fullName: 'Смирнова Е.Д.',
    cabinetId: 1,
    status: 'available',
    isActive: true,
    serviceIds: [1, 2, 3],
  },
];

const today = new Date().toISOString().slice(0, 10);

const makeWaiting = (id: number, number: string, serviceId: number, minutesAgo: number): Ticket => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - minutesAgo);
  return {
    id,
    number,
    serviceId,
    operatorId: null,
    status: 'waiting',
    createdAt: d.toISOString(),
    ticketDate: today,
  };
};

export const mockTickets: Ticket[] = [
  makeWaiting(1, 'A-001', 1, 24),
  makeWaiting(2, 'A-002', 1, 18),
  makeWaiting(3, 'B-001', 2, 12),
  makeWaiting(4, 'A-003', 1, 7),
  makeWaiting(5, 'B-002', 2, 4),
  makeWaiting(6, 'C-001', 3, 2),
];

export const mockBoardEntries: BoardEntry[] = [
  { ticketNumber: 'A-001', cabinetNumber: '205', calledAt: new Date().toISOString() },
  { ticketNumber: 'B-001', cabinetNumber: '107', calledAt: new Date().toISOString() },
  { ticketNumber: 'C-001', cabinetNumber: '312', calledAt: new Date().toISOString() },
];
