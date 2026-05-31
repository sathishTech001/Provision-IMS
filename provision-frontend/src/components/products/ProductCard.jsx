import { useNavigate } from 'react-router-dom'
import {
  Card, CardContent, CardMedia, Box, Typography, Chip, Tooltip, IconButton,
} from '@mui/material'
import { Inventory, Delete, Edit, ImageNotSupported } from '@mui/icons-material'
import { useDispatch, useSelector } from 'react-redux'
import { deleteProduct } from '../../features/productSlice'
import { selectCurrentUser } from '../../features/authSlice'
import toast from 'react-hot-toast'

const STATUS_COLORS = {
  ACTIVE: 'success',
  INACTIVE: 'warning',
  DISCONTINUED: 'error',
}

export default function ProductCard({ product }) {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const user = useSelector(selectCurrentUser)
  const canEdit = user?.role === 'ADMIN' || user?.role === 'MANAGER'

  const isLowStock = product.stockQuantity <= product.reorderLevel && product.stockQuantity > 0
  const isOutOfStock = product.stockQuantity === 0

  const handleDelete = async (e) => {
    e.stopPropagation()
    if (!window.confirm(`Delete "${product.name}"?`)) return
    await dispatch(deleteProduct(product.id))
    toast.success('Product deleted')
  }

  return (
    <Card
      onClick={() => navigate(`/products/${product.id}`)}
      sx={{
        cursor: 'pointer', height: '100%', display: 'flex', flexDirection: 'column',
        position: 'relative', overflow: 'hidden',
        '&:hover .card-actions': { opacity: 1 },
      }}
    >
      {/* Stock alert ribbon */}
      {(isLowStock || isOutOfStock) && (
        <Box sx={{
          position: 'absolute', top: 12, left: -20, zIndex: 2,
          bgcolor: isOutOfStock ? 'error.main' : 'warning.main',
          color: '#fff', fontSize: '0.65rem', fontWeight: 700,
          px: 3, py: 0.3, transform: 'rotate(-45deg)',
        }}>
          {isOutOfStock ? 'OUT' : 'LOW'}
        </Box>
      )}

      {/* Hover actions */}
      {canEdit && (
        <Box className="card-actions" sx={{
          position: 'absolute', top: 8, right: 8, zIndex: 2,
          display: 'flex', gap: 0.5, opacity: 0, transition: 'opacity 0.2s',
        }}>
          <IconButton
            size="small"
            onClick={(e) => { e.stopPropagation(); navigate(`/products/${product.id}/edit`) }}
            sx={{ bgcolor: 'rgba(99,102,241,0.9)', color: '#fff', '&:hover': { bgcolor: '#6366f1' }, width: 30, height: 30 }}
          >
            <Edit fontSize="small" />
          </IconButton>
          {user?.role === 'ADMIN' && (
            <IconButton size="small" onClick={handleDelete}
              sx={{ bgcolor: 'rgba(244,63,94,0.9)', color: '#fff', '&:hover': { bgcolor: '#f43f5e' }, width: 30, height: 30 }}
            >
              <Delete fontSize="small" />
            </IconButton>
          )}
        </Box>
      )}

      {/* Product Image */}
      <Box sx={{ height: 160, bgcolor: 'action.hover', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        {product.imageUrl ? (
          <CardMedia
            component="img"
            image={product.imageUrl}
            src={product.imageUrl}
            alt={product.name}
            sx={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s', '&:hover': { transform: 'scale(1.05)' } }}
          />
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: 'text.disabled' }}>
            <ImageNotSupported sx={{ fontSize: 40, mb: 0.5 }} />
            <Typography variant="caption">No Image</Typography>
          </Box>
        )}
      </Box>

      <CardContent sx={{ p: 2, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
          <Typography variant="subtitle2" fontWeight={700} sx={{ flex: 1, pr: 1, lineHeight: 1.3 }} noWrap>
            {product.name}
          </Typography>
          <Chip label={product.status} color={STATUS_COLORS[product.status] || 'default'} size="small" sx={{ fontSize: '0.6rem', height: 20 }} />
        </Box>

        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1, fontFamily: 'monospace', fontWeight: 600 }}>
          {product.sku}
        </Typography>

        {product.categoryName && (
          <Chip label={product.categoryName} size="small" variant="outlined" sx={{ mb: 1, fontSize: '0.65rem', height: 20, alignSelf: 'flex-start' }} />
        )}

        <Box sx={{ mt: 'auto' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <Inventory sx={{ fontSize: 14, color: isOutOfStock ? 'error.main' : isLowStock ? 'warning.main' : 'success.main' }} />
              <Typography variant="caption" fontWeight={700}
                sx={{ color: isOutOfStock ? 'error.main' : isLowStock ? 'warning.main' : 'success.main' }}>
                {product.stockQuantity} units
              </Typography>
            </Box>
            <Typography variant="subtitle2" fontWeight={800} color="primary">
              ₹{Number(product.sellingPrice).toLocaleString('en-IN')}
            </Typography>
          </Box>
          <Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.65rem' }}>
            Updated: {product.updatedAt ? new Date(product.updatedAt).toLocaleDateString() : 'N/A'}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  )
}
