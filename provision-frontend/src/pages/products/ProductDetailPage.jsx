import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  Box, Grid, Card, CardContent, Typography, Chip, Button, Divider,
  Table, TableBody, TableCell, TableRow, Avatar, IconButton, Tooltip,
  LinearProgress, Tab, Tabs, Skeleton,
} from '@mui/material'
import {
  ArrowBack, Edit, Delete, CloudUpload, Inventory, Timeline,
  TrendingUp, Warning, CheckCircle, Cancel,
} from '@mui/icons-material'
import { fetchProduct } from '../../features/productSlice'
import { fetchStockHistory } from '../../features/stockSlice'
import { getProductTimelineApi, uploadProductImageApi } from '../../api'
import { selectCurrentUser } from '../../features/authSlice'
import toast from 'react-hot-toast'

const STATUS_CONFIG = {
  ACTIVE: { color: 'success', icon: <CheckCircle fontSize="small" /> },
  INACTIVE: { color: 'warning', icon: <Warning fontSize="small" /> },
  DISCONTINUED: { color: 'error', icon: <Cancel fontSize="small" /> },
}

export default function ProductDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const user = useSelector(selectCurrentUser)
  const { currentProduct: product, loading } = useSelector((s) => s.products)
  const { history } = useSelector((s) => s.stock)
  const [tab, setTab] = useState(0)
  const [timeline, setTimeline] = useState([])
  const canEdit = user?.role === 'ADMIN' || user?.role === 'MANAGER'

  useEffect(() => {
    dispatch(fetchProduct(id))
    dispatch(fetchStockHistory(id))
    getProductTimelineApi(id).then((r) => setTimeline(r.data))
  }, [dispatch, id])

  const handleImageUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    const fd = new FormData()
    fd.append('file', file)
    try {
      await uploadProductImageApi(id, fd)
      dispatch(fetchProduct(id))
      toast.success('Image updated successfully!')
    } catch {
      toast.error('Failed to upload image')
    }
  }

  if (loading || !product) {
    return (
      <Box>
        <Skeleton height={40} width={200} sx={{ mb: 2 }} />
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}><Skeleton variant="rectangular" height={300} sx={{ borderRadius: 3 }} /></Grid>
          <Grid item xs={12} md={8}><Skeleton variant="rectangular" height={300} sx={{ borderRadius: 3 }} /></Grid>
        </Grid>
      </Box>
    )
  }

  const stockPct = Math.min(100, (product.stockQuantity / Math.max(product.reorderLevel * 3, 1)) * 100)
  const isLowStock = product.stockQuantity <= product.reorderLevel && product.stockQuantity > 0
  const isOutOfStock = product.stockQuantity === 0

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate('/products')} sx={{ border: '1px solid', borderColor: 'divider' }}>
          <ArrowBack />
        </IconButton>
        <Box sx={{ flex: 1 }}>
          <Typography variant="h4" fontWeight={800}>{product.name}</Typography>
          <Typography variant="body2" color="text.secondary">SKU: {product.sku}</Typography>
        </Box>
        {canEdit && (
          <Button variant="outlined" startIcon={<Edit />} onClick={() => navigate(`/products/${id}/edit`)}>
            Edit
          </Button>
        )}
      </Box>

      <Grid container spacing={3}>
        {/* Left: Image + Quick Stats */}
        <Grid item xs={12} md={4}>
          <Card sx={{ mb: 2.5 }}>
            <Box sx={{
              height: 240, bgcolor: 'action.hover',
              display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative',
              overflow: 'hidden',
            }}>
              {product.imageUrl ? (
                <img src={product.imageUrl} alt={product.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <Inventory sx={{ fontSize: 80, color: 'text.disabled' }} />
              )}
              {canEdit && (
                <Tooltip title="Upload Image">
                  <IconButton
                    component="label"
                    sx={{
                      position: 'absolute', bottom: 8, right: 8,
                      bgcolor: 'rgba(99,102,241,0.9)', color: '#fff',
                      '&:hover': { bgcolor: '#6366f1' },
                    }}
                  >
                    <CloudUpload fontSize="small" />
                    <input hidden accept="image/*" type="file" onChange={handleImageUpload} />
                  </IconButton>
                </Tooltip>
              )}
            </Box>
            {product.imageUrl && (
              <Box sx={{ px: 2, py: 1, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'action.hover' }}>
                <Typography variant="caption" color="text.secondary" display="block" sx={{ fontFamily: 'monospace', wordBreak: 'break-all', fontSize: '0.7rem' }}>
                  <strong>Stored at:</strong> provision-backend/uploads/images/{product.imageUrl.replace('/uploads/', '')}
                </Typography>
              </Box>
            )}
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Chip
                  icon={STATUS_CONFIG[product.status]?.icon}
                  label={product.status}
                  color={STATUS_CONFIG[product.status]?.color}
                  size="small" variant="outlined"
                />
                {product.categoryName && <Chip label={product.categoryName} size="small" />}
              </Box>
              <Divider sx={{ mb: 2 }} />

              {/* Stock progress */}
              <Box sx={{ mb: 1.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2" color="text.secondary">Stock Level</Typography>
                  <Typography variant="body2" fontWeight={700}
                    color={isOutOfStock ? 'error.main' : isLowStock ? 'warning.main' : 'success.main'}>
                    {product.stockQuantity} / {product.reorderLevel * 3}
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate" value={stockPct}
                  color={isOutOfStock ? 'error' : isLowStock ? 'warning' : 'success'}
                  sx={{ height: 8, borderRadius: 4 }}
                />
                {isLowStock && <Typography variant="caption" color="warning.main">⚠ Below reorder level ({product.reorderLevel})</Typography>}
                {isOutOfStock && <Typography variant="caption" color="error.main">✗ Out of stock!</Typography>}
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h5" fontWeight={800} color="primary">
                    ₹{Number(product.sellingPrice).toLocaleString('en-IN')}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">Selling Price</Typography>
                </Box>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h5" fontWeight={800} color="text.secondary">
                    ₹{Number(product.costPrice).toLocaleString('en-IN')}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">Cost Price</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Right: Details Tabs */}
        <Grid item xs={12} md={8}>
          <Card>
            <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ px: 2, borderBottom: '1px solid', borderColor: 'divider' }}>
              <Tab label="Product Info" />
              <Tab label="Inventory" />
              <Tab label="Stock History" />
              <Tab label="Timeline" />
            </Tabs>
            <CardContent>
              {tab === 0 && (
                <Table size="small">
                  <TableBody>
                    {[
                      ['Product Name', product.name],
                      ['SKU', product.sku],
                      ['Brand', product.brand || '—'],
                      ['Category', product.categoryName || '—'],
                      ['Supplier', product.supplierName || '—'],
                      ['Description', product.description || '—'],
                      ['Image Path', product.imageUrl || '—'],
                      ['Cost Price', `₹${Number(product.costPrice).toLocaleString('en-IN')}`],
                      ['Selling Price', `₹${Number(product.sellingPrice).toLocaleString('en-IN')}`],
                      ['Status', product.status],
                      ['Created', product.createdAt ? new Date(product.createdAt).toLocaleString() : '—'],
                      ['Last Updated', product.updatedAt ? new Date(product.updatedAt).toLocaleString() : '—'],
                    ].map(([label, val]) => (
                      <TableRow key={label} sx={{ '&:last-child td': { border: 0 } }}>
                        <TableCell sx={{ color: 'text.secondary', fontWeight: 600, width: '40%', py: 1.2 }}>{label}</TableCell>
                        <TableCell sx={{ fontWeight: 500 }}>{val}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}

              {tab === 1 && (
                <Grid container spacing={2}>
                  {[
                    { label: 'Current Stock', value: product.stockQuantity, color: isOutOfStock ? '#f43f5e' : isLowStock ? '#f59e0b' : '#10b981' },
                    { label: 'Reorder Level', value: product.reorderLevel, color: '#6366f1' },
                    { label: 'Damaged', value: product.damagedQuantity, color: '#f43f5e' },
                    { label: 'Reserved', value: product.reservedQuantity, color: '#f59e0b' },
                  ].map((item) => (
                    <Grid item xs={6} key={item.label}>
                      <Card variant="outlined" sx={{ textAlign: 'center', p: 2 }}>
                        <Typography variant="h4" fontWeight={800} sx={{ color: item.color }}>{item.value}</Typography>
                        <Typography variant="body2" color="text.secondary">{item.label}</Typography>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}

              {tab === 2 && (
                <Box sx={{ maxHeight: 380, overflow: 'auto' }}>
                  {history.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>No stock history</Typography>
                  ) : history.map((m) => (
                    <Box key={m.id} sx={{
                      display: 'flex', gap: 2, alignItems: 'flex-start', py: 1.5,
                      borderBottom: '1px solid', borderColor: 'divider',
                    }}>
                      <Chip
                        label={m.movementType.replace('_', ' ')} size="small"
                        color={m.movementType === 'STOCK_IN' ? 'success' : m.movementType === 'STOCK_OUT' ? 'error' : 'warning'}
                      />
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="body2" fontWeight={700}>
                          {m.movementType === 'STOCK_IN' ? '+' : m.movementType === 'ADJUSTMENT' ? '=' : '-'}{m.quantity} units
                        </Typography>
                        <Typography variant="caption" color="text.secondary">{m.remarks || 'No remarks'}</Typography>
                      </Box>
                      <Typography variant="caption" color="text.disabled">
                        {new Date(m.createdAt).toLocaleDateString()}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              )}

              {tab === 3 && (
                <Box sx={{ maxHeight: 380, overflow: 'auto' }}>
                  {timeline.length === 0 ? (
                    <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>No timeline events</Typography>
                  ) : timeline.map((t, idx) => (
                    <Box key={t.id} sx={{ display: 'flex', gap: 2, mb: 2, position: 'relative' }}>
                      {idx < timeline.length - 1 && (
                        <Box sx={{ position: 'absolute', left: 15, top: 32, width: 2, height: '100%', bgcolor: 'divider' }} />
                      )}
                      <Box sx={{
                        width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                        bgcolor: 'primary.main', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        zIndex: 1,
                      }}>
                        <Timeline sx={{ fontSize: 16, color: '#fff' }} />
                      </Box>
                      <Box>
                        <Typography variant="body2" fontWeight={700}>{t.eventType.replace(/_/g, ' ')}</Typography>
                        <Typography variant="caption" color="text.secondary">{t.description}</Typography>
                        <Typography variant="caption" color="text.disabled" sx={{ display: 'block' }}>
                          by {t.createdByName} • {new Date(t.createdAt).toLocaleString()}
                        </Typography>
                      </Box>
                    </Box>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
