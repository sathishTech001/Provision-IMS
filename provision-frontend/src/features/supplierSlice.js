import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { getSuppliersApi, createSupplierApi, updateSupplierApi, deleteSupplierApi } from '../api'

export const fetchSuppliers = createAsyncThunk('suppliers/fetchAll', async (_, { rejectWithValue }) => {
  try { const res = await getSuppliersApi(); return res.data }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Failed') }
})
export const createSupplier = createAsyncThunk('suppliers/create', async (data, { rejectWithValue }) => {
  try { const res = await createSupplierApi(data); return res.data }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Failed') }
})
export const updateSupplier = createAsyncThunk('suppliers/update', async ({ id, data }, { rejectWithValue }) => {
  try { const res = await updateSupplierApi(id, data); return res.data }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Failed') }
})
export const deleteSupplier = createAsyncThunk('suppliers/delete', async (id, { rejectWithValue }) => {
  try { await deleteSupplierApi(id); return id }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Failed') }
})

const supplierSlice = createSlice({
  name: 'suppliers',
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSuppliers.pending, (s) => { s.loading = true })
      .addCase(fetchSuppliers.fulfilled, (s, a) => { s.loading = false; s.items = a.payload })
      .addCase(fetchSuppliers.rejected, (s, a) => { s.loading = false; s.error = a.payload })
      .addCase(createSupplier.fulfilled, (s, a) => { s.items.push(a.payload) })
      .addCase(updateSupplier.fulfilled, (s, a) => {
        const idx = s.items.findIndex(x => x.id === a.payload.id)
        if (idx !== -1) s.items[idx] = a.payload
      })
      .addCase(deleteSupplier.fulfilled, (s, a) => { s.items = s.items.filter(x => x.id !== a.payload) })
  },
})
export default supplierSlice.reducer
