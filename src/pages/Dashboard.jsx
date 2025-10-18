import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: DashboardIcon, path: '/dashboard' },
    { id: 'users', label: 'Users', icon: UsersIcon, path: '/users' },
    { id: 'orders', label: 'Orders', icon: OrdersIcon, path: '/orders' },
    { id: 'emails', label: ' Suppliers Emails', icon: EmailsIcon, path: '/emails' },
    { id: 'projects', label: 'Teammates', icon: ProjectsIcon, path: '/projects' },
    { id: 'settings', label: 'UserPdf', icon: SettingsIcon, path: '/userpdf' },
    
  ];

  const handleMenuClick = (item) => {
    setActiveMenu(item.id);
    navigate(item.path);
  };

  const handleLogout = () => {
    localStorage.removeItem('auth');
    navigate('/');
  };

  return (
    <>
      <div className="dashboard-container">
        {/* Sidebar */}
        <div className={`sidebar ${sidebarOpen ? 'sidebar-open' : 'sidebar-collapsed'}`}>
          {/* Sidebar Header */}
          <div className="sidebar-header">
            <div className="company-brand">
              <div className="logo-icon">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M3 9L12 2L21 9V22H3V9Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M9 22V12H15V22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              {sidebarOpen && (
                <div className="company-info">
                  <h2 className="company-name">Commercial Roofers</h2>
                  <p className="company-subtitle">Partner Portal</p>
                </div>
              )}
            </div>
            <button 
              className="sidebar-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 6H20M4 12H20M4 18H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>

          {/* Navigation Menu */}
          <nav className="sidebar-nav">
            {menuItems.map((item) => (
              <button
                key={item.id}
                className={`nav-item ${activeMenu === item.id ? 'nav-item-active' : ''}`}
                onClick={() => handleMenuClick(item)}
              >
                <item.icon />
                {sidebarOpen && <span className="nav-label">{item.label}</span>}
                {sidebarOpen && activeMenu === item.id && (
                  <div className="active-indicator"></div>
                )}
              </button>
            ))}
          </nav>

          {/* User Section */}
          <div className="sidebar-footer">
            <div className="user-info">
              <div className="user-avatar">
                <span>AD</span>
              </div>
              {sidebarOpen && (
                <div className="user-details">
                  <p className="user-name">Admin User</p>
                  <p className="user-role">Administrator</p>
                </div>
              )}
            </div>
            <button className="logout-btn" onClick={handleLogout}>
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M16 17L21 12L16 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M21 12H9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className={`main-content ${sidebarOpen ? '' : 'main-content-expanded'}`}>
          {/* Top Bar */}
          <header className="top-bar">
            <div className="top-bar-left">
              <h1 className="page-title">
                {menuItems.find(item => item.id === activeMenu)?.label || 'Dashboard'}
              </h1>
              <p className="page-subtitle">Welcome back, Admin</p>
            </div>
            <div className="top-bar-right">
              <button className="notification-btn">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18 8C18 6.4087 17.3679 4.88258 16.2426 3.75736C15.1174 2.63214 13.5913 2 12 2C10.4087 2 8.88258 2.63214 7.75736 3.75736C6.63214 4.88258 6 6.4087 6 8C6 15 3 17 3 17H21C21 17 18 15 18 8Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M13.73 21C13.5542 21.3031 13.3019 21.5547 12.9982 21.7295C12.6946 21.9044 12.3504 21.9965 12 21.9965C11.6496 21.9965 11.3054 21.9044 11.0018 21.7295C10.6982 21.5547 10.4458 21.3031 10.27 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span className="notification-badge">3</span>
              </button>
              <div className="user-menu">
                <div className="user-avatar-small">
                  <span>AD</span>
                </div>
              </div>
            </div>
          </header>

          {/* Page Content */}
          <main className="page-content">
            {children}
          </main>
        </div>
      </div>

      <style jsx>{`
        .dashboard-container {
          display: flex;
          min-height: 100vh;
          background: #0a0a0a;
        }

        /* Sidebar Styles */
        .sidebar {
          width: 280px;
          background: rgba(18, 18, 18, 0.95);
          backdrop-filter: blur(20px);
          border-right: 1px solid rgba(255, 255, 255, 0.1);
          display: flex;
          flex-direction: column;
          transition: all 0.3s ease-in-out;
          position: fixed;
          height: 100vh;
          z-index: 1000;
        }

        .sidebar-collapsed {
          width: 80px;
        }

        .sidebar-header {
          padding: 1.5rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .company-brand {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .logo-icon {
          width: 40px;
          height: 40px;
          color: #000000;
          background: linear-gradient(135deg, #ffffff, #f0f0f0);
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .logo-icon svg {
          width: 20px;
          height: 20px;
        }

        .company-info {
          display: flex;
          flex-direction: column;
        }

        .company-name {
          font-size: 1.125rem;
          font-weight: 700;
          color: #fff;
          margin: 0;
        }

        .company-subtitle {
          font-size: 0.75rem;
          color: #cccccc;
          margin: 0;
        }

        .sidebar-toggle {
          background: none;
          border: none;
          color: #cccccc;
          cursor: pointer;
          padding: 0.5rem;
          border-radius: 6px;
          transition: all 0.2s ease-in-out;
        }

        .sidebar-toggle:hover {
          background: rgba(255, 255, 255, 0.1);
          color: #fff;
        }

        .sidebar-toggle svg {
          width: 20px;
          height: 20px;
        }

        /* Navigation Styles */
        .sidebar-nav {
          flex: 1;
          padding: 1rem 0.5rem;
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.875rem 1rem;
          background: none;
          border: none;
          color: #cccccc;
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.2s ease-in-out;
          position: relative;
          text-decoration: none;
        }

        .nav-item:hover {
          background: rgba(255, 255, 255, 0.05);
          color: #fff;
          transform: translateX(4px);
        }

        .nav-item-active {
          background: rgba(255, 255, 255, 0.1);
          color: #fff;
          font-weight: 600;
        }

        .nav-item svg {
          width: 20px;
          height: 20px;
          flex-shrink: 0;
        }

        .nav-label {
          font-size: 0.875rem;
          font-weight: 500;
        }

        .active-indicator {
          position: absolute;
          right: 1rem;
          width: 6px;
          height: 6px;
          background: #fff;
          border-radius: 50%;
        }

        /* Sidebar Footer */
        .sidebar-footer {
          padding: 1.5rem;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
        }

        .user-info {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }

        .user-avatar {
          width: 40px;
          height: 40px;
          background: linear-gradient(135deg, #667eea, #764ba2);
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          font-weight: 600;
          font-size: 0.875rem;
          flex-shrink: 0;
        }

        .user-details {
          flex: 1;
        }

        .user-name {
          font-size: 0.875rem;
          font-weight: 600;
          color: #fff;
          margin: 0 0 0.125rem 0;
        }

        .user-role {
          font-size: 0.75rem;
          color: #cccccc;
          margin: 0;
        }

        .logout-btn {
          width: 100%;
          padding: 0.75rem;
          background: rgba(255, 255, 255, 0.1);
          border: none;
          border-radius: 8px;
          color: #cccccc;
          cursor: pointer;
          transition: all 0.2s ease-in-out;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .logout-btn:hover {
          background: rgba(255, 255, 255, 0.15);
          color: #fff;
        }

        .logout-btn svg {
          width: 18px;
          height: 18px;
        }

        /* Main Content */
        .main-content {
          flex: 1;
          margin-left: 280px;
          transition: margin-left 0.3s ease-in-out;
          display: flex;
          flex-direction: column;
          min-height: 100vh;
        }

        .main-content-expanded {
          margin-left: 80px;
        }

        /* Top Bar */
        .top-bar {
          padding: 1.5rem 2rem;
          background: rgba(18, 18, 18, 0.8);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .page-title {
          font-size: 1.5rem;
          font-weight: 700;
          color: #fff;
          margin: 0 0 0.25rem 0;
        }

        .page-subtitle {
          font-size: 0.875rem;
          color: #cccccc;
          margin: 0;
        }

        .top-bar-right {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .notification-btn {
          position: relative;
          background: none;
          border: none;
          color: #cccccc;
          cursor: pointer;
          padding: 0.5rem;
          border-radius: 8px;
          transition: all 0.2s ease-in-out;
        }

        .notification-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          color: #fff;
        }

        .notification-btn svg {
          width: 20px;
          height: 20px;
        }

        .notification-badge {
          position: absolute;
          top: 0;
          right: 0;
          background: #ef4444;
          color: #fff;
          font-size: 0.75rem;
          padding: 0.125rem 0.375rem;
          border-radius: 10px;
          min-width: 16px;
          text-align: center;
        }

        .user-menu {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .user-avatar-small {
          width: 36px;
          height: 36px;
          background: linear-gradient(135deg, #667eea, #764ba2);
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          font-weight: 600;
          font-size: 0.75rem;
        }

        /* Page Content */
        .page-content {
          flex: 1;
          padding: 2rem;
          overflow-y: auto;
        }

        @media (max-width: 768px) {
          .sidebar {
            transform: translateX(-100%);
          }

          .sidebar-open {
            transform: translateX(0);
          }

          .main-content {
            margin-left: 0 !important;
          }
        }
      `}</style>
    </>
  );
};

// Icon Components
const DashboardIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M3 9L12 2L21 9V22H3V9Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M9 22V12H15V22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const UsersIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M9 11C11.2091 11 13 9.20914 13 7C13 4.79086 11.2091 3 9 3C6.79086 3 5 4.79086 5 7C5 9.20914 6.79086 11 9 11Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89318 18.7122 8.75608 18.1676 9.45769C17.623 10.1593 16.8604 10.6597 16 10.88" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const OrdersIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M6 2L3 6V20C3 20.5304 3.21071 21.0391 3.58579 21.4142C3.96086 21.7893 4.46957 22 5 22H19C19.5304 22 20.0391 21.7893 20.4142 21.4142C20.7893 21.0391 21 20.5304 21 20V6L18 2H6Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M16 10C16 11.0609 15.5786 12.0783 14.8284 12.8284C14.0783 13.5786 13.0609 14 12 14C10.9391 14 9.92172 13.5786 9.17157 12.8284C8.42143 12.0783 8 11.0609 8 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const CreateOrderIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const EmailsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M22 6L12 13L2 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const ProjectsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M16 13H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M16 17H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M10 9H9H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const SettingsIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M19.4 15C19.2669 15.3031 19.1337 15.6062 19.0006 15.9094C19.0665 16.0597 19.1324 16.21 19.1983 16.3603L21.5 17C21.7833 17.1333 22.0667 17.2667 22.35 17.4C22.4833 17.6833 22.6167 17.9667 22.75 18.25L21.5 20.5C21.3667 20.7833 21.2333 21.0667 21.1 21.35C20.8167 21.4833 20.5333 21.6167 20.25 21.75L18 20.5C17.85 20.5659 17.7 20.6318 17.55 20.6977C17.2469 20.5645 16.9437 20.4314 16.6406 20.2983C16.4903 20.3642 16.34 20.4301 16.1897 20.496L15 22.75C14.7167 22.8833 14.4333 23.0167 14.15 23.15C13.9167 22.8667 13.6833 22.5833 13.45 22.3L13 20C12.6833 20 12.3667 20 12.05 20C11.7333 20 11.4167 20 11.1 20L10.65 22.3C10.4167 22.5833 10.1833 22.8667 9.95 23.15C9.66667 23.0167 9.38333 22.8833 9.1 22.75L7.85 20.5C7.7 20.4341 7.55 20.3682 7.4 20.3023C7.09688 20.4355 6.79375 20.5686 6.49063 20.7017C6.34031 20.6358 6.19 20.5699 6.03969 20.504L3.75 21.75C3.46667 21.6167 3.18333 21.4833 2.9 21.35C2.76667 21.0667 2.63333 20.7833 2.5 20.5L3.75 18.25C3.68406 18.0997 3.61813 17.9494 3.55219 17.7991C3.68531 17.4959 3.81844 17.1928 3.95156 16.8897C4.10188 16.9556 4.25219 17.0215 4.4025 17.0875L5.65 15C5.78313 14.7169 5.91625 14.4338 6.04938 14.1506C6.3325 14.0175 6.61563 13.8844 6.89875 13.7513L9.1 15C9.25 14.9341 9.4 14.8681 9.55 14.8022C9.85313 14.9353 10.1563 15.0684 10.4594 15.2016C10.6097 15.1356 10.76 15.0697 10.9103 15.0038L11.65 13C11.9667 13 12.2833 13 12.6 13C12.9167 13 13.2333 13 13.55 13L14.35 15C14.4833 15 14.6167 15 14.75 15L16.9513 13.7513C17.2344 13.8844 17.5175 14.0175 17.8006 14.1506C17.9338 14.4338 18.0669 14.7169 18.2 15L19.4 15Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export default DashboardLayout;