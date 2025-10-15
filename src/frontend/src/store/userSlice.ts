import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface UserState {
  isAuthenticated: boolean;
  userInfo: {
    id: string;
    name: string;
    email: string;
    role: string;
    phone?: string;
    avatar?: string;
    department?: string;
  } | null;
  token: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: UserState = {
  isAuthenticated: false,
  userInfo: null,
  token: null,
  loading: false,
  error: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    loginStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    loginSuccess: (state, action: PayloadAction<{
      userInfo: {
        id: string;
        name: string;
        email: string;
        role: string;
        phone?: string;
        avatar?: string;
        department?: string;
      };
      token: string;
    }>) => {
      state.loading = false;
      state.isAuthenticated = true;
      state.userInfo = action.payload.userInfo;
      state.token = action.payload.token;
      state.error = null;
    },
    loginFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.isAuthenticated = false;
      state.userInfo = null;
      state.token = null;
      state.error = action.payload;
    },
    registerStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    registerSuccess: (state, action: PayloadAction<{
      userInfo: {
        id: string;
        name: string;
        email: string;
        role: string;
        phone?: string;
        avatar?: string;
      };
      token: string;
    }>) => {
      state.loading = false;
      // 注册成功后不一定立即登录，由应用决定
      // state.isAuthenticated = true;
      // state.userInfo = action.payload.userInfo;
      // state.token = action.payload.token;
      state.error = null;
    },
    registerFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.userInfo = null;
      state.token = null;
      state.loading = false;
      state.error = null;
    },
    updateUserInfo: (state, action: PayloadAction<Partial<UserState['userInfo']>>) => {
      if (state.userInfo) {
        state.userInfo = { ...state.userInfo, ...action.payload };
      }
    },
  },
});

export const { 
  loginStart, 
  loginSuccess, 
  loginFailure, 
  registerStart, 
  registerSuccess, 
  registerFailure, 
  logout, 
  updateUserInfo 
} = userSlice.actions;

export default userSlice.reducer;