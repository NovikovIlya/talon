import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button, Card, Input, Space, Tag, Typography, message } from 'antd';
import { PauseCircleOutlined, PlayCircleOutlined } from '@ant-design/icons';
import { api } from '@/api/mockApi';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { operatorLoggedIn, operatorLoggedOut, operatorUpdated } from '@/store/operatorSessionSlice';
import type { Operator, Ticket } from '@/types';

export function OperatorPage() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const current = useAppSelector((s) => s.operatorSession.currentOperator);
  const [loginInput, setLoginInput] = useState('');

  const operatorsQuery = useQuery({ queryKey: ['operators'], queryFn: () => api.getOperators() });

  const currentTicketQuery = useQuery({
    queryKey: ['currentTicket', current?.id],
    queryFn: () => api.getCurrentTicket(current!.id),
    enabled: Boolean(current),
    refetchInterval: 5000,
  });

  const loginMutation = useMutation({
    mutationFn: async () => {
      const op = await api.loginOperator(loginInput);
      return op;
    },
    onSuccess: (op) => {
      dispatch(operatorLoggedIn(op));
      message.success(`Добро пожаловать, ${op.fullName}`);
    },
    onError: (e: Error) => message.error(e.message),
  });

  const callNextMutation = useMutation({
    mutationFn: () => api.callNext(current as Operator),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentTicket'] });
      queryClient.invalidateQueries({ queryKey: ['waitingTickets'] });
      message.success('Следующий посетитель вызван');
    },
    onError: (e: Error) => message.error(e.message),
  });

  const completeMutation = useMutation({
    mutationFn: (id: number) => api.completeTicket(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentTicket'] });
      message.success('Обслуживание завершено');
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (id: number) => api.cancelTicket(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentTicket'] });
      message.info('Талон отменён');
    },
  });

  const togglePauseMutation = useMutation({
    mutationFn: () => {
      const next = current!.status === 'pause' ? 'available' : 'pause';
      return api.updateOperator(current!.id, { status: next });
    },
    onSuccess: async () => {
      const ops = await api.getOperators();
      const updated = ops.find((o) => o.id === current!.id);
      if (updated) dispatch(operatorUpdated(updated));
    },
  });

  const startServingMutation = useMutation({
    mutationFn: (id: number) => api.startServing(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['currentTicket'] }),
  });

  useEffect(() => {
    if (currentTicketQuery.data?.status === 'called') {
      startServingMutation.mutate(currentTicketQuery.data.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTicketQuery.data?.id, currentTicketQuery.data?.status]);

  if (!current) {
    return (
      <div className="max-w-md mx-auto mt-16">
        <Card title="Вход оператора">
          <Space.Compact className="w-full">
            <Input
              placeholder="Введите логин"
              value={loginInput}
              onChange={(e) => setLoginInput(e.target.value)}
              onPressEnter={() => loginMutation.mutate()}
            />
            <Button
              type="primary"
              loading={loginMutation.isPending}
              onClick={() => loginMutation.mutate()}
            >
              Войти
            </Button>
          </Space.Compact>
          <Typography.Text type="secondary" className="block mt-3">
            Демо-логины: ivanov, petrova, sidorov, smirnova
          </Typography.Text>
        </Card>
      </div>
    );
  }

  const ticket: Ticket | null = currentTicketQuery.data ?? null;

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Typography.Title level={4} className="!mb-0">
              {current.fullName}
            </Typography.Title>
            <Typography.Text type="secondary">
              Кабинет: {current.cabinetId ?? '—'}
            </Typography.Text>
          </div>
          <Space>
            <Tag color={current.status === 'pause' ? 'orange' : 'green'}>
              {current.status === 'pause' ? 'Пауза' : 'Доступен'}
            </Tag>
            <Button
              icon={current.status === 'pause' ? <PlayCircleOutlined /> : <PauseCircleOutlined />}
              onClick={() => togglePauseMutation.mutate()}
              loading={togglePauseMutation.isPending}
            >
              {current.status === 'pause' ? 'Доступен' : 'Пауза'}
            </Button>
            <Button danger onClick={() => dispatch(operatorLoggedOut())}>
              Выйти
            </Button>
          </Space>
        </div>
      </Card>

      <Card title="Текущий талон">
        {ticket ? (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="text-4xl font-bold text-emerald-800">{ticket.number}</span>
            <Space>
              <Button
                type="primary"
                onClick={() => completeMutation.mutate(ticket.id)}
                loading={completeMutation.isPending}
              >
                Завершить
              </Button>
              <Button danger onClick={() => cancelMutation.mutate(ticket.id)}>
                Отменить
              </Button>
            </Space>
          </div>
        ) : (
          <Button
            type="primary"
            size="large"
            disabled={current.status === 'pause'}
            loading={callNextMutation.isPending}
            onClick={() => callNextMutation.mutate()}
          >
            Вызвать следующего
          </Button>
        )}
      </Card>
    </div>
  );
}
