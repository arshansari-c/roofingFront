import React, { useState, useEffect } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';

const OrdersScreen = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrders, setSelectedOrders] = useState([]);
  const [sortField, setSortField] = useState('date');
  const [sortDirection, setSortDirection] = useState('desc');
  const [ordersData, setOrdersData] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalSuppliers, setTotalSuppliers] = useState(0);
  const [totalProjects, setTotalProjects] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState(null);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [ordersPerPage, setOrdersPerPage] = useState(10);
  const [showExportToast, setShowExportToast] = useState(false);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const auth = JSON.parse(localStorage.getItem('auth'));
        const userId = auth?.userId;
        if (!userId) {
          setError('User ID not found in localStorage');
          setLoading(false);
          return;
        }

        const response = await axios.get(`https://roofingadminbackend.onrender.com/auth/getalluserorders/${userId}`);
        const { findOrders, findUsers, findSuppliers, findProject } = response.data || {};
        const orders = findOrders || [];

        setTotalUsers(findUsers || 0);
        setTotalSuppliers(findSuppliers || 0);
        setTotalProjects(findProject || 0);

        // Transform API data to match component structure
        const transformedOrders = orders.map(order => ({
          _id: order._id,
          id: order._id,
          jobReference: order.JobReference || 'N/A',
          client: order.userId?.email || 'Unknown Client',
          deliveryAddress: order.DeliveryAddress || 'N/A',
          orderContact: order.OrderContact || 'Unknown',
          pickupNotes: order.PickupNotes || 'N/A',
          notes: order.Notes || 'N/A',
          date: order.OrderDate,
          createdAt: order.createdAt,
          pdfUrl: order.pdf?.[0]?.url || null
        }));

        setOrdersData(transformedOrders);
      } catch (err) {
        setError('Failed to fetch orders: ' + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, ordersPerPage]);

  // Export to Excel function
  const exportToExcel = (data, filename = 'orders_report') => {
    try {
      // Prepare data for Excel
      const excelData = data.map(order => ({
        'Order ID': order.id,
        'Job Reference': order.jobReference,
        'Client Email': order.client,
        'Delivery Address': order.deliveryAddress,
        'Order Contact': order.orderContact,
        'Pickup Notes': order.pickupNotes,
        'Additional Notes': order.notes,
        'Order Date': order.date,
        'Created At': order.createdAt,
        'Has PDF': order.pdfUrl ? 'Yes' : 'No',
        'PDF URL': order.pdfUrl || 'N/A'
      }));

      // Create workbook and worksheet
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(excelData);

      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(wb, ws, 'Orders Report');

      // Generate Excel file and trigger download
      XLSX.writeFile(wb, `${filename}_${new Date().toISOString().split('T')[0]}.xlsx`);
      
      setShowExportToast(true);
      setTimeout(() => setShowExportToast(false), 2000);
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      showToastMessage('Error exporting data to Excel');
    }
  };

  // Export all orders
  const handleExportAllOrders = () => {
    exportToExcel(ordersData, 'all_orders_report');
  };

  // Export filtered orders
  const handleExportFilteredOrders = () => {
    exportToExcel(filteredOrders, 'filtered_orders_report');
  };

  // Export selected orders
  const handleExportSelectedOrders = () => {
    const selectedOrdersData = ordersData.filter(order => selectedOrders.includes(order.id));
    if (selectedOrdersData.length === 0) {
      showToastMessage('Please select orders to export');
      return;
    }
    exportToExcel(selectedOrdersData, 'selected_orders_report');
  };

  const showToastMessage = (message) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 3000);
  };

  const handleDeleteClick = (order) => {
    setOrderToDelete(order);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!orderToDelete || !orderToDelete._id) return;

    try {
      const auth = JSON.parse(localStorage.getItem('auth'));
      const userId = auth?.userId;
      if (!userId) {
        showToastMessage('User ID not found');
        return;
      }

      const response = await axios.delete(`https://roofingadminbackend.onrender.com/auth/deleteorder/${userId}/${orderToDelete._id}`);
      if (response.status === 200) {
        showToastMessage('Order deleted successfully');
        setOrdersData(prev => prev.filter(order => order._id !== orderToDelete._id));
        setShowDeleteModal(false);
        setOrderToDelete(null);
      } else {
        showToastMessage('Failed to delete order');
      }
    } catch (err) {
      showToastMessage('Error deleting order: ' + err.message);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setOrderToDelete(null);
  };

  // Compute dynamic stats based on counts
  const orderStats = [
    { 
      status: 'Total Users', 
      count: totalUsers, 
      icon: '👥' 
    },
    { 
      status: 'Total Suppliers', 
      count: totalSuppliers, 
      icon: '🏢' 
    },
    { 
      status: 'Total Projects', 
      count: totalProjects, 
      icon: '📋' 
    },
    { 
      status: 'Total Orders', 
      count: ordersData.length, 
      icon: '📦' 
    }
  ];

  // Filter orders based on active tab and search term
  const filteredOrders = ordersData.filter(order => {
    const matchesSearch = 
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.jobReference.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.deliveryAddress.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.orderContact.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.pickupNotes.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.notes.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (activeTab === 'all') return matchesSearch;
    return matchesSearch;
  });

  // Sort orders
  const sortedOrders = [...filteredOrders].sort((a, b) => {
    if (sortField === 'date') {
      return sortDirection === 'asc' 
        ? new Date(a.date) - new Date(b.date)
        : new Date(b.date) - new Date(a.date);
    }
    if (sortField === 'id') {
      return sortDirection === 'asc' 
        ? a.id.localeCompare(b.id)
        : b.id.localeCompare(a.id);
    }
    return 0;
  });

  // Pagination
  const getPaginatedOrders = () => {
    const startIndex = (currentPage - 1) * ordersPerPage;
    const endIndex = startIndex + ordersPerPage;
    return sortedOrders.slice(startIndex, endIndex);
  };

  const totalPages = Math.ceil(sortedOrders.length / ordersPerPage);

  const toggleOrderSelection = (orderId) => {
    setSelectedOrders(prev =>
      prev.includes(orderId)
        ? prev.filter(id => id !== orderId)
        : [...prev, orderId]
    );
  };

  const toggleSelectAll = () => {
    if (selectedOrders.length === getPaginatedOrders().length) {
      setSelectedOrders([]);
    } else {
      setSelectedOrders(getPaginatedOrders().map(order => order.id));
    }
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const handleViewPDF = (pdfUrl) => {
    if (pdfUrl) {
      window.open(pdfUrl, '_blank');
    } else {
      showToastMessage('No PDF available for this order');
    }
  };

  if (loading) {
    return (
      <div className="orders-screen">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading orders...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="orders-screen">
        <div className="error-container">
          <div className="error-icon">❌</div>
          <h3>Error Loading Orders</h3>
          <p>{error}</p>
          <button className="btn-primary" onClick={() => window.location.reload()}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="orders-screen">
        {/* Header Section */}
        <div className="orders-header">
          <div className="header-content">
            <h1 className="page-title">Order Management 📦</h1>
            <p className="page-subtitle">Manage and track all roofing projects and orders</p>
          </div>
          <div className="header-actions">
            <button className="btn-secondary export-btn" onClick={handleExportAllOrders}>
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Export Orders
            </button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="stats-grid">
          {orderStats.map((stat, index) => (
            <div key={stat.status} className="stat-card" style={{ animationDelay: `${index * 0.1}s` }}>
              <div className="stat-icon">{stat.icon}</div>
              <div className="stat-content">
                <h3>{stat.status}</h3>
                <div className="stat-value">{stat.count}</div>
                <div className="stat-trend">All active records</div>
              </div>
            </div>
          ))}
        </div>

        {/* Orders List Section */}
        <div className="content-card enhanced main-card">
          <div className="card-header-enhanced">
            <div className="card-title-section">
              <h2 className="card-title">Orders List 📋</h2>
              <span className="card-subtitle">Manage and monitor order activities</span>
            </div>
            <div className="card-controls">
              <div className="search-box">
                <svg className="search-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M21 21L16.514 16.506M19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <input
                  type="text"
                  placeholder="Search orders..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
              </div>
              <div className="rows-selector">
                <select 
                  value={ordersPerPage} 
                  onChange={(e) => setOrdersPerPage(Number(e.target.value))}
                  className="modern-select"
                >
                  <option value={5}>5 per page</option>
                  <option value={10}>10 per page</option>
                  <option value={25}>25 per page</option>
                  <option value={50}>50 per page</option>
                </select>
              </div>
            </div>
          </div>

          {/* Bulk Actions */}
          {selectedOrders.length > 0 && (
            <div className="bulk-actions-bar">
              <span className="selected-count">{selectedOrders.length} orders selected</span>
              <div className="bulk-buttons">
                <button className="btn-outline" onClick={handleExportSelectedOrders}>
                  Export Selected
                </button>
                <button className="btn-danger">Delete Selected</button>
              </div>
            </div>
          )}

          {/* Orders Table */}
          <div className="table-container">
            <table className="modern-table">
              <thead>
                <tr>
                  <th className="checkbox-cell">
                    <input
                      type="checkbox"
                      checked={selectedOrders.length === getPaginatedOrders().length && getPaginatedOrders().length > 0}
                      onChange={toggleSelectAll}
                      className="checkbox-input"
                    />
                  </th>
                  <th 
                    className="sortable" 
                    onClick={() => handleSort('id')}
                  >
                    Order ID
                    {sortField === 'id' && (
                      <span className="sort-indicator">
                        {sortDirection === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </th>
                  <th>Client & Project</th>
                  <th>Delivery Address</th>
                  <th>Contact</th>
                  <th>Pickup Notes</th>
                  <th>Notes</th>
                  <th 
                    className="sortable" 
                    onClick={() => handleSort('date')}
                  >
                    Date
                    {sortField === 'date' && (
                      <span className="sort-indicator">
                        {sortDirection === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {getPaginatedOrders().length === 0 ? (
                  <tr className="empty-row">
                    <td colSpan="9">
                      <div className="empty-state">
                        <div className="empty-icon">📦</div>
                        <h3>No orders found</h3>
                        <p>Try adjusting your search criteria</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  getPaginatedOrders().map((order, index) => (
                    <tr key={order.id} className="table-row">
                      <td className="checkbox-cell">
                        <input
                          type="checkbox"
                          checked={selectedOrders.includes(order.id)}
                          onChange={() => toggleOrderSelection(order.id)}
                          className="checkbox-input"
                        />
                      </td>
                      <td>
                        <span className="order-id">{order.id}</span>
                      </td>
                      <td>
                        <div className="client-info">
                          <div className="client-avatar">
                            {order.client.split('@')[0].split('').slice(0, 2).join('').toUpperCase()}
                          </div>
                          <div className="client-details">
                            <div className="client-name">{order.client}</div>
                            <div className="project-ref">{order.jobReference}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="text-cell" title={order.deliveryAddress}>
                          {order.deliveryAddress}
                        </div>
                      </td>
                      <td>
                        <span className="contact-badge">{order.orderContact}</span>
                      </td>
                      <td>
                        <div className="text-cell" title={order.pickupNotes}>
                          {order.pickupNotes}
                        </div>
                      </td>
                      <td>
                        <div className="text-cell" title={order.notes}>
                          {order.notes}
                        </div>
                      </td>
                      <td>
                        <span className="date-badge">{order.date}</span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button 
                            className="icon-btn view-btn"
                            onClick={() => handleViewPDF(order.pdfUrl)}
                            title="View PDF"
                          >
                            👁️
                          </button>
                          <button 
                            className="icon-btn delete-btn"
                            onClick={() => handleDeleteClick(order)}
                            title="Delete Order"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {sortedOrders.length > 0 && (
            <div className="pagination-enhanced">
              <button 
                className={`pagination-btn ${currentPage === 1 ? 'disabled' : ''}`}
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
              >
                ← Previous
              </button>
              
              <div className="pagination-info">
                Page {currentPage} of {totalPages} • {sortedOrders.length} orders
              </div>

              <button 
                className={`pagination-btn ${currentPage === totalPages ? 'disabled' : ''}`}
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
              >
                Next →
              </button>
            </div>
          )}
        </div>

        {/* Bottom Section - Quick Actions & Recent Activity */}
        <div className="bottom-section">
          {/* Quick Actions */}
          <div className="content-card enhanced bottom-card">
            <div className="card-header-enhanced">
              <div className="card-title-section">
                <h2 className="card-title">Quick Actions ⚡</h2>
                <span className="card-subtitle">Common operations</span>
              </div>
            </div>
            
            <div className="quick-actions-grid">
              <button className="action-card">
                <div className="action-icon">📝</div>
                <span className="action-label">Create Order</span>
              </button>
              <button className="action-card">
                <div className="action-icon">✅</div>
                <span className="action-label">Update Status</span>
              </button>
              <button className="action-card" onClick={handleExportAllOrders}>
                <div className="action-icon">📊</div>
                <span className="action-label">Generate Report</span>
              </button>
              <button className="action-card">
                <div className="action-icon">📧</div>
                <span className="action-label">Send Updates</span>
              </button>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="content-card enhanced bottom-card">
            <div className="card-header-enhanced">
              <div className="card-title-section">
                <h2 className="card-title">Recent Activity 📈</h2>
                <span className="card-subtitle">Latest order updates</span>
              </div>
            </div>
            
            <div className="activity-list">
              {ordersData.slice(-3).reverse().map((order) => (
                <div key={order.id} className="activity-item">
                  <div className="activity-icon">📦</div>
                  <div className="activity-content">
                    <p>New order <strong>{order.id}</strong> created</p>
                    <span className="activity-time">{new Date(order.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Order Status */}
          <div className="content-card enhanced bottom-card">
            <div className="card-header-enhanced">
              <div className="card-title-section">
                <h2 className="card-title">Order Status 📊</h2>
                <span className="card-subtitle">Distribution overview</span>
              </div>
            </div>
            
            <div className="status-overview">
              <div className="status-item">
                <div className="status-info">
                  <span className="status-label">All Orders</span>
                  <span className="status-count">{ordersData.length}</span>
                </div>
                <div className="status-bar">
                  <div className="status-progress" style={{ width: '100%' }}></div>
                </div>
              </div>
              <div className="status-item">
                <div className="status-info">
                  <span className="status-label">With PDF</span>
                  <span className="status-count">{ordersData.filter(o => o.pdfUrl).length}</span>
                </div>
                <div className="status-bar">
                  <div 
                    className="status-progress" 
                    style={{ 
                      width: ordersData.length > 0 ? `${(ordersData.filter(o => o.pdfUrl).length / ordersData.length) * 100}%` : '0%' 
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteModal && (
          <div className="modal-overlay">
            <div className="modal">
              <h3>Confirm Delete 🗑️</h3>
              <p>Are you sure you want to delete order <strong>{orderToDelete?.id}</strong>? This action cannot be undone.</p>
              <div className="modal-buttons">
                <button className="btn-secondary" onClick={cancelDelete}>
                  Cancel
                </button>
                <button className="btn-danger" onClick={confirmDelete}>
                  Delete Order
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Toast Notification */}
        {showToast && (
          <div className="toast success">
            {toastMessage}
          </div>
        )}

        {/* Export Toast Notification */}
        {showExportToast && (
          <div className="toast success">
            ✅ Excel file downloaded successfully
          </div>
        )}
      </div>

      <style jsx>{`
        .orders-screen {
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
          height: 400px;
          color: #ffffff;
        }

        .loading-spinner {
          width: 40px;
          height: 40px;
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

        /* Error State */
        .error-container {
          text-align: center;
          padding: 3rem 2rem;
          color: #ffffff;
        }

        .error-icon {
          font-size: 3rem;
          margin-bottom: 1rem;
        }

        .error-container h3 {
          color: #ffffff;
          margin-bottom: 1rem;
        }

        .error-container p {
          color: #cccccc;
          margin-bottom: 2rem;
        }

        /* Header Section */
        .orders-header {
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

        .page-title {
          font-size: 2.5rem;
          font-weight: 800;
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
          align-items: center;
        }

        /* Buttons - Fixed Export Button Size */
        .btn-primary, .btn-secondary, .btn-outline, .btn-danger {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.75rem 1.5rem;
          border: 1px solid #333333;
          border-radius: 10px;
          font-size: 0.875rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          height: fit-content;
        }

        .export-btn {
          padding: 0.75rem 1.5rem !important;
          font-size: 0.875rem !important;
        }

        .btn-primary {
          background: #ffffff;
          color: #000000;
          border-color: #ffffff;
        }

        .btn-primary:hover {
          background: #cccccc;
          border-color: #cccccc;
        }

        .btn-secondary {
          background: #000000;
          color: #ffffff;
        }

        .btn-secondary:hover {
          background: #1a1a1a;
          border-color: #555555;
        }

        .btn-outline {
          background: transparent;
          color: #ffffff;
          border-color: #333333;
        }

        .btn-outline:hover {
          background: #1a1a1a;
        }

        .btn-danger {
          background: #000000;
          color: #ef4444;
          border-color: #ef4444;
        }

        .btn-danger:hover {
          background: rgba(239, 68, 68, 0.1);
        }

        /* Stats Grid */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 1.5rem;
          margin-bottom: 2rem;
        }

        .stat-card {
          background: #1a1a1a;
          border: 1px solid #333333;
          border-radius: 16px;
          padding: 1.5rem;
          animation: slideInUp 0.6s ease-out both;
          transition: all 0.3s ease;
        }

        .stat-card:hover {
          transform: translateY(-5px);
          border-color: #555555;
          box-shadow: 0 8px 32px rgba(255, 255, 255, 0.05);
        }

        .stat-icon {
          font-size: 2rem;
          margin-bottom: 1rem;
        }

        .stat-content h3 {
          font-size: 0.875rem;
          font-weight: 600;
          color: #cccccc;
          margin: 0 0 0.5rem 0;
        }

        .stat-value {
          font-size: 2.5rem;
          font-weight: 800;
          color: #ffffff;
          margin-bottom: 0.25rem;
        }

        .stat-trend {
          font-size: 0.75rem;
          color: #888888;
        }

        /* Main Card */
        .main-card {
          margin-bottom: 1.5rem;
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

        /* Search Box */
        .search-box {
          position: relative;
          min-width: 250px;
        }

        .search-icon {
          position: absolute;
          left: 1rem;
          top: 50%;
          transform: translateY(-50%);
          width: 18px;
          height: 18px;
          color: #888888;
        }

        .search-input {
          width: 100%;
          padding: 0.75rem 1rem 0.75rem 2.5rem;
          background: #000000;
          border: 1px solid #333333;
          border-radius: 10px;
          color: #ffffff;
          font-size: 0.875rem;
          transition: all 0.2s ease;
        }

        .search-input:focus {
          outline: none;
          border-color: #555555;
        }

        .search-input::placeholder {
          color: #888888;
        }

        /* Modern Select */
        .modern-select {
          background: #000000;
          border: 1px solid #333333;
          color: #ffffff;
          padding: 0.75rem 1rem;
          border-radius: 10px;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .modern-select:hover {
          border-color: #555555;
        }

        /* Bulk Actions */
        .bulk-actions-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem;
          background: #000000;
          border: 1px solid #333333;
          border-radius: 10px;
          margin-bottom: 1rem;
        }

        .selected-count {
          color: #ffffff;
          font-weight: 600;
        }

        .bulk-buttons {
          display: flex;
          gap: 0.5rem;
        }

        /* Table Styles */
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
          white-space: nowrap;
        }

        .modern-table td {
          padding: 1rem;
          border-bottom: 1px solid #333333;
          white-space: nowrap;
        }

        .table-row:hover td {
          background: rgba(255, 255, 255, 0.02);
        }

        .empty-row td {
          padding: 0;
        }

        .checkbox-cell {
          width: 40px;
        }

        .checkbox-input {
          width: 18px;
          height: 18px;
          border: 2px solid #333333;
          border-radius: 4px;
          background: transparent;
          cursor: pointer;
        }

        .checkbox-input:checked {
          background: #ffffff;
          border-color: #ffffff;
        }

        .sortable {
          cursor: pointer;
          user-select: none;
          transition: color 0.2s ease;
        }

        .sortable:hover {
          color: #ffffff;
        }

        .sort-indicator {
          margin-left: 0.5rem;
          font-weight: bold;
        }

        .order-id {
          font-family: 'Monaco', 'Menlo', monospace;
          font-size: 0.75rem;
          font-weight: 600;
          color: #ffffff;
        }

        .client-info {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .client-avatar {
          width: 32px;
          height: 32px;
          background: #333333;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          font-weight: 600;
          font-size: 0.75rem;
          flex-shrink: 0;
        }

        .client-details {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .client-name {
          color: #ffffff;
          font-weight: 600;
          margin-bottom: 0.125rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .project-ref {
          color: #888888;
          font-size: 0.75rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .text-cell {
          color: #cccccc;
          font-size: 0.875rem;
          max-width: 200px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .contact-badge {
          background: #000000;
          color: #ffffff;
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 600;
          border: 1px solid #333333;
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
          border-radius: 8px;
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
          background: #1a1a1a;
          border-color: #555555;
        }

        .view-btn:hover {
          color: #3B82F6;
        }

        .delete-btn:hover {
          color: #EF4444;
        }

        /* Empty State */
        .empty-state {
          text-align: center;
          padding: 3rem 2rem;
          color: #888888;
        }

        .empty-icon {
          font-size: 3rem;
          margin-bottom: 1rem;
        }

        .empty-state h3 {
          color: #ffffff;
          margin-bottom: 0.5rem;
        }

        /* Enhanced Pagination */
        .pagination-enhanced {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 1.5rem;
          padding-top: 1.5rem;
          border-top: 1px solid #333333;
        }

        .pagination-btn {
          padding: 0.75rem 1.5rem;
          border: 1px solid #333333;
          background: #000000;
          color: #ffffff;
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.2s ease;
          font-size: 0.875rem;
          font-weight: 600;
        }

        .pagination-btn:hover:not(.disabled) {
          background: #1a1a1a;
          border-color: #555555;
        }

        .pagination-btn.disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .pagination-info {
          color: #888888;
          font-size: 0.875rem;
        }

        /* Bottom Section */
        .bottom-section {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 1.5rem;
          margin-top: 1.5rem;
        }

        .bottom-card {
          height: fit-content;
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
        }

        .action-card:hover {
          background: #1a1a1a;
          border-color: #555555;
          color: #ffffff;
          transform: translateY(-2px);
        }

        .action-icon {
          font-size: 1.5rem;
        }

        .action-label {
          font-size: 0.75rem;
          font-weight: 600;
          text-align: center;
        }

        /* Activity List */
        .activity-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .activity-item {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          padding: 0.75rem;
          background: #000000;
          border: 1px solid #333333;
          border-radius: 10px;
          transition: all 0.2s ease;
        }

        .activity-item:hover {
          background: #1a1a1a;
          border-color: #555555;
        }

        .activity-icon {
          width: 24px;
          height: 24px;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.875rem;
          flex-shrink: 0;
        }

        .activity-content {
          flex: 1;
        }

        .activity-content p {
          color: #ffffff;
          font-size: 0.875rem;
          margin: 0 0 0.25rem 0;
          line-height: 1.4;
        }

        .activity-time {
          color: #888888;
          font-size: 0.75rem;
        }

        /* Status Overview */
        .status-overview {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .status-item {
          animation: slideInLeft 0.4s ease-out both;
        }

        .status-info {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.5rem;
        }

        .status-label {
          color: #ffffff;
          font-weight: 500;
        }

        .status-count {
          color: #888888;
          font-size: 0.875rem;
          font-weight: 600;
        }

        .status-bar {
          height: 6px;
          background: #333333;
          border-radius: 3px;
          overflow: hidden;
        }

        .status-progress {
          height: 100%;
          background: #ffffff;
          border-radius: 3px;
          transition: width 1s ease-in-out;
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
          z-index: 1000;
          padding: 1rem;
        }

        .modal {
          background: #1a1a1a;
          border: 1px solid #333333;
          border-radius: 16px;
          padding: 2rem;
          max-width: 400px;
          width: 100%;
          color: #ffffff;
        }

        .modal h3 {
          color: #ffffff;
          margin-bottom: 1rem;
          font-size: 1.5rem;
          font-weight: 700;
        }

        .modal p {
          color: #cccccc;
          margin-bottom: 1.5rem;
          line-height: 1.5;
        }

        .modal-buttons {
          display: flex;
          gap: 1rem;
        }

        .modal-buttons button {
          flex: 1;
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

        @keyframes slideInLeft {
          from {
            opacity: 0;
            transform: translateX(-30px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(100%);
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
          .bottom-section {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 768px) {
          .orders-header {
            flex-direction: column;
            gap: 1rem;
          }

          .header-actions {
            width: 100%;
            justify-content: stretch;
          }

          .header-actions button {
            flex: 1;
            justify-content: center;
          }

          .stats-grid {
            grid-template-columns: 1fr;
          }

          .card-header-enhanced {
            flex-direction: column;
            gap: 1rem;
          }

          .card-controls {
            width: 100%;
          }

          .search-box {
            min-width: auto;
          }

          .bulk-actions-bar {
            flex-direction: column;
            gap: 1rem;
            align-items: stretch;
          }

          .bulk-buttons {
            justify-content: stretch;
          }

          .bulk-buttons button {
            flex: 1;
          }

          .pagination-enhanced {
            flex-direction: column;
            gap: 1rem;
          }

          .quick-actions-grid {
            grid-template-columns: 1fr;
          }

          .bottom-section {
            grid-template-columns: 1fr;
          }

          .modal-buttons {
            flex-direction: column;
          }

          .modern-table {
            font-size: 0.75rem;
          }

          .modern-table th,
          .modern-table td {
            padding: 0.5rem;
          }

          .text-cell {
            max-width: 150px;
          }
        }

        @media (max-width: 480px) {
          .page-title {
            font-size: 2rem;
          }

          .stat-value {
            font-size: 2rem;
          }

          .action-card {
            padding: 1rem 0.5rem;
          }

          .modal {
            padding: 1.5rem;
          }

          .text-cell {
            max-width: 120px;
          }
        }
      `}</style>
    </>
  );
};

export default OrdersScreen;