import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { recordMovementApi, getStockMovementsApi, getStockHistoryApi } from '../api'

export const recordMovement = createAsyncThunk('stock/record', async (data, { rejectWithValue }) => {
  try { const res = await recordMovementApi(data); return res.data }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Failed') }
})
export const fetchMovements = createAsyncThunk('stock/fetchMovements', async (params, { rejectWithValue }) => {
  try { const res = await getStockMovementsApi(params); return res.data }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Failed') }
})
export const fetchStockHistory = createAsyncThunk('stock/fetchHistory', async (productId, { rejectWithValue }) => {
  try { const res = await getStockHistoryApi(productId); return res.data }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Failed') }
})

const stockSlice = createSlice({
  name: 'stock',
  initialState: { movements: [], history: [], totalPages: 0, loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMovements.pending, (s) => { s.loading = true })
      .addCase(fetchMovements.fulfilled, (s, a) => {
        s.loading = false; s.movements = a.payload.content; s.totalPages = a.payload.totalPages
      })
      .addCase(fetchMovements.rejected, (s, a) => { s.loading = false; s.error = a.payload })
      .addCase(fetchStockHistory.fulfilled, (s, a) => { s.history = a.payload })
      .addCase(recordMovement.fulfilled, (s, a) => { s.movements.unshift(a.payload) })
  },
})
export default stockSlice.reducer
