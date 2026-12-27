import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { ChevronsLeft, LogOut } from 'lucide-react';
import { SITE_CONTENT } from '../../../constants/content';
import { ADMIN_NAV } from './adminConfig';
import { logoutAdmin } from './adminSession';
import './AdminSidebar.css';

const AdminSidebar = ({ isCollapsed, toggleSidebar, isMobileOpen, onNavigate }) => {
  const currentUser = (() => {
    try { return JSON.parse(sessionStorage.getItem('user') || '{}'); } catch { return {}; }
  })();
  const isSuperUser = currentUser.is_superuser === true;
  const roleLabel = currentUser.branch ? `${currentUser.branch} branch` : 'Super Admin';
  const userName = currentUser.username || 'Admin';
  const groups = ADMIN_NAV.filter((g) => !g.superuserOnly || isSuperUser);

  return (
    <aside className={`admin-sidebar ${isCollapsed ? 'collapsed' : ''} ${isMobileOpen ? 'mobile-open' : ''}`}>
      <div className="adm-sb-brand">
        <Link to="/admin/dashboard" className="adm-sb-logo" onClick={onNavigate} title={SITE_CONTENT.brand.fullName}>
          <span className="adm-sb-logo-tile">
            <img src={SITE_CONTENT.logo.header} alt="" />
          </span>
          <span className="adm-sb-logo-text">
            <strong>{SITE_CONTENT.brand.name}</strong>
            <small>Admin Panel</small>
          </span>
        </Link>
        <button
          type="button"
          className="adm-sb-collapse"
          onClick={toggleSidebar}
          aria-label={isCollapsed ? 'Expand menu' : 'Collapse menu'}
          title={isCollapsed ? 'Expand menu' : 'Collapse menu'}
        >
          <ChevronsLeft size={18} />
        </button>
      </div>

      {/* onClick here (rather than on each NavLink) closes the mobile
          drawer on any nav tap via event delegation — harmless no-op on
          desktop. */}
      <nav className="adm-sb-nav" onClick={onNavigate} aria-label="Admin menu">
        {groups.map((group) => (
          <div className="adm-sb-group" key={group.group}>
            <span className="adm-sb-group-label">{group.group}</span>
            {group.items.map(({ path, label, Icon }) => (
              <NavLink
                key={path}
                to={path}
                title={isCollapsed ? label : undefined}
                className={({ isActive }) => `adm-sb-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={19} strokeWidth={1.9} />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="adm-sb-footer">
        <div className="adm-sb-user">
          <span className="adm-sb-avatar" aria-hidden="true">{userName.charAt(0).toUpperCase()}</span>
          <span className="adm-sb-user-text">
            <strong>{userName}</strong>
            <small>{roleLabel}</small>
          </span>
        </div>
        <button type="button" className="adm-sb-logout" onClick={logoutAdmin} aria-label="Log out" title="Log out">
          <LogOut size={18} />
        </button>
      </div>
    </aside>
  );
};

export default AdminSidebar;
