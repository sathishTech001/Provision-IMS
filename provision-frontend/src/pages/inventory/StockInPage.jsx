import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  Box, Card, CardContent, Grid, Typography, TextField, Button,
  FormControl, InputLabel, Select, MenuItem, Autocomplete, Divider,
  Alert, CircularProgress,
} from '@mui/material'
import { AddBox, ArrowBack } from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { recordMovement } from '../../features/stockSlice'
import { fetchProducts } from '../../features/productSlice'
import { useSelector as sel } from 'react-redux'
import toast from 'react-hot-toast'

export default function StockInPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { items: products } = useSelector((s) => s.products)
  const [form, setForm] = useState({
    productId: null, quantity: '', referenceNo: '', remarks: '', movementType: 'STOCK_IN',
  })
  const [saving, setSaving] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)

  useEffect(() => { dispatch(fetchProducts({ page: 0, size: 1000 })) }, [dispatch])

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.productId) { toast.error('Please select a product'); return }
    setSaving(true)
    try {
      await dispatch(recordMovement({ ...form, productId: form.productId, quantity: parseInt(form.quantity) })).unwrap()
      toast.success(`Stock added successfully! +${form.quantity} units`)
      setForm({ productId: null, quantity: '', referenceNo: '', remarks: '', movementType: 'STOCK_IN' })
      setSelectedProduct(null)
    } catch (err) {
      toast.error(err || 'Failed to record stock')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 3 }}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate(-1)} variant="outlined" size="small">Back</Button>
        <Box>
          <Typography variant="h4" fontWeight={800}>Stock In</Typography>
          <Typography variant="body2" color="text.secondary">Add new stock for a product</Typography>
        </Box>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <Box sx={{ width: 40, height: 40, borderRadius: 2, bgcolor: 'success.main', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <AddBox sx={{ color: '#fff' }} />
                </Box>
                <Typography variant="h6" fontWeight={700}>Record Stock In</Typography>
              </Box>
              <Divider sx={{ mb: 3 }} />
              <form onSubmit={handleSubmit}>
                <Grid container spacing={2.5}>
                  <Grid item xs={12}>
                    <Autocomplete
                      options={products}
                      getOptionLabel={(o) => `${o.name} (${o.sku})`}
                      value={selectedProduct}
                      onChange={(_, v) => { setSelectedProduct(v); setForm({ ...form, productId: v?.id || null }) }}
                      renderInput={(params) => <TextField {...params} label="Select Product *" />}
                      renderOption={(props, option) => (
                        <Box component="li" {...props} sx={{ gap: 1.5 }}>
                          <Box>
                            <Typography variant="body2" fontWeight={600}>{option.name}</Typography>
                            <Typography variant="caption" color="text.secondary">{option.sku} • Stock: {option.stockQuantity}</Typography>
                          </Box>
                        </Box>
                      )}
                    />
                  </Grid>

                  {selectedProduct && (
                    <Grid item xs={12}>
                      <Alert severity="info" sx={{ borderRadius: 2 }}>
                        Current stock: <strong>{selectedProduct.stockQuantity} units</strong> | Reorder level: <strong>{selectedProduct.reorderLevel}</strong>
                      </Alert>
                    </Grid>
                  )}

                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth required label="Quantity to Add" type="number"
                      inputProps={{ min: 1 }} value={form.quantity} onChange={set('quantity')} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth label="Purchase Reference No." value={form.referenceNo} onChange={set('referenceNo')} placeholder="PO-2024-001" />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField fullWidth multiline rows={3} label="Remarks / Notes" value={form.remarks} onChange={set('remarks')} />
                  </Grid>
                  <Grid item xs={12}>
                    <Button
                      type="submit" variant="contained" color="success" size="large"
                      fullWidth startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <AddBox />}
                      disabled={saving}
                      sx={{ py: 1.5, fontWeight: 700, fontSize: '1rem', boxShadow: '0 4px 14px rgba(16,185,129,0.35)' }}
                    >
                      {saving ? 'Recording...' : 'Record Stock In'}
                    </Button>
                  </Grid>
                </Grid>
              </form>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={5}>
          <Card sx={{ background: 'linear-gradient(135deg,#10b981,#059669)', color: '#fff', mb: 2 }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>Stock In Guidelines</Typography>
              {['Select the product to restock', 'Enter the quantity received', 'Add purchase reference number', 'Stock will update immediately', 'Activity will be logged automatically'].map((t, i) => (
                <Box key={i} sx={{ display: 'flex', gap: 1.5, mb: 1, alignItems: 'flex-start' }}>
                  <Box sx={{ width: 22, height: 22, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '0.7rem', fontWeight: 700 }}>{i + 1}</Box>
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>{t}</Typography>
                </Box>
              ))}
            </CardContent>
          </Card>

          {selectedProduct && (
            <Card>
              <CardContent sx={{ p: 2.5 }}>
                <Typography variant="subtitle2" fontWeight={700} gutterBottom>Selected Product Summary</Typography>
                <Divider sx={{ mb: 1.5 }} />
                {[
                  ['Current Stock', `${selectedProduct.stockQuantity} units`],
                  ['Reorder Level', `${selectedProduct.reorderLevel} units`],
                  ['Selling Price', `₹${Number(selectedProduct.sellingPrice).toLocaleString('en-IN')}`],
                  ['Status', selectedProduct.status],
                ].map(([l, v]) => (
                  <Box key={l} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.75 }}>
                    <Typography variant="caption" color="text.secondary">{l}</Typography>
                    <Typography variant="caption" fontWeight={700}>{v}</Typography>
                  </Box>
                ))}
                {form.quantity && (
                  <>
                    <Divider sx={{ my: 1 }} />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2" color="text.secondary">After stock in:</Typography>
                      <Typography variant="body2" fontWeight={800} color="success.main">
                        {selectedProduct.stockQuantity + parseInt(form.quantity || 0)} units
                      </Typography>
                    </Box>
                  </>
                )}
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>
    </Box>
  )
}
