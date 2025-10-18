import React, { useState, useEffect } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';

const UsersScreen = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [usersData, setUsersData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [showDeleteToast, setShowDeleteToast] = useState(false);
  const [showUpdateToast, setShowUpdateToast] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [userToEdit, setUserToEdit] = useState(null);
  const [editUsername, setEditUsername] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [showExportToast, setShowExportToast] = useState(false);

  const fetchUsers = async () => {
    try {
      const response = await axios.get('https://roofingadminbackend.onrender.com/auth/allusersfetch', { withCredentials: true });
      setUsersData(response.data.users || []);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, rowsPerPage]);

  // Export to Excel function
  const exportToExcel = (data, filename = 'users_report') => {
    try {
      // Prepare data for Excel
      const excelData = data.map(user => ({
        'User ID': user._id,
        'Username': user.username,
        'Email': user.email,
        'Order Count': user.orderCount,
        'Project Count': user.projectCount,
        'Supplier Count': user.supplierCount,
        'Activity Level': getUserActivityLevel(user.projectCount)
      }));

      // Create workbook and worksheet
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(excelData);

      // Add worksheet to workbook
      XLSX.utils.book_append_sheet(wb, ws, 'Users Report');

      // Generate Excel file and trigger download
      XLSX.writeFile(wb, `${filename}_${new Date().toISOString().split('T')[0]}.xlsx`);
      
      setShowExportToast(true);
      setTimeout(() => setShowExportToast(false), 2000);
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      alert('Error exporting data to Excel');
    }
  };

  // Export all users
  const handleExportAllUsers = () => {
    exportToExcel(usersData, 'all_users_report');
  };

  // Export filtered users
  const handleExportFilteredUsers = () => {
    exportToExcel(filteredUsers, 'filtered_users_report');
  };

  // Export selected users
  const handleExportSelectedUsers = () => {
    const selectedUsersData = usersData.filter(user => selectedUsers.includes(user._id));
    if (selectedUsersData.length === 0) {
      alert('Please select users to export');
      return;
    }
    exportToExcel(selectedUsersData, 'selected_users_report');
  };

  // Helper function to determine activity level
  const getUserActivityLevel = (projectCount) => {
    if (projectCount >= 0 && projectCount <= 3) return 'Low Activity';
    if (projectCount >= 4 && projectCount <= 6) return 'Medium Activity';
    if (projectCount >= 7) return 'High Activity';
    return 'No Activity';
  };

  const totalUsers = usersData.length;
  const totalActive = totalUsers;
  const avgProjects = totalUsers > 0 ? Math.round(usersData.reduce((sum, user) => sum + user.projectCount, 0) / totalUsers) : 0;
  const totalSuppliers = usersData.reduce((sum, user) => sum + user.supplierCount, 0);

  const projectRanges = [
    { role: 'Low Activity (0-3)', count: usersData.filter(u => u.projectCount >= 0 && u.projectCount <= 3).length },
    { role: 'Medium (4-6)', count: usersData.filter(u => u.projectCount >= 4 && u.projectCount <= 6).length },
    { role: 'High (7+)', count: usersData.filter(u => u.projectCount >= 7).length }
  ];

  const statusStats = [
    { status: 'Active', count: totalActive }
  ];

  // Filter users based on search term
  const filteredUsers = usersData.filter(user => {
    const matchesSearch = user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const paginatedUsers = filteredUsers.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

  const totalPages = Math.ceil(filteredUsers.length / rowsPerPage);

  const toggleUserSelection = (userId) => {
    setSelectedUsers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const toggleSelectAll = () => {
    if (selectedUsers.length === paginatedUsers.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(paginatedUsers.map(user => user._id));
    }
  };

  const getInitials = (username) => {
    const names = username.split(' ');
    return (names[0].charAt(0) + (names[1] ? names[1].charAt(0) : names[0].charAt(1))).toUpperCase();
  };

  const openDeleteModal = (userId) => {
    setUserToDelete(userId);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (userToDelete) {
      try {
        const auth = JSON.parse(localStorage.getItem('auth'));
        const adminUserId = auth?.userId;
        if (!adminUserId) {
          console.error('No admin user ID found');
          return;
        }
        const response = await axios.delete(`https://roofingadminbackend.onrender.com/auth/deleteusers/${adminUserId}/${userToDelete}`, { withCredentials: true });
        if (response.status === 200) {
          setShowDeleteToast(true);
          setTimeout(() => setShowDeleteToast(false), 2000);
          fetchUsers();
        }
      } catch (error) {
        console.error('Delete failed:', error);
      }
    }
    setShowDeleteModal(false);
    setUserToDelete(null);
  };

  const openEditModal = (user) => {
    setUserToEdit(user);
    setEditUsername(user.username);
    setEditEmail(user.email);
    setEditPassword('');
    setShowEditModal(true);
  };

  const confirmEdit = async () => {
    if (!userToEdit) return;

    const updateData = {};
    if (editUsername !== userToEdit.username) updateData.username = editUsername;
    if (editEmail !== userToEdit.email) updateData.email = editEmail;
    if (editPassword) updateData.password = editPassword;

    if (Object.keys(updateData).length === 0) {
      setShowEditModal(false);
      setUserToEdit(null);
      return;
    }

    try {
      const auth = JSON.parse(localStorage.getItem('auth'));
      const adminUserId = auth?.userId;
      if (!adminUserId) {
        console.error('No admin user ID found');
        return;
      }
      const response = await axios.put(`https://roofingadminbackend.onrender.com/auth/updateusers/${adminUserId}/${userToEdit._id}`, updateData, { withCredentials: true });
      if (response.status === 200) {
        setShowUpdateToast(true);
        setTimeout(() => setShowUpdateToast(false), 2000);
        fetchUsers();
      }
    } catch (error) {
      console.error('Update failed:', error);
    }
    setShowEditModal(false);
    setUserToEdit(null);
    setEditUsername('');
    setEditEmail('');
    setEditPassword('');
  };

  if (loading) {
    return (
      <div className="users-screen">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="users-screen">
        {/* Header Section */}
        <div className="users-header">
          <div className="header-content">
            <h1 className="page-title">User Management 👥</h1>
            <p className="page-subtitle">Manage team members and their permissions</p>
          </div>
          <div className="header-actions">
            <button className="btn-secondary" onClick={handleExportAllUsers}>
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Export Users
            </button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-content">
              <h3>Total Users</h3>
              <div className="stat-value">{totalUsers}</div>
              <div className="stat-trend">All registered users</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <h3>Active Users</h3>
              <div className="stat-value">{totalActive}</div>
              <div className="stat-trend up">100% active rate</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-content">
              <h3>Avg. Projects</h3>
              <div className="stat-value">{avgProjects}</div>
              <div className="stat-trend">Per user</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon">🏢</div>
            <div className="stat-content">
              <h3>Total Suppliers</h3>
              <div className="stat-value">{totalSuppliers}</div>
              <div className="stat-trend">Across all users</div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="main-content-grid">
          {/* User List Section */}
          <div className="content-card enhanced">
            <div className="card-header-enhanced">
              <div className="card-title-section">
                <h2 className="card-title">User List 📋</h2>
                <span className="card-subtitle">Manage and monitor user activities</span>
              </div>
              <div className="card-controls">
                <div className="search-box">
                  <svg className="search-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M21 21L16.514 16.506M19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <input
                    type="text"
                    placeholder="Search users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="search-input"
                  />
                </div>
                <div className="rows-selector">
                  <select 
                    value={rowsPerPage} 
                    onChange={(e) => setRowsPerPage(Number(e.target.value))}
                    className="modern-select"
                  >
                    <option value={10}>10 per page</option>
                    <option value={25}>25 per page</option>
                    <option value={50}>50 per page</option>
                    <option value={100}>100 per page</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Bulk Actions */}
            {selectedUsers.length > 0 && (
              <div className="bulk-actions-bar">
                <span className="selected-count">{selectedUsers.length} users selected</span>
                <div className="bulk-buttons">
                  <button className="btn-outline" onClick={handleExportSelectedUsers}>
                    Export Selected
                  </button>
                  <button className="btn-danger">Delete Selected</button>
                </div>
              </div>
            )}

            {/* Users Table */}
            <div className="table-container">
              <table className="modern-table">
                <thead>
                  <tr>
                    <th className="checkbox-cell">
                      <input
                        type="checkbox"
                        checked={selectedUsers.length === paginatedUsers.length && paginatedUsers.length > 0}
                        onChange={toggleSelectAll}
                        className="checkbox-input"
                      />
                    </th>
                    <th>User</th>
                    <th>Orders</th>
                    <th>Projects</th>
                    <th>Suppliers</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedUsers.map((user, index) => (
                    <tr key={user._id} className="table-row">
                      <td className="checkbox-cell">
                        <input
                          type="checkbox"
                          checked={selectedUsers.includes(user._id)}
                          onChange={() => toggleUserSelection(user._id)}
                          className="checkbox-input"
                        />
                      </td>
                      <td>
                        <div className="user-info">
                          <div className="user-avatar">
                            {getInitials(user.username)}
                          </div>
                          <div className="user-details">
                            <div className="user-name">{user.username}</div>
                            <div className="user-email">{user.email}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="count-badge">{user.orderCount}</span>
                      </td>
                      <td>
                        <span className="count-badge">{user.projectCount}</span>
                      </td>
                      <td>
                        <span className="count-badge">{user.supplierCount}</span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button 
                            className="icon-btn edit-btn"
                            onClick={() => openEditModal(user)}
                            title="Edit User"
                          >
                            ✏️
                          </button>
                          <button 
                            className="icon-btn delete-btn"
                            onClick={() => openDeleteModal(user._id)}
                            title="Delete User"
                          >
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {filteredUsers.length > 0 && (
              <div className="pagination-enhanced">
                <button 
                  className={`pagination-btn ${currentPage === 1 ? 'disabled' : ''}`}
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                >
                  ← Previous
                </button>
                
                <div className="pagination-info">
                  Page {currentPage} of {totalPages} • {filteredUsers.length} users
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

            {filteredUsers.length === 0 && (
              <div className="empty-state">
                <div className="empty-icon">👥</div>
                <h3>No users found</h3>
                <p>Try adjusting your search criteria</p>
              </div>
            )}
          </div>

          {/* Analytics Sidebar */}
          <div className="sidebar-cards">
            {/* Project Activity */}
            <div className="content-card enhanced">
              <div className="card-header-enhanced">
                <div className="card-title-section">
                  <h2 className="card-title">Project Activity 📈</h2>
                  <span className="card-subtitle">User engagement levels</span>
                </div>
              </div>
              
              <div className="analytics-list">
                {projectRanges.map((stat, index) => (
                  <div key={stat.role} className="analytics-item">
                    <div className="analytics-info">
                      <span className="analytics-label">{stat.role}</span>
                      <span className="analytics-count">{stat.count} users</span>
                    </div>
                    <div className="analytics-bar">
                      <div 
                        className="analytics-progress"
                        style={{ 
                          width: totalUsers > 0 ? `${(stat.count / totalUsers) * 100}%` : '0%'
                        }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Status Overview */}
            <div className="content-card enhanced">
              <div className="card-header-enhanced">
                <div className="card-title-section">
                  <h2 className="card-title">Status Overview ✅</h2>
                  <span className="card-subtitle">User account status</span>
                </div>
              </div>
              
              <div className="status-list">
                {statusStats.map((stat, index) => (
                  <div key={stat.status} className="status-item">
                    <div className="status-indicator"></div>
                    <div className="status-info">
                      <span className="status-label">{stat.status}</span>
                      <span className="status-count">{stat.count} users</span>
                    </div>
                    <div className="status-percentage">
                      {Math.round((stat.count / totalUsers) * 100)}%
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
                  <span className="card-subtitle">Common operations</span>
                </div>
              </div>
              
              <div className="quick-actions-grid">
                <button className="action-card">
                  <div className="action-icon">📥</div>
                  <span className="action-label">Import Users</span>
                </button>
                <button className="action-card" onClick={handleExportAllUsers}>
                  <div className="action-icon">📊</div>
                  <span className="action-label">Generate Report</span>
                </button>
                <button className="action-card">
                  <div className="action-icon">⚙️</div>
                  <span className="action-label">Settings</span>
                </button>
                <button className="action-card" onClick={fetchUsers}>
                  <div className="action-icon">🔄</div>
                  <span className="action-label">Refresh Data</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Modals */}
        {showDeleteModal && (
          <div className="modal-overlay">
            <div className="modal">
              <h3>Confirm Delete 🗑️</h3>
              <p>Are you sure you want to delete this user? This action cannot be undone.</p>
              <div className="modal-buttons">
                <button onClick={confirmDelete} className="btn-danger">Delete User</button>
                <button onClick={() => setShowDeleteModal(false)} className="btn-secondary">Cancel</button>
              </div>
            </div>
          </div>
        )}

        {showEditModal && (
          <div className="modal-overlay">
            <div className="modal">
              <h3>Edit User ✏️</h3>
              <div className="modal-form">
                <div className="form-group">
                  <label>Username</label>
                  <input
                    type="text"
                    value={editUsername}
                    onChange={(e) => setEditUsername(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label>Password (optional)</label>
                  <input
                    type="password"
                    value={editPassword}
                    onChange={(e) => setEditPassword(e.target.value)}
                    placeholder="Leave empty to keep current"
                    className="form-input"
                  />
                </div>
              </div>
              <div className="modal-buttons">
                <button onClick={confirmEdit} className="btn-primary">Update User</button>
                <button onClick={() => { setShowEditModal(false); setUserToEdit(null); }} className="btn-secondary">Cancel</button>
              </div>
            </div>
          </div>
        )}

        {/* Toasts */}
        {showDeleteToast && (
          <div className="toast success">
            ✅ User deleted successfully
          </div>
        )}

        {showUpdateToast && (
          <div className="toast success">
            ✅ User updated successfully
          </div>
        )}

        {showExportToast && (
          <div className="toast success">
            ✅ Excel file downloaded successfully
          </div>
        )}
      </div>

      <style jsx>{`
        .users-screen {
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

        /* Header Section */
        .users-header {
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
        }

        /* Buttons */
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

        .stat-trend.up {
          color: #22c55e;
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
        }

        .modern-table td {
          padding: 1rem;
          border-bottom: 1px solid #333333;
        }

        .table-row:hover td {
          background: rgba(255, 255, 255, 0.02);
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

        .user-info {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .user-avatar {
          width: 40px;
          height: 40px;
          background: #333333;
          border-radius: 10px;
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

        .user-name {
          color: #ffffff;
          font-weight: 600;
          margin-bottom: 0.125rem;
        }

        .user-email {
          color: #888888;
          font-size: 0.75rem;
        }

        .count-badge {
          background: #000000;
          color: #ffffff;
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.875rem;
          font-weight: 600;
          border: 1px solid #333333;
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

        .edit-btn:hover {
          color: #3B82F6;
        }

        .delete-btn:hover {
          color: #EF4444;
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

        /* Analytics Styles */
        .analytics-list, .status-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .analytics-item, .status-item {
          animation: slideInLeft 0.4s ease-out both;
        }

        .analytics-info, .status-info {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.5rem;
        }

        .analytics-label, .status-label {
          color: #ffffff;
          font-weight: 500;
        }

        .analytics-count, .status-count {
          color: #888888;
          font-size: 0.875rem;
        }

        .analytics-bar {
          height: 6px;
          background: #333333;
          border-radius: 3px;
          overflow: hidden;
        }

        .analytics-progress {
          height: 100%;
          background: #ffffff;
          border-radius: 3px;
          transition: width 1s ease-in-out;
        }

        .status-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem;
          background: #000000;
          border: 1px solid #333333;
          border-radius: 10px;
        }

        .status-indicator {
          width: 8px;
          height: 8px;
          background: #22c55e;
          border-radius: 50%;
        }

        .status-info {
          flex: 1;
          margin-bottom: 0;
        }

        .status-percentage {
          color: #ffffff;
          font-weight: 600;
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

        .modal-form {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .form-group label {
          color: #cccccc;
          font-size: 0.875rem;
          font-weight: 600;
        }

        .form-input {
          background: #000000;
          border: 1px solid #333333;
          color: #ffffff;
          padding: 0.75rem;
          border-radius: 8px;
          font-size: 0.875rem;
          transition: all 0.2s ease;
        }

        .form-input:focus {
          outline: none;
          border-color: #555555;
        }

        .form-input::placeholder {
          color: #888888;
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
            grid-template-columns: repeat(2, 1fr);
            display: grid;
          }
        }

        @media (max-width: 768px) {
          .users-header {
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

          .sidebar-cards {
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
        }
      `}</style>
    </>
  );
};

export default UsersScreen;