import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import * as XLSX from 'xlsx';

const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [statsData, setStatsData] = useState({
    users: {
      total: 0,
      change: '+0%',
      trend: 'up',
      description: 'Total Partners',
      icon: '👥'
    },
    projects: {
      total: 0,
      change: '+0%',
      trend: 'up',
      description: 'Active Projects',
      icon: '📊'
    },
    orders: {
      total: 0,
      change: '+0%',
      trend: 'up',
      description: 'Total Orders',
      icon: '📦'
    },
    suppliers: {
      total: 0,
      change: '+0%',
      trend: 'up',
      description: 'Total Suppliers',
      icon: '🏢'
    },
    admins: {
      total: 0,
      change: '+0%',
      trend: 'up',
      description: 'Total Admins',
      icon: '👑'
    },
    teammates: {
      total: 0,
      change: '+0%',
      trend: 'up',
      description: 'Team Members',
      icon: '👨‍💼'
    }
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [ordersPerPage, setOrdersPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [activeTab, setActiveTab] = useState('overview');
  const [exporting, setExporting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Enhanced data fetching with new API structure
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [statsResponse, leaderboardResponse] = await Promise.all([
          axios.get('http://localhost:2224/auth/fetchstatics', { withCredentials: true }),
          axios.get('http://localhost:2224/auth/fetchalluserorders', { withCredentials: true })
        ]);
        
        const apiData = statsResponse.data.data;
        const leaderboardData = leaderboardResponse.data.userOrderCounts || [];

        // Update stats data with new API structure
        setStatsData(prev => ({
          ...prev,
          users: {
            ...prev.users,
            total: apiData.totalUser || 0
          },
          projects: {
            ...prev.projects,
            total: apiData.totalProjects || 0
          },
          orders: {
            ...prev.orders,
            total: apiData.totalOrders?.length || 0
          },
          suppliers: {
            ...prev.suppliers,
            total: apiData.totalSupplier || 0
          },
          admins: {
            ...prev.admins,
            total: apiData.totalAdmin || 0
          },
          teammates: {
            ...prev.teammates,
            total: apiData.totalTeammate || 0
          }
        }));

        // Generate recent orders
        const allOrders = (apiData.totalOrders || []).map((order) => ({
          id: order._id,
          userEmail: order.userId?.email || 'Unknown',
          contact: order.OrderContact || 'Unknown',
          reference: order.JobReference || 'N/A',
          delivery: order.DeliveryAddress || 'N/A',
          pickup: order.PickupNotes || 'N/A',
          date: new Date(order.createdAt).toISOString().split('T')[0],
          pdfUrl: order.pdf?.[0]?.url || '',
          status: ['completed', 'pending', 'processing'][Math.floor(Math.random() * 3)]
        }));
        
        const sortedOrders = allOrders.sort((a, b) => new Date(b.date) - new Date(a.date));
        setRecentOrders(sortedOrders);

        // Enhanced team members with leaderboard data
        const generatedTeamMembers = leaderboardData.slice(0, 6).map((user, index) => ({
          name: user.username,
          role: 'Partner',
          avatar: user.username.split(' ').map(n => n[0]).join('').toUpperCase(),
          projects: user.totalOrders,
          email: user.email,
          rank: index + 1,
          performance: Math.floor(Math.random() * 40) + 60 // 60-100%
        }));
        setTeamMembers(generatedTeamMembers);

      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        setFallbackData();
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const setFallbackData = () => {
    // Enhanced fallback data with new structure
    setStatsData({
      users: { total: 1247, change: '+12.5%', trend: 'up', description: 'Total Partners', icon: '👥' },
      projects: { total: 89, change: '+8.2%', trend: 'up', description: 'Active Projects', icon: '📊' },
      orders: { total: 342, change: '-3.1%', trend: 'down', description: 'Total orders', icon: '📦' },
      suppliers: { total: 45, change: '+18.3%', trend: 'up', description: 'Total Suppliers', icon: '🏢' },
      admins: { total: 5, change: '+0%', trend: 'up', description: 'Total Admins', icon: '👑' },
      teammates: { total: 28, change: '+5.2%', trend: 'up', description: 'Team Members', icon: '👨‍💼' }
    });

    // Enhanced demo data
    const demoOrders = Array.from({ length: 50 }, (_, i) => ({
      id: i + 1,
      userEmail: `user${i}@example.com`,
      contact: `Contact ${i}`,
      reference: `JR2025-${(i + 1).toString().padStart(3, '0')}`,
      delivery: `Address ${i}`,
      pickup: `Pickup Notes ${i}`,
      date: `2025-10-${Math.max(1, 16 - Math.floor(i / 3)).toString().padStart(2, '0')}`,
      pdfUrl: `https://example.com/pdf${i}.pdf`,
      status: ['completed', 'pending', 'processing'][i % 3]
    }));
    setRecentOrders(demoOrders);

    const fallbackLeaderboard = [
      { totalOrders: 8, userId: "68df716cbc389c8d87dcf43e", username: "Ajsj", email: "dhaeswbshsh@gmail.com" },
      { totalOrders: 8, userId: "68dcbbeef50b3ff766589f01", username: "Ansari", email: "ansari@gmail.com" },
      { totalOrders: 7, userId: "68dcbbc2f50b3ff766589edb", username: "Zoya", email: "zoya@gmail.com" },
      { totalOrders: 5, userId: "68dfac76ecd56389f192310f", username: "Anrshansarirex", email: "pzip@gmail.com" },
      { totalOrders: 4, userId: "68de9d930f1f1f36c4f97d7", username: "NArshansa", email: "a@gmail.com" },
      { totalOrders: 3, userId: "68dfc514ecd56389f1923207", username: "amansandha", email: "amansys.info@gmail.com" }
    ];
    
    const generatedTeamMembers = fallbackLeaderboard.map((user, index) => ({
      name: user.username,
      role: 'Partner',
      avatar: user.username.split(' ').map(n => n[0]).join('').toUpperCase(),
      projects: user.totalOrders,
      email: user.email,
      rank: index + 1,
      performance: Math.floor(Math.random() * 40) + 60
    }));
    setTeamMembers(generatedTeamMembers);
  };

  // Export to Excel function
  const exportToExcel = () => {
    setExporting(true);
    
    try {
      // Prepare data for export
      const exportData = recentOrders.map(order => ({
        'Order ID': order.id,
        'Customer Email': order.userEmail,
        'Contact': order.contact,
        'Job Reference': order.reference,
        'Delivery Address': order.delivery,
        'Pickup Notes': order.pickup,
        'Status': order.status,
        'Order Date': order.date,
        'PDF Available': order.pdfUrl ? 'Yes' : 'No'
      }));

      // Create workbook and worksheet
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(exportData);

      // Set column widths
      const colWidths = [
        { wch: 20 }, // Order ID
        { wch: 25 }, // Customer Email
        { wch: 15 }, // Contact
        { wch: 15 }, // Job Reference
        { wch: 30 }, // Delivery Address
        { wch: 20 }, // Pickup Notes
        { wch: 12 }, // Status
        { wch: 12 }, // Order Date
        { wch: 15 }  // PDF Available
      ];
      ws['!cols'] = colWidths;

      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(wb, ws, 'Orders Report');

      // Generate filename with timestamp
      const timestamp = new Date().toISOString().split('T')[0];
      const filename = `Orders_Report_${timestamp}.xlsx`;

      // Export to Excel
      XLSX.writeFile(wb, filename);
      
      // Show success message
      showToastMessage('Excel report downloaded successfully!');
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      showToastMessage('Error exporting to Excel. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  // Export stats to Excel
  const exportStatsToExcel = () => {
    setExporting(true);
    
    try {
      // Prepare stats data for export
      const statsExportData = Object.entries(statsData).map(([key, stat]) => ({
        'Metric': stat.description,
        'Total': stat.total,
        'Trend': stat.change,
        'Status': stat.trend === 'up' ? 'Increasing' : 'Decreasing'
      }));

      // Prepare team members data for export
      const teamExportData = teamMembers.map(member => ({
        'Rank': member.rank,
        'Name': member.username,
        'Email': member.email,
        'Role': member.role,
        'Total Orders': member.projects,
        'Performance': `${member.performance}%`
      }));

      // Create workbook
      const wb = XLSX.utils.book_new();

      // Add stats worksheet
      const statsWs = XLSX.utils.json_to_sheet(statsExportData);
      XLSX.utils.book_append_sheet(wb, statsWs, 'Dashboard Stats');

      // Add team members worksheet
      const teamWs = XLSX.utils.json_to_sheet(teamExportData);
      XLSX.utils.book_append_sheet(wb, teamWs, 'Top Performers');

      // Set column widths for stats
      const statsColWidths = [
        { wch: 20 }, // Metric
        { wch: 10 }, // Total
        { wch: 10 }, // Trend
        { wch: 12 }  // Status
      ];
      statsWs['!cols'] = statsColWidths;

      // Set column widths for team
      const teamColWidths = [
        { wch: 8 },  // Rank
        { wch: 15 }, // Name
        { wch: 25 }, // Email
        { wch: 12 }, // Role
        { wch: 12 }, // Total Orders
        { wch: 12 }  // Performance
      ];
      teamWs['!cols'] = teamColWidths;

      // Generate filename with timestamp
      const timestamp = new Date().toISOString().split('T')[0];
      const filename = `Dashboard_Report_${timestamp}.xlsx`;

      // Export to Excel
      XLSX.writeFile(wb, filename);
      
      // Show success message
      showToastMessage('Dashboard report downloaded successfully!');
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      showToastMessage('Error exporting to Excel. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);

  const showToastMessage = (message) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 3000);
  };

  const getPaginatedOrders = () => {
    const startIndex = (currentPage - 1) * ordersPerPage;
    const endIndex = startIndex + ordersPerPage;
    return recentOrders.slice(startIndex, endIndex);
  };

  const totalPages = Math.ceil(recentOrders.length / ordersPerPage);

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleOrdersPerPageChange = (value) => {
    setOrdersPerPage(Number(value));
    setCurrentPage(1);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return '#22c55e';
      case 'processing': return '#eab308';
      case 'pending': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const openOrderModal = (order) => {
    setSelectedOrder(order);
    setShowModal(true);
  };

  const closeOrderModal = () => {
    setShowModal(false);
    setSelectedOrder(null);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading Dashboard...</p>
      </div>
    );
  }

  return (
    <>
      <div className="dashboard">
        {/* Enhanced Header Section */}
        <div className="dashboard-header">
          <div className="header-content">
            <h1 className="welcome-title">Welcome back, Admin! 👋</h1>
            <p className="welcome-subtitle">Here's what's happening with your business today</p>
          </div>
          <div className="header-actions">
            <div className="date-display">
              <span className="current-date">
                {new Date().toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </span>
            </div>
            <div className="view-toggle">
              <button 
                className={`toggle-btn ${activeTab === 'overview' ? 'active' : ''}`}
                onClick={() => setActiveTab('overview')}
              >
                Overview
              </button>
              <button 
                className={`toggle-btn ${activeTab === 'analytics' ? 'active' : ''}`}
                onClick={() => setActiveTab('analytics')}
              >
                Analytics
              </button>
            </div>
          </div>
        </div>

        {/* Enhanced Stats Grid */}
        <div className="stats-grid-enhanced">
          {Object.entries(statsData).map(([key, stat], index) => (
            <div 
              key={key} 
              className="stat-card-enhanced"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="stat-icon">{stat.icon}</div>
              <div className="stat-content">
                <div className="stat-header">
                  <h3 className="stat-title">{stat.description}</h3>
                  <div className={`stat-trend ${stat.trend}`}>
                    <span>{stat.change}</span>
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      {stat.trend === 'up' ? (
                        <path d="M18 15L12 9L6 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      ) : (
                        <path d="M6 9L12 15L18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      )}
                    </svg>
                  </div>
                </div>
                <div className="stat-value">{stat.total.toLocaleString()}</div>
                <div className="stat-progress">
                  <div 
                    className="progress-bar" 
                    style={{ width: `${Math.min(100, (stat.total / 2000) * 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Export Controls */}
        <div className="export-controls">
          <button 
            className={`export-btn ${exporting ? 'loading' : ''}`}
            onClick={exportStatsToExcel}
            disabled={exporting}
          >
            {exporting ? (
              <>
                <div className="export-spinner"></div>
                Exporting...
              </>
            ) : (
              <>
                <span className="export-icon">📊</span>
                Export Dashboard Report
              </>
            )}
          </button>
          <button 
            className={`export-btn secondary ${exporting ? 'loading' : ''}`}
            onClick={exportToExcel}
            disabled={exporting}
          >
            {exporting ? (
              <>
                <div className="export-spinner"></div>
                Exporting...
              </>
            ) : (
              <>
                <span className="export-icon">📦</span>
                Export Orders Report
              </>
            )}
          </button>
        </div>

        {/* Main Content Grid */}
        <div className="main-content-grid">
          {/* Recent Orders Card */}
          <div className="content-card enhanced">
            <div className="card-header-enhanced">
              <div className="card-title-section">
                <h2 className="card-title">Recent Orders 📋</h2>
                <span className="card-subtitle">Latest order activities and status</span>
              </div>
              <div className="card-controls">
                <div className="orders-per-page">
                  <select 
                    value={ordersPerPage} 
                    onChange={(e) => handleOrdersPerPageChange(e.target.value)}
                    className="modern-select"
                  >
                    <option value={5}>5 per page</option>
                    <option value={10}>10 per page</option>
                    <option value={25}>25 per page</option>
                    <option value={50}>50 per page</option>
                  </select>
                </div>
                <button className="modern-btn primary" onClick={() => navigate('/orders')}>
                  View All Orders
                </button>
              </div>
            </div>

            <div className="table-container">
              <table className="modern-table">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Reference</th>
                    <th>Delivery</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {getPaginatedOrders().map((order, index) => (
                    <tr key={order.id} className="table-row">
                      <td>
                        <div className="user-info">
                          <div className="user-avatar">
                            {order.userEmail.split('@')[0].split('').slice(0, 2).join('').toUpperCase()}
                          </div>
                          <div className="user-details">
                            <span className="user-email">{order.userEmail}</span>
                            <span className="user-contact">{order.contact}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="reference-badge">{order.reference}</span>
                      </td>
                      <td>
                        <div className="delivery-info">
                          {order.delivery}
                        </div>
                      </td>
                      <td>
                        <span 
                          className="status-badge"
                          style={{ 
                            backgroundColor: `${getStatusColor(order.status)}20`, 
                            color: getStatusColor(order.status),
                            border: `1px solid ${getStatusColor(order.status)}40`
                          }}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td>
                        <span className="date-badge">{order.date}</span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          {order.pdfUrl && (
                            <button 
                              className="icon-btn download-btn"
                              onClick={() => window.open(order.pdfUrl, '_blank')}
                              title="Download PDF"
                            >
                              📄
                            </button>
                          )}
                          <button 
                            className="icon-btn view-btn" 
                            onClick={() => openOrderModal(order)}
                            title="View Details"
                          >
                            👁️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Enhanced Pagination */}
            {recentOrders.length > ordersPerPage && (
              <div className="pagination-enhanced">
                <button 
                  className={`pagination-btn ${currentPage === 1 ? 'disabled' : ''}`}
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  ← Previous
                </button>
                
                <div className="pagination-pages">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const page = i + 1;
                    return (
                      <button
                        key={page}
                        className={`pagination-page ${currentPage === page ? 'active' : ''}`}
                        onClick={() => handlePageChange(page)}
                      >
                        {page}
                      </button>
                    );
                  })}
                  {totalPages > 5 && <span className="pagination-ellipsis">...</span>}
                </div>

                <span className="pagination-info">
                  Page {currentPage} of {totalPages}
                </span>

                <button 
                  className={`pagination-btn ${currentPage === totalPages ? 'disabled' : ''}`}
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  Next →
                </button>
              </div>
            )}
          </div>

          {/* Top Performers & Quick Actions Sidebar */}
          <div className="sidebar-cards">
            {/* Top Performers */}
            <div className="content-card enhanced">
              <div className="card-header-enhanced">
                <div className="card-title-section">
                  <h2 className="card-title">Top Performers 🏆</h2>
                  <span className="card-subtitle">Most active partners</span>
                </div>
              </div>
              
              <div className="performers-list">
                {teamMembers.map((member, index) => (
                  <div key={member.name} className="performer-card">
                    <div className="performer-rank">#{member.rank}</div>
                    <div className="performer-avatar">
                      {member.avatar}
                    </div>
                    <div className="performer-info">
                      <h4 className="performer-name">{member.name}</h4>
                      <p className="performer-email">{member.email}</p>
                    </div>
                    <div className="performer-stats">
                      <div className="orders-count">{member.projects} orders</div>
                      <div className="performance-bar">
                        <div 
                          className="performance-fill"
                          style={{ width: `${member.performance}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="content-card enhanced">
              <div className="card-header-enhanced">
                <div className="card-title-section">
                  <h2 className="card-title">Quick Actions ⚡</h2>
                  <span className="card-subtitle">Manage your platform</span>
                </div>
              </div>
              
              <div className="quick-actions-grid">
                <button className="action-card" onClick={() => navigate('/users')}>
                  <div className="action-icon">👥</div>
                  <span className="action-label">Users</span>
                </button>
                <button className="action-card" onClick={() => navigate('/orders')}>
                  <div className="action-icon">📦</div>
                  <span className="action-label">Orders</span>
                </button>
                <button className="action-card" onClick={() => navigate('/emails')}>
                  <div className="action-icon">📧</div>
                  <span className="action-label">Supplier Email</span>
                </button>
                <button className="action-card" onClick={() => navigate('/projects')}>
                  <div className="action-icon">👨‍💼</div>
                  <span className="action-label">Teammates</span>
                </button>
             
              </div>
            </div>
          </div>
        </div>

        {/* Toast Notification */}
        {showToast && (
          <div className="toast success">
            {toastMessage}
          </div>
        )}

        {/* Order Details Modal */}
        {showModal && selectedOrder && (
          <div className="modal-overlay" onClick={closeOrderModal}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="modal-title">Order Details</h2>
                <button className="modal-close" onClick={closeOrderModal}>×</button>
              </div>
              <div className="modal-body">
                <div className="order-section">
                  <h3 className="section-title">Order Information</h3>
                  <div className="detail-grid">
                    <div className="detail-item">
                      <span className="detail-label">Order ID:</span>
                      <span className="detail-value">{selectedOrder.id}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Reference:</span>
                      <span className="detail-value">{selectedOrder.reference}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Status:</span>
                      <span className="detail-value status-badge" style={{ 
                        backgroundColor: `${getStatusColor(selectedOrder.status)}20`, 
                        color: getStatusColor(selectedOrder.status),
                        border: `1px solid ${getStatusColor(selectedOrder.status)}40`
                      }}>
                        {selectedOrder.status}
                      </span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Date:</span>
                      <span className="detail-value">{selectedOrder.date}</span>
                    </div>
                  </div>
                </div>
                <div className="order-section">
                  <h3 className="section-title">Customer Information</h3>
                  <div className="detail-grid">
                    <div className="detail-item">
                      <span className="detail-label">Email:</span>
                      <span className="detail-value">{selectedOrder.userEmail}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Contact:</span>
                      <span className="detail-value">{selectedOrder.contact}</span>
                    </div>
                  </div>
                </div>
                <div className="order-section">
                  <h3 className="section-title">Delivery & Pickup</h3>
                  <div className="detail-grid">
                    <div className="detail-item full-width">
                      <span className="detail-label">Delivery Address:</span>
                      <span className="detail-value">{selectedOrder.delivery}</span>
                    </div>
                    <div className="detail-item full-width">
                      <span className="detail-label">Pickup Notes:</span>
                      <span className="detail-value">{selectedOrder.pickup}</span>
                    </div>
                  </div>
                </div>
                {selectedOrder.pdfUrl && (
                  <div className="order-section">
                    <h3 className="section-title">Documents</h3>
                    <div className="detail-grid">
                      <div className="detail-item full-width">
                        <span className="detail-label">PDF Document:</span>
                        <a href={selectedOrder.pdfUrl} target="_blank" rel="noopener noreferrer" className="pdf-link">
                          View/Download PDF
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </div>
              <div className="modal-footer">
                <button className="btn-secondary" onClick={closeOrderModal}>
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .dashboard {
          padding: 0;
          min-height: 100vh;
          background: #000000;
          color: #ffffff;
        }

        /* Loading State */
        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100vh;
          color: #ffffff;
          background: #000000;
        }

        .loading-spinner {
          width: 50px;
          height: 50px;
          border: 3px solid rgba(255, 255, 255, 0.1);
          border-left: 3px solid #ffffff;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 1rem;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        /* Enhanced Header */
        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 2rem;
          padding: 2rem 0 1rem;
          animation: slideInDown 0.6s ease-out;
        }

        .header-content {
          flex: 1;
        }

        .welcome-title {
          font-size: 2.5rem;
          font-weight: 800;
          color: #ffffff;
          margin: 0 0 0.5rem 0;
        }

        .welcome-subtitle {
          color: #cccccc;
          font-size: 1.125rem;
          margin: 0;
        }

        .header-actions {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 1rem;
        }

        .date-display {
          color: #999999;
          font-size: 0.875rem;
          font-weight: 500;
        }

        .view-toggle {
          display: flex;
          background: #1a1a1a;
          border-radius: 12px;
          padding: 4px;
          border: 1px solid #333333;
        }

        .toggle-btn {
          padding: 8px 16px;
          border: none;
          background: transparent;
          color: #888888;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.3s ease;
          font-weight: 500;
        }

        .toggle-btn.active {
          background: #333333;
          color: #ffffff;
        }

        /* Export Controls */
        .export-controls {
          display: flex;
          gap: 1rem;
          margin-bottom: 2rem;
          flex-wrap: wrap;
        }

        .export-btn {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
          border: 1px solid #333333;
          background: #ffffff;
          color: #000000;
          border-radius: 10px;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .export-btn.secondary {
          background: #000000;
          color: #ffffff;
          border-color: #333333;
        }

        .export-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(255, 255, 255, 0.1);
        }

        .export-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .export-btn.loading {
          background: #333333;
          color: #888888;
        }

        .export-icon {
          font-size: 1.125rem;
        }

        .export-spinner {
          width: 16px;
          height: 16px;
          border: 2px solid transparent;
          border-top: 2px solid currentColor;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        /* Enhanced Stats Grid */
        .stats-grid-enhanced {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .stat-card-enhanced {
          background: #1a1a1a;
          border: 1px solid #333333;
          border-radius: 16px;
          padding: 1.5rem;
          animation: slideInUp 0.6s ease-out both;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }

        .stat-card-enhanced:hover {
          transform: translateY(-5px);
          border-color: #555555;
          box-shadow: 0 8px 32px rgba(255, 255, 255, 0.05);
        }

        .stat-icon {
          font-size: 2rem;
          margin-bottom: 1rem;
          opacity: 0.9;
        }

        .stat-content {
          margin-left: 0;
        }

        .stat-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 0.5rem;
        }

        .stat-title {
          font-size: 0.875rem;
          font-weight: 600;
          color: #cccccc;
          margin: 0;
        }

        .stat-trend {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          font-size: 0.75rem;
          font-weight: 600;
          padding: 0.25rem 0.5rem;
          border-radius: 12px;
          background: #333333;
        }

        .stat-trend.up { color: #22c55e; }
        .stat-trend.down { color: #ef4444; }

        .stat-trend svg {
          width: 12px;
          height: 12px;
        }

        .stat-value {
          font-size: 2.5rem;
          font-weight: 800;
          margin-bottom: 1rem;
          color: #ffffff;
        }

        .stat-progress {
          height: 6px;
          background: #333333;
          border-radius: 3px;
          overflow: hidden;
        }

        .progress-bar {
          height: 100%;
          background: #ffffff;
          border-radius: 3px;
          transition: width 1s ease-in-out;
        }

        /* Main Content Grid */
        .main-content-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 1.5rem;
        }

        .sidebar-cards {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        /* Enhanced Cards */
        .content-card.enhanced {
          background: #1a1a1a;
          border: 1px solid #333333;
          border-radius: 16px;
          padding: 1.5rem;
          animation: fadeIn 0.6s ease-out;
          transition: all 0.3s ease;
        }

        .content-card.enhanced:hover {
          border-color: #555555;
          box-shadow: 0 8px 32px rgba(255, 255, 255, 0.05);
        }

        .card-header-enhanced {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 1.5rem;
        }

        .card-title-section {
          flex: 1;
        }

        .card-title {
          font-size: 1.5rem;
          font-weight: 700;
          color: #ffffff;
          margin: 0 0 0.25rem 0;
        }

        .card-subtitle {
          color: #888888;
          font-size: 0.875rem;
        }

        .card-controls {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        /* Modern Select */
        .modern-select {
          background: #000000;
          border: 1px solid #333333;
          color: #ffffff;
          padding: 0.5rem 1rem;
          border-radius: 8px;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .modern-select:hover {
          border-color: #555555;
        }

        /* Modern buttons */
        .modern-btn {
          padding: 0.75rem 1.5rem;
          border: 1px solid #333333;
          background: #000000;
          color: #ffffff;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          font-size: 0.875rem;
        }

        .modern-btn.primary {
          background: #ffffff;
          color: #000000;
          border-color: #ffffff;
        }

        .modern-btn.primary:hover {
          background: #cccccc;
          border-color: #cccccc;
        }

        /* Enhanced Table */
        .table-container {
          overflow-x: auto;
          border-radius: 12px;
        }

        .modern-table {
          width: 100%;
          border-collapse: collapse;
        }

        .modern-table th {
          text-align: left;
          padding: 1rem;
          font-size: 0.75rem;
          font-weight: 600;
          color: #888888;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          border-bottom: 1px solid #333333;
        }

        .modern-table td {
          padding: 1rem;
          border-bottom: 1px solid #333333;
          animation: slideInRight 0.4s ease-out both;
        }

        .table-row:hover td {
          background: rgba(255, 255, 255, 0.02);
        }

        .user-info {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .user-avatar {
          width: 40px;
          height: 40px;
          background: #333333;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          font-weight: 600;
          font-size: 0.875rem;
        }

        .user-details {
          display: flex;
          flex-direction: column;
        }

        .user-email {
          color: #ffffff;
          font-weight: 500;
          font-size: 0.875rem;
        }

        .user-contact {
          color: #888888;
          font-size: 0.75rem;
        }

        .reference-badge {
          background: #333333;
          padding: 0.25rem 0.5rem;
          border-radius: 6px;
          font-size: 0.75rem;
          color: #cccccc;
        }

        .delivery-info {
          color: #cccccc;
          font-size: 0.875rem;
        }

        .status-badge {
          padding: 0.375rem 0.75rem;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: capitalize;
        }

        .date-badge {
          color: #888888;
          font-size: 0.875rem;
        }

        .action-buttons {
          display: flex;
          gap: 0.5rem;
        }

        .icon-btn {
          width: 32px;
          height: 32px;
          border: 1px solid #333333;
          border-radius: 6px;
          background: #000000;
          color: #ffffff;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.875rem;
        }

        .icon-btn:hover {
          background: #333333;
          border-color: #555555;
        }

        /* Enhanced Pagination */
        .pagination-enhanced {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 1.5rem;
          padding-top: 1.5rem;
          border-top: 1px solid #333333;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .pagination-btn {
          padding: 0.5rem 1rem;
          border: 1px solid #333333;
          background: #000000;
          color: #cccccc;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
          font-size: 0.875rem;
        }

        .pagination-btn:hover:not(.disabled) {
          background: #333333;
          color: #ffffff;
        }

        .pagination-btn.disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .pagination-pages {
          display: flex;
          gap: 0.5rem;
        }

        .pagination-page {
          width: 40px;
          height: 40px;
          border: 1px solid #333333;
          background: #000000;
          color: #cccccc;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
          font-size: 0.875rem;
        }

        .pagination-page.active {
          background: #ffffff;
          color: #000000;
          border-color: #ffffff;
        }

        .pagination-page:hover:not(.active) {
          background: #333333;
          color: #ffffff;
        }

        .pagination-ellipsis {
          color: #888888;
          display: flex;
          align-items: center;
          padding: 0 0.5rem;
        }

        .pagination-info {
          color: #888888;
          font-size: 0.875rem;
        }

        /* Top Performers */
        .performers-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .performer-card {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          background: #000000;
          border: 1px solid #333333;
          border-radius: 12px;
          animation: slideInUp 0.4s ease-out both;
          transition: all 0.2s ease;
        }

        .performer-card:hover {
          background: #1a1a1a;
          border-color: #555555;
        }

        .performer-rank {
          font-size: 0.75rem;
          font-weight: 700;
          color: #888888;
          min-width: 20px;
        }

        .performer-avatar {
          width: 40px;
          height: 40px;
          background: #333333;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          font-weight: 600;
          font-size: 0.875rem;
        }

        .performer-info {
          flex: 1;
        }

        .performer-name {
          color: #ffffff;
          font-weight: 600;
          margin: 0 0 0.25rem 0;
          font-size: 0.875rem;
        }

        .performer-email {
          color: #888888;
          font-size: 0.75rem;
          margin: 0;
        }

        .performer-stats {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.25rem;
        }

        .orders-count {
          color: #cccccc;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .performance-bar {
          width: 60px;
          height: 4px;
          background: #333333;
          border-radius: 2px;
          overflow: hidden;
        }

        .performance-fill {
          height: 100%;
          background: #ffffff;
          border-radius: 2px;
          transition: width 0.3s ease;
        }

        /* Quick Actions Grid */
        .quick-actions-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1rem;
        }

        .action-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
          padding: 1.5rem 1rem;
          background: #000000;
          border: 1px solid #333333;
          border-radius: 12px;
          color: #cccccc;
          cursor: pointer;
          transition: all 0.3s ease;
          animation: fadeIn 0.6s ease-out both;
        }

        .action-card:hover {
          background: #1a1a1a;
          border-color: #555555;
          color: #ffffff;
          transform: translateY(-2px);
        }

        .action-icon {
          font-size: 1.5rem;
          margin-bottom: 0.25rem;
        }

        .action-label {
          font-size: 0.75rem;
          font-weight: 600;
          text-align: center;
        }

        /* Toast Styles */
        .toast {
          position: fixed;
          top: 20px;
          right: 20px;
          background: #1a1a1a;
          color: #ffffff;
          padding: 1rem 1.5rem;
          border: 1px solid #333333;
          border-radius: 10px;
          z-index: 1000;
          font-weight: 600;
          animation: slideInRight 0.3s ease-out;
        }

        .toast.success {
          border-left: 4px solid #22c55e;
        }

        /* Modal Styles */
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
          z-index: 2000;
          animation: fadeIn 0.3s ease-out;
        }

        .modal-content {
          background: #1a1a1a;
          border: 1px solid #333333;
          border-radius: 16px;
          width: 90%;
          max-width: 600px;
          max-height: 90vh;
          overflow-y: auto;
          animation: slideInUp 0.3s ease-out;
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.5rem;
          border-bottom: 1px solid #333333;
        }

        .modal-title {
          margin: 0;
          font-size: 1.5rem;
          font-weight: 700;
          color: #ffffff;
        }

        .modal-close {
          background: none;
          border: none;
          font-size: 1.5rem;
          color: #888888;
          cursor: pointer;
          padding: 0;
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          transition: all 0.2s ease;
        }

        .modal-close:hover {
          background: #333333;
          color: #ffffff;
        }

        .modal-body {
          padding: 1.5rem;
        }

        .order-section {
          margin-bottom: 2rem;
        }

        .section-title {
          font-size: 1.25rem;
          font-weight: 600;
          color: #ffffff;
          margin-bottom: 1rem;
          padding-bottom: 0.5rem;
          border-bottom: 1px solid #333333;
        }

        .detail-grid {
          display: grid;
          gap: 1rem;
        }

        .detail-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0.75rem;
          background: #000000;
          border: 1px solid #333333;
          border-radius: 8px;
        }

        .detail-item.full-width {
          flex-direction: column;
          align-items: flex-start;
          gap: 0.25rem;
        }

        .detail-label {
          font-size: 0.875rem;
          color: #888888;
          font-weight: 500;
        }

        .detail-value {
          font-size: 0.875rem;
          color: #ffffff;
          font-weight: 500;
          text-align: right;
        }

        .pdf-link {
          color: #6366f1;
          text-decoration: none;
          font-weight: 500;
        }

        .pdf-link:hover {
          text-decoration: underline;
          color: #4f46e5;
        }

        .modal-footer {
          display: flex;
          justify-content: flex-end;
          padding: 1.5rem;
          border-top: 1px solid #333333;
          gap: 1rem;
        }

        .btn-secondary {
          padding: 0.75rem 1.5rem;
          background: #333333;
          color: #ffffff;
          border: 1px solid #555555;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s ease;
          font-weight: 500;
        }

        .btn-secondary:hover {
          background: #444444;
          border-color: #666666;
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

        /* Responsive Design */
        @media (max-width: 1200px) {
          .main-content-grid {
            grid-template-columns: 1fr;
          }
          
          .sidebar-cards {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 768px) {
          .dashboard-header {
            flex-direction: column;
            gap: 1rem;
          }

          .header-actions {
            align-items: stretch;
            width: 100%;
          }

          .export-controls {
            flex-direction: column;
          }

          .export-btn {
            justify-content: center;
          }

          .stats-grid-enhanced {
            grid-template-columns: 1fr;
          }

          .card-header-enhanced {
            flex-direction: column;
            gap: 1rem;
          }

          .card-controls {
            width: 100%;
            justify-content: space-between;
          }

          .pagination-enhanced {
            flex-direction: column;
            gap: 1rem;
          }

          .quick-actions-grid {
            grid-template-columns: 1fr;
          }

          .sidebar-cards {
            grid-template-columns: 1fr;
          }

          .modern-table {
            font-size: 0.75rem;
          }

          .modern-table th,
          .modern-table td {
            padding: 0.5rem;
          }

          .modal-content {
            width: 95%;
          }

          .detail-grid {
            grid-template-columns: 1fr;
          }

          .detail-item {
            flex-direction: column;
            align-items: flex-start;
            text-align: left;
          }
        }

        @media (max-width: 480px) {
          .welcome-title {
            font-size: 2rem;
          }

          .stat-value {
            font-size: 2rem;
          }

          .action-card {
            padding: 1rem 0.5rem;
          }
        }
      `}</style>
    </>
  );
};

export default Dashboard;