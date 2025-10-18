import React, { useState, useEffect } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';

const SupplierEmailScreen = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSuppliers, setSelectedSuppliers] = useState([]);
  const [sortField, setSortField] = useState('date');
  const [sortDirection, setSortDirection] = useState('desc');
  const [suppliersData, setSuppliersData] = useState([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalTeammates, setTotalTeammates] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [supplierToDelete, setSupplierToDelete] = useState(null);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [showExportToast, setShowExportToast] = useState(false);

  useEffect(() => {
    const fetchSuppliers = async () => {
      try {
        const auth = JSON.parse(localStorage.getItem('auth'));
        const userId = auth?.userId;
        if (!userId) {
          setError('User ID not found in localStorage');
          setLoading(false);
          return;
        }

        const response = await axios.get(`https://roofingadminbackend.onrender.com/auth/fetchallsuppliers/${userId}`,{withCredentials:true});
        const { suppliers, TotalOrders, TotalUser, TotalTeammates } = response.data || {};

        setTotalOrders(TotalOrders || 0);
        setTotalUsers(TotalUser || 0);
        setTotalTeammates(TotalTeammates || 0);

        // Transform API data to match component structure
        const transformedSuppliers = suppliers.flatMap(supplierGroup => 
          supplierGroup.suppliers.map(supplier => ({
            _id: supplier._id,
            id: supplier._id,
            supplierEmail: supplierGroup.SupplierEmail,
            supplierName: supplier.SupplierName,
            userEmail: supplier.userId?.email || 'No User',
            description: supplier.SupplierDescription || 'No description',
            image: supplier.SupplierImage?.[0]?.url || null,
            createdAt: supplier.createdAt,
            date: new Date(supplier.createdAt).toLocaleDateString()
          }))
        );

        setSuppliersData(transformedSuppliers);
      } catch (err) {
        setError('Failed to fetch suppliers: ' + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSuppliers();
  }, []);

  // Export to Excel function
  const exportToExcel = (data, filename = 'suppliers_report') => {
    try {
      // Prepare data for Excel
      const excelData = data.map(supplier => ({
        'Supplier ID': supplier.id,
        'Supplier Email': supplier.supplierEmail,
        'Supplier Name': supplier.supplierName,
        'User Email': supplier.userEmail,
        'Description': supplier.description,
        'Created Date': supplier.date,
        'Has Image': supplier.image ? 'Yes' : 'No',
        'Image URL': supplier.image || 'N/A'
      }));

      // Create workbook and worksheet
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(excelData);

      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(wb, ws, 'Suppliers Report');

      // Generate Excel file and trigger download
      XLSX.writeFile(wb, `${filename}_${new Date().toISOString().split('T')[0]}.xlsx`);
      
      setShowExportToast(true);
      setTimeout(() => setShowExportToast(false), 2000);
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      showToastMessage('Error exporting data to Excel');
    }
  };

  // Export all suppliers
  const handleExportAllSuppliers = () => {
    exportToExcel(suppliersData, 'all_suppliers_report');
  };

  // Export filtered suppliers
  const handleExportFilteredSuppliers = () => {
    exportToExcel(filteredSuppliers, 'filtered_suppliers_report');
  };

  // Export selected suppliers
  const handleExportSelectedSuppliers = () => {
    const selectedSuppliersData = suppliersData.filter(supplier => selectedSuppliers.includes(supplier.id));
    if (selectedSuppliersData.length === 0) {
      showToastMessage('Please select suppliers to export');
      return;
    }
    exportToExcel(selectedSuppliersData, 'selected_suppliers_report');
  };

  const showToastMessage = (message) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 3000);
  };

  const handleDeleteClick = (supplier) => {
    setSupplierToDelete(supplier);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (!supplierToDelete || !supplierToDelete._id) return;

    try {
      const auth = JSON.parse(localStorage.getItem('auth'));
      const userId = auth?.userId;
      if (!userId) {
        showToastMessage('User ID not found');
        return;
      }

      const response = await axios.delete(`https://roofingadminbackend.onrender.com/auth/deletesupplier/${userId}/${supplierToDelete._id}`);
      if (response.status === 200) {
        showToastMessage('Supplier deleted successfully');
        setSuppliersData(prev => prev.filter(supplier => supplier._id !== supplierToDelete._id));
        setShowDeleteModal(false);
        setSupplierToDelete(null);
      } else {
        showToastMessage('Failed to delete supplier');
      }
    } catch (err) {
      showToastMessage('Error deleting supplier: ' + err.message);
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setSupplierToDelete(null);
  };

  // Compute dynamic stats based on counts
  const supplierStats = [
    { 
      status: 'Total Orders', 
      count: totalOrders, 
      color: '#3B82F6', 
      icon: '📦' 
    },
    { 
      status: 'Total Users', 
      count: totalUsers, 
      color: '#F59E0B', 
      icon: '👥' 
    },
    { 
      status: 'Total Teammates', 
      count: totalTeammates, 
      color: '#10B981', 
      icon: '👨‍💼' 
    },
    { 
      status: 'Total Suppliers', 
      count: suppliersData.length, 
      color: '#8B5CF6', 
      icon: '🏢' 
    }
  ];

  // Filter suppliers based on active tab and search term
  const filteredSuppliers = suppliersData.filter(supplier => {
    const matchesSearch = 
      supplier.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.supplierEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.supplierName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.userEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
      supplier.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (activeTab === 'all') return matchesSearch;
    return matchesSearch;
  });

  // Sort suppliers
  const sortedSuppliers = [...filteredSuppliers].sort((a, b) => {
    if (sortField === 'date') {
      return sortDirection === 'asc' 
        ? new Date(a.createdAt) - new Date(b.createdAt)
        : new Date(b.createdAt) - new Date(a.createdAt);
    }
    if (sortField === 'email') {
      return sortDirection === 'asc' 
        ? a.supplierEmail.localeCompare(b.supplierEmail)
        : b.supplierEmail.localeCompare(a.supplierEmail);
    }
    if (sortField === 'name') {
      return sortDirection === 'asc' 
        ? a.supplierName.localeCompare(b.supplierName)
        : b.supplierName.localeCompare(a.supplierName);
    }
    return 0;
  });

  const toggleSupplierSelection = (supplierId) => {
    setSelectedSuppliers(prev =>
      prev.includes(supplierId)
        ? prev.filter(id => id !== supplierId)
        : [...prev, supplierId]
    );
  };

  const toggleSelectAll = () => {
    if (selectedSuppliers.length === filteredSuppliers.length) {
      setSelectedSuppliers([]);
    } else {
      setSelectedSuppliers(filteredSuppliers.map(supplier => supplier.id));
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

  const handleViewImage = (imageUrl) => {
    if (imageUrl) {
      window.open(imageUrl, '_blank');
    } else {
      alert('No image available for this supplier.');
    }
  };

  if (loading) {
    return (
      <div className="suppliers-screen">
        <div style={{ textAlign: 'center', padding: '2rem', color: '#ffffff' }}>
          Loading suppliers...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="suppliers-screen">
        <div style={{ textAlign: 'center', padding: '2rem', color: '#EF4444' }}>
          {error}
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="suppliers-screen" style={{color:'white'}}>
        {/* Header Section */}
        <div className="suppliers-header">
          <div className="header-left">
            <h1 className="page-title">Supplier Management</h1>
            <p className="page-subtitle">Manage and track all suppliers and their emails</p>
          </div>
          <div className="header-actions">
            <button className="btn-secondary" onClick={handleExportAllSuppliers}>
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Export Suppliers
            </button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="stats-overview">
          {supplierStats.map((stat, index) => (
            <div key={stat.status} className="stat-card" style={{ animationDelay: `${index * 0.1}s` }}>
              <div className="stat-icon" style={{ backgroundColor: `${stat.color}20`, color: stat.color }}>
                <span className="stat-emoji">{stat.icon}</span>
              </div>
              <div className="stat-content">
                <h3>{stat.status}</h3>
                <div className="stat-value">{stat.count}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Main Content */}
        <div className="suppliers-content">
          {/* Left Side - Suppliers List */}
          <div className="suppliers-list-section">
            <div className="section-header">
              <div className="search-filter">
                <div className="search-box">
                  <svg className="search-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M21 21L16.514 16.506M19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <input
                    type="text"
                    placeholder="Search suppliers by email, name, user email, or description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="search-input"
                  />
                </div>
                <div className="filter-tabs">
                  {['all'].map(tab => (
                    <button
                      key={tab}
                      className={`filter-tab ${activeTab === tab ? 'active' : ''}`}
                      onClick={() => setActiveTab(tab)}
                    >
                      {tab.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bulk-actions">
                {selectedSuppliers.length > 0 && (
                  <div className="selected-count">
                    {selectedSuppliers.length} selected
                  </div>
                )}
                <button className="btn-outline" onClick={handleExportSelectedSuppliers}>
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Export Selected
                </button>
                <button className="btn-outline">
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M3 6H5H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6H19Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Delete
                </button>
              </div>
            </div>

            <div className="suppliers-table">
              <div className="table-header">
                <div className="table-row">
                  <div className="table-cell checkbox">
                    <input
                      type="checkbox"
                      checked={selectedSuppliers.length === filteredSuppliers.length && filteredSuppliers.length > 0}
                      onChange={toggleSelectAll}
                      className="checkbox-input"
                    />
                  </div>
                  <div className="table-cell supplier-id">
                    Supplier ID
                  </div>
                  <div className="table-cell supplier-email" onClick={() => handleSort('email')}>
                    Supplier Email
                    {sortField === 'email' && (
                      <span className="sort-indicator">
                        {sortDirection === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </div>
                  <div className="table-cell supplier-name" onClick={() => handleSort('name')}>
                    Supplier Name
                    {sortField === 'name' && (
                      <span className="sort-indicator">
                        {sortDirection === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </div>
                  <div className="table-cell user-email">User Email</div>
                  <div className="table-cell description">Description</div>
                  <div className="table-cell date" onClick={() => handleSort('date')}>
                    Created Date
                    {sortField === 'date' && (
                      <span className="sort-indicator">
                        {sortDirection === 'asc' ? '↑' : '↓'}
                      </span>
                    )}
                  </div>
                  <div className="table-cell actions">Actions</div>
                </div>
              </div>

              <div className="table-body">
                {sortedSuppliers.length === 0 ? (
                  <div className="table-row" style={{ textAlign: 'center', color: '#999999', padding: '2rem' }}>
                    No suppliers found matching the criteria.
                  </div>
                ) : (
                  sortedSuppliers.map((supplier, index) => (
                    <div key={supplier.id} className="table-row" style={{ animationDelay: `${index * 0.05}s` }}>
                      <div className="table-cell checkbox">
                        <input
                          type="checkbox"
                          checked={selectedSuppliers.includes(supplier.id)}
                          onChange={() => toggleSupplierSelection(supplier.id)}
                          className="checkbox-input"
                        />
                      </div>
                      <div className="table-cell supplier-id">
                        <div className="supplier-number">{supplier.id}</div>
                      </div>
                      <div className="table-cell supplier-email">
                        <div className="email-info">
                          <div className="email-avatar">
                            {supplier.supplierEmail.split('@')[0].substring(0, 2).toUpperCase()}
                          </div>
                          <div className="email-details">
                            <div className="email-address">{supplier.supplierEmail}</div>
                          </div>
                        </div>
                      </div>
                      <div className="table-cell supplier-name">
                        <div className="name-value">{supplier.supplierName}</div>
                      </div>
                      <div className="table-cell user-email">
                        <div className="user-email-value">{supplier.userEmail}</div>
                      </div>
                      <div className="table-cell description">
                        <div className="description-value" title={supplier.description}>
                          {supplier.description.length > 30 ? supplier.description.substring(0, 30) + '...' : supplier.description}
                        </div>
                      </div>
                      <div className="table-cell date">
                        <div className="date-value">{supplier.date}</div>
                      </div>
                      <div className="table-cell actions">
                        <div className="action-buttons">
                          <button className="action-btn view" title="View Image" onClick={() => handleViewImage(supplier.image)}>
                            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M1 12C1 12 5 4 12 4C19 4 23 12 23 12C23 12 19 20 12 20C5 20 1 12 1 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              <path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          </button>
                          <button className="action-btn delete" title="Delete Supplier" onClick={() => handleDeleteClick(supplier)}>
                            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                              <path d="M3 6H5H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              <path d="M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6H19Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Side - Analytics & Actions */}
          <div className="suppliers-analytics">
            <div className="analytics-card">
              <h3 className="card-title">Quick Actions</h3>
              <div className="quick-actions">
                <button className="quick-action-btn">
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Add New Supplier
                </button>
                <button className="quick-action-btn">
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Update Supplier
                </button>
                <button className="quick-action-btn" onClick={handleExportAllSuppliers}>
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9 17.25V21L12 18.75L15 21V17.25M19.5 16.5C19.5 15.3065 19.0259 14.1619 18.182 13.318C17.3381 12.4741 16.1935 12 15 12H5.625C4.72989 12 3.87145 12.3556 3.23851 12.9885C2.60558 13.6215 2.25 14.4799 2.25 15.375C2.25 16.2701 2.60558 17.1285 3.23851 17.7615C3.87145 18.3944 4.72989 18.75 5.625 18.75H15C16.1935 18.75 17.3381 18.2759 18.182 17.432C19.0259 16.5881 19.5 15.4435 19.5 16.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Generate Report
                </button>
                <button className="quick-action-btn">
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M22 6L12 13L2 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Contact Suppliers
                </button>
              </div>
            </div>

            <div className="analytics-card">
              <h3 className="card-title">Recent Suppliers</h3>
              <div className="activity-feed">
                {suppliersData.slice(-3).reverse().map((supplier) => (
                  <div key={supplier.id} className="activity-item">
                    <div className="activity-icon new">🏢</div>
                    <div className="activity-content">
                      <p>New supplier <strong>{supplier.supplierName}</strong> added</p>
                      <span className="activity-time">{supplier.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteModal && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h2>Confirm Delete</h2>
              <p>Are you sure you want to delete supplier <strong>{supplierToDelete?.supplierName}</strong>? This action cannot be undone.</p>
              <div className="modal-actions">
                <button className="btn-secondary" onClick={cancelDelete}>
                  Cancel
                </button>
                <button className="btn-primary" onClick={confirmDelete}>
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Toast Notification */}
        {showToast && (
          <div className="toast">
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
        .suppliers-screen {
          padding: 0;
        }

        /* Header Section */
        .suppliers-header {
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

        .btn-primary, .btn-secondary, .btn-outline {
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

        .btn-outline {
          background: transparent;
          color: #ef4444;
          border: 1px solid rgba(239, 68, 68, 0.3);
        }

        .btn-outline:hover {
          background: rgba(239, 68, 68, 0.1);
        }

        .btn-primary svg, .btn-secondary svg, .btn-outline svg {
          width: 18px;
          height: 18px;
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
          animation: slideInUp 0.6s ease-out both;
          transition: all 0.3s ease-in-out;
        }

        .stat-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 20px 40px -12px rgba(0, 0, 0, 0.3);
          border-color: rgba(255, 255, 255, 0.2);
        }

        .stat-icon {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 1rem;
        }

        .stat-emoji {
          font-size: 1.5rem;
        }

        .stat-content h3 {
          font-size: 0.875rem;
          font-weight: 600;
          color: #cccccc;
          margin: 0 0 0.5rem 0;
        }

        .stat-value {
          font-size: 1.875rem;
          font-weight: 700;
          color: #ffffff;
          margin-bottom: 0.25rem;
        }

        /* Main Content Layout */
        .suppliers-content {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 2rem;
        }

        /* Suppliers List Section */
        .suppliers-list-section {
          background: rgba(18, 18, 18, 0.8);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          padding: 1.5rem;
          backdrop-filter: blur(20px);
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
        }

        .search-filter {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          flex: 1;
        }

        .search-box {
          position: relative;
          min-width: 300px;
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

        .filter-tabs {
          display: flex;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          padding: 0.25rem;
        }

        .filter-tab {
          padding: 0.5rem 1rem;
          background: transparent;
          border: none;
          border-radius: 8px;
          color: #cccccc;
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease-in-out;
        }

        .filter-tab.active {
          background: rgba(255, 255, 255, 0.1);
          color: #ffffff;
        }

        .bulk-actions {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .selected-count {
          color: #cccccc;
          font-size: 0.875rem;
          font-weight: 500;
        }

        /* Suppliers Table */
        .suppliers-table {
          overflow: hidden;
        }

        .table-header {
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .table-row {
          display: grid;
          grid-template-columns: 0.5fr 1fr 1.5fr 1.5fr 1.5fr 2fr 1fr 0.5fr;
          gap: 1rem;
          padding: 1rem;
          align-items: center;
        }

        .table-body .table-row {
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          transition: all 0.2s ease-in-out;
          animation: slideInRight 0.4s ease-out both;
        }

        .table-body .table-row:hover {
          background: rgba(255, 255, 255, 0.02);
        }

        .table-body .table-row:last-child {
          border-bottom: none;
        }

        .table-cell {
          display: flex;
          align-items: center;
        }

        .table-cell.supplier-email,
        .table-cell.supplier-name,
        .table-cell.date {
          cursor: pointer;
          user-select: none;
          transition: color 0.2s ease-in-out;
        }

        .table-cell.supplier-email:hover,
        .table-cell.supplier-name:hover,
        .table-cell.date:hover {
          color: #ffffff;
        }

        .sort-indicator {
          margin-left: 0.25rem;
          font-weight: bold;
        }

        .checkbox-input {
          width: 16px;
          height: 16px;
          border: 2px solid rgba(255, 255, 255, 0.2);
          border-radius: 4px;
          background: transparent;
          cursor: pointer;
        }

        .checkbox-input:checked {
          background: #ffffff;
          border-color: #ffffff;
        }

        .supplier-number {
          font-family: 'Monaco', 'Menlo', monospace;
          font-size: 0.75rem;
          font-weight: 600;
          color: #ffffff;
        }

        .email-info {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
        }

        .email-avatar {
          width: 32px;
          height: 32px;
          background: linear-gradient(135deg, #667eea, #764ba2);
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          font-weight: 600;
          font-size: 0.75rem;
          flex-shrink: 0;
        }

        .email-details {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .email-address {
          color: #ffffff;
          font-weight: 600;
          margin-bottom: 0.125rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .name-value,
        .user-email-value,
        .description-value {
          color: #cccccc;
          font-size: 0.75rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .user-email-value {
          font-weight: 500;
          color: #ffffff;
        }

        .date-value {
          color: #999999;
          font-size: 0.875rem;
        }

        .action-buttons {
          display: flex;
          gap: 0.5rem;
        }

        .action-btn {
          width: 32px;
          height: 32px;
          border: none;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease-in-out;
        }

        .action-btn.view {
          background: rgba(59, 130, 246, 0.1);
          color: #3B82F6;
        }

        .action-btn.view:hover {
          background: rgba(59, 130, 246, 0.2);
        }

        .action-btn.delete {
          background: rgba(239, 68, 68, 0.1);
          color: #EF4444;
        }

        .action-btn.delete:hover {
          background: rgba(239, 68, 68, 0.2);
        }

        .action-btn svg {
          width: 16px;
          height: 16px;
        }

        /* Suppliers Analytics */
        .suppliers-analytics {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .analytics-card {
          background: rgba(18, 18, 18, 0.8);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          padding: 1.5rem;
          backdrop-filter: blur(20px);
        }

        .card-title {
          font-size: 1.125rem;
          font-weight: 700;
          color: #ffffff;
          margin: 0 0 1.5rem 0;
        }

        /* Quick Actions */
        .quick-actions {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .quick-action-btn {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 1rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          color: #cccccc;
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease-in-out;
          animation: fadeIn 0.6s ease-out both;
        }

        .quick-action-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          border-color: rgba(255, 255, 255, 0.2);
          color: #ffffff;
          transform: translateX(4px);
        }

        .quick-action-btn svg {
          width: 18px;
          height: 18px;
        }

        /* Activity Feed */
        .activity-feed {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .activity-item {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          padding: 0.75rem;
          background: rgba(255, 255, 255, 0.02);
          border-radius: 8px;
          transition: all 0.2s ease-in-out;
        }

        .activity-item:hover {
          background: rgba(255, 255, 255, 0.05);
        }

        .activity-icon {
          width: 24px;
          height: 24px;
          border-radius: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          flex-shrink: 0;
        }

        .activity-icon.new {
          background: rgba(99, 102, 241, 0.1);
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
          color: #999999;
          font-size: 0.75rem;
        }

        /* Modal Styles */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .modal-content {
          background: rgba(18, 18, 18, 0.95);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          padding: 2rem;
          max-width: 400px;
          width: 90%;
          backdrop-filter: blur(20px);
        }

        .modal-content h2 {
          color: #ffffff;
          margin-bottom: 1rem;
        }

        .modal-content p {
          color: #cccccc;
          margin-bottom: 1.5rem;
        }

        .modal-actions {
          display: flex;
          gap: 1rem;
          justify-content: flex-end;
        }

        /* Toast Styles */
        .toast {
          position: fixed;
          bottom: 2rem;
          right: 2rem;
          background: #10B981;
          color: white;
          padding: 1rem 1.5rem;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
          z-index: 1001;
          animation: slideInRight 0.3s ease-out;
        }

        .toast.success {
          background: #10B981;
          border-left: 4px solid #059669;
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
        @media (max-width: 1024px) {
          .suppliers-content {
            grid-template-columns: 1fr;
          }

          .section-header {
            flex-direction: column;
            gap: 1rem;
            align-items: stretch;
          }

          .search-filter {
            flex-direction: column;
            gap: 1rem;
          }

          .search-box {
            min-width: auto;
          }

          .table-row {
            grid-template-columns: 1fr;
            gap: 0.5rem;
            padding: 1rem 0;
          }

          .table-cell {
            justify-content: space-between;
            padding: 0.25rem 0;
          }

          .table-cell::before {
            content: attr(data-label);
            font-weight: 600;
            color: #cccccc;
            margin-right: 1rem;
          }
        }

        @media (max-width: 768px) {
          .suppliers-header {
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
            grid-template-columns: 1fr;
          }

          .modal-actions {
            flex-direction: column-reverse;
          }
        }
      `}</style>
    </>
  );
};

export default SupplierEmailScreen;