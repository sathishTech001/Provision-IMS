import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  Box, Card, CardContent, Grid, Typography, TextField, Button,
  FormControl, InputLabel, Select, MenuItem, Autocomplete, Divider,
  Alert, CircularProgress,
} from '@mui/material'
import { RemoveCircle, ArrowBack } from '@mui/icons-material'
import { useNavigate } from 'react-router-dom'
import { recordMovement } from '../../features/stockSlice'
import { fetchProducts } from '../../features/productSlice'
import toast from 'react-hot-toast'

const REASONS = ['Sales / Dispatch', 'Damaged Goods', 'Expired Products', 'Internal Use', 'Return to Supplier', 'Other']

export default function StockOutPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { items: products } = useSelector((s) => s.products)
  const [form, setForm] = useState({ productId: null, quantity: '', remarks: '', movementType: 'STOCK_OUT' })
  const [saving, setSaving] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState(null)

  useEffect(() => { dispatch(fetchProducts({ page: 0, size: 1000 })) }, [dispatch])

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.productId) { toast.error('Please select a product'); return }
    if (selectedProduct && parseInt(form.quantity) > selectedProduct.stockQuantity) {
      toast.error(`Only ${selectedProduct.stockQuantity} units available!`); return
    }
    setSaving(true)
    try {
      await dispatch(recordMovement({ ...form, quantity: parseInt(form.quantity) })).unwrap()
      toast.success(`Stock out recorded! -${form.quantity} units`)
      setForm({ productId: null, quantity: '', remarks: '', movementType: 'STOCK_OUT' })
      setSelectedProduct(null)
    } catch (err) {
      toast.error(err || 'Failed to record')
    } finally { setSaving(false) }
  }

  const remaining = selectedProduct && form.quantity
    ? selectedProduct.stockQuantity - parseInt(form.quantity || 0)
    : null

  return (
    <Box>
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 3 }}>
        <Button startIcon={<ArrowBack />} onClick={() => navigate(-1)} variant="outlined" size="small">Back</Button>
        <Box>
          <Typography variant="h4" fontWeight={800}>Stock Out</Typography>
          <Typography variant="body2" color="text.secondary">Remove stock from inventory</Typography>
        </Box>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                <Box sx={{ width: 40, height: 40, borderRadius: 2, bgcolor: 'error.main', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <RemoveCircle sx={{ color: '#fff' }} />
                </Box>
                <Typography variant="h6" fontWeight={700}>Record Stock Out</Typography>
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
                        <Box component="li" {...props}>
                          <Box>
                            <Typography variant="body2" fontWeight={600}>{option.name}</Typography>
                            <Typography variant="caption" color={option.stockQuantity === 0 ? 'error' : 'text.secondary'}>
                              {option.sku} • Available: {option.stockQuantity}
                            </Typography>
                          </Box>
                        </Box>
                      )}
                    />
                  </Grid>

                  {selectedProduct && (
                    <Grid item xs={12}>
                      <Alert severity={selectedProduct.stockQuantity === 0 ? 'error' : selectedProduct.stockQuantity <= selectedProduct.reorderLevel ? 'warning' : 'info'} sx={{ borderRadius: 2 }}>
                        Available stock: <strong>{selectedProduct.stockQuantity} units</strong>
                        {selectedProduct.stockQuantity === 0 && ' — No stock available!'}
                      </Alert>
                    </Grid>
                  )}

                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth required label="Quantity to Remove" type="number"
                      inputProps={{ min: 1, max: selectedProduct?.stockQuantity || undefined }}
                      value={form.quantity} onChange={set('quantity')}
                      error={remaining !== null && remaining < 0}
                      helperText={remaining !== null && remaining < 0 ? 'Exceeds available stock!' : ''} />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel>Reason</InputLabel>
                      <Select value={form.remarks} label="Reason" onChange={set('remarks')}>
                        {REASONS.map((r) => <MenuItem key={r} value={r}>{r}</MenuItem>)}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12}>
                    <TextField fullWidth multiline rows={2} label="Additional Notes" value={form.additionalNotes}
                      onChange={(e) => setForm({ ...form, additionalNotes: e.target.value })} />
                  </Grid>

                  {remaining !== null && remaining >= 0 && (
                    <Grid item xs={12}>
                      <Alert severity="info" sx={{ borderRadius: 2 }}>
                        Remaining after removal: <strong>{remaining} units</strong>
                        {remaining <= selectedProduct.reorderLevel && remaining > 0 && ' ⚠ Will be below reorder level!'}
                        {remaining === 0 && ' ⚠ Product will be out of stock!'}
                      </Alert>
                    </Grid>
                  )}

                  <Grid item xs={12}>
                    <Button
                      type="submit" variant="contained" color="error" size="large" fullWidth
                      startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <RemoveCircle />}
                      disabled={saving || (selectedProduct?.stockQuantity === 0)}
                      sx={{ py: 1.5, fontWeight: 700, fontSize: '1rem', boxShadow: '0 4px 14px rgba(244,63,94,0.35)' }}
                    >
                      {saving ? 'Recording...' : 'Record Stock Out'}
                    </Button>
                  </Grid>
                </Grid>
              </form>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={5}>
          <Card sx={{ background: 'linear-gradient(135deg,#f43f5e,#e11d48)', color: '#fff' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>Important Notes</Typography>
              {['Stock out is irreversible — double check quantity', 'Always provide a valid reason', 'Avoid removing more than available', 'System will warn for low-stock situations', 'All removals are audit logged'].map((t, i) => (
                <Box key={i} sx={{ display: 'flex', gap: 1.5, mb: 1, alignItems: 'flex-start' }}>
                  <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'rgba(255,255,255,0.8)', mt: 0.7, flexShrink: 0 }} />
                  <Typography variant="body2" sx={{ opacity: 0.9 }}>{t}</Typography>
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
