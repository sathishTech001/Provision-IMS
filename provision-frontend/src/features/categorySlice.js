import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { getCategoriesApi, createCategoryApi, updateCategoryApi, deleteCategoryApi } from '../api'

export const fetchCategories = createAsyncThunk('categories/fetchAll', async (_, { rejectWithValue }) => {
  try { const res = await getCategoriesApi(); return res.data }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Failed') }
})
export const createCategory = createAsyncThunk('categories/create', async (data, { rejectWithValue }) => {
  try { const res = await createCategoryApi(data); return res.data }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Failed') }
})
export const updateCategory = createAsyncThunk('categories/update', async ({ id, data }, { rejectWithValue }) => {
  try { const res = await updateCategoryApi(id, data); return res.data }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Failed') }
})
export const deleteCategory = createAsyncThunk('categories/delete', async (id, { rejectWithValue }) => {
  try { await deleteCategoryApi(id); return id }
  catch (e) { return rejectWithValue(e.response?.data?.message || 'Failed') }
})

const categorySlice = createSlice({
  name: 'categories',
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchCategories.pending, (s) => { s.loading = true })
      .addCase(fetchCategories.fulfilled, (s, a) => { s.loading = false; s.items = a.payload })
      .addCase(fetchCategories.rejected, (s, a) => { s.loading = false; s.error = a.payload })
      .addCase(createCategory.fulfilled, (s, a) => { s.items.push(a.payload) })
      .addCase(updateCategory.fulfilled, (s, a) => {
        const idx = s.items.findIndex(c => c.id === a.payload.id)
        if (idx !== -1) s.items[idx] = a.payload
      })
      .addCase(deleteCategory.fulfilled, (s, a) => { s.items = s.items.filter(c => c.id !== a.payload) })
  },
})
export default categorySlice.reducer
