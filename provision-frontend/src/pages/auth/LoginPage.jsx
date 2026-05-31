import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import {
  Box, Card, CardContent, TextField, Button, Typography,
  InputAdornment, IconButton, Alert, CircularProgress, Divider,
} from '@mui/material'
import { Visibility, VisibilityOff, Storefront, Lock, Email } from '@mui/icons-material'
import { setCredentials } from '../../features/authSlice'
import { loginApi } from '../../api'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await loginApi(form)
      dispatch(setCredentials(res.data))
      toast.success(`Welcome back, ${res.data.name}!`)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box sx={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0f0f1a 0%, #1e1b4b 50%, #0f172a 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', p: 2,
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Animated background orbs */}
      {[...Array(3)].map((_, i) => (
        <Box key={i} sx={{
          position: 'absolute',
          width: 300 + i * 100, height: 300 + i * 100,
          borderRadius: '50%',
          background: i === 0 ? 'rgba(99,102,241,0.15)' : i === 1 ? 'rgba(6,182,212,0.1)' : 'rgba(244,63,94,0.08)',
          top: i === 0 ? '-10%' : i === 1 ? '60%' : '20%',
          left: i === 0 ? '70%' : i === 1 ? '-10%' : '40%',
          filter: 'blur(60px)',
          animation: `float${i} ${6 + i * 2}s ease-in-out infinite`,
          '@keyframes float0': { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-20px)' } },
          '@keyframes float1': { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(20px)' } },
          '@keyframes float2': { '0%,100%': { transform: 'translateY(0) rotate(0deg)' }, '50%': { transform: 'translateY(-15px) rotate(5deg)' } },
        }} />
      ))}

      <Card sx={{
        width: '100%', maxWidth: 420,
        background: 'rgba(26,26,46,0.85)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(99,102,241,0.2)',
        boxShadow: '0 25px 60px rgba(0,0,0,0.5)',
        zIndex: 1,
      }}>
        <CardContent sx={{ p: 4 }}>
          {/* Logo */}
          <Box sx={{ textAlign: 'center', mb: 4 }}>
            <Box sx={{
              width: 64, height: 64, borderRadius: 3, mx: 'auto', mb: 2,
              background: 'linear-gradient(135deg, #6366f1, #06b6d4)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 8px 24px rgba(99,102,241,0.4)',
              animation: 'pulse 2s ease-in-out infinite',
              '@keyframes pulse': { '0%,100%': { boxShadow: '0 8px 24px rgba(99,102,241,0.4)' }, '50%': { boxShadow: '0 8px 40px rgba(99,102,241,0.7)' } },
            }}>
              <Storefront sx={{ color: '#fff', fontSize: 32 }} />
            </Box>
            <Typography variant="h4" sx={{ fontWeight: 800, color: '#fff', mb: 0.5 }}>
              RS Provision IMS
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.5)' }}>
              Internal Inventory Management System
            </Typography>
          </Box>

          {error && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: 2, bgcolor: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.3)', color: '#fda4af' }}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <TextField
              fullWidth label="Email Address" type="email" required
              value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
              InputProps={{ startAdornment: <InputAdornment position="start"><Email sx={{ color: 'rgba(255,255,255,0.3)' }} /></InputAdornment> }}
              sx={{ mb: 2, '& .MuiOutlinedInput-root': { color: '#fff', '& fieldset': { borderColor: 'rgba(255,255,255,0.15)' }, '&:hover fieldset': { borderColor: 'rgba(99,102,241,0.5)' }, '&.Mui-focused fieldset': { borderColor: '#6366f1' } }, '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.4)' }, '& .MuiInputLabel-root.Mui-focused': { color: '#6366f1' } }}
            />
            <TextField
              fullWidth label="Password" required
              type={showPwd ? 'text' : 'password'}
              value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
              InputProps={{
                startAdornment: <InputAdornment position="start"><Lock sx={{ color: 'rgba(255,255,255,0.3)' }} /></InputAdornment>,
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPwd(!showPwd)} edge="end" sx={{ color: 'rgba(255,255,255,0.4)' }}>
                      {showPwd ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{ mb: 3, '& .MuiOutlinedInput-root': { color: '#fff', '& fieldset': { borderColor: 'rgba(255,255,255,0.15)' }, '&:hover fieldset': { borderColor: 'rgba(99,102,241,0.5)' }, '&.Mui-focused fieldset': { borderColor: '#6366f1' } }, '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.4)' }, '& .MuiInputLabel-root.Mui-focused': { color: '#6366f1' } }}
            />

            <Button
              type="submit" fullWidth variant="contained" size="large" disabled={loading}
              sx={{
                py: 1.5, background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                fontSize: '1rem', fontWeight: 700,
                boxShadow: '0 4px 20px rgba(99,102,241,0.5)',
                '&:hover': { background: 'linear-gradient(135deg, #818cf8, #6366f1)', boxShadow: '0 6px 28px rgba(99,102,241,0.7)' },
              }}
            >
              {loading ? <CircularProgress size={22} sx={{ color: '#fff' }} /> : 'Sign In'}
            </Button>
          </form>

          <Divider sx={{ my: 3, borderColor: 'rgba(255,255,255,0.08)' }}>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.3)' }}>Default Credentials</Typography>
          </Divider>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', justifyContent: 'center' }}>
            {[{ role: 'Admin', email: 'admin@provision.com', pwd: 'Admin@123' },
            { role: 'Manager', email: 'manager@provision.com', pwd: 'Manager@123' },
            { role: 'Staff', email: 'staff@provision.com', pwd: 'Staff@123' }].map((cred) => (
              <Box key={cred.role}
                onClick={() => setForm({ email: cred.email, password: cred.pwd })}
                sx={{
                  px: 1.5, py: 0.5, borderRadius: 1.5, cursor: 'pointer', fontSize: '0.7rem',
                  bgcolor: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)',
                  color: '#818cf8', fontWeight: 600, '&:hover': { bgcolor: 'rgba(99,102,241,0.2)' },
                }}
              >
                {cred.role}
              </Box>
            ))}
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}
