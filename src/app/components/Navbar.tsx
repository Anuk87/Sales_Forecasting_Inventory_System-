import { Boxes, FileSpreadsheet, LayoutDashboard, LogOut, Package, ShoppingCart, Upload } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router';
import { useAuth } from '../contexts/AuthContext';
import logoIcon from '../lib/images/logoIcon.png';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const links = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ...(user.role === 'shop_owner'
      ? [
          { to: '/products', label: 'Products', icon: Package },
          { to: '/orders/new', label: 'New Order', icon: ShoppingCart },
          { to: '/orders', label: 'Orders', icon: Boxes },
          { to: '/upload-files', label: 'Files', icon: Upload },
        ]
      : []),
  ];

  return (
    <header className="topbar">
      <div className="container topbar-inner">
        <Link to="/dashboard" className="brand">
          <span className="brand-badge">
            <img src={logoIcon} alt="Logo" style={{ width: '32px', height: '32px', filter: 'brightness(0) invert(1)' }} />
          </span>
          <span>
            Inventory Portal
          </span>
        </Link>

        <nav className="topbar-nav">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `topbar-link${isActive ? ' active' : ''}`}
            >
              <Icon size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="topbar-side">
          <div className="user-chip">
            <strong>{user.name}</strong>
            <span>{user.role.replace('_', ' ')}</span>
          </div>
          <button
            className="button danger"
            onClick={() => {
              logout();
              navigate('/login');
            }}
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
