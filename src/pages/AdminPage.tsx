import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Button,
  Checkbox,
  Form,
  Input,
  Modal,
  Popconfirm,
  Select,
  Space,
  Table,
  Tabs,
  Tag,
  Typography,
  message,
} from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { api } from '@/api/mockApi';
import type { Cabinet, Operator, Service } from '@/types';

function useInvalidate() {
  const queryClient = useQueryClient();
  return (key: string) => queryClient.invalidateQueries({ queryKey: [key] });
}

type ModalState<T> = { open: boolean; editing?: T };

function ServicesTab() {
  const invalidate = useInvalidate();
  const [modal, setModal] = useState<ModalState<Service>>({ open: false });
  const [form] = Form.useForm();

  const query = useQuery({ queryKey: ['allServices'], queryFn: () => api.getAllServices() });

  const saveMutation = useMutation({
    mutationFn: async (values: { name: string; ticketPrefix: string; description?: string }) => {
      if (modal.editing) {
        await api.updateService(modal.editing.id, values);
      } else {
        await api.createService(values);
      }
    },
    onSuccess: () => {
      invalidate('allServices');
      invalidate('services');
      setModal({ open: false });
      message.success('Услуга сохранена');
    },
  });

  const toggleMutation = useMutation({
    mutationFn: (s: Service) => api.updateService(s.id, { isActive: !s.isActive }),
    onSuccess: () => invalidate('allServices'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.deleteService(id),
    onSuccess: () => invalidate('allServices'),
  });

  return (
    <div className="flex flex-col gap-4">
      <Button
        type="primary"
        icon={<PlusOutlined />}
        className="w-fit"
        onClick={() => {
          form.resetFields();
          setModal({ open: true });
        }}
      >
        Добавить услугу
      </Button>
      <Table<Service>
        rowKey="id"
        loading={query.isLoading}
        dataSource={query.data ?? []}
        columns={[
          { title: 'Название', dataIndex: 'name' },
          {
            title: 'Префикс',
            dataIndex: 'ticketPrefix',
            width: 100,
            render: (p: string) => <Tag color="green">{p}</Tag>,
          },
          { title: 'Описание', dataIndex: 'description', ellipsis: true },
          {
            title: 'Статус',
            dataIndex: 'isActive',
            width: 120,
            render: (active: boolean) =>
              active ? <Tag color="success">Активна</Tag> : <Tag>Неактивна</Tag>,
          },
          {
            title: 'Действия',
            width: 220,
            render: (_, record) => (
              <Space>
                <Button
                  size="small"
                  onClick={() => {
                    form.setFieldsValue(record);
                    setModal({ open: true, editing: record });
                  }}
                >
                  Изменить
                </Button>
                <Button size="small" onClick={() => toggleMutation.mutate(record)}>
                  {record.isActive ? 'Скрыть' : 'Включить'}
                </Button>
                <Popconfirm title="Удалить услугу?" onConfirm={() => deleteMutation.mutate(record.id)}>
                  <Button size="small" danger>
                    Удалить
                  </Button>
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />
      <Modal
        title={modal.editing ? 'Изменить услугу' : 'Новая услуга'}
        open={modal.open}
        onCancel={() => setModal({ open: false })}
        onOk={() => form.submit()}
        confirmLoading={saveMutation.isPending}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={(v) => saveMutation.mutate(v)}
          initialValues={{ ticketPrefix: 'A' }}
        >
          <Form.Item name="name" label="Название" rules={[{ required: true, message: 'Введите название' }]}>
            <Input />
          </Form.Item>
          <Form.Item
            name="ticketPrefix"
            label="Префикс талона"
            rules={[{ required: true, message: 'Введите префикс' }]}
          >
            <Input maxLength={3} />
          </Form.Item>
          <Form.Item name="description" label="Описание">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

function CabinetsTab() {
  const invalidate = useInvalidate();
  const [modal, setModal] = useState<ModalState<Cabinet>>({ open: false });
  const [form] = Form.useForm();

  const query = useQuery({ queryKey: ['cabinets'], queryFn: () => api.getCabinets() });

  const saveMutation = useMutation({
    mutationFn: async (values: { number: string; location?: string }) => {
      if (modal.editing) {
        await api.updateCabinet(modal.editing.id, values);
      } else {
        await api.createCabinet(values);
      }
    },
    onSuccess: () => {
      invalidate('cabinets');
      setModal({ open: false });
      message.success('Кабинет сохранён');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.deleteCabinet(id),
    onSuccess: () => invalidate('cabinets'),
  });

  return (
    <div className="flex flex-col gap-4">
      <Button
        type="primary"
        icon={<PlusOutlined />}
        className="w-fit"
        onClick={() => {
          form.resetFields();
          setModal({ open: true });
        }}
      >
        Добавить кабинет
      </Button>
      <Table<Cabinet>
        rowKey="id"
        loading={query.isLoading}
        dataSource={query.data ?? []}
        columns={[
          { title: 'Номер', dataIndex: 'number', width: 120 },
          { title: 'Расположение', dataIndex: 'location' },
          {
            title: 'Статус',
            dataIndex: 'isActive',
            width: 120,
            render: (active: boolean) =>
              active ? <Tag color="success">Активен</Tag> : <Tag>Неактивен</Tag>,
          },
          {
            title: 'Действия',
            width: 160,
            render: (_, record) => (
              <Space>
                <Button
                  size="small"
                  onClick={() => {
                    form.setFieldsValue(record);
                    setModal({ open: true, editing: record });
                  }}
                >
                  Изменить
                </Button>
                <Popconfirm title="Удалить кабинет?" onConfirm={() => deleteMutation.mutate(record.id)}>
                  <Button size="small" danger>
                    Удалить
                  </Button>
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />
      <Modal
        title={modal.editing ? 'Изменить кабинет' : 'Новый кабинет'}
        open={modal.open}
        onCancel={() => setModal({ open: false })}
        onOk={() => form.submit()}
        confirmLoading={saveMutation.isPending}
      >
        <Form form={form} layout="vertical" onFinish={(v) => saveMutation.mutate(v)}>
          <Form.Item name="number" label="Номер кабинета" rules={[{ required: true, message: 'Введите номер' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="location" label="Расположение (этаж, корпус)">
            <Input />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

function OperatorsTab() {
  const invalidate = useInvalidate();
  const [modal, setModal] = useState<ModalState<Operator>>({ open: false });
  const [form] = Form.useForm();

  const operatorsQuery = useQuery({ queryKey: ['operators'], queryFn: () => api.getOperators() });
  const cabinetsQuery = useQuery({ queryKey: ['cabinets'], queryFn: () => api.getCabinets() });
  const servicesQuery = useQuery({ queryKey: ['allServices'], queryFn: () => api.getAllServices() });

  const saveMutation = useMutation({
    mutationFn: async (values: {
      login: string;
      fullName: string;
      cabinetId: number | null;
      serviceIds: number[];
    }) => {
      if (modal.editing) {
        await api.updateOperator(modal.editing.id, values);
      } else {
        await api.createOperator(values);
      }
    },
    onSuccess: () => {
      invalidate('operators');
      setModal({ open: false });
      message.success('Оператор сохранён');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.deleteOperator(id),
    onSuccess: () => invalidate('operators'),
  });

  const cabinetOptions = (cabinetsQuery.data ?? []).map((c) => ({
    value: c.id,
    label: `Кабинет ${c.number}`,
  }));

  const serviceOptions = (servicesQuery.data ?? []).map((s) => ({
    value: s.id,
    label: s.name,
  }));

  return (
    <div className="flex flex-col gap-4">
      <Button
        type="primary"
        icon={<PlusOutlined />}
        className="w-fit"
        onClick={() => {
          form.resetFields();
          setModal({ open: true });
        }}
      >
        Добавить оператора
      </Button>
      <Table<Operator>
        rowKey="id"
        loading={operatorsQuery.isLoading}
        dataSource={operatorsQuery.data ?? []}
        columns={[
          { title: 'ФИО', dataIndex: 'fullName' },
          { title: 'Логин', dataIndex: 'login' },
          {
            title: 'Кабинет',
            dataIndex: 'cabinetId',
            render: (id: number | null) => {
              const cab = (cabinetsQuery.data ?? []).find((c) => c.id === id);
              return cab ? `Кабинет ${cab.number}` : '—';
            },
          },
          {
            title: 'Услуги',
            dataIndex: 'serviceIds',
            render: (ids: number[]) => (
              <Space wrap>
                {(ids ?? []).map((id) => {
                  const s = (servicesQuery.data ?? []).find((x) => x.id === id);
                  return s ? <Tag key={id}>{s.name}</Tag> : null;
                })}
              </Space>
            ),
          },
          {
            title: 'Статус',
            dataIndex: 'status',
            width: 120,
            render: (status: string) =>
              status === 'pause' ? <Tag color="orange">Пауза</Tag> : <Tag color="green">Доступен</Tag>,
          },
          {
            title: 'Действия',
            width: 160,
            render: (_, record) => (
              <Space>
                <Button
                  size="small"
                  onClick={() => {
                    form.setFieldsValue(record);
                    setModal({ open: true, editing: record });
                  }}
                >
                  Изменить
                </Button>
                <Popconfirm title="Удалить оператора?" onConfirm={() => deleteMutation.mutate(record.id)}>
                  <Button size="small" danger>
                    Удалить
                  </Button>
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />
      <Modal
        title={modal.editing ? 'Изменить оператора' : 'Новый оператор'}
        open={modal.open}
        onCancel={() => setModal({ open: false })}
        onOk={() => form.submit()}
        confirmLoading={saveMutation.isPending}
      >
        <Form form={form} layout="vertical" onFinish={(v) => saveMutation.mutate(v)}>
          <Form.Item name="fullName" label="ФИО" rules={[{ required: true, message: 'Введите ФИО' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="login" label="Логин" rules={[{ required: true, message: 'Введите логин' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="cabinetId" label="Кабинет">
            <Select options={cabinetOptions} allowClear placeholder="Выберите кабинет" />
          </Form.Item>
          <Form.Item name="serviceIds" label="Обслуживаемые услуги">
            <Checkbox.Group
              options={serviceOptions}
              className="flex flex-col gap-2"
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export function AdminPage() {
  return (
    <div className="flex flex-col gap-4">
      <Typography.Title level={3} className="!mb-0">
        Административная панель
      </Typography.Title>
      <Tabs
        items={[
          { key: 'services', label: 'Услуги', children: <ServicesTab /> },
          { key: 'cabinets', label: 'Кабинеты', children: <CabinetsTab /> },
          { key: 'operators', label: 'Операторы', children: <OperatorsTab /> },
        ]}
      />
    </div>
  );
}
