import React, { useState } from 'react';

const EmailsScreen = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEmails, setSelectedEmails] = useState([]);
  const [composeOpen, setComposeOpen] = useState(false);

  // Demo email data - User/Teammate emails
  const userEmails = [
    {
      id: 1,
      sender: 'John Smith',
      email: 'john.smith@commercialroofers.com',
      subject: 'Project Update: Factory Roof Repair',
      preview: 'The factory roof repair project is ahead of schedule. We have completed 80% of the work and expect to finish by next Friday...',
      date: '2024-01-20 14:30',
      read: true,
      priority: 'normal',
      category: 'project-update',
      attachments: 2
    },
    {
      id: 2,
      sender: 'Sarah Chen',
      email: 'sarah.chen@commercialroofers.com',
      subject: 'Material Delivery Confirmation',
      preview: 'The roofing materials for the Tech Park project have been delivered. All items match the order specifications...',
      date: '2024-01-20 11:15',
      read: false,
      priority: 'high',
      category: 'logistics',
      attachments: 1
    },
    {
      id: 3,
      sender: 'Mike Johnson',
      email: 'mike.johnson@commercialroofers.com',
      subject: 'Quality Inspection Report - Shopping Mall',
      preview: 'Completed the quality inspection for the shopping mall project. Found minor issues in section B that need addressing...',
      date: '2024-01-19 16:45',
      read: true,
      priority: 'normal',
      category: 'inspection',
      attachments: 3
    },
    {
      id: 4,
      sender: 'Emily Davis',
      email: 'emily.davis@commercialroofers.com',
      subject: 'Client Meeting Scheduled - Metro Centers',
      preview: 'Scheduled a client meeting with Metro Centers for next Tuesday at 2 PM to discuss the stadium roof maintenance project...',
      date: '2024-01-19 09:20',
      read: false,
      priority: 'medium',
      category: 'meeting',
      attachments: 0
    }
  ];

  // Demo email data - Supplier emails
  const supplierEmails = [
    {
      id: 101,
      sender: 'Roofing Materials Inc.',
      email: 'orders@roofingmaterials.com',
      subject: 'Order #RM-2847 Shipping Confirmation',
      preview: 'Your order for commercial roofing shingles and insulation materials has been shipped via FedEx. Tracking number: 7834-2873-4592...',
      date: '2024-01-20 13:45',
      read: true,
      priority: 'normal',
      category: 'shipping',
      attachments: 1
    },
    {
      id: 102,
      sender: 'Safety Equipment Co.',
      email: 'sales@safetyequip.com',
      subject: 'New Safety Gear Catalog 2024',
      preview: 'Check out our new 2024 safety equipment catalog featuring the latest in fall protection and roofing safety gear...',
      date: '2024-01-20 10:30',
      read: false,
      priority: 'low',
      category: 'catalog',
      attachments: 1
    },
    {
      id: 103,
      sender: 'Industrial Tools Ltd.',
      email: 'support@industrialtools.com',
      subject: 'Your Equipment Maintenance Reminder',
      preview: 'This is a reminder that your roofing nailers and compressors are due for scheduled maintenance next month...',
      date: '2024-01-19 15:20',
      read: true,
      priority: 'medium',
      category: 'maintenance',
      attachments: 0
    },
    {
      id: 104,
      sender: 'Construction Supply Hub',
      email: 'billing@supplyhub.com',
      subject: 'Invoice #CH-8472 Due Soon',
      preview: 'Friendly reminder that your invoice for gutter systems and drainage materials is due on January 25th, 2024...',
      date: '2024-01-19 08:15',
      read: false,
      priority: 'high',
      category: 'billing',
      attachments: 1
    }
  ];

  const emailStats = [
    { type: 'Total Emails', count: 8, unread: 4, color: '#6366F1', icon: '📧' },
    { type: 'User/Teammate', count: 4, unread: 2, color: '#10B981', icon: '👥' },
    { type: 'Suppliers', count: 4, unread: 2, color: '#F59E0B', icon: '🏢' },
    { type: 'High Priority', count: 2, unread: 1, color: '#EF4444', icon: '⚠️' }
  ];

  const categories = [
    { name: 'All', count: 8, color: '#6366F1' },
    { name: 'Project Updates', count: 3, color: '#10B981' },
    { name: 'Logistics', count: 2, color: '#F59E0B' },
    { name: 'Billing', count: 1, color: '#EF4444' },
    { name: 'Meetings', count: 1, color: '#8B5CF6' },
    { name: 'Inspections', count: 1, color: '#06B6D4' }
  ];

  // Combine all emails for search and filtering
  const allEmails = [...userEmails, ...supplierEmails];

  // Filter emails based on active tab and search term
  const filteredEmails = allEmails.filter(email => {
    const matchesSearch = 
      email.sender.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.preview.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (activeTab === 'all') return matchesSearch;
    if (activeTab === 'unread') return matchesSearch && !email.read;
    if (activeTab === 'user') return matchesSearch && userEmails.some(e => e.id === email.id);
    if (activeTab === 'supplier') return matchesSearch && supplierEmails.some(e => e.id === email.id);
    return matchesSearch && email.category === activeTab;
  });

  const toggleEmailSelection = (emailId) => {
    setSelectedEmails(prev =>
      prev.includes(emailId)
        ? prev.filter(id => id !== emailId)
        : [...prev, emailId]
    );
  };

  const toggleSelectAll = () => {
    if (selectedEmails.length === filteredEmails.length) {
      setSelectedEmails([]);
    } else {
      setSelectedEmails(filteredEmails.map(email => email.id));
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return '#EF4444';
      case 'medium': return '#F59E0B';
      case 'low': return '#6B7280';
      default: return '#3B82F6';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Yesterday';
    if (diffDays > 1) return date.toLocaleDateString();
    
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const isUserEmail = (emailId) => userEmails.some(email => email.id === emailId);
  const isSupplierEmail = (emailId) => supplierEmails.some(email => email.id === emailId);

  return (
    <>
      <div className="emails-screen">
        {/* Header Section */}
        <div className="emails-header">
          <div className="header-left">
            <h1 className="page-title">Email Management</h1>
            <p className="page-subtitle">Communicate with team members and suppliers</p>
          </div>
          <div className="header-actions">
            <button className="btn-secondary">
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M21 21L16.514 16.506M19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Advanced Filter
            </button>
            <button className="btn-primary" onClick={() => setComposeOpen(true)}>
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Compose Email
            </button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="stats-overview">
          {emailStats.map((stat, index) => (
            <div key={stat.type} className="stat-card" style={{ animationDelay: `${index * 0.1}s` }}>
              <div className="stat-icon" style={{ backgroundColor: `${stat.color}20`, color: stat.color }}>
                <span className="stat-emoji">{stat.icon}</span>
              </div>
              <div className="stat-content">
                <h3>{stat.type}</h3>
                <div className="stat-value">{stat.count}</div>
                <div className="stat-detail">
                  <span className="unread-count">{stat.unread} unread</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Main Content */}
        <div className="emails-content">
          {/* Left Side - Categories & Filters */}
          <div className="email-sidebar">
            <div className="sidebar-section">
              <h3 className="sidebar-title">Categories</h3>
              <div className="category-list">
                {categories.map((category, index) => (
                  <button
                    key={category.name}
                    className={`category-item ${activeTab === category.name.toLowerCase().replace(' ', '-') ? 'active' : ''}`}
                    onClick={() => setActiveTab(category.name.toLowerCase().replace(' ', '-'))}
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <div className="category-color" style={{ backgroundColor: category.color }}></div>
                    <span className="category-name">{category.name}</span>
                    <span className="category-count">{category.count}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="sidebar-section">
              <h3 className="sidebar-title">Quick Filters</h3>
              <div className="filter-list">
                <button 
                  className={`filter-item ${activeTab === 'all' ? 'active' : ''}`}
                  onClick={() => setActiveTab('all')}
                >
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M4 4H20C21.1 4 22 4.9 22 6V18C22 19.1 21.1 20 20 20H4C2.9 20 2 19.1 2 18V6C2 4.9 2.9 4 4 4Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M22 6L12 13L2 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  All Emails
                </button>
                <button 
                  className={`filter-item ${activeTab === 'unread' ? 'active' : ''}`}
                  onClick={() => setActiveTab('unread')}
                >
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M18 8C18 6.4087 17.3679 4.88258 16.2426 3.75736C15.1174 2.63214 13.5913 2 12 2C10.4087 2 8.88258 2.63214 7.75736 3.75736C6.63214 4.88258 6 6.4087 6 8C6 15 3 17 3 17H21C21 17 18 15 18 8Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Unread
                </button>
                <button 
                  className={`filter-item ${activeTab === 'user' ? 'active' : ''}`}
                  onClick={() => setActiveTab('user')}
                >
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M9 11C11.2091 11 13 9.20914 13 7C13 4.79086 11.2091 3 9 3C6.79086 3 5 4.79086 5 7C5 9.20914 6.79086 11 9 11Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  User/Teammate
                </button>
                <button 
                  className={`filter-item ${activeTab === 'supplier' ? 'active' : ''}`}
                  onClick={() => setActiveTab('supplier')}
                >
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M3 9L12 2L21 9V22H3V9Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M9 22V12H15V22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Suppliers
                </button>
              </div>
            </div>

            <div className="sidebar-section">
              <h3 className="sidebar-title">Quick Actions</h3>
              <div className="quick-actions">
                <button className="quick-action-btn">
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  New Broadcast
                </button>
                <button className="quick-action-btn">
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9 17.25V21L12 18.75L15 21V17.25M19.5 16.5C19.5 15.3065 19.0259 14.1619 18.182 13.318C17.3381 12.4741 16.1935 12 15 12H5.625C4.72989 12 3.87145 12.3556 3.23851 12.9885C2.60558 13.6215 2.25 14.4799 2.25 15.375C2.25 16.2701 2.60558 17.1285 3.23851 17.7615C3.87145 18.3944 4.72989 18.75 5.625 18.75H15C16.1935 18.75 17.3381 18.2759 18.182 17.432C19.0259 16.5881 19.5 15.4435 19.5 16.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Email Templates
                </button>
              </div>
            </div>
          </div>

          {/* Right Side - Email List */}
          <div className="email-list-section">
            <div className="section-header">
              <div className="search-filter">
                <div className="search-box">
                  <svg className="search-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M21 21L16.514 16.506M19 10.5C19 15.194 15.194 19 10.5 19C5.806 19 2 15.194 2 10.5C2 5.806 5.806 2 10.5 2C15.194 2 19 5.806 19 10.5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <input
                    type="text"
                    placeholder="Search emails..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="search-input"
                  />
                </div>
              </div>

              <div className="bulk-actions">
                {selectedEmails.length > 0 && (
                  <div className="selected-count">
                    {selectedEmails.length} selected
                  </div>
                )}
                <button className="btn-outline">
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M3 6H5H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6H19Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Delete
                </button>
                <button className="btn-outline">
                  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M5 8H19M5 8C3.89543 8 3 7.10457 3 6C3 4.89543 3.89543 4 5 4H19C20.1046 4 21 4.89543 21 6C21 7.10457 20.1046 8 19 8M5 8L5 18C5 19.1046 5.89543 20 7 20H17C18.1046 20 19 19.1046 19 18V8M10 12H14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Archive
                </button>
              </div>
            </div>

            <div className="emails-list">
              {filteredEmails.map((email, index) => (
                <div 
                  key={email.id} 
                  className={`email-item ${!email.read ? 'unread' : ''} ${selectedEmails.includes(email.id) ? 'selected' : ''}`}
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="email-checkbox">
                    <input
                      type="checkbox"
                      checked={selectedEmails.includes(email.id)}
                      onChange={() => toggleEmailSelection(email.id)}
                      className="checkbox-input"
                    />
                  </div>
                  
                  <div className="email-priority">
                    <div 
                      className="priority-dot"
                      style={{ backgroundColor: getPriorityColor(email.priority) }}
                    ></div>
                  </div>

                  <div className="email-sender">
                    <div className="sender-avatar">
                      {email.sender.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div className="sender-info">
                      <div className="sender-name">{email.sender}</div>
                      <div className="sender-email">{email.email}</div>
                    </div>
                  </div>

                  <div className="email-content">
                    <div className="email-subject">
                      {email.subject}
                      {email.attachments > 0 && (
                        <span className="attachment-indicator">
                          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M21.44 11.05L12.25 20.24C11.1242 21.3658 9.59723 21.9983 8.00505 21.9983C6.41286 21.9983 4.88589 21.3658 3.76005 20.24C2.6342 19.1142 2.00171 17.5872 2.00171 15.995C2.00171 14.4028 2.6342 12.8759 3.76005 11.75L12.33 3.18C13.0877 2.42231 14.1331 1.99719 15.225 1.99719C16.317 1.99719 17.3624 2.42231 18.12 3.18C18.8777 3.93769 19.3029 4.9831 19.3029 6.075C19.3029 7.1669 18.8777 8.21231 18.12 8.97L9.55005 17.54C9.17068 17.9194 8.63887 18.1132 8.09005 18.069C7.54122 18.0248 7.04442 17.747 6.73005 17.31C6.33305 16.8597 6.19067 16.2394 6.35005 15.66C6.50942 15.0806 6.94987 14.6195 7.53005 14.43L15.38 12.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                          {email.attachments}
                        </span>
                      )}
                    </div>
                    <div className="email-preview">
                      {email.preview}
                    </div>
                  </div>

                  <div className="email-meta">
                    <div className="email-date">
                      {formatDate(email.date)}
                    </div>
                    <div className="email-type">
                      {isUserEmail(email.id) && (
                        <span className="type-badge user">User</span>
                      )}
                      {isSupplierEmail(email.id) && (
                        <span className="type-badge supplier">Supplier</span>
                      )}
                    </div>
                  </div>

                  <div className="email-actions">
                    <button className="email-action-btn" title="Mark as read">
                      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M1 12C1 12 5 4 12 4C19 4 23 12 23 12C23 12 19 20 12 20C5 20 1 12 1 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>
                    <button className="email-action-btn" title="Archive">
                      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M5 8H19M5 8C3.89543 8 3 7.10457 3 6C3 4.89543 3.89543 4 5 4H19C20.1046 4 21 4.89543 21 6C21 7.10457 20.1046 8 19 8M5 8L5 18C5 19.1046 5.89543 20 7 20H17C18.1046 20 19 19.1046 19 18V8M10 12H14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Compose Email Modal */}
      {composeOpen && (
        <div className="compose-modal">
          <div className="compose-content">
            <div className="compose-header">
              <h3>New Message</h3>
              <button className="close-btn" onClick={() => setComposeOpen(false)}>
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
            <div className="compose-body">
              <div className="compose-field">
                <label>To</label>
                <input type="text" placeholder="Recipient email address" />
              </div>
              <div className="compose-field">
                <label>Subject</label>
                <input type="text" placeholder="Email subject" />
              </div>
              <div className="compose-field">
                <label>Message</label>
                <textarea placeholder="Type your message here..." rows="8"></textarea>
              </div>
            </div>
            <div className="compose-footer">
              <button className="btn-primary">Send Message</button>
              <button className="btn-secondary">Save Draft</button>
              <button className="btn-outline" onClick={() => setComposeOpen(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        .emails-screen {
          padding: 0;
        }

        /* Header Section */
        .emails-header {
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

        .stat-detail {
          font-size: 0.875rem;
        }

        .unread-count {
          color: #ef4444;
          font-weight: 600;
        }

        /* Main Content Layout */
        .emails-content {
          display: grid;
          grid-template-columns: 280px 1fr;
          gap: 2rem;
        }

        /* Email Sidebar */
        .email-sidebar {
          background: rgba(18, 18, 18, 0.8);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          padding: 1.5rem;
          backdrop-filter: blur(20px);
          height: fit-content;
        }

        .sidebar-section {
          margin-bottom: 2rem;
        }

        .sidebar-section:last-child {
          margin-bottom: 0;
        }

        .sidebar-title {
          font-size: 1rem;
          font-weight: 700;
          color: #ffffff;
          margin: 0 0 1rem 0;
        }

        .category-list, .filter-list {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .category-item, .filter-item {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem;
          background: transparent;
          border: none;
          border-radius: 8px;
          color: #cccccc;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.2s ease-in-out;
          animation: slideInLeft 0.4s ease-out both;
        }

        .category-item:hover, .filter-item:hover {
          background: rgba(255, 255, 255, 0.05);
          color: #ffffff;
        }

        .category-item.active, .filter-item.active {
          background: rgba(255, 255, 255, 0.1);
          color: #ffffff;
        }

        .category-color {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          flex-shrink: 0;
        }

        .category-name {
          flex: 1;
          text-align: left;
        }

        .category-count {
          background: rgba(255, 255, 255, 0.1);
          color: #cccccc;
          padding: 0.25rem 0.5rem;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 600;
        }

        .filter-item svg {
          width: 18px;
          height: 18px;
          flex-shrink: 0;
        }

        .quick-actions {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .quick-action-btn {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          padding: 0.75rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          color: #cccccc;
          font-size: 0.875rem;
          cursor: pointer;
          transition: all 0.2s ease-in-out;
        }

        .quick-action-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          border-color: rgba(255, 255, 255, 0.2);
          color: #ffffff;
        }

        .quick-action-btn svg {
          width: 16px;
          height: 16px;
        }

        /* Email List Section */
        .email-list-section {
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

        /* Emails List */
        .emails-list {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .email-item {
          display: grid;
          grid-template-columns: auto auto 1fr 2fr auto auto;
          gap: 1rem;
          padding: 1rem;
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 12px;
          transition: all 0.2s ease-in-out;
          animation: slideInRight 0.4s ease-out both;
        }

        .email-item:hover {
          background: rgba(255, 255, 255, 0.05);
          border-color: rgba(255, 255, 255, 0.1);
          transform: translateX(4px);
        }

        .email-item.unread {
          background: rgba(59, 130, 246, 0.05);
          border-color: rgba(59, 130, 246, 0.1);
        }

        .email-item.selected {
          background: rgba(255, 255, 255, 0.08);
          border-color: rgba(255, 255, 255, 0.2);
        }

        .email-checkbox {
          display: flex;
          align-items: center;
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

        .email-priority {
          display: flex;
          align-items: center;
        }

        .priority-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .email-sender {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          min-width: 200px;
        }

        .sender-avatar {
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
          flex-shrink: 0;
        }

        .sender-info {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .sender-name {
          color: #ffffff;
          font-weight: 600;
          font-size: 0.875rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .sender-email {
          color: #999999;
          font-size: 0.75rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .email-content {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .email-subject {
          color: #ffffff;
          font-weight: 600;
          font-size: 0.875rem;
          margin-bottom: 0.25rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .attachment-indicator {
          display: flex;
          align-items: center;
          gap: 0.25rem;
          color: #999999;
          font-size: 0.75rem;
        }

        .attachment-indicator svg {
          width: 12px;
          height: 12px;
        }

        .email-preview {
          color: #999999;
          font-size: 0.75rem;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .email-item.unread .email-subject {
          color: #3B82F6;
        }

        .email-item.unread .email-preview {
          color: #cccccc;
          font-weight: 500;
        }

        .email-meta {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 0.5rem;
          min-width: 120px;
        }

        .email-date {
          color: #999999;
          font-size: 0.75rem;
          font-weight: 500;
        }

        .email-type {
          display: flex;
          gap: 0.25rem;
        }

        .type-badge {
          padding: 0.25rem 0.5rem;
          border-radius: 12px;
          font-size: 0.7rem;
          font-weight: 600;
          text-transform: uppercase;
        }

        .type-badge.user {
          background: rgba(16, 185, 129, 0.1);
          color: #10B981;
        }

        .type-badge.supplier {
          background: rgba(245, 158, 11, 0.1);
          color: #F59E0B;
        }

        .email-actions {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          opacity: 0;
          transition: opacity 0.2s ease-in-out;
        }

        .email-item:hover .email-actions {
          opacity: 1;
        }

        .email-action-btn {
          width: 32px;
          height: 32px;
          border: none;
          border-radius: 6px;
          background: rgba(255, 255, 255, 0.05);
          color: #cccccc;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s ease-in-out;
        }

        .email-action-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          color: #ffffff;
        }

        .email-action-btn svg {
          width: 16px;
          height: 16px;
        }

        /* Compose Modal */
        .compose-modal {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.8);
          backdrop-filter: blur(10px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          animation: fadeIn 0.3s ease-out;
        }

        .compose-content {
          background: rgba(18, 18, 18, 0.95);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 16px;
          width: 90%;
          max-width: 600px;
          max-height: 90vh;
          display: flex;
          flex-direction: column;
          animation: slideInUp 0.3s ease-out;
        }

        .compose-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.5rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }

        .compose-header h3 {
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

        .compose-body {
          flex: 1;
          padding: 1.5rem;
          overflow-y: auto;
        }

        .compose-field {
          margin-bottom: 1.5rem;
        }

        .compose-field label {
          display: block;
          color: #cccccc;
          font-size: 0.875rem;
          font-weight: 600;
          margin-bottom: 0.5rem;
        }

        .compose-field input,
        .compose-field textarea {
          width: 100%;
          padding: 0.75rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 8px;
          color: #ffffff;
          font-size: 0.875rem;
          transition: all 0.2s ease-in-out;
        }

        .compose-field input:focus,
        .compose-field textarea:focus {
          outline: none;
          border-color: rgba(255, 255, 255, 0.3);
          background: rgba(255, 255, 255, 0.08);
        }

        .compose-field textarea {
          resize: vertical;
          min-height: 120px;
          font-family: inherit;
        }

        .compose-footer {
          display: flex;
          gap: 1rem;
          padding: 1.5rem;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
        }

        .compose-footer .btn-primary,
        .compose-footer .btn-secondary,
        .compose-footer .btn-outline {
          flex: 1;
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
        @media (max-width: 1024px) {
          .emails-content {
            grid-template-columns: 1fr;
          }

          .email-sidebar {
            order: 2;
          }

          .email-list-section {
            order: 1;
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
        }

        @media (max-width: 768px) {
          .emails-header {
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

          .email-item {
            grid-template-columns: 1fr;
            gap: 0.75rem;
          }

          .email-checkbox,
          .email-priority {
            position: absolute;
            top: 1rem;
          }

          .email-checkbox {
            left: 1rem;
          }

          .email-priority {
            left: 3rem;
          }

          .email-sender {
            margin-left: 4rem;
          }

          .compose-content {
            width: 95%;
            margin: 1rem;
          }

          .compose-footer {
            flex-direction: column;
          }
        }
      `}</style>
    </>
  );
};

export default EmailsScreen;