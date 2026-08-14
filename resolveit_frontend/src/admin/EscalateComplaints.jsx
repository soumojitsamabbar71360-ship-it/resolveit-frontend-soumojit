import { useEffect, useState } from "react";
import axios from "axios";
import "./EscalateComplaint.css";
import { toast } from 'react-toastify';

const BASE_URL = "http://localhost:8080";

const STATUS_OPTIONS = [
  "Open",
  "InProgress",
  "Resolved",
  "PENDING",
  "Escalated",
];

const CATEGORY_TYPES = ["Technical", "Administrative", "SERVICE"];

function EscalateComplaints() {
  const [complaintsByCategory, setComplaintsByCategory] = useState({});
  const [selectedComplaintId, setSelectedComplaintId] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("Escalated");
  const [loading, setLoading] = useState(true);
  const [escalating, setEscalating] = useState(false); 

  const token = localStorage.getItem("jwtToken");

  useEffect(() => {
    fetchAllCategories();
  }, []);

  // Fetch complaints for ALL categories
  const fetchAllCategories = async () => {
    setLoading(true);
    try {
      const results = await Promise.all(
        CATEGORY_TYPES.map((category) =>
          axios.get(
            `${BASE_URL}/api/complaint/complaint-category?categoryType=${category}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          )
        )
      );

      const data = {};
      CATEGORY_TYPES.forEach((category, index) => {
        data[category] = results[index].data;
      });

      setComplaintsByCategory(data);
    } catch (err) {
      console.error("Failed to fetch complaints", err);
    } finally {
      setLoading(false);
    }
  };

  // Escalate complaint
  const escalateComplaint = async () => {
    if (!selectedComplaintId || !selectedStatus) {
      toast.error("Please select a complaint and status");
      return;
    }
    
    setEscalating(true); 
    
    try {
      await axios.post(
        `${BASE_URL}/api/complaint/escalate-complaint/${selectedComplaintId}?statusType=${selectedStatus}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success("✅ Complaint escalated successfully!");
      setSelectedComplaintId(null);
      setSelectedStatus("Escalated");
      await fetchAllCategories(); 
    } catch (err) {
      toast.error("❌ Complaint must be a week older for escalation");
    } finally {
      setEscalating(false); 
    }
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

  const getCategoryIcon = (category) => {
    switch(category) {
      case 'Technical': return '🔧';
      case 'Administrative': return '📋';
      case 'SERVICE': return '🛠️';
      default: return '📄';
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

  return (
    <div className="esc-admin-container">
      <div className="esc-header">
        <h1 className="esc-title">📤 Escalate Complaints</h1>
        <p className="esc-subtitle">Manage and escalate complaints by category</p>
        <div className="esc-header-actions">
          <button 
            className="esc-refresh-btn"
            onClick={fetchAllCategories}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="esc-spinner"></span>
                Refreshing...
              </>
            ) : (
              <>
                <span className="esc-btn-icon">🔄</span>
                Refresh List
              </>
            )}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="esc-loading-container">
          <div className="esc-spinner-large"></div>
          <p>Loading complaints...</p>
        </div>
      ) : (
        <div className="esc-categories-grid">
          {CATEGORY_TYPES.map((category) => (
            <div className="esc-category-section" key={category}>
              <div className="esc-category-header">
                <div className="esc-category-icon-wrapper">
                  <span className="esc-category-icon">{getCategoryIcon(category)}</span>
                </div>
                <div className="esc-category-info">
                  <h2 className="esc-category-title">{category} Complaints</h2>
                  <div className="esc-category-stats">
                    <span className="esc-count-badge">
                      {complaintsByCategory[category]?.length || 0} complaint{complaintsByCategory[category]?.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                </div>
              </div>

              <div className="esc-complaints-list">
                {complaintsByCategory[category]?.length === 0 ? (
                  <div className="esc-no-complaints">
                    <div className="esc-empty-state">📭</div>
                    <p>No complaints found in this category</p>
                  </div>
                ) : (
                  complaintsByCategory[category]?.map((c) => (
                    <div className="esc-complaint-card" key={c.complaintsId}>
                      {/* Card Header */}
                      <div className="esc-card-header">
                        <div className="esc-header-left">
                          <div className="esc-complaint-id">
                            <span className="esc-id-label">COMPLAINT ID</span>
                            <span className="esc-id-number">#{c.complaintsId}</span>
                          </div>
                          {c.urgencyType && (
                            <span 
                              className="esc-urgency-badge"
                              style={{ backgroundColor: getUrgencyColor(c.urgencyType) }}
                            >
                              <span className="esc-urgency-icon">{getUrgencyIcon(c.urgencyType)}</span>
                              {c.urgencyType}
                            </span>
                          )}
                        </div>
                        <div className="esc-header-right">
                          <span 
                            className="esc-status-badge"
                            style={{ backgroundColor: getStatusColor(c.statusType) }}
                          >
                            {c.statusType}
                          </span>
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="esc-card-body">
                        <div className="esc-issue-section">
                          <label className="esc-section-label">
                            <span className="esc-label-icon">📝</span>
                            Issue Description
                          </label>
                          <p className="esc-issue-text">{c.description || 'No description provided'}</p>
                        </div>

                        <div className="esc-complaint-meta">
                          <div className="esc-meta-row">
                            <div className="esc-meta-item">
                              <span className="esc-meta-label">👤 User ID</span>
                              <span className="esc-meta-value">#{c.anonymous ? 'Anonymous' : c.userId}</span>
                            </div>
                            {c.createdAt && (
                              <div className="esc-meta-item">
                                <span className="esc-meta-label">📅 Created</span>
                                <span className="esc-meta-value">{formatDate(c.createdAt)}</span>
                              </div>
                            )}
                          </div>
                          
                          <div className="esc-meta-row">
                            <div className="esc-meta-item">
                              <span className="esc-meta-label">📂 Category</span>
                              <span className="esc-meta-value">{category}</span>
                            </div>
                            {c.assigned !== undefined && (
                              <div className="esc-meta-item">
                                <span className="esc-meta-label">👤 Assigned</span>
                                <span className="esc-meta-value">{c.assigned ? 'Yes' : 'No'}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Card Footer */}
                      <div className="esc-card-footer">
                        {c.statusType === 'Escalated' ? (
                          <div className="esc-already-escalated">
                            <span className="esc-escalated-icon">🚨</span>
                            <span className="esc-escalated-text">Already Escalated</span>
                          </div>
                        ) : (
                          <button
                            className="esc-escalate-btn"
                            onClick={() => setSelectedComplaintId(c.complaintsId)}
                          >
                            <span className="esc-btn-icon">🚨</span>
                            Escalate Complaint
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Escalation Modal */}
      {selectedComplaintId && (
        <div className="esc-modal-overlay">
          <div className="esc-modal">
            <div className="esc-modal-header">
              <h2>🚨 Escalate Complaint</h2>
              <p className="esc-modal-subtitle">
                Escalating complaint ID: <strong>#{selectedComplaintId}</strong>
              </p>
            </div>

            <div className="esc-modal-content">
              <div className="esc-form-group">
                <label className="esc-form-label">
                  <span className="esc-label-icon">🔄</span>
                  Select New Status
                </label>
                <div className="esc-status-selector">
                  {STATUS_OPTIONS.map((status) => (
                    <button
                      key={status}
                      className={`esc-status-option ${selectedStatus === status ? 'esc-selected' : ''}`}
                      onClick={() => setSelectedStatus(status)}
                      disabled={escalating}
                      style={{ 
                        borderColor: getStatusColor(status),
                        backgroundColor: selectedStatus === status ? getStatusColor(status) : 'white',
                        color: selectedStatus === status ? 'white' : '#333',
                        opacity: escalating ? 0.6 : 1
                      }}
                    >
                      <span className="esc-status-icon">
                        {status === 'Escalated' ? '🚨' : 
                         status === 'Resolved' ? '✅' : 
                         status === 'InProgress' ? '⚡' : '📄'}
                      </span>
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              <div className="esc-modal-note">
                <div className="esc-note-icon">ℹ️</div>
                <p>
                  <strong>Note:</strong> Complaints will automatically be eligible for escalation if they remain unresolved for more than 3 days.
                </p>
              </div>
            </div>

            <div className="esc-modal-actions">
              <button
                className="esc-cancel-btn"
                onClick={() => setSelectedComplaintId(null)}
                disabled={escalating}
              >
                <span className="esc-btn-icon">✖️</span>
                Cancel
              </button>
              <button
                className="esc-confirm-btn"
                onClick={escalateComplaint}
                disabled={escalating}
              >
                {escalating ? (
                  <>
                    <span className="esc-loading-spinner"></span>
                    Escalating...
                  </>
                ) : (
                  <>
                    <span className="esc-btn-icon">✅</span>
                    Confirm Escalation
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EscalateComplaints;