import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { loginApi, signupApi, verifyOtpApi } from '../../services/api';

export const loginUser = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const response = await loginApi(credentials);
    const { accessToken, refreshToken, user } = response.data;
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    localStorage.setItem('user', JSON.stringify(user)); // Persist user object
    return { user, accessToken };
  } catch (err) {
    return rejectWithValue(err.response?.data || { message: 'Login failed' });
  }
});

export const signupUser = createAsyncThunk('auth/signup', async (userData, { rejectWithValue }) => {
  try {
    const response = await signupApi(userData);
    return response.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Signup failed');
  }
});

export const verifyOtpCode = createAsyncThunk('auth/verifyOtp', async (payload, { rejectWithValue }) => {
  try {
    const response = await verifyOtpApi(payload);
    const { accessToken, refreshToken, user } = response.data;
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    localStorage.setItem('user', JSON.stringify(user));
    return { accessToken, user };
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Verification failed');
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: (localStorage.getItem('user') && localStorage.getItem('user') !== 'undefined') ? JSON.parse(localStorage.getItem('user')) : null,
    token: (localStorage.getItem('accessToken') && localStorage.getItem('accessToken') !== 'undefined') ? localStorage.getItem('accessToken') : null,
    isAuthenticated: !!(localStorage.getItem('accessToken') && localStorage.getItem('accessToken') !== 'undefined'),
    loading: false,
    error: null,
    signupSuccess: false,
    pendingUserId: null
  },
  reducers: {
    logout: (state) => {
      localStorage.clear();
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.signupSuccess = false;
      state.pendingUserId = null;
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.accessToken;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (state, action) => { 
        state.loading = false; 
        state.error = action.payload?.message || 'Login failed'; 
      })
      .addCase(signupUser.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(signupUser.fulfilled, (state, action) => {
        state.loading = false;
        state.signupSuccess = true;
        state.pendingUserId = action.payload.userId;
      })
      .addCase(signupUser.rejected, (state, action) => { state.loading = false; state.error = action.payload; })
      .addCase(verifyOtpCode.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(verifyOtpCode.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.accessToken;
        state.user = action.payload.user;
        state.isAuthenticated = true;
      })
      .addCase(verifyOtpCode.rejected, (state, action) => { state.loading = false; state.error = action.payload; });
  }
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
