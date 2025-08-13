import { configureStore } from '@reduxjs/toolkit';
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

// API slice for data fetching
export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: '/api/',
  }),
  tagTypes: ['Module', 'User', 'System'],
  endpoints: () => ({}),
});

// Module management slice
const moduleSlice = {
  name: 'modules',
  initialState: {
    registeredModules: [],
    activeModule: null,
    isLoading: false,
  },
  reducers: {
    setActiveModule: (state, action) => {
      state.activeModule = action.payload;
    },
    setRegisteredModules: (state, action) => {
      state.registeredModules = action.payload;
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
  },
};

export const store = configureStore({
  reducer: {
    [apiSlice.reducerPath]: apiSlice.reducer,
    modules: moduleSlice.reducer || (() => moduleSlice.initialState),
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST', 'persist/REHYDRATE'],
      },
    }).concat(apiSlice.middleware),
  devTools: process.env.NODE_ENV !== 'production',
});

export default store;