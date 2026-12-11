import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button, Card, Spin, Typography } from 'antd';
import { api } from '@/api/mockApi';
import type { Service, Ticket } from '@/types';

const IDLE_RESET_MS = 60_000;

export function KioskPage() {
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [issuedTicket, setIssuedTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(IDLE_RESET_MS / 1000);

  const servicesQuery = useQuery({
    queryKey: ['services'],
    queryFn: () => api.getServices(),
  });

  useEffect(() => {
    const timer = setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (countdown === 0) {
      setSelectedService(null);
      setIssuedTicket(null);
      setCountdown(IDLE_RESET_MS / 1000);
    }
  }, [countdown]);

  useEffect(() => {
    const reset = () => setCountdown(IDLE_RESET_MS / 1000);
    window.addEventListener('click', reset);
    window.addEventListener('keydown', reset);
    return () => {
      window.removeEventListener('click', reset);
      window.removeEventListener('keydown', reset);
    };
  }, []);

  const handleIssue = async (service: Service) => {
    setSelectedService(service);
    setLoading(true);
    try {
      const ticket = await api.createTicket(service.id);
      setIssuedTicket(ticket);
    } finally {
      setLoading(false);
    }
  };

  if (issuedTicket) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] gap-8">
        <Typography.Text type="secondary" className="text-2xl">
          Ваш номер талона
        </Typography.Text>
        <div className="text-[160px] leading-none font-bold text-emerald-800 select-none">
          {issuedTicket.number}
        </div>
        <Typography.Text className="text-xl text-slate-600">
          Ожидайте вызова на табло
        </Typography.Text>
        <Typography.Text type="secondary">
          Возврат на главный экран через {countdown} с
        </Typography.Text>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Typography.Title level={2}>Выберите услугу</Typography.Title>
      {servicesQuery.isLoading && <Spin size="large" />}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {servicesQuery.data?.map((service) => (
          <Card
            key={service.id}
            hoverable
            className="min-h-[120px] flex flex-col"
            onClick={() => handleIssue(service)}
          >
            <div className="flex flex-col gap-2 h-full">
              <span className="text-xl font-semibold text-slate-800">{service.name}</span>
              {service.description && (
                <span className="text-slate-500">{service.description}</span>
              )}
              <Button
                type="primary"
                size="large"
                loading={loading && selectedService?.id === service.id}
                className="mt-auto"
              >
                Получить талон
              </Button>
            </div>
          </Card>
        ))}
      </div>
      <Typography.Text type="secondary">
        Автоматический возврат на главный экран через {countdown} с
      </Typography.Text>
    </div>
  );
}
