import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  Box, Grid, Card, CardContent, TextField, Button, Typography,
  MenuItem, Select, FormControl, InputLabel, InputAdornment,
  IconButton, Divider, CircularProgress,
} from '@mui/material'
import { ArrowBack, CloudUpload, Save } from '@mui/icons-material'
import { createProduct, updateProduct, fetchProduct } from '../../features/productSlice'
import { fetchCategories } from '../../features/categorySlice'
import { fetchSuppliers } from '../../features/supplierSlice'
import toast from 'react-hot-toast'

const INITIAL = {
  name: '', sku: '', description: '', categoryId: '', brand: '', supplierId: '',
  costPrice: '', sellingPrice: '', stockQuantity: 0, reorderLevel: 10, status: 'ACTIVE',
}

export default function ProductFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { currentProduct, loading } = useSelector((s) => s.products)
  const { items: categories } = useSelector((s) => s.categories)
  const { items: suppliers } = useSelector((s) => s.suppliers)
  const [form, setForm] = useState(INITIAL)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    dispatch(fetchCategories())
    dispatch(fetchSuppliers())
    if (isEdit) dispatch(fetchProduct(id))
  }, [dispatch, id, isEdit])

  useEffect(() => {
    if (isEdit && currentProduct) {
      setForm({
        name: currentProduct.name || '',
        sku: currentProduct.sku || '',
        description: currentProduct.description || '',
        categoryId: currentProduct.categoryId || '',
        brand: currentProduct.brand || '',
        supplierId: currentProduct.supplierId || '',
        costPrice: currentProduct.costPrice || '',
        sellingPrice: currentProduct.sellingPrice || '',
        stockQuantity: currentProduct.stockQuantity || 0,
        reorderLevel: currentProduct.reorderLevel || 10,
        status: currentProduct.status || 'ACTIVE',
      })
    }
  }, [currentProduct, isEdit])

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = { ...form, categoryId: form.categoryId || null, supplierId: form.supplierId || null }
      if (isEdit) {
        await dispatch(updateProduct({ id, data: payload })).unwrap()
        toast.success('Product updated!')
      } else {
        await dispatch(createProduct(payload)).unwrap()
        toast.success('Product created!')
      }
      navigate('/products')
    } catch (err) {
      toast.error(err || 'Failed to save product')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate('/products')} sx={{ border: '1px solid', borderColor: 'divider' }}>
          <ArrowBack />
        </IconButton>
        <Typography variant="h4" fontWeight={800}>{isEdit ? 'Edit Product' : 'Add Product'}</Typography>
      </Box>

      <form onSubmit={handleSubmit}>
        <Grid container spacing={3}>
          {/* Basic Info */}
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} gutterBottom>Basic Information</Typography>
                <Divider sx={{ mb: 2.5 }} />
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={8}>
                    <TextField fullWidth required label="Product Name" value={form.name} onChange={set('name')} />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <TextField fullWidth required label="SKU / Product Code" value={form.sku} onChange={set('sku')}
                      disabled={isEdit} helperText={isEdit ? 'SKU cannot be changed' : ''} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel>Category</InputLabel>
                      <Select value={form.categoryId} label="Category" onChange={set('categoryId')}>
                        <MenuItem value="">None</MenuItem>
                        {categories.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth label="Brand" value={form.brand} onChange={set('brand')} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel>Supplier</InputLabel>
                      <Select value={form.supplierId} label="Supplier" onChange={set('supplierId')}>
                        <MenuItem value="">None</MenuItem>
                        {suppliers.map((s) => <MenuItem key={s.id} value={s.id}>{s.supplierName}</MenuItem>)}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth required>
                      <InputLabel>Status</InputLabel>
                      <Select value={form.status} label="Status" onChange={set('status')}>
                        <MenuItem value="ACTIVE">Active</MenuItem>
                        <MenuItem value="INACTIVE">Inactive</MenuItem>
                        <MenuItem value="DISCONTINUED">Discontinued</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12}>
                    <TextField fullWidth multiline rows={3} label="Description" value={form.description} onChange={set('description')} />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Pricing & Stock */}
          <Grid item xs={12} md={4}>
            <Card sx={{ mb: 2 }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} gutterBottom>Pricing</Typography>
                <Divider sx={{ mb: 2.5 }} />
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth required label="Cost Price" type="number"
                      value={form.costPrice} onChange={set('costPrice')}
                      InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth required label="Selling Price" type="number"
                      value={form.sellingPrice} onChange={set('sellingPrice')}
                      InputProps={{ startAdornment: <InputAdornment position="start">₹</InputAdornment> }}
                    />
                  </Grid>
                  {form.costPrice && form.sellingPrice && (
                    <Grid item xs={12}>
                      <Box sx={{ p: 1.5, bgcolor: 'action.hover', borderRadius: 2 }}>
                        <Typography variant="caption" color="text.secondary">Profit Margin</Typography>
                        <Typography variant="body1" fontWeight={700} color="success.main">
                          ₹{(form.sellingPrice - form.costPrice).toLocaleString('en-IN')} ({
                            form.costPrice > 0
                              ? (((form.sellingPrice - form.costPrice) / form.costPrice) * 100).toFixed(1)
                              : 0
                          }%)
                        </Typography>
                      </Box>
                    </Grid>
                  )}
                </Grid>
              </CardContent>
            </Card>

            <Card>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={700} gutterBottom>Stock</Typography>
                <Divider sx={{ mb: 2.5 }} />
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth label={isEdit ? 'Stock Quantity' : 'Initial Stock'}
                      type="number" value={form.stockQuantity} onChange={set('stockQuantity')}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth label="Reorder Level" type="number"
                      value={form.reorderLevel} onChange={set('reorderLevel')}
                      helperText="Alert when stock falls below this"
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Submit */}
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
              <Button variant="outlined" onClick={() => navigate('/products')}>Cancel</Button>
              <Button
                type="submit" variant="contained" startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <Save />}
                disabled={saving}
                sx={{ background: 'linear-gradient(135deg,#6366f1,#4f46e5)', boxShadow: '0 4px 14px rgba(99,102,241,0.4)' }}
              >
                {saving ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
              </Button>
            </Box>
          </Grid>
        </Grid>
      </form>
    </Box>
  )
}
