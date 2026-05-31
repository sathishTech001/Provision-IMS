import { configureStore } from '@reduxjs/toolkit'
import authReducer from '../features/authSlice'
import productReducer from '../features/productSlice'
import categoryReducer from '../features/categorySlice'
import supplierReducer from '../features/supplierSlice'
import stockReducer from '../features/stockSlice'
import dashboardReducer from '../features/dashboardSlice'
import uiReducer from '../features/uiSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productReducer,
    categories: categoryReducer,
    suppliers: supplierReducer,
    stock: stockReducer,
    dashboard: dashboardReducer,
    ui: uiReducer,
  },
})
