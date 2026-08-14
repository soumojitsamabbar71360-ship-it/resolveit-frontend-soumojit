import { useEffect, useState } from "react";
import { getAllComplaints } from "../service/complaintService";
import "./RecentComplaints.css";

function RecentComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const res = await getAllComplaints();
      // Sort by createdAt date (newest first) and take first 5
      const sortedComplaints = res
        .filter(complaint => complaint.createdAt) // Only include complaints with createdAt
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);
      setComplaints(sortedComplaints);
    } catch (err) {
      console.error("Error fetching complaints", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    setRefreshCount(prev => prev + 1);
    fetchComplaints();
  };

  const getStatusColor = (status) => {
    switch(status?.toLowerCase()) {
      case 'open': return '#4299e1';
      case 'inprogress': return '#ed8936';
      case 'resolved': return '#38a169';
      case 'pending': return '#d69e2e';
      case 'escalated': return '#9f7aea';
      default: return '#718096';
    }
  };

  const getStatusIcon = (status) => {
    switch(status?.toLowerCase()) {
      case 'open': return '📄';
      case 'inprogress': return '⚡';
      case 'resolved': return '✅';
      case 'pending': return '⏳';
      case 'escalated': return '🚨';
      default: return '📊';
    }
  };

  const getUrgencyColor = (urgency) => {
    switch(urgency?.toLowerCase()) {
      case 'high': return '#f56565';
      case 'medium': return '#ed8936';
      case 'low': return '#48bb78';
      case 'mild': return '#4299e1';
      default: return '#718096';
    }
  };

  const getUrgencyIcon = (urgency) => {
    switch(urgency?.toLowerCase()) {
      case 'high': return '🔥';
      case 'medium': return '⚠️';
      case 'low': return '👍';
      case 'mild': return '😊';
      default: return '📊';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getTimeAgo = (dateString) => {
    if (!dateString) return 'Recently';
    
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="rec-container">
      <div className="rec-header">
        <div className="rec-header-content">
          <h2 className="rec-title">
            <span className="rec-title-icon">📋</span>
            Recent Complaints
          </h2>
          <p className="rec-subtitle">Latest complaints with status and urgency levels</p>
        </div>
        <div className="rec-header-actions">
          <button 
            className="rec-refresh-btn"
            onClick={handleRefresh}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="rec-spinner"></span>
                Refreshing...
              </>
            ) : (
              <>
                <span className="rec-btn-icon">🔄</span>
                Refresh List
              </>
            )}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="rec-loading-container">
          <div className="rec-spinner-large"></div>
          <p>Loading recent complaints...</p>
        </div>
      ) : complaints.length === 0 ? (
        <div className="rec-empty-state">
          <div className="rec-empty-icon">📭</div>
          <h3>No Recent Complaints</h3>
          <p>No complaints have been raised recently</p>
          <button onClick={handleRefresh} className="rec-retry-btn">
            ↻ Try Again
          </button>
        </div>
      ) : (
        <div className="rec-complaints-list">
          {complaints.map((complaint) => (
            <div className="rec-complaint-card" key={complaint.complaintsId}>
              {/* Card Header with ID and Urgency */}
              <div className="rec-card-header">
                <div className="rec-header-left">
                  <div className="rec-complaint-id">
                    <span className="rec-id-label">ComplaintID</span>
                    <span className="rec-id-number">#{complaint.complaintsId}</span>
                  </div>
                  {complaint.urgencyType && (
                    <div className="rec-urgency-badge" 
                         style={{ backgroundColor: getUrgencyColor(complaint.urgencyType) }}>
                      <span className="rec-urgency-icon">
                        {getUrgencyIcon(complaint.urgencyType)}
                      </span>
                      {complaint.urgencyType}
                    </div>
                  )}
                </div>
                <div className="rec-time-ago">
                  <span className="rec-time-icon">🕒</span>
                  {getTimeAgo(complaint.createdAt)}
                </div>
              </div>

              {/* Main Content */}
              <div className="rec-complaint-content">
                {/* Description */}
                <div className="rec-issue-section">
                  <div className="rec-section-label">
                    <span className="rec-label-icon">📝</span>
                    Issue
                  </div>
                  <p className="rec-issue-text">
                    {complaint.description || 'No description provided'}
                  </p>
                </div>

                {/* Meta Information */}
                <div className="rec-complaint-meta">
                  <div className="rec-meta-item">
                    <span className="rec-meta-label">
                      <span className="rec-meta-icon">👤</span>
                      User
                    </span>
                    <span className="rec-meta-value">#{complaint.anonymous ? 'Anonymous' : complaint.userId}</span>
                  </div>
                  
                  {complaint.categoryType && (
                    <div className="rec-meta-item">
                      <span className="rec-meta-label">
                        <span className="rec-meta-icon">📂</span>
                        Category
                      </span>
                      <span className="rec-meta-value">{complaint.categoryType}</span>
                    </div>
                  )}

                  <div className="rec-meta-item">
                    <span className="rec-meta-label">
                      <span className="rec-meta-icon">📅</span>
                      Created
                    </span>
                    <span className="rec-meta-value">{formatDate(complaint.createdAt)}</span>
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div className="rec-card-footer">
                <div className="rec-footer-left">
                  <div className="rec-status-section">
                    <div className="rec-status-label">
                      <span className="rec-label-icon">📊</span>
                      Status
                    </div>
                    <span 
                      className="rec-status-badge"
                      style={{ backgroundColor: getStatusColor(complaint.statusType) }}
                    >
                      <span className="rec-status-icon">
                        {getStatusIcon(complaint.statusType)}
                      </span>
                      {complaint.statusType || 'Unknown'}
                    </span>
                  </div>
                </div>

                <div className="rec-footer-right">
                  {complaint.anonymous && (
                    <div className="rec-anonymous-tag">
                      <span className="rec-anonymous-icon">👤</span>
                      Anonymous
                    </div>
                  )}
                  
                  {complaint.assignedEmployeeId && (
                    <div className="rec-assigned-info">
                      <span className="rec-assigned-label">Assigned to:</span>
                      <span className="rec-assigned-value">EMP#{complaint.assignedEmployeeId}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {complaints.length > 0 && (
        <div className="rec-footer">
          <div className="rec-stats">
            <div className="rec-stat-item">
              <span className="rec-stat-icon">📊</span>
              Showing {complaints.length} recent complaints
            </div>
            <div className="rec-stat-item">
              <span className="rec-stat-icon">🔄</span>
              Refreshed {refreshCount} time{refreshCount !== 1 ? 's' : ''}
            </div>
            <div className="rec-stat-item">
              <span className="rec-stat-icon">📅</span>
              Sorted by newest first
            </div>
          </div>
          <div className="rec-note">
            <span className="rec-note-icon">ℹ️</span>
            <p className="rec-note-text">
              This panel shows the 5 most recent complaints. Urgency levels: 
              <span className="rec-urgency-sample rec-urgency-high">HIGH</span>
              <span className="rec-urgency-sample rec-urgency-medium">MEDIUM</span>
              <span className="rec-urgency-sample rec-urgency-low">LOW</span>
              <span className="rec-urgency-sample rec-urgency-mild">MILD</span>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default RecentComplaints;