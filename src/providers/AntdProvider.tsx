import { ConfigProvider } from 'antd';
import ruRU from 'antd/locale/ru_RU';
import { ReactNode } from 'react';

export function AntdProvider({ children }: { children: ReactNode }) {
  return (
    <ConfigProvider
      locale={ruRU}
      theme={{
        token: {
          colorPrimary: '#0F5E32',
          borderRadius: 10,
          fontFamily: "'Inter', 'Segoe UI', system-ui, sans-serif",
        },
      }}
    >
      {children}
    </ConfigProvider>
  );
}
