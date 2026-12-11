import { AntdProvider } from '@/providers/AntdProvider';
import { QueryProvider } from '@/providers/QueryProvider';
import { Provider } from 'react-redux';
import { store } from '@/store';
import { AppRouter } from '@/router/AppRouter';

export default function App() {
  return (
    <Provider store={store}>
      <QueryProvider>
        <AntdProvider>
          <AppRouter />
        </AntdProvider>
      </QueryProvider>
    </Provider>
  );
}
