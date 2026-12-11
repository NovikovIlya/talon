import { configureStore } from '@reduxjs/toolkit';
import operatorSessionReducer from './operatorSessionSlice';

export const store = configureStore({
  reducer: {
    operatorSession: operatorSessionReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type AppStore = typeof store;
