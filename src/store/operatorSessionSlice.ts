import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Operator } from '@/types';

interface OperatorSessionState {
  currentOperator: Operator | null;
}

const initialState: OperatorSessionState = {
  currentOperator: null,
};

const operatorSessionSlice = createSlice({
  name: 'operatorSession',
  initialState,
  reducers: {
    operatorLoggedIn(state, action: PayloadAction<Operator>) {
      state.currentOperator = action.payload;
    },
    operatorLoggedOut(state) {
      state.currentOperator = null;
    },
    operatorUpdated(state, action: PayloadAction<Operator>) {
      state.currentOperator = action.payload;
    },
  },
});

export const { operatorLoggedIn, operatorLoggedOut, operatorUpdated } =
  operatorSessionSlice.actions;

export default operatorSessionSlice.reducer;
