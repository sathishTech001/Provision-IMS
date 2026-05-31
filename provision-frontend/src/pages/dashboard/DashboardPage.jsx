import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import {
  Grid, Card, CardContent, Typography, Box, Skeleton, Chip,
  LinearProgress, Divider,
} from '@mui/material'
import {
  Inventory, Warning, Cancel, Category, TrendingUp,
  ArrowUpward, ArrowDownward,
} from '@mui/icons-material'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell, ResponsiveContainer,
} from 'recharts'
import { fetchDashboardStats } from '../../features/dashboardSlice'
import { fetchProducts } from '../../features/productSlice'
import ProductCard from '../../components/products/ProductCard'

const STAT_CARDS = [
  { key: 'totalProducts', label: 'Total Products', icon: Inventory, color: '#6366f1', gradient: 'linear-gradient(135deg,#6366f1,#4f46e5)' },
  { key: 'lowStockProducts', label: 'Low Stock', icon: Warning, color: '#f59e0b', gradient: 'linear-gradient(135deg,#f59e0b,#d97706)' },
  { key: 'outOfStockProducts', label: 'Out of Stock', icon: Cancel, color: '#f43f5e', gradient: 'linear-gradient(135deg,#f43f5e,#e11d48)' },
  { key: 'totalCategories', label: 'Categories', icon: Category, color: '#10b981', gradient: 'linear-gradient(135deg,#10b981,#059669)' },
]

const PIE_COLORS = ['#6366f1', '#06b6d4', '#f59e0b', '#10b981', '#f43f5e', '#8b5cf6']

export default function DashboardPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { stats, loading: statsLoading } = useSelector((s) => s.dashboard)
  const { items: products, loading: productsLoading } = useSelector((s) => s.products)

  useEffect(() => {
    dispatch(fetchDashboardStats())
    dispatch(fetchProducts({ page: 0, size: 8 }))
  }, [dispatch])

  const formatCurrency = (v) =>
    v != null ? `₹${Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2 })}` : '₹0'

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={800} gutterBottom>Dashboard</Typography>
        <Typography variant="body2" color="text.secondary">
          Welcome to RS Provision IMS — your inventory at a glance.
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {STAT_CARDS.map((card) => {
          const Icon = card.icon
          const value = stats?.[card.key] ?? 0
          return (
            <Grid item xs={12} sm={6} lg={3} key={card.key}>
              <Card sx={{ overflow: 'hidden', position: 'relative' }}>
                <Box sx={{
                  position: 'absolute', top: 0, right: 0,
                  width: 80, height: 80, borderRadius: '0 0 0 80px',
                  background: card.gradient, opacity: 0.15,
                }} />
                <CardContent sx={{ p: 2.5 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box>
                      <Typography variant="body2" color="text.secondary" fontWeight={500} sx={{ mb: 1 }}>
                        {card.label}
                      </Typography>
                      {statsLoading ? (
                        <Skeleton width={60} height={40} />
                      ) : (
                        <Typography variant="h3" fontWeight={800} sx={{ color: card.color }}>
                          {value}
                        </Typography>
                      )}
                    </Box>
                    <Box sx={{
                      width: 48, height: 48, borderRadius: 2,
                      background: card.gradient,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      boxShadow: `0 4px 14px ${card.color}44`,
                    }}>
                      <Icon sx={{ color: '#fff', fontSize: 24 }} />
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          )
        })}

        {/* Inventory Value card - full width on sm */}
        <Grid item xs={12} sm={6}>
          <Card sx={{ background: 'linear-gradient(135deg,#6366f1 0%,#06b6d4 100%)', color: '#fff' }}>
            <CardContent sx={{ p: 2.5 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <TrendingUp sx={{ fontSize: 36 }} />
                <Box>
                  <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.75)' }}>Total Inventory Value</Typography>
                  {statsLoading ? (
                    <Skeleton width={140} height={36} sx={{ bgcolor: 'rgba(255,255,255,0.2)' }} />
                  ) : (
                    <Typography variant="h4" fontWeight={800}>
                      {formatCurrency(stats?.totalInventoryValue)}
                    </Typography>
                  )}
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts Row */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {/* Monthly Stock Movement Bar Chart */}
        <Grid item xs={12} lg={8}>
          <Card>
            <CardContent sx={{ p: 2.5 }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>Monthly Stock Movement</Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>{new Date().getFullYear()}</Typography>
              {statsLoading ? (
                <Skeleton variant="rectangular" height={250} sx={{ borderRadius: 2 }} />
              ) : (
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={stats?.monthlyMovements || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                    <XAxis dataKey="monthName" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#1a1a2e', border: '1px solid rgba(99,102,241,0.3)',
                        borderRadius: 8, color: '#f1f5f9',
                      }}
                    />
                    <Legend />
                    <Bar dataKey="stockIn" name="Stock In" fill="#6366f1" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="stockOut" name="Stock Out" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Category Distribution Pie Chart */}
        <Grid item xs={12} lg={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 2.5, height: '100%' }}>
              <Typography variant="h6" fontWeight={700} gutterBottom>Category Distribution</Typography>
              {statsLoading ? (
                <Skeleton variant="circular" width={200} height={200} sx={{ mx: 'auto', mt: 2 }} />
              ) : (
                <>
                  <ResponsiveContainer width="100%" height={200}>
                    <PieChart>
                      <Pie
                        data={stats?.categoryDistribution || []}
                        cx="50%" cy="50%" innerRadius={55} outerRadius={80}
                        dataKey="count" nameKey="category"
                        paddingAngle={3}
                      >
                        {(stats?.categoryDistribution || []).map((_, idx) => (
                          <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{ backgroundColor: '#1a1a2e', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 8, color: '#f1f5f9' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <Box sx={{ mt: 1 }}>
                    {(stats?.categoryDistribution || []).map((c, idx) => (
                      <Box key={c.category} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: PIE_COLORS[idx % PIE_COLORS.length], flexShrink: 0 }} />
                        <Typography variant="caption" color="text.secondary" sx={{ flex: 1 }}>{c.category}</Typography>
                        <Typography variant="caption" fontWeight={700}>{c.count}</Typography>
                      </Box>
                    ))}
                  </Box>
                </>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recent Products */}
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6" fontWeight={700}>Recent Products</Typography>
        <Typography
          variant="body2" color="primary" sx={{ cursor: 'pointer', fontWeight: 600 }}
          onClick={() => navigate('/products')}
        >
          View All →
        </Typography>
      </Box>
      <Grid container spacing={2}>
        {productsLoading
          ? [...Array(4)].map((_, i) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={i}>
              <Card><CardContent>
                <Skeleton variant="rectangular" height={160} sx={{ borderRadius: 2, mb: 1.5 }} />
                <Skeleton height={24} sx={{ mb: 0.5 }} />
                <Skeleton height={16} width="60%" sx={{ mb: 0.5 }} />
                <Skeleton height={16} width="40%" />
              </CardContent></Card>
            </Grid>
          ))
          : products.slice(0, 8).map((p) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={p.id}>
              <ProductCard product={p} />
            </Grid>
          ))
        }
      </Grid>
    </Box>
  )
}
