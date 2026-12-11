import { Layout, Menu } from 'antd';
import {
  DashboardOutlined,
  DesktopOutlined,
  MenuUnfoldOutlined,
  UserOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useState } from 'react';

const { Header, Sider, Content } = Layout;

export function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const selectedKey =
    location.pathname === '/'
      ? 'kiosk'
      : location.pathname.replace(/^\//, '').split('/')[0] ?? 'kiosk';

  return (
    <Layout className="min-h-screen">
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        theme="light"
        className="border-r border-slate-200"
      >
        <div className="flex items-center gap-2 px-4 py-4">
          <DesktopOutlined style={{ fontSize: 22, color: '#0F5E32' }} />
          {!collapsed && (
            <span className="font-semibold text-slate-800 whitespace-nowrap">
              Электронная очередь
            </span>
          )}
        </div>
        <Menu
          mode="inline"
          theme="light"
          selectedKeys={[selectedKey]}
          onClick={({ key }) => navigate(`/${key}`)}
          items={[
            { key: 'kiosk', icon: <MenuUnfoldOutlined />, label: 'Киоск' },
            { key: 'operator', icon: <UserOutlined />, label: 'Панель оператора' },
            { key: 'board', icon: <DashboardOutlined />, label: 'Табло' },
            { key: 'admin', icon: <SettingOutlined />, label: 'Админ-панель' },
          ]}
        />
      </Sider>
      <Layout>
        <Header className="bg-white border-b border-slate-200 px-6 flex items-center justify-between">
          <span className="text-slate-500 text-sm">
            Демо-режим: данные замоканы, WebSocket подключится при запуске backend
          </span>
        </Header>
        <Content className="p-6 bg-slate-50">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
