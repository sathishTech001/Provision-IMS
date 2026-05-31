import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  Box, Grid, Card, CardContent, Typography, Button, Dialog,
  DialogTitle, DialogContent, DialogActions, TextField, Divider,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  IconButton, Chip, CircularProgress,
} from '@mui/material'
import { Add, Edit, Delete, Category as CategoryIcon } from '@mui/icons-material'
import { fetchCategories, createCategory, updateCategory, deleteCategory } from '../../features/categorySlice'
import { fetchSuppliers, createSupplier, updateSupplier, deleteSupplier } from '../../features/supplierSlice'
import { selectCurrentUser } from '../../features/authSlice'
import toast from 'react-hot-toast'

function CategorySection() {
  const dispatch = useDispatch()
  const user = useSelector(selectCurrentUser)
  const { items, loading } = useSelector((s) => s.categories)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', description: '' })
  const canEdit = user?.role === 'ADMIN' || user?.role === 'MANAGER'

  useEffect(() => { dispatch(fetchCategories()) }, [dispatch])

  const handleSave = async () => {
    try {
      if (editing) {
        await dispatch(updateCategory({ id: editing.id, data: form })).unwrap()
        toast.success('Category updated!')
      } else {
        await dispatch(createCategory(form)).unwrap()
        toast.success('Category created!')
      }
      setOpen(false); setEditing(null); setForm({ name: '', description: '' })
    } catch (e) { toast.error(e || 'Failed') }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return
    await dispatch(deleteCategory(id))
    toast.success('Category deleted')
  }

  const openEdit = (cat) => { setEditing(cat); setForm({ name: cat.name, description: cat.description || '' }); setOpen(true) }

  return (
    <Card>
      <CardContent sx={{ p: 0 }}>
        <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <CategoryIcon color="primary" />
            <Typography variant="h6" fontWeight={700}>Categories</Typography>
            <Chip label={items.length} size="small" color="primary" />
          </Box>
          {canEdit && (
            <Button variant="contained" size="small" startIcon={<Add />}
              onClick={() => { setEditing(null); setForm({ name: '', description: '' }); setOpen(true) }}
              sx={{ background: 'linear-gradient(135deg,#6366f1,#4f46e5)' }}>
              Add Category
            </Button>
          )}
        </Box>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                {['Name', 'Description', 'Products', 'Actions'].map((h) => (
                  <TableCell key={h} sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.73rem' }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {items.map((cat) => (
                <TableRow key={cat.id} sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                  <TableCell sx={{ fontWeight: 600 }}>{cat.name}</TableCell>
                  <TableCell sx={{ color: 'text.secondary', maxWidth: 200 }}>{cat.description || '—'}</TableCell>
                  <TableCell><Chip label={cat.productCount} size="small" /></TableCell>
                  <TableCell>
                    {canEdit && (
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <IconButton size="small" onClick={() => openEdit(cat)} color="primary"><Edit fontSize="small" /></IconButton>
                        {user?.role === 'ADMIN' && (
                          <IconButton size="small" onClick={() => handleDelete(cat.id)} color="error"><Delete fontSize="small" /></IconButton>
                        )}
                      </Box>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle fontWeight={700}>{editing ? 'Edit Category' : 'Add Category'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}><TextField fullWidth label="Category Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Grid>
            <Grid item xs={12}><TextField fullWidth multiline rows={2} label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, gap: 1 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} disabled={!form.name}
            sx={{ background: 'linear-gradient(135deg,#6366f1,#4f46e5)' }}>Save</Button>
        </DialogActions>
      </Dialog>
    </Card>
  )
}

function SupplierSection() {
  const dispatch = useDispatch()
  const user = useSelector(selectCurrentUser)
  const { items, loading } = useSelector((s) => s.suppliers)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ supplierName: '', contactPerson: '', phone: '', email: '', address: '' })
  const canEdit = user?.role === 'ADMIN' || user?.role === 'MANAGER'
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  useEffect(() => { dispatch(fetchSuppliers()) }, [dispatch])

  const handleSave = async () => {
    try {
      if (editing) { await dispatch(updateSupplier({ id: editing.id, data: form })).unwrap(); toast.success('Supplier updated!') }
      else { await dispatch(createSupplier(form)).unwrap(); toast.success('Supplier created!') }
      setOpen(false); setEditing(null); setForm({ supplierName: '', contactPerson: '', phone: '', email: '', address: '' })
    } catch (e) { toast.error(e || 'Failed') }
  }

  const openEdit = (s) => {
    setEditing(s)
    setForm({ supplierName: s.supplierName, contactPerson: s.contactPerson || '', phone: s.phone || '', email: s.email || '', address: s.address || '' })
    setOpen(true)
  }

  return (
    <Card>
      <CardContent sx={{ p: 0 }}>
        <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography variant="h6" fontWeight={700}>Suppliers <Chip label={items.length} size="small" sx={{ ml: 1 }} /></Typography>
          {canEdit && (
            <Button variant="contained" size="small" startIcon={<Add />}
              onClick={() => { setEditing(null); setForm({ supplierName: '', contactPerson: '', phone: '', email: '', address: '' }); setOpen(true) }}
              sx={{ background: 'linear-gradient(135deg,#06b6d4,#0891b2)' }}>
              Add Supplier
            </Button>
          )}
        </Box>
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow>
                {['Supplier Name', 'Contact Person', 'Phone', 'Email', 'Actions'].map((h) => (
                  <TableCell key={h} sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.73rem' }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {items.map((s) => (
                <TableRow key={s.id} sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                  <TableCell sx={{ fontWeight: 600 }}>{s.supplierName}</TableCell>
                  <TableCell>{s.contactPerson || '—'}</TableCell>
                  <TableCell>{s.phone || '—'}</TableCell>
                  <TableCell>{s.email || '—'}</TableCell>
                  <TableCell>
                    {canEdit && (
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        <IconButton size="small" onClick={() => openEdit(s)} color="primary"><Edit fontSize="small" /></IconButton>
                        {user?.role === 'ADMIN' && (
                          <IconButton size="small" onClick={async () => { if (window.confirm('Delete?')) { await dispatch(deleteSupplier(s.id)); toast.success('Deleted') } }} color="error"><Delete fontSize="small" /></IconButton>
                        )}
                      </Box>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </CardContent>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle fontWeight={700}>{editing ? 'Edit Supplier' : 'Add Supplier'}</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}><TextField fullWidth required label="Supplier Name" value={form.supplierName} onChange={set('supplierName')} /></Grid>
            <Grid item xs={6}><TextField fullWidth label="Contact Person" value={form.contactPerson} onChange={set('contactPerson')} /></Grid>
            <Grid item xs={6}><TextField fullWidth label="Phone" value={form.phone} onChange={set('phone')} /></Grid>
            <Grid item xs={12}><TextField fullWidth label="Email" value={form.email} onChange={set('email')} /></Grid>
            <Grid item xs={12}><TextField fullWidth multiline rows={2} label="Address" value={form.address} onChange={set('address')} /></Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, gap: 1 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} disabled={!form.supplierName}
            sx={{ background: 'linear-gradient(135deg,#06b6d4,#0891b2)' }}>Save</Button>
        </DialogActions>
      </Dialog>
    </Card>
  )
}

export default function CategoriesPage() {
  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" fontWeight={800}>Categories & Suppliers</Typography>
        <Typography variant="body2" color="text.secondary">Manage product classifications and vendor relationships</Typography>
      </Box>
      <Grid container spacing={3}>
        <Grid item xs={12}><CategorySection /></Grid>
        <Grid item xs={12}><SupplierSection /></Grid>
      </Grid>
    </Box>
  )
}
