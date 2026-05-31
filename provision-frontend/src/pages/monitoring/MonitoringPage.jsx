import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import {
  Box, Grid, Card, CardContent, Typography, Chip, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Skeleton, Alert,
} from '@mui/material'
import { Warning, Cancel, NotificationsActive, ArrowForward } from '@mui/icons-material'
import { fetchLowStock, fetchOutOfStock } from '../../features/productSlice'

export default function MonitoringPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { lowStock, outOfStock, loading } = useSelector((s) => s.products)

  useEffect(() => {
    dispatch(fetchLowStock())
    dispatch(fetchOutOfStock())
  }, [dispatch])

  const ProductTable = ({ products, emptyMsg }) => (
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow>
            {['Product', 'SKU', 'Category', 'Stock', 'Reorder At', 'Price', 'Action'].map((h) => (
              <TableCell key={h} sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.73rem' }}>{h}</TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {loading ? [...Array(4)].map((_, i) => (
            <TableRow key={i}>{[...Array(7)].map((_, j) => <TableCell key={j}><Skeleton height={20} /></TableCell>)}</TableRow>
          )) : products.length === 0 ? (
            <TableRow><TableCell colSpan={7} sx={{ textAlign: 'center', py: 3, color: 'text.secondary' }}>{emptyMsg}</TableCell></TableRow>
          ) : products.map((p) => (
            <TableRow key={p.id} sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
              <TableCell sx={{ fontWeight: 600 }}>{p.name}</TableCell>
              <TableCell><Typography variant="caption" sx={{ fontFamily: 'monospace', bgcolor: 'action.selected', px: 0.8, py: 0.3, borderRadius: 1 }}>{p.sku}</Typography></TableCell>
              <TableCell>{p.categoryName || '—'}</TableCell>
              <TableCell>
                <Typography variant="body2" fontWeight={800}
                  sx={{ color: p.stockQuantity === 0 ? 'error.main' : 'warning.main' }}>
                  {p.stockQuantity}
                </Typography>
              </TableCell>
              <TableCell>{p.reorderLevel}</TableCell>
              <TableCell>₹{Number(p.sellingPrice).toLocaleString('en-IN')}</TableCell>
              <TableCell>
                <Button size="small" variant="outlined" onClick={() => navigate(`/inventory/stock-in`)}>
                  Restock
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={800}>Monitoring & Alerts</Typography>
        <Typography variant="body2" color="text.secondary">Track inventory health and respond to alerts</Typography>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg,#f59e0b,#d97706)', color: '#fff' }}>
            <CardContent sx={{ p: 2.5, display: 'flex', gap: 2, alignItems: 'center' }}>
              <Warning sx={{ fontSize: 40 }} />
              <Box>
                <Typography variant="h3" fontWeight={800}>{lowStock.length}</Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>Low Stock Items</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg,#f43f5e,#e11d48)', color: '#fff' }}>
            <CardContent sx={{ p: 2.5, display: 'flex', gap: 2, alignItems: 'center' }}>
              <Cancel sx={{ fontSize: 40 }} />
              <Box>
                <Typography variant="h3" fontWeight={800}>{outOfStock.length}</Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>Out of Stock Items</Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={12} md={6}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <NotificationsActive color="primary" />
                <Typography variant="h6" fontWeight={700}>Quick Actions</Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                <Button variant="contained" color="success" size="small" endIcon={<ArrowForward />} onClick={() => navigate('/inventory/stock-in')}>
                  Record Stock In
                </Button>
                <Button variant="contained" color="error" size="small" endIcon={<ArrowForward />} onClick={() => navigate('/inventory/stock-out')}>
                  Record Stock Out
                </Button>
                <Button variant="outlined" size="small" endIcon={<ArrowForward />} onClick={() => navigate('/inventory/history')}>
                  View Full History
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Low Stock Table */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 0 }}>
          <Box sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Warning sx={{ color: 'warning.main' }} />
            <Typography variant="h6" fontWeight={700}>Low Stock Products</Typography>
            <Chip label={lowStock.length} color="warning" size="small" sx={{ fontWeight: 700 }} />
          </Box>
          {lowStock.length > 0 && (
            <Alert severity="warning" sx={{ mx: 2, mt: 2, borderRadius: 2 }}>
              {lowStock.length} product(s) are running low. Consider restocking soon.
            </Alert>
          )}
          <Box sx={{ px: 2, pb: 2, mt: lowStock.length > 0 ? 1 : 0 }}>
            <ProductTable products={lowStock} emptyMsg="✓ No low stock items — Great job!" />
          </Box>
        </CardContent>
      </Card>

      {/* Out of Stock Table */}
      <Card>
        <CardContent sx={{ p: 0 }}>
          <Box sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 1.5, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Cancel sx={{ color: 'error.main' }} />
            <Typography variant="h6" fontWeight={700}>Out of Stock Products</Typography>
            <Chip label={outOfStock.length} color="error" size="small" sx={{ fontWeight: 700 }} />
          </Box>
          {outOfStock.length > 0 && (
            <Alert severity="error" sx={{ mx: 2, mt: 2, borderRadius: 2 }}>
              {outOfStock.length} product(s) are completely out of stock. Immediate restocking required!
            </Alert>
          )}
          <Box sx={{ px: 2, pb: 2, mt: outOfStock.length > 0 ? 1 : 0 }}>
            <ProductTable products={outOfStock} emptyMsg="✓ All products are in stock!" />
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}
