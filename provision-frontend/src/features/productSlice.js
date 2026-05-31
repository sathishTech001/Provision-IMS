import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { getProductsApi, getProductApi, createProductApi, updateProductApi, deleteProductApi, getLowStockApi, getOutOfStockApi } from '../api'

export const fetchProducts = createAsyncThunk('products/fetchAll', async (params, { rejectWithValue }) => {
  try { const res = await getProductsApi(params); return res.data }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Failed') }
})
export const fetchProduct = createAsyncThunk('products/fetchOne', async (id, { rejectWithValue }) => {
  try { const res = await getProductApi(id); return res.data }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Failed') }
})
export const createProduct = createAsyncThunk('products/create', async (data, { rejectWithValue }) => {
  try { const res = await createProductApi(data); return res.data }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Failed') }
})
export const updateProduct = createAsyncThunk('products/update', async ({ id, data }, { rejectWithValue }) => {
  try { const res = await updateProductApi(id, data); return res.data }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Failed') }
})
export const deleteProduct = createAsyncThunk('products/delete', async (id, { rejectWithValue }) => {
  try { await deleteProductApi(id); return id }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Failed') }
})
export const fetchLowStock = createAsyncThunk('products/lowStock', async (_, { rejectWithValue }) => {
  try { const res = await getLowStockApi(); return res.data }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Failed') }
})
export const fetchOutOfStock = createAsyncThunk('products/outOfStock', async (_, { rejectWithValue }) => {
  try { const res = await getOutOfStockApi(); return res.data }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Failed') }
})

const productSlice = createSlice({
  name: 'products',
  initialState: {
    items: [], currentProduct: null, lowStock: [], outOfStock: [],
    totalPages: 0, totalElements: 0, loading: false, error: null,
  },
  reducers: { clearError: (state) => { state.error = null } },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (s) => { s.loading = true; s.error = null })
      .addCase(fetchProducts.fulfilled, (s, a) => {
        s.loading = false; s.items = a.payload.content
        s.totalPages = a.payload.totalPages; s.totalElements = a.payload.totalElements
      })
      .addCase(fetchProducts.rejected, (s, a) => { s.loading = false; s.error = a.payload })
      .addCase(fetchProduct.pending, (s) => { s.loading = true })
      .addCase(fetchProduct.fulfilled, (s, a) => { s.loading = false; s.currentProduct = a.payload })
      .addCase(fetchProduct.rejected, (s, a) => { s.loading = false; s.error = a.payload })
      .addCase(deleteProduct.fulfilled, (s, a) => { s.items = s.items.filter(p => p.id !== a.payload) })
      .addCase(fetchLowStock.fulfilled, (s, a) => { s.lowStock = a.payload })
      .addCase(fetchOutOfStock.fulfilled, (s, a) => { s.outOfStock = a.payload })
  },
})
export const { clearError } = productSlice.actions
export default productSlice.reducer
