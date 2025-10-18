import React, { useState, useEffect } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';

const UserTeammateScreen = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [teammatesData, setTeammatesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalProjects, setTotalProjects] = useState(0);
  const [totalOrders, setTotalOrders] = useState(0);
  const [showExportToast, setShowExportToast] = useState(false);

  useEffect(() => {
    const fetchTeammates = async () => {
      try {
        const auth = JSON.parse(localStorage.getItem('auth'));
        const userId = auth?.userId;
        if (!userId) {
          setError('User ID not found in localStorage');
          setLoading(false);
          return;
        }

        const response = await axios.get(`https://roofingadminbackend.onrender.com/auth/fetchuserteammates/${userId}`);
        const { data, success, message, TotalUsers, TotalProject, TotalOrders } = response.data;
        
        if (success) {
          setTeammatesData(data || []);
          setTotalUsers(TotalUsers || 0);
          setTotalProjects(TotalProject || 0);
          setTotalOrders(TotalOrders || 0);
        } else {
          setError(message || 'Failed to fetch teammates data');
        }
      } catch (err) {
        setError('Failed to fetch teammates: ' + err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTeammates();
  }, []);

  // Export to Excel function
  const exportToExcel = (data, filename = 'team_management_report') => {
    try {
      // Prepare data for primary users sheet
      const primaryUsersData = data.map(user => ({
        'User ID': user.userId,
        'User Email': user.email,
        'Teammates Count': user.teammates.length,
        'User Type': 'Primary User'
      }));

      // Prepare data for teammates sheet
      const teammatesData = data.flatMap(user =>
        user.teammates.map(teammate => ({
          'Primary User Email': user.email,
          'Teammate ID': teammate.teammateId,
          'Teammate Email': teammate.email,
          'Relationship Type': 'Team Member'
        }))
      );

      // Create workbook
      const wb = XLSX.utils.book_new();

      // Add primary users sheet
      const primaryUsersWs = XLSX.utils.json_to_sheet(primaryUsersData);
      XLSX.utils.book_append_sheet(wb, primaryUsersWs, 'Primary Users');

      // Add teammates sheet
      const teammatesWs = XLSX.utils.json_to_sheet(teammatesData);
      XLSX.utils.book_append_sheet(wb, teammatesWs, 'Team Members');

      // Add summary sheet
      const summaryData = [
        ['Team Management Report Summary'],
        [''],
        ['Total Primary Users', totalUsers],
        ['Total Projects', totalProjects],
        ['Total Orders', totalOrders],
        ['Total Team Connections', data.reduce((total, user) => total + user.teammates.length, 0)],
        [''],
        ['Generated on', new Date().toLocaleString()]
      ];
      const summaryWs = XLSX.utils.aoa_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(wb, summaryWs, 'Summary');

      // Generate Excel file and trigger download
      XLSX.writeFile(wb, `${filename}_${new Date().toISOString().split('T')[0]}.xlsx`);
      
      setShowExportToast(true);
      setTimeout(() => setShowExportToast(false), 3000);
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      alert('Error exporting data to Excel');
    }
  };

  // Export all data
  const handleExportAllData = () => {
    exportToExcel(teammatesData, 'complete_team_report');
  };

  // Export filtered data
  const handleExportFilteredData = () => {
    exportToExcel(filteredData, 'filtered_team_report');
  };

  // Filter data based on search term
  const filteredData = teammatesData.filter(user =>
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.teammates.some(teammate => 
      teammate.email.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  // Compute stats with new data
  const teamStats = [
    { 
      status: 'Total Users', 
      count: totalUsers, 
      color: '#3B82F6', 
      icon: '👥',
      description: 'Registered users in system'
    },
    { 
      status: 'Total Projects', 
      count: totalProjects, 
      color: '#10B981', 
      icon: '📋',
      description: 'Active projects'
    },
    { 
      status: 'Total Orders', 
      count: totalOrders, 
      color: '#F59E0B', 
      icon: '📦',
      description: 'Completed orders'
    },
    { 
      status: 'Team Connections', 
      count: teammatesData.reduce((total, user) => total + user.teammates.length, 0), 
      color: '#8B5CF6', 
      icon: '🤝',
      description: 'Active team relationships'
    }
  ];

  // Function to get initials for avatar
  const getInitials = (email) => {
    if (!email || email === 'N/A') return '?';
    const username = email.split('@')[0];
    return username.charAt(0).toUpperCase();
  };

  // Function to get background color based on email
  const getAvatarColor = (email) => {
    if (!email || email === 'N/A') return '#6B7280';
    
    const colors = [
      'linear-gradient(135deg, #667eea, #764ba2)',
      'linear-gradient(135deg, #f093fb, #f5576c)',
      'linear-gradient(135deg, #4facfe, #00f2fe)',
      'linear-gradient(135deg, #43e97b, #38f9d7)',
      'linear-gradient(135deg, #fa709a, #fee140)',
      'linear-gradient(135deg, #a8edea, #fed6e3)',
      'linear-gradient(135deg, #ffecd2, #fcb69f)'
    ];
    
    const hash = email.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    
    return colors[Math.abs(hash) % colors.length];
  };

  if (loading) {
    return (
      <div className="teammates-screen">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading team data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="teammates-screen">
        <div className="error-state">
          <div className="error-icon">⚠️</div>
          <h3>Error Loading Data</h3>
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
      <div className="teammates-screen">
        {/* Header Section */}
        <div className="teammates-header">
          <div className="header-left">
            <h1 className="page-title">Team Management</h1>
            <p className="page-subtitle">Manage users, teammates, and track system overview</p>
          </div>
          <div className="header-actions">
            <button className="btn-secondary" onClick={handleExportAllData}>
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Export Data
            </button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="stats-overview">
          {teamStats.map((stat, index) => (
            <div key={stat.status} className="stat-card" style={{ animationDelay: `${index * 0.1}s` }}>
              <div className="stat-icon" style={{ backgroundColor: `${stat.color}20`, color: stat.color }}>
                <span className="stat-emoji">{stat.icon}</span>
              </div>
              <div className="stat-content">
                <h3>{stat.status}</h3>
                <div className="stat-value">{stat.count.toLocaleString()}</div>
                <p className="stat-description">{stat.description}</p>
              </div>
              <div className="stat-trend">
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M23 6L13.5 15.5L8.5 10.5L1 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M17 6H23V12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>
          ))}
        </div>

        {/* Main Content */}
        <div className="teammates-content">
          {/* Left Side - Teammates Tree */}
          <div className="teammates-tree-section">
            <div className="section-header">
              <div className="search-filter">
                <div className="search-box">
                  <svg className="search-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M21 21L16.514 16.506M19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <input
                    type="text"
                    placeholder="Search users or teammates by email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="search-input"
                  />
                  {searchTerm && (
                    <button className="clear-search" onClick={() => setSearchTerm('')}>
                      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>
                  )}
                </div>
                <div className="results-count">
                  {filteredData.length} of {teammatesData.length} users shown
                </div>
              </div>
              <div className="export-filtered">
                <button className="btn-outline" onClick={handleExportFilteredData}>
                  Export Filtered
                </button>
              </div>
            </div>

            <div className="teammates-tree">
              {filteredData.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">👥</div>
                  <h3>No users found</h3>
                  <p>Try adjusting your search terms</p>
                </div>
              ) : (
                filteredData.map((user, userIndex) => (
                  <div key={user.userId} className="user-team-group" style={{ animationDelay: `${userIndex * 0.1}s` }}>
                    {/* User Card */}
                    <div className="user-card">
                      <div className="user-avatar" style={{ background: getAvatarColor(user.email) }}>
                        {getInitials(user.email)}
                      </div>
                      <div className="user-info">
                        <div className="user-email">{user.email}</div>
                        <div className="user-role">Primary User</div>
                      </div>
                      <div className="team-count">
                        <span className="count-badge">
                          {user.teammates.length} teammate{user.teammates.length !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>

                    {/* Teammates Container */}
                    {user.teammates.length > 0 && (
                      <div className="teammates-container">
                        <div className="connection-line"></div>
                        <div className="teammates-grid">
                          {user.teammates.map((teammate, teammateIndex) => (
                            <div key={teammate.teammateId} className="teammate-card" style={{ animationDelay: `${teammateIndex * 0.05}s` }}>
                              <div className="teammate-avatar" style={{ background: getAvatarColor(teammate.email) }}>
                                {getInitials(teammate.email)}
                              </div>
                              <div className="teammate-info">
                                <div className="teammate-email">{teammate.email}</div>
                                <div className="teammate-role">Team Member</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {user.teammates.length === 0 && (
                      <div className="no-teammates">
                        <div className="no-teammates-icon">🤝</div>
                        <div className="no-teammates-text">No teammates assigned yet</div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right Side - Analytics & Quick Actions */}
          <div className="teammates-analytics">
            <div className="analytics-card">
              <h3 className="card-title">Quick Actions ⚡</h3>
              <div className="quick-actions">
                <button className="quick-action-btn">
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Add New User
                </button>
                <button className="quick-action-btn">
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Manage Teams
                </button>
                <button className="quick-action-btn" onClick={handleExportAllData}>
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
                  Send Invites
                </button>
              </div>
            </div>

            <div className="analytics-card">
              <h3 className="card-title">Team Insights 📊</h3>
              <div className="insights-list">
                <div className="insight-item">
                  <div className="insight-icon" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3B82F6' }}>
                    👥
                  </div>
                  <div className="insight-content">
                    <p>Average teammates per user</p>
                    <div className="insight-value">
                      {teammatesData.length > 0 
                        ? (teammatesData.reduce((sum, user) => sum + user.teammates.length, 0) / teammatesData.length).toFixed(1)
                        : 0
                      }
                    </div>
                  </div>
                </div>
                <div className="insight-item">
                  <div className="insight-icon" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10B981' }}>
                    🤝
                  </div>
                  <div className="insight-content">
                    <p>Users with teammates</p>
                    <div className="insight-value">
                      {teammatesData.filter(user => user.teammates.length > 0).length} / {teammatesData.length}
                    </div>
                  </div>
                </div>
                <div className="insight-item">
                  <div className="insight-icon" style={{ background: 'rgba(139, 92, 246, 0.1)', color: '#8B5CF6' }}>
                    📈
                  </div>
                  <div className="insight-content">
                    <p>Team coverage</p>
                    <div className="insight-value">
                      {teammatesData.length > 0 
                        ? Math.round((teammatesData.filter(user => user.teammates.length > 0).length / teammatesData.length) * 100) 
                        : 0
                      }%
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="analytics-card">
              <h3 className="card-title">Recent Activity 📈</h3>
              <div className="activity-feed">
                {teammatesData.slice(-3).reverse().map((user, index) => (
                  <div key={user.userId} className="activity-item">
                    <div className="activity-icon" style={{ 
                      background: user.teammates.length > 0 ? 'rgba(16, 185, 129, 0.1)' : 'rgba(156, 163, 175, 0.1)',
                      color: user.teammates.length > 0 ? '#10B981' : '#9CA3AF'
                    }}>
                      {user.teammates.length > 0 ? '👥' : '👤'}
                    </div>
                    <div className="activity-content">
                      <p>
                        <strong>{user.email}</strong> has {user.teammates.length} teammate{user.teammates.length !== 1 ? 's' : ''}
                      </p>
                      <span className="activity-time">Active user</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Export Toast Notification */}
        {showExportToast && (
          <div className="toast success">
            ✅ Excel report downloaded successfully
          </div>
        )}
      </div>

      <style jsx>{`
        .teammates-screen {
          padding: 0;
          color: white;
          min-height: 100vh;
        }

        /* Header Section */
        .teammates-header {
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
          color: #3B82F6;
          border: 1px solid rgba(59, 130, 246, 0.3);
        }

        .btn-outline:hover {
          background: rgba(59, 130, 246, 0.1);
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
          position: relative;
          overflow: hidden;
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

        .stat-description {
          font-size: 0.75rem;
          color: #999999;
          margin: 0;
        }

        .stat-trend {
          position: absolute;
          top: 1rem;
          right: 1rem;
          color: #10B981;
        }

        .stat-trend svg {
          width: 20px;
          height: 20px;
        }

        /* Main Content Layout */
        .teammates-content {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 2rem;
        }

        /* Teammates Tree Section */
        .teammates-tree-section {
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
          flex: 1;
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

        .clear-search {
          position: absolute;
          right: 1rem;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: #999999;
          cursor: pointer;
          padding: 0.25rem;
          border-radius: 4px;
          transition: all 0.2s ease-in-out;
        }

        .clear-search:hover {
          background: rgba(255, 255, 255, 0.1);
          color: #ffffff;
        }

        .clear-search svg {
          width: 16px;
          height: 16px;
        }

        .results-count {
          color: #999999;
          font-size: 0.875rem;
          white-space: nowrap;
        }

        .export-filtered {
          display: flex;
          align-items: center;
        }

        /* Teammates Tree */
        .teammates-tree {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .user-team-group {
          animation: slideInRight 0.4s ease-out both;
        }

        .user-card {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1.5rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          transition: all 0.3s ease-in-out;
        }

        .user-card:hover {
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(255, 255, 255, 0.2);
          transform: translateX(8px);
        }

        .user-avatar, .teammate-avatar {
          width: 48px;
          height: 48px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ffffff;
          font-weight: 700;
          font-size: 1.125rem;
          flex-shrink: 0;
        }

        .user-info, .teammate-info {
          flex: 1;
          min-width: 0;
        }

        .user-email, .teammate-email {
          color: #ffffff;
          font-weight: 600;
          margin-bottom: 0.25rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .user-role, .teammate-role {
          color: #999999;
          font-size: 0.875rem;
        }

        .team-count {
          display: flex;
          align-items: center;
        }

        .count-badge {
          background: rgba(59, 130, 246, 0.2);
          color: #3B82F6;
          padding: 0.375rem 0.75rem;
          border-radius: 20px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        /* Teammates Container */
        .teammates-container {
          position: relative;
          margin-top: 1rem;
          margin-left: 2rem;
        }

        .connection-line {
          position: absolute;
          left: -1rem;
          top: 0;
          bottom: 0;
          width: 2px;
          background: linear-gradient(to bottom, rgba(59, 130, 246, 0.3), rgba(59, 130, 246, 0.1));
        }

        .teammates-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 1rem;
        }

        .teammate-card {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 1rem;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 8px;
          transition: all 0.2s ease-in-out;
          animation: slideInRight 0.4s ease-out both;
        }

        .teammate-card:hover {
          background: rgba(255, 255, 255, 0.06);
          border-color: rgba(255, 255, 255, 0.1);
          transform: translateX(4px);
        }

        .teammate-avatar {
          width: 40px;
          height: 40px;
          font-size: 1rem;
        }

        /* No Teammates State */
        .no-teammates {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 2rem;
          color: #666666;
          text-align: center;
          background: rgba(255, 255, 255, 0.02);
          border: 1px dashed rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          margin-top: 1rem;
        }

        .no-teammates-icon {
          font-size: 2rem;
          margin-bottom: 0.5rem;
          opacity: 0.5;
        }

        .no-teammates-text {
          font-size: 0.875rem;
          margin-bottom: 1rem;
        }

        /* Teammates Analytics */
        .teammates-analytics {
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

        /* Insights List */
        .insights-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .insight-item {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          padding: 0.75rem;
          background: rgba(255, 255, 255, 0.02);
          border-radius: 8px;
          transition: all 0.2s ease-in-out;
        }

        .insight-item:hover {
          background: rgba(255, 255, 255, 0.05);
        }

        .insight-icon {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.875rem;
          flex-shrink: 0;
        }

        .insight-content {
          flex: 1;
        }

        .insight-content p {
          color: #cccccc;
          font-size: 0.875rem;
          margin: 0 0 0.25rem 0;
          line-height: 1.4;
        }

        .insight-value {
          color: #ffffff;
          font-size: 0.875rem;
          font-weight: 600;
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
          width: 32px;
          height: 32px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.875rem;
          font-weight: 600;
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
          color: #999999;
          font-size: 0.75rem;
        }

        /* Loading State */
        .loading-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 4rem;
          text-align: center;
        }

        .loading-spinner {
          width: 40px;
          height: 40px;
          border: 3px solid rgba(255, 255, 255, 0.1);
          border-top: 3px solid #3B82F6;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 1rem;
        }

        /* Error State */
        .error-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 4rem;
          text-align: center;
        }

        .error-icon {
          font-size: 3rem;
          margin-bottom: 1rem;
        }

        .error-state h3 {
          color: #EF4444;
          margin-bottom: 0.5rem;
        }

        .error-state p {
          color: #cccccc;
          margin-bottom: 2rem;
        }

        /* Empty State */
        .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 4rem;
          text-align: center;
        }

        .empty-icon {
          font-size: 3rem;
          margin-bottom: 1rem;
          opacity: 0.5;
        }

        .empty-state h3 {
          color: #ffffff;
          margin-bottom: 0.5rem;
        }

        .empty-state p {
          color: #999999;
        }

        /* Toast Styles */
        .toast {
          position: fixed;
          bottom: 2rem;
          right: 2rem;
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

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        /* Responsive Design */
        @media (max-width: 1024px) {
          .teammates-content {
            grid-template-columns: 1fr;
          }

          .teammates-grid {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 768px) {
          .teammates-header {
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

          .search-filter {
            flex-direction: column;
            gap: 1rem;
          }

          .section-header {
            flex-direction: column;
            gap: 1rem;
            align-items: stretch;
          }

          .export-filtered {
            justify-content: center;
          }

          .user-card, .teammate-card {
            flex-direction: column;
            text-align: center;
            gap: 0.75rem;
          }
        }

        @media (max-width: 480px) {
          .stats-overview {
            grid-template-columns: 1fr;
          }

          .search-box {
            min-width: auto;
          }
        }
      `}</style>
    </>
  );
};

export default UserTeammateScreen;