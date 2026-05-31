import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import {
  Box, Grid, Card, CardContent, Typography, Button, Chip,
  Table, TableBody, TableCell, TableHead, TableRow, TableContainer,
  Divider, Alert,
} from '@mui/material'
import {
  Assessment, FileDownload, Inventory, SwapHoriz, TrendingUp,
} from '@mui/icons-material'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, LineChart, Line, ResponsiveContainer,
} from 'recharts'
import { fetchDashboardStats } from '../../features/dashboardSlice'
import { useDispatch } from 'react-redux'
import { fetchProducts } from '../../features/productSlice'
import api from '../../api/axiosInstance'
import toast from 'react-hot-toast'

export default function ReportsPage() {
  const dispatch = useDispatch()
  const { stats } = useSelector((s) => s.dashboard)
  const { items: products } = useSelector((s) => s.products)

  useEffect(() => {
    dispatch(fetchDashboardStats())
    dispatch(fetchProducts({ page: 0, size: 100, sortBy: 'stockQuantity', sortDir: 'desc' }))
  }, [dispatch])

  const topProducts = [...products].sort((a, b) => b.stockQuantity * b.sellingPrice - a.stockQuantity * a.sellingPrice).slice(0, 10)

  const valueData = products.slice(0, 12).map((p) => ({
    name: p.name.substring(0, 12) + (p.name.length > 12 ? '…' : ''),
    value: parseFloat((p.stockQuantity * p.sellingPrice).toFixed(0)),
  }))

  const handleExport = (type) => {
    toast.success(`Exporting ${type} report... (Backend endpoint: /api/reports/export/${type})`)
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800}>Reports & Analytics</Typography>
          <Typography variant="body2" color="text.secondary">Business insights and data exports</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button variant="outlined" startIcon={<FileDownload />} onClick={() => handleExport('excel')} size="small">
            Export Excel
          </Button>
          <Button variant="outlined" startIcon={<FileDownload />} onClick={() => handleExport('pdf')} size="small">
            Export PDF
          </Button>
        </Box>
      </Box>

      {/* Summary KPIs */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {[
          { label: 'Total Products', value: stats?.totalProducts ?? '—', icon: Inventory, color: '#6366f1' },
          { label: 'Total Categories', value: stats?.totalCategories ?? '—', icon: Assessment, color: '#06b6d4' },
          { label: 'Inventory Value', value: stats?.totalInventoryValue != null ? `₹${Number(stats.totalInventoryValue).toLocaleString('en-IN')}` : '—', icon: TrendingUp, color: '#10b981' },
          { label: 'Low Stock Alerts', value: stats?.lowStockProducts ?? '—', icon: SwapHoriz, color: '#f59e0b' },
        ].map((item) => {
          const Icon = item.icon
          return (
            <Grid item xs={12} sm={6} lg={3} key={item.label}>
              <Card>
                <CardContent sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box>
                    <Typography variant="body2" color="text.secondary" gutterBottom>{item.label}</Typography>
                    <Typography variant="h5" fontWeight={800} sx={{ color: item.color }}>{item.value}</Typography>
                  </Box>
                  <Box sx={{ width: 44, height: 44, borderRadius: 2, bgcolor: `${item.color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon sx={{ color: item.color }} />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          )
        })}
      </Grid>

      {/* Charts */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>Monthly Stock Movement ({new Date().getFullYear()})</Typography>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={stats?.monthlyMovements || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                  <XAxis dataKey="monthName" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 8, color: '#f1f5f9' }} />
                  <Legend />
                  <Bar dataKey="stockIn" name="Stock In" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="stockOut" name="Stock Out" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} lg={6}>
          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>Inventory Value by Product</Typography>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={valueData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={90} />
                  <Tooltip contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 8, color: '#f1f5f9' }}
                    formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Value']} />
                  <Bar dataKey="value" fill="#6366f1" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Top Products Table */}
      <Card>
        <CardContent sx={{ p: 0 }}>
          <Box sx={{ p: 2.5, borderBottom: '1px solid', borderColor: 'divider' }}>
            <Typography variant="h6" fontWeight={700}>Top Products by Inventory Value</Typography>
          </Box>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  {['#', 'Product', 'SKU', 'Category', 'Stock', 'Price', 'Total Value', 'Status'].map((h) => (
                    <TableCell key={h} sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.73rem' }}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {topProducts.map((p, idx) => {
                  const val = p.stockQuantity * p.sellingPrice
                  return (
                    <TableRow key={p.id} sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                      <TableCell>
                        <Box sx={{ width: 26, height: 26, borderRadius: '50%', bgcolor: idx < 3 ? 'primary.main' : 'action.selected',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.75rem', color: idx < 3 ? '#fff' : 'text.secondary' }}>
                          {idx + 1}
                        </Box>
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600 }}>{p.name}</TableCell>
                      <TableCell><Typography variant="caption" sx={{ fontFamily: 'monospace' }}>{p.sku}</Typography></TableCell>
                      <TableCell>{p.categoryName || '—'}</TableCell>
                      <TableCell>{p.stockQuantity}</TableCell>
                      <TableCell>₹{Number(p.sellingPrice).toLocaleString('en-IN')}</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: 'primary.main' }}>₹{val.toLocaleString('en-IN')}</TableCell>
                      <TableCell><Chip label={p.status} size="small" color={p.status === 'ACTIVE' ? 'success' : 'warning'} /></TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  )
}
