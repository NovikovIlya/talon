import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Typography } from 'antd';
import { api } from '@/api/mockApi';
import { onBoardEvent, isSocketEnabled } from '@/api/socket';
import type { BoardEntry, Ticket } from '@/types';

function playBeep() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1);
    osc.start();
    osc.stop(ctx.currentTime + 1);
  } catch {
    // звук недоступен — не критично
  }
}

export function BoardPage() {
  const [entries, setEntries] = useState<BoardEntry[]>([]);

  const boardQuery = useQuery({
    queryKey: ['board'],
    queryFn: () => api.getBoard(),
    refetchInterval: isSocketEnabled() ? false : 3000,
  });

  const waitingQuery = useQuery({
    queryKey: ['waitingPreview'],
    queryFn: () => api.getWaitingPreview(),
    refetchInterval: isSocketEnabled() ? false : 3000,
  });

  useEffect(() => {
    if (boardQuery.data) setEntries(boardQuery.data);
  }, [boardQuery.data]);

  useEffect(() => {
    const off = onBoardEvent((entry) => {
      setEntries((prev) =>
        [{ ...entry, calledAt: new Date().toISOString() }, ...prev].slice(0, 8)
      );
      playBeep();
    });
    return () => {
      off();
    };
  }, []);

  const waiting: Ticket[] = waitingQuery.data ?? [];

  return (
    <div className="bg-slate-900 text-white rounded-2xl p-10 min-h-[75vh] flex flex-col gap-10">
      <Typography.Title level={2} className="!text-white !mb-0 text-center">
        Электронная очередь КФУ
      </Typography.Title>

      <div className="flex flex-col gap-4">
        {entries.length === 0 && (
          <span className="text-slate-400 text-2xl text-center py-10">Вызовов пока нет</span>
        )}
        {entries.map((entry, idx) => (
          <div
            key={`${entry.ticketNumber}-${entry.calledAt}-${idx}`}
            className="bg-slate-800 rounded-xl px-8 py-6 flex items-center justify-between"
          >
            <span className="text-[120px] leading-none font-bold text-amber-400">
              {entry.ticketNumber}
            </span>
            <span className="text-5xl font-semibold text-slate-300">кабинет</span>
            <span className="text-[120px] leading-none font-bold text-emerald-400">
              {entry.cabinetNumber}
            </span>
          </div>
        ))}
      </div>

      {waiting.length > 0 && (
        <div className="mt-auto">
          <Typography.Title level={4} className="!text-slate-400">
            Ожидают ({waiting.length})
          </Typography.Title>
          <div className="flex flex-wrap gap-3">
            {waiting.map((t) => (
              <span
                key={t.id}
                className="px-4 py-2 rounded-lg bg-slate-800 text-2xl font-semibold text-slate-200"
              >
                {t.number}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
