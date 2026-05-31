import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import {
  Box, Grid, TextField, InputAdornment, MenuItem, Select,
  FormControl, InputLabel, Button, Pagination, Typography,
  ToggleButtonGroup, ToggleButton, Skeleton, Card, CardContent,
  Chip,
} from '@mui/material'
import { Search, Add, GridView, ViewList, FilterList } from '@mui/icons-material'
import { fetchProducts } from '../../features/productSlice'
import { fetchCategories } from '../../features/categorySlice'
import ProductCard from '../../components/products/ProductCard'
import { selectCurrentUser } from '../../features/authSlice'

export default function ProductListPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const user = useSelector(selectCurrentUser)
  const { items, loading, totalPages, totalElements } = useSelector((s) => s.products)
  const { items: categories } = useSelector((s) => s.categories)
  const canCreate = user?.role === 'ADMIN' || user?.role === 'MANAGER'

  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [status, setStatus] = useState('')
  const [sortBy, setSortBy] = useState('updatedAt')
  const [page, setPage] = useState(0)
  const [view, setView] = useState('grid')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  useEffect(() => {
    dispatch(fetchCategories())
  }, [dispatch])

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 400)
    return () => clearTimeout(timer)
  }, [search])

  useEffect(() => {
    dispatch(fetchProducts({
      search: debouncedSearch || undefined,
      categoryId: categoryId || undefined,
      status: status || undefined,
      sortBy, page, size: 12,
    }))
  }, [dispatch, debouncedSearch, categoryId, status, sortBy, page])

  const handlePageChange = (_, val) => setPage(val - 1)

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800}>Products</Typography>
          <Typography variant="body2" color="text.secondary">{totalElements} products found</Typography>
        </Box>
        {canCreate && (
          <Button
            variant="contained" startIcon={<Add />}
            onClick={() => navigate('/products/add')}
            sx={{ background: 'linear-gradient(135deg,#6366f1,#4f46e5)', boxShadow: '0 4px 14px rgba(99,102,241,0.4)' }}
          >
            Add Product
          </Button>
        )}
      </Box>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 2 }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth size="small" placeholder="Search products or SKU..."
                value={search} onChange={(e) => { setSearch(e.target.value); setPage(0) }}
                InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ color: 'text.secondary' }} /></InputAdornment> }}
              />
            </Grid>
            <Grid item xs={6} sm={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Category</InputLabel>
                <Select value={categoryId} label="Category" onChange={(e) => { setCategoryId(e.target.value); setPage(0) }}>
                  <MenuItem value="">All</MenuItem>
                  {categories.map((c) => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} sm={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Status</InputLabel>
                <Select value={status} label="Status" onChange={(e) => { setStatus(e.target.value); setPage(0) }}>
                  <MenuItem value="">All</MenuItem>
                  <MenuItem value="ACTIVE">Active</MenuItem>
                  <MenuItem value="INACTIVE">Inactive</MenuItem>
                  <MenuItem value="DISCONTINUED">Discontinued</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} sm={2}>
              <FormControl fullWidth size="small">
                <InputLabel>Sort By</InputLabel>
                <Select value={sortBy} label="Sort By" onChange={(e) => setSortBy(e.target.value)}>
                  <MenuItem value="updatedAt">Last Updated</MenuItem>
                  <MenuItem value="name">Name</MenuItem>
                  <MenuItem value="sellingPrice">Price</MenuItem>
                  <MenuItem value="stockQuantity">Stock</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} sm={2} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <ToggleButtonGroup value={view} exclusive onChange={(_, v) => v && setView(v)} size="small">
                <ToggleButton value="grid"><GridView fontSize="small" /></ToggleButton>
                <ToggleButton value="list"><ViewList fontSize="small" /></ToggleButton>
              </ToggleButtonGroup>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Product Grid / Skeleton */}
      <Grid container spacing={2.5}>
        {loading
          ? [...Array(12)].map((_, i) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={i}>
              <Card><CardContent>
                <Skeleton variant="rectangular" height={160} sx={{ borderRadius: 2, mb: 1.5 }} />
                <Skeleton height={24} sx={{ mb: 0.5 }} /><Skeleton height={16} width="60%" />
              </CardContent></Card>
            </Grid>
          ))
          : items.length === 0 ? (
            <Grid item xs={12}>
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <Typography variant="h6" color="text.secondary">No products found</Typography>
                <Typography variant="body2" color="text.disabled">Try adjusting your search or filters</Typography>
              </Box>
            </Grid>
          ) : items.map((p) => (
            <Grid item xs={12} sm={view === 'list' ? 12 : 6} md={view === 'list' ? 12 : 4} lg={view === 'list' ? 12 : 3} key={p.id}>
              <ProductCard product={p} />
            </Grid>
          ))
        }
      </Grid>

      {/* Pagination */}
      {totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination
            count={totalPages} page={page + 1} onChange={handlePageChange}
            color="primary" shape="rounded"
          />
        </Box>
      )}
    </Box>
  )
}
