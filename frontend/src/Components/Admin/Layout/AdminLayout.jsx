import React, { useEffect, useState } from 'react';
import { ConfigProvider } from 'antd';
import AdminSidebar from './AdminSidebar';
import AdminHeader from './AdminHeader';
import { ADMIN_ANTD_THEME } from './adminConfig';
import './AdminLayout.css';
import './adminTheme.css';

const AdminLayout = ({ children }) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(
    () => localStorage.getItem('adminSidebarCollapsed') === 'true'
  );
  // Separate from isSidebarCollapsed (that's the desktop full <-> icon-rail
  // toggle) — below the mobile breakpoint the sidebar is an off-canvas
  // drawer instead, hidden by default and slid in over the content.
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const toggleSidebar = () => {
    setIsSidebarCollapsed((collapsed) => {
      localStorage.setItem('adminSidebarCollapsed', String(!collapsed));
      return !collapsed;
    });
  };

  const toggleMobileSidebar = () => setIsMobileSidebarOpen((open) => !open);
  const closeMobileSidebar = () => setIsMobileSidebarOpen(false);

  // antd's message / Modal.confirm render outside this tree; give them the
  // admin colours too while the panel is open.
  useEffect(() => {
    ConfigProvider.config({
      holderRender: (node) => <ConfigProvider theme={ADMIN_ANTD_THEME}>{node}</ConfigProvider>
    });
    return () => ConfigProvider.config({ holderRender: undefined });
  }, []);

  return (
    <ConfigProvider theme={ADMIN_ANTD_THEME}>
      <div className={`admin-layout ${isSidebarCollapsed ? 'collapsed' : ''}`}>
        <AdminSidebar
          isCollapsed={isSidebarCollapsed}
          toggleSidebar={toggleSidebar}
          isMobileOpen={isMobileSidebarOpen}
          onNavigate={closeMobileSidebar}
        />
        {isMobileSidebarOpen && (
          <div className="mobile-sidebar-overlay" onClick={closeMobileSidebar} />
        )}
        <div className="admin-main">
          <AdminHeader onMenuClick={toggleMobileSidebar} />
          <main className="admin-content">
            {children}
          </main>
        </div>
      </div>
    </ConfigProvider>
  );
};

export default AdminLayout;
