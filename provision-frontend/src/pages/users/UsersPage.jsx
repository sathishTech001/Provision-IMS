import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  Box, Card, CardContent, Typography, Button, Chip, Avatar,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  FormControl, InputLabel, Select, MenuItem, Grid, IconButton,
  Switch, Tooltip, Divider,
} from '@mui/material'
import { Add, PersonAdd, AdminPanelSettings } from '@mui/icons-material'
import { getUsersApi, toggleUserStatusApi } from '../../api'
import { registerApi } from '../../api'
import toast from 'react-hot-toast'

const ROLE_COLORS = { ADMIN: 'error', MANAGER: 'primary', STAFF: 'success' }
const ROLE_ICONS = { ADMIN: '👑', MANAGER: '🏢', STAFF: '👤' }

export default function UsersPage() {
  const [users, setUsers] = useState([])
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'STAFF' })
  const [saving, setSaving] = useState(false)

  const loadUsers = async () => {
    try { const r = await getUsersApi(); setUsers(r.data) }
    catch { toast.error('Failed to load users') }
  }

  useEffect(() => { loadUsers() }, [])

  const handleCreate = async () => {
    setSaving(true)
    try {
      await registerApi(form)
      toast.success('User created successfully!')
      setOpen(false); setForm({ name: '', email: '', password: '', role: 'STAFF' })
      loadUsers()
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to create user')
    } finally { setSaving(false) }
  }

  const handleToggle = async (id) => {
    try {
      await toggleUserStatusApi(id)
      loadUsers()
      toast.success('User status updated')
    } catch { toast.error('Failed') }
  }

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" fontWeight={800}>User Management</Typography>
          <Typography variant="body2" color="text.secondary">Manage system users and permissions</Typography>
        </Box>
        <Button variant="contained" startIcon={<PersonAdd />} onClick={() => setOpen(true)}
          sx={{ background: 'linear-gradient(135deg,#6366f1,#4f46e5)', boxShadow: '0 4px 14px rgba(99,102,241,0.4)' }}>
          Add User
        </Button>
      </Box>

      {/* Role Summary */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {['ADMIN', 'MANAGER', 'STAFF'].map((role) => {
          const count = users.filter((u) => u.role === role).length
          return (
            <Grid item xs={12} sm={4} key={role}>
              <Card>
                <CardContent sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box sx={{ fontSize: '2rem' }}>{ROLE_ICONS[role]}</Box>
                  <Box>
                    <Typography variant="h5" fontWeight={800}>{count}</Typography>
                    <Chip label={role} color={ROLE_COLORS[role]} size="small" />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          )
        })}
      </Grid>

      <Card>
        <CardContent sx={{ p: 0 }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  {['User', 'Email', 'Role', 'Status', 'Joined', 'Actions'].map((h) => (
                    <TableCell key={h} sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '0.73rem' }}>{h}</TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id} sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar sx={{ width: 34, height: 34, bgcolor: 'primary.main', fontSize: '0.85rem', fontWeight: 700 }}>
                          {u.name?.[0]?.toUpperCase()}
                        </Avatar>
                        <Typography variant="body2" fontWeight={600}>{u.name}</Typography>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ color: 'text.secondary' }}>{u.email}</TableCell>
                    <TableCell>
                      <Chip label={`${ROLE_ICONS[u.role]} ${u.role}`} color={ROLE_COLORS[u.role]} size="small" variant="outlined" sx={{ fontWeight: 700 }} />
                    </TableCell>
                    <TableCell>
                      <Chip label={u.isActive ? 'Active' : 'Inactive'} size="small" color={u.isActive ? 'success' : 'error'} />
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption" color="text.secondary">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Tooltip title={u.isActive ? 'Deactivate User' : 'Activate User'}>
                        <Switch checked={u.isActive} onChange={() => handleToggle(u.id)} size="small" />
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3 } }}>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <AdminPanelSettings color="primary" />
          <Typography fontWeight={700}>Create New User</Typography>
        </DialogTitle>
        <Divider />
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0.5 }}>
            <Grid item xs={12}><TextField fullWidth required label="Full Name" value={form.name} onChange={set('name')} /></Grid>
            <Grid item xs={12}><TextField fullWidth required label="Email Address" type="email" value={form.email} onChange={set('email')} /></Grid>
            <Grid item xs={12}><TextField fullWidth required label="Password" type="password" value={form.password} onChange={set('password')} helperText="Minimum 8 characters" /></Grid>
            <Grid item xs={12}>
              <FormControl fullWidth required>
                <InputLabel>Role</InputLabel>
                <Select value={form.role} label="Role" onChange={set('role')}>
                  <MenuItem value="ADMIN">👑 Admin — Full access</MenuItem>
                  <MenuItem value="MANAGER">🏢 Manager — Products & Inventory</MenuItem>
                  <MenuItem value="STAFF">👤 Staff — View & stock updates only</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, gap: 1 }}>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate} disabled={saving || !form.name || !form.email || !form.password}
            sx={{ background: 'linear-gradient(135deg,#6366f1,#4f46e5)' }}>
            {saving ? 'Creating...' : 'Create User'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
