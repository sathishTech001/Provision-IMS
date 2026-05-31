import React from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { useNavigate, useLocation } from 'react-router-dom'
import {
  Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText,
  Toolbar, Box, Typography, Chip, Avatar, Divider, Collapse,
} from '@mui/material'
import {
  Dashboard, Inventory, Category, LocalShipping, TrendingUp,
  Assessment, Warning, People, ExpandLess, ExpandMore,
  Storefront, AddBox, RemoveCircle, SwapHoriz, NotificationsActive,
} from '@mui/icons-material'
import { selectCurrentUser } from '../../features/authSlice'

const DRAWER_WIDTH = 260

const navItems = [
  { label: 'Dashboard', icon: <Dashboard />, path: '/' },
  {
    label: 'Products', icon: <Inventory />, children: [
      { label: 'All Products', path: '/products' },
      { label: 'Add Product', path: '/products/add' },
    ]
  },
  {
    label: 'Inventory', icon: <SwapHoriz />, children: [
      { label: 'Stock In', path: '/inventory/stock-in', icon: <AddBox fontSize="small" /> },
      { label: 'Stock Out', path: '/inventory/stock-out', icon: <RemoveCircle fontSize="small" /> },
      { label: 'Stock History', path: '/inventory/history' },
    ]
  },
  { label: 'Categories', icon: <Category />, path: '/categories' },
  { label: 'Suppliers', icon: <LocalShipping />, path: '/suppliers' },
  { label: 'Monitoring', icon: <NotificationsActive />, path: '/monitoring' },
  { label: 'Reports', icon: <Assessment />, path: '/reports' },
  { label: 'Users', icon: <People />, path: '/users', adminOnly: true },
]

export default function Sidebar({ open }) {
  const user = useSelector(selectCurrentUser)
  const navigate = useNavigate()
  const location = useLocation()
  const [expanded, setExpanded] = React.useState({})

  const toggle = (label) => setExpanded(p => ({ ...p, [label]: !p[label] }))
  const isActive = (path) => path && location.pathname === path
  const isParentActive = (item) => item.children?.some(c => isActive(c.path))

  const filtered = navItems.filter(i => !i.adminOnly || user?.role === 'ADMIN')

  return (
    <Drawer
      variant="persistent"
      open={open}
      sx={{
        width: open ? DRAWER_WIDTH : 0,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: DRAWER_WIDTH,
          boxSizing: 'border-box',
          background: (t) => t.palette.mode === 'dark'
            ? 'linear-gradient(180deg, #0f0f1a 0%, #1a1a2e 100%)'
            : 'linear-gradient(180deg, #1e1b4b 0%, #312e81 100%)',
          color: '#fff',
          borderRight: 'none',
          boxShadow: '4px 0 24px rgba(0,0,0,0.3)',
        },
      }}
    >
      <Toolbar sx={{ px: 2, py: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{
            width: 38, height: 38, borderRadius: 2,
            background: 'linear-gradient(135deg,#6366f1,#06b6d4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Storefront sx={{ color: '#fff', fontSize: 20 }} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800, color: '#fff', lineHeight: 1.1, fontSize: '1rem' }}>
              Provision
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.65rem' }}>
              IMS v1.0
            </Typography>
          </Box>
        </Box>
      </Toolbar>

      <Box sx={{ px: 2, pb: 2 }}>
        <Box sx={{
          p: 1.5, borderRadius: 2,
          background: 'rgba(255,255,255,0.07)',
          display: 'flex', alignItems: 'center', gap: 1.5,
        }}>
          <Avatar sx={{ width: 32, height: 32, bgcolor: '#6366f1', fontSize: '0.8rem' }}>
            {user?.name?.[0]?.toUpperCase()}
          </Avatar>
          <Box sx={{ overflow: 'hidden' }}>
            <Typography variant="body2" sx={{ color: '#fff', fontWeight: 600, fontSize: '0.8rem' }} noWrap>
              {user?.name}
            </Typography>
            <Chip
              label={user?.role}
              size="small"
              sx={{
                height: 16, fontSize: '0.6rem', fontWeight: 700,
                bgcolor: user?.role === 'ADMIN' ? '#f43f5e22' : user?.role === 'MANAGER' ? '#6366f122' : '#10b98122',
                color: user?.role === 'ADMIN' ? '#f43f5e' : user?.role === 'MANAGER' ? '#818cf8' : '#10b981',
                border: 'none',
              }}
            />
          </Box>
        </Box>
      </Box>

      <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)', mx: 2, mb: 1 }} />

      <List sx={{ px: 1, flex: 1 }}>
        {filtered.map((item) => (
          <React.Fragment key={item.label}>
            {item.children ? (
              <>
                <ListItem disablePadding sx={{ mb: 0.5 }}>
                  <ListItemButton
                    onClick={() => toggle(item.label)}
                    sx={{
                      borderRadius: 2, px: 1.5, py: 0.8,
                      bgcolor: isParentActive(item) ? 'rgba(99,102,241,0.2)' : 'transparent',
                      '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' },
                    }}
                  >
                    <ListItemIcon sx={{ color: isParentActive(item) ? '#818cf8' : 'rgba(255,255,255,0.6)', minWidth: 36 }}>
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText
                      primary={item.label}
                      primaryTypographyProps={{ fontSize: '0.85rem', fontWeight: isParentActive(item) ? 700 : 500, color: isParentActive(item) ? '#c7d2fe' : 'rgba(255,255,255,0.8)' }}
                    />
                    {expanded[item.label] ? <ExpandLess sx={{ color: 'rgba(255,255,255,0.4)', fontSize: 18 }} /> : <ExpandMore sx={{ color: 'rgba(255,255,255,0.4)', fontSize: 18 }} />}
                  </ListItemButton>
                </ListItem>
                <Collapse in={expanded[item.label] || isParentActive(item)} timeout="auto">
                  <List disablePadding sx={{ pl: 2 }}>
                    {item.children.map((child) => (
                      <ListItem key={child.path} disablePadding sx={{ mb: 0.3 }}>
                        <ListItemButton
                          onClick={() => navigate(child.path)}
                          sx={{
                            borderRadius: 2, px: 1.5, py: 0.6,
                            bgcolor: isActive(child.path) ? 'rgba(99,102,241,0.3)' : 'transparent',
                            borderLeft: isActive(child.path) ? '3px solid #6366f1' : '3px solid transparent',
                            '&:hover': { bgcolor: 'rgba(255,255,255,0.07)' },
                          }}
                        >
                          <ListItemText
                            primary={child.label}
                            primaryTypographyProps={{ fontSize: '0.8rem', fontWeight: isActive(child.path) ? 700 : 400, color: isActive(child.path) ? '#c7d2fe' : 'rgba(255,255,255,0.65)' }}
                          />
                        </ListItemButton>
                      </ListItem>
                    ))}
                  </List>
                </Collapse>
              </>
            ) : (
              <ListItem disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => navigate(item.path)}
                  sx={{
                    borderRadius: 2, px: 1.5, py: 0.8,
                    bgcolor: isActive(item.path) ? 'rgba(99,102,241,0.25)' : 'transparent',
                    borderLeft: isActive(item.path) ? '3px solid #6366f1' : '3px solid transparent',
                    '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' },
                  }}
                >
                  <ListItemIcon sx={{ color: isActive(item.path) ? '#818cf8' : 'rgba(255,255,255,0.6)', minWidth: 36 }}>
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{ fontSize: '0.85rem', fontWeight: isActive(item.path) ? 700 : 500, color: isActive(item.path) ? '#c7d2fe' : 'rgba(255,255,255,0.8)' }}
                  />
                </ListItemButton>
              </ListItem>
            )}
          </React.Fragment>
        ))}
      </List>
    </Drawer>
  )
}
