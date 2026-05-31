import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  Box, Card, CardContent, Typography, Chip, TextField, InputAdornment,
  FormControl, InputLabel, Select, MenuItem, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Pagination, Skeleton,
} from '@mui/material'
import { Search, History } from '@mui/icons-material'
import { fetchMovements } from '../../features/stockSlice'

const TYPE_COLORS = {
  STOCK_IN: 'success', STOCK_OUT: 'error', ADJUSTMENT: 'warning', DAMAGED: 'error',
}

export default function StockHistoryPage() {
  const dispatch = useDispatch()
  const { movements, loading, totalPages } = useSelector((s) => s.stock)
  const [type, setType] = useState('')
  const [page, setPage] = useState(0)

  useEffect(() => {
    dispatch(fetchMovements({ type: type || undefined, page, size: 20 }))
  }, [dispatch, type, page])

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={800}>Stock History</Typography>
        <Typography variant="body2" color="text.secondary">Complete inventory movement log</Typography>
      </Box>

      <Card sx={{ mb: 2 }}>
        <CardContent sx={{ p: 2, display: 'flex', gap: 2 }}>
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>Movement Type</InputLabel>
            <Select value={type} label="Movement Type" onChange={(e) => { setType(e.target.value); setPage(0) }}>
              <MenuItem value="">All Types</MenuItem>
              <MenuItem value="STOCK_IN">Stock In</MenuItem>
              <MenuItem value="STOCK_OUT">Stock Out</MenuItem>
              <MenuItem value="ADJUSTMENT">Adjustment</MenuItem>
              <MenuItem value="DAMAGED">Damaged</MenuItem>
            </Select>
          </FormControl>
        </CardContent>
      </Card>

      <Card>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                {['Product', 'SKU', 'Type', 'Quantity', 'Reference', 'Remarks', 'By', 'Date'].map((h) => (
                  <TableCell key={h} sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.75rem' }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? [...Array(8)].map((_, i) => (
                <TableRow key={i}>
                  {[...Array(8)].map((_, j) => (
                    <TableCell key={j}><Skeleton height={20} /></TableCell>
                  ))}
                </TableRow>
              )) : movements.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
                    No stock movements found
                  </TableCell>
                </TableRow>
              ) : movements.map((m) => (
                <TableRow key={m.id} sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                  <TableCell sx={{ fontWeight: 600 }}>{m.productName}</TableCell>
                  <TableCell>
                    <Typography variant="caption" sx={{ fontFamily: 'monospace', bgcolor: 'action.selected', px: 0.8, py: 0.3, borderRadius: 1 }}>
                      {m.productSku}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Chip label={m.movementType.replace('_', ' ')} size="small" color={TYPE_COLORS[m.movementType]} />
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700,
                    color: m.movementType === 'STOCK_IN' ? 'success.main' : m.movementType === 'STOCK_OUT' ? 'error.main' : 'warning.main'
                  }}>
                    {m.movementType === 'STOCK_IN' ? '+' : m.movementType === 'ADJUSTMENT' ? '=' : '-'}{m.quantity}
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption" color="text.secondary">{m.referenceNo || '—'}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption" color="text.secondary"
                      sx={{ maxWidth: 160, display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {m.remarks || '—'}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption">{m.createdByName}</Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="caption" color="text.secondary">
                      {new Date(m.createdAt).toLocaleString()}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
          <Pagination count={totalPages} page={page + 1} onChange={(_, v) => setPage(v - 1)} color="primary" shape="rounded" />
        </Box>
      )}
    </Box>
  )
}
