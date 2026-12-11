import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const WS_URL = import.meta.env.VITE_WS_URL ?? '';

let client: Client | null = null;
let connectPromise: Promise<void> | null = null;

type BoardHandler = (entry: { ticketNumber: string; cabinetNumber: string }) => void;

const handlers = new Set<BoardHandler>();

export function onBoardEvent(handler: BoardHandler): () => void {
  handlers.add(handler);
  return () => {
    handlers.delete(handler);
  };
}

export function isSocketEnabled(): boolean {
  return Boolean(WS_URL);
}

/**
 * Подключение включается только когда задан VITE_WS_URL.
 * Пока backend не поднят, интерфейсы работают на мок-данных без WebSocket.
 */
export function connectSocket(): Promise<void> {
  if (!isSocketEnabled()) return Promise.resolve();
  if (connectPromise) return connectPromise;

  client = new Client({
    webSocketFactory: () => new SockJS(WS_URL),
    reconnectDelay: 5000,
    onConnect: () => {
      client?.subscribe('/topic/board', (message) => {
        try {
          const entry = JSON.parse(message.body);
          handlers.forEach((h) => h(entry));
        } catch {
          // ignore malformed frames
        }
      });
    },
  });

  connectPromise = new Promise<void>((resolve) => {
    const c = client;
    if (c) {
      c.onWebSocketClose = () => resolve();
      c.activate();
    }
    // не блокируем интерфейс, если брокер ещё не поднят
    setTimeout(resolve, 3000);
  });

  return connectPromise;
}

export function disconnectSocket(): void {
  client?.deactivate();
  client = null;
  connectPromise = null;
}
