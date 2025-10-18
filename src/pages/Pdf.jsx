import React, { useState, useEffect } from 'react';
import axios from 'axios';

const UserPdfsScreen = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [pdfsData, setPdfsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showPdfModal, setShowPdfModal] = useState(false);
  const [selectedPdf, setSelectedPdf] = useState(null);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProjects: 0,
    totalOrders: 0,
    totalPdfs: 0
  });

  useEffect(() => {
    const fetchUserPdfs = async () => {
      try {
        const auth = JSON.parse(localStorage.getItem('auth'));
        const userId = auth?.userId;
        if (!userId) {
          setError('User ID not found in localStorage');
          setLoading(false);
          return;
        }

        const response = await axios.get(`https://roofingadminbackend.onrender.com/auth/fetchuserpdfs/${userId}`);
        const { data, TotalUser, TotalProjects, TotalOrders } = response.data;

        // Calculate total PDFs
        const totalPdfs = data.reduce((total, user) => total + user.pdfs.length, 0);

        setStats({
          totalUsers: TotalUser,
          totalProjects: TotalProjects,
          totalOrders: TotalOrders,
          totalPdfs
        });

        setPdfsData(data);
      } catch (err) {
        setError('Failed to fetch PDFs: ' + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUserPdfs();
  }, []);

  const handlePdfClick = (pdf) => {
    setSelectedPdf(pdf);
    setShowPdfModal(true);
  };

  const closePdfModal = () => {
    setShowPdfModal(false);
    setSelectedPdf(null);
  };

  const toggleUserExpansion = (userEmail) => {
    if (selectedUser === userEmail) {
      setSelectedUser(null);
    } else {
      setSelectedUser(userEmail);
    }
  };

  // Filter users based on search term
  const filteredUsers = pdfsData.filter(user =>
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Stats cards data
  const statCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: '👥',
      color: '#3B82F6',
      gradient: 'linear-gradient(135deg, #3B82F6, #1D4ED8)'
    },
    {
      title: 'Total Projects',
      value: stats.totalProjects,
      icon: '📋',
      color: '#10B981',
      gradient: 'linear-gradient(135deg, #10B981, #047857)'
    },
    {
      title: 'Total Orders',
      value: stats.totalOrders,
      icon: '📦',
      color: '#F59E0B',
      gradient: 'linear-gradient(135deg, #F59E0B, #D97706)'
    },
    {
      title: 'Total PDFs',
      value: stats.totalPdfs,
      icon: '📄',
      color: '#8B5CF6',
      gradient: 'linear-gradient(135deg, #8B5CF6, #7C3AED)'
    }
  ];

  if (loading) {
    return (
      <div className="user-pdfs-screen">
        <div style={{ textAlign: 'center', padding: '4rem', color: '#ffffff' }}>
          <div style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>📚</div>
          <div>Loading PDF documents...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="user-pdfs-screen">
        <div style={{ textAlign: 'center', padding: '4rem', color: '#EF4444' }}>
          <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>❌</div>
          {error}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="user-pdfs-screen" style={{ color: 'white', minHeight: '100vh' }}>
        {/* Header Section */}
        <div className="pdfs-header">
          <div className="header-left">
            <h1 className="page-title">PDF Documents</h1>
            <p className="page-subtitle">Manage and view all user PDF documents</p>
          </div>
          <div className="header-actions">
        
          </div>
        </div>

        {/* Stats Overview */}
        <div className="stats-overview">
          {statCards.map((stat, index) => (
            <div key={stat.title} className="stat-card" style={{ animationDelay: `${index * 0.1}s` }}>
              <div className="stat-background" style={{ background: stat.gradient }}></div>
              <div className="stat-content">
                <div className="stat-icon">
                  <span className="stat-emoji">{stat.icon}</span>
                </div>
                <div className="stat-text">
                  <h3>{stat.title}</h3>
                  <div className="stat-value">{stat.value}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Main Content */}
        <div className="pdfs-content">
          {/* Search and Filter Section */}
          <div className="search-section">
            <div className="search-box">
              <svg className="search-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M21 21L16.514 16.506M19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <input
                type="text"
                placeholder="Search users by email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
              />
            </div>
            <div className="results-count">
              {filteredUsers.length} user{filteredUsers.length !== 1 ? 's' : ''} found
            </div>
          </div>

          {/* Users List */}
          <div className="users-grid">
            {filteredUsers.length === 0 ? (
              <div className="empty-state">
                <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📭</div>
                <h3>No users found</h3>
                <p>Try adjusting your search terms</p>
              </div>
            ) : (
              filteredUsers.map((user, userIndex) => (
                <div key={user.email} className="user-card" style={{ animationDelay: `${userIndex * 0.05}s` }}>
                  <div className="user-header" onClick={() => toggleUserExpansion(user.email)}>
                    <div className="user-avatar">
                      {user.email.split('@')[0].charAt(0).toUpperCase()}
                    </div>
                    <div className="user-info">
                      <h3 className="user-email">{user.email}</h3>
                      <p className="pdf-count">{user.pdfs.length} PDF document{user.pdfs.length !== 1 ? 's' : ''}</p>
                    </div>
                    <div className="expand-icon">
                      {selectedUser === user.email ? '▼' : '►'}
                    </div>
                  </div>

                  {selectedUser === user.email && (
                    <div className="pdfs-list">
                      {user.pdfs.map((pdf, pdfIndex) => (
                        <div key={pdf._id} className="pdf-item" style={{ animationDelay: `${pdfIndex * 0.02}s` }}>
                          <div className="pdf-icon" onClick={() => handlePdfClick(pdf)}>
                            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              <path d="M16 13H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              <path d="M16 17H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              <path d="M10 9H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          </div>
                          <div className="pdf-info">
                            <div className="pdf-name">Document {pdfIndex + 1}</div>
                            <div className="pdf-date">
                              Created: {new Date(pdf.createdAt).toLocaleDateString()}
                            </div>
                          </div>
                          <button className="view-pdf-btn" onClick={() => handlePdfClick(pdf)}>
                            View PDF
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* PDF Modal */}
        {showPdfModal && selectedPdf && (
          <div className="modal-overlay" onClick={closePdfModal}>
            <div className="pdf-modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>PDF Document</h2>
                <button className="close-btn" onClick={closePdfModal}>
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
              </div>
              <div className="modal-content">
                <iframe
                  src={selectedPdf.pdfUrl}
                  title="PDF Document"
                  className="pdf-iframe"
                  style={{ width: '100%', height: '500px', border: 'none' }}
                />
                <div className="modal-actions">
                  <button 
                    className="btn-primary"
                    onClick={() => window.open(selectedPdf.pdfUrl, '_blank')}
                  >
                    Open in New Tab
                  </button>
                  <button className="btn-secondary" onClick={closePdfModal}>
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .user-pdfs-screen {
          padding: 0;
          background: transparent;
        }

        /* Header Section */
        .pdfs-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 2rem;
          animation: slideInDown 0.6s ease-out;
        }

        .header-left {
          flex: 1;
        }

        .page-title {
          font-size: 2rem;
          font-weight: 700;
          color: #ffffff;
          margin: 0 0 0.5rem 0;
        }

        .page-subtitle {
          color: #cccccc;
          font-size: 1.125rem;
          margin: 0;
        }

        .header-actions {
          display: flex;
          gap: 1rem;
        }

        .btn-primary, .btn-secondary {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
          border: none;
          border-radius: 12px;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease-in-out;
        }

        .btn-primary {
          background: #ffffff;
          color: #000000;
        }

        .btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 15px -3px rgba(255, 255, 255, 0.2);
        }

        .btn-secondary {
          background: rgba(255, 255, 255, 0.1);
          color: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.2);
        }

        .btn-secondary:hover {
          background: rgba(255, 255, 255, 0.15);
          transform: translateY(-2px);
        }

        /* Stats Overview */
        .stats-overview {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .stat-card {
          background: rgba(18, 18, 18, 0.8);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          padding: 1.5rem;
          backdrop-filter: blur(20px);
          position: relative;
          overflow: hidden;
          animation: slideInUp 0.6s ease-out both;
          transition: all 0.3s ease-in-out;
        }

        .stat-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 20px 40px -12px rgba(0, 0, 0, 0.3);
          border-color: rgba(255, 255, 255, 0.2);
        }

        .stat-background {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          opacity: 0.8;
        }

        .stat-content {
          display: flex;
          align-items: center;
          gap: 1rem;
          position: relative;
          z-index: 1;
        }

        .stat-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(10px);
        }

        .stat-emoji {
          font-size: 1.5rem;
        }

        .stat-text h3 {
          font-size: 0.875rem;
          font-weight: 600;
          color: #cccccc;
          margin: 0 0 0.25rem 0;
        }

        .stat-value {
          font-size: 1.875rem;
          font-weight: 700;
          color: #ffffff;
        }

        /* Search Section */
        .search-section {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2rem;
          gap: 1rem;
        }

        .search-box {
          position: relative;
          flex: 1;
          max-width: 400px;
        }

        .search-icon {
          position: absolute;
          left: 1rem;
          top: 50%;
          transform: translateY(-50%);
          width: 18px;
          height: 18px;
          color: #999999;
        }

        .search-input {
          width: 100%;
          padding: 0.75rem 1rem 0.75rem 2.5rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          color: #ffffff;
          font-size: 0.875rem;
          transition: all 0.2s ease-in-out;
        }

        .search-input:focus {
          outline: none;
          border-color: rgba(255, 255, 255, 0.3);
          background: rgba(255, 255, 255, 0.08);
        }

        .search-input::placeholder {
          color: #999999;
        }

        .results-count {
          color: #cccccc;
          font-size: 0.875rem;
          font-weight: 500;
        }

        /* Users Grid */
        .users-grid {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .user-card {
          background: rgba(18, 18, 18, 0.8);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          backdrop-filter: blur(20px);
          overflow: hidden;
          animation: slideInRight 0.4s ease-out both;
          transition: all 0.3s ease-in-out;
        }

        .user-card:hover {
          border-color: rgba(255, 255, 255, 0.2);
          box-shadow: 0 8px 25px -8px rgba(0, 0, 0, 0.3);
        }

        .user-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1.5rem;
          cursor: pointer;
          transition: all 0.2s ease-in-out;
        }

        .user-header:hover {
          background: rgba(255, 255, 255, 0.02);
        }

        .user-avatar {
          width: 48px;
          height: 48px;
          background: linear-gradient(135deg, #667eea, #764ba2);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          font-weight: 700;
          font-size: 1.25rem;
          flex-shrink: 0;
        }

        .user-info {
          flex: 1;
        }

        .user-email {
          color: #ffffff;
          font-weight: 600;
          margin: 0 0 0.25rem 0;
          font-size: 1rem;
        }

        .pdf-count {
          color: #cccccc;
          font-size: 0.875rem;
          margin: 0;
        }

        .expand-icon {
          color: #999999;
          font-size: 0.875rem;
          transition: transform 0.2s ease-in-out;
        }

        /* PDFs List */
        .pdfs-list {
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          background: rgba(0, 0, 0, 0.2);
        }

        .pdf-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem 1.5rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          animation: fadeIn 0.3s ease-out both;
          transition: all 0.2s ease-in-out;
        }

        .pdf-item:hover {
          background: rgba(255, 255, 255, 0.02);
        }

        .pdf-item:last-child {
          border-bottom: none;
        }

        .pdf-icon {
          width: 40px;
          height: 40px;
          background: rgba(239, 68, 68, 0.1);
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #EF4444;
          cursor: pointer;
          transition: all 0.2s ease-in-out;
          flex-shrink: 0;
        }

        .pdf-icon:hover {
          background: rgba(239, 68, 68, 0.2);
          transform: scale(1.05);
        }

        .pdf-icon svg {
          width: 20px;
          height: 20px;
        }

        .pdf-info {
          flex: 1;
        }

        .pdf-name {
          color: #ffffff;
          font-weight: 600;
          margin-bottom: 0.25rem;
        }

        .pdf-date {
          color: #999999;
          font-size: 0.75rem;
        }

        .view-pdf-btn {
          padding: 0.5rem 1rem;
          background: rgba(59, 130, 246, 0.1);
          border: 1px solid rgba(59, 130, 246, 0.3);
          border-radius: 8px;
          color: #3B82F6;
          font-size: 0.75rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease-in-out;
          flex-shrink: 0;
        }

        .view-pdf-btn:hover {
          background: rgba(59, 130, 246, 0.2);
          transform: translateY(-1px);
        }

        /* Empty State */
        .empty-state {
          text-align: center;
          padding: 4rem 2rem;
          color: #999999;
        }

        .empty-state h3 {
          color: #cccccc;
          margin-bottom: 0.5rem;
        }

        /* PDF Modal */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          backdrop-filter: blur(5px);
        }

        .pdf-modal {
          background: rgba(18, 18, 18, 0.95);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          width: 90%;
          max-width: 800px;
          max-height: 90vh;
          backdrop-filter: blur(20px);
          animation: modalAppear 0.3s ease-out;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.5rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .modal-header h2 {
          color: #ffffff;
          margin: 0;
          font-size: 1.25rem;
        }

        .close-btn {
          background: none;
          border: none;
          color: #cccccc;
          cursor: pointer;
          padding: 0.5rem;
          border-radius: 6px;
          transition: all 0.2s ease-in-out;
        }

        .close-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          color: #ffffff;
        }

        .close-btn svg {
          width: 20px;
          height: 20px;
        }

        .modal-content {
          padding: 1.5rem;
        }

        .pdf-iframe {
          border-radius: 8px;
          margin-bottom: 1.5rem;
        }

        .modal-actions {
          display: flex;
          gap: 1rem;
          justify-content: flex-end;
        }

        /* Animations */
        @keyframes slideInDown {
          from {
            opacity: 0;
            transform: translateY(-30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes modalAppear {
          from {
            opacity: 0;
            transform: scale(0.9) translateY(-20px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        /* Responsive Design */
        @media (max-width: 768px) {
          .pdfs-header {
            flex-direction: column;
            gap: 1rem;
          }

          .header-actions {
            width: 100%;
            justify-content: stretch;
          }

          .btn-primary, .btn-secondary {
            flex: 1;
            justify-content: center;
          }

          .stats-overview {
            grid-template-columns: 1fr 1fr;
          }

          .search-section {
            flex-direction: column;
            align-items: stretch;
          }

          .search-box {
            max-width: none;
          }

          .pdf-item {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.75rem;
          }

          .view-pdf-btn {
            align-self: stretch;
            text-align: center;
          }

          .modal-actions {
            flex-direction: column;
          }
        }

        @media (max-width: 480px) {
          .stats-overview {
            grid-template-columns: 1fr;
          }

          .user-header {
            padding: 1rem;
          }

          .pdf-modal {
            width: 95%;
            margin: 1rem;
          }
        }
      `}</style>
    </>
  );
};

export default UserPdfsScreen;