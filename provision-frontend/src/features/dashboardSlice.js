import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { getDashboardStatsApi } from '../api'

export const fetchDashboardStats = createAsyncThunk('dashboard/fetchStats', async (_, { rejectWithValue }) => {
  try { const res = await getDashboardStatsApi(); return res.data }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Failed') }
})

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: { stats: null, loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardStats.pending, (s) => { s.loading = true })
      .addCase(fetchDashboardStats.fulfilled, (s, a) => { s.loading = false; s.stats = a.payload })
      .addCase(fetchDashboardStats.rejected, (s, a) => { s.loading = false; s.error = a.payload })
  },
})
export default dashboardSlice.reducer
