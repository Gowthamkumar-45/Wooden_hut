import { useLocation } from 'react-router-dom';
import { LogOut, ExternalLink, Menu } from 'lucide-react';
import { pageMetaFor } from './adminConfig';
import { logoutAdmin, previewStore } from './adminSession';
import './AdminHeader.css';

// Top bar: the page's name and what it is for (from adminConfig), plus
// "View Website" and "Log out".
const AdminHeader = ({ onMenuClick }) => {
  const { pathname } = useLocation();
  const page = pageMetaFor(pathname);

  return (
    <header className="admin-header">
      <div className="adm-hd-left">
        <button className="mobile-menu-btn" onClick={onMenuClick} aria-label="Open menu">
          <Menu size={22} />
        </button>
        <div className="adm-hd-titles">
          <h1>{page.label}</h1>
          {page.description && <p>{page.description}</p>}
        </div>
      </div>

      <div className="adm-hd-actions">
        <button type="button" className="adm-hd-btn adm-hd-view" onClick={() => previewStore('/')} title="Open the website in a new tab">
          <ExternalLink size={17} />
          <span>View Website</span>
        </button>
        <button type="button" className="adm-hd-btn adm-hd-logout" onClick={logoutAdmin} title="Log out">
          <LogOut size={17} />
          <span>Log out</span>
        </button>
      </div>
    </header>
  );
};

export default AdminHeader;
