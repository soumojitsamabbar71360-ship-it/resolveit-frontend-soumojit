import { useEffect, useState } from "react";
import axios from "axios";
import "./AssignedComplaints.css";
import { toast } from 'react-toastify';
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';

ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const BASE_URL = "http://localhost:8080";

function AssignedComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [allComplaints, setAllComplaints] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [selectedComplaintId, setSelectedComplaintId] = useState(null);
  const [showEmployees, setShowEmployees] = useState(false);
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(false);
  const [stats, setStats] = useState({
    assigned: 0,
    notAssigned: 0,
    escalated: 0,
    total: 0
  });
  
  // Comment related states
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [sendingComment, setSendingComment] = useState(false);
  
  // Filter states
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    categoryType: '',
    statusType: '',
    isAssigned: '',
    urgencyType: ''
  });

  const token = localStorage.getItem("jwtToken");

  useEffect(() => {
    fetchAllComplaints();
    fetchAllEmployees();
  }, []);

  const fetchAllComplaints = async () => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${BASE_URL}/api/complaint/all-complaints`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      
      const allComplaintsData = response.data;
      setAllComplaints(allComplaintsData);
      setComplaints(allComplaintsData); // Initially show all complaints
      
      // Calculate statistics
      const assignedCount = allComplaintsData.filter(c => c.assigned === true).length;
      const notAssignedCount = allComplaintsData.filter(c => c.assigned === false).length;
      const escalatedCount = allComplaintsData.filter(c => c.statusType === 'Escalated').length;
      
      setStats({
        assigned: assignedCount,
        notAssigned: notAssignedCount,
        escalated: escalatedCount,
        total: allComplaintsData.length
      });
    } catch (err) {
      console.error("Error fetching all complaints", err);
      toast.error("Failed to load complaints");
    } finally {
      setLoading(false);
    }
  };

  const fetchFilteredComplaints = async (filterParams = filters) => {
    setLoading(true);
    try {
      // Check if any filter is applied
      const hasFilters = Object.values(filterParams).some(value => 
        value !== '' && value !== undefined && value !== null
      );
      
      if (hasFilters) {
        // Build URLSearchParams, excluding empty values
        const params = new URLSearchParams();
        
        // Add each parameter if it has a value
        if (filterParams.startDate) params.append('startDate', filterParams.startDate);
        if (filterParams.endDate) params.append('endDate', filterParams.endDate);
        if (filterParams.categoryType) params.append('categoryType', filterParams.categoryType);
        if (filterParams.statusType) params.append('statusType', filterParams.statusType);
        if (filterParams.urgencyType) params.append('urgencyType', filterParams.urgencyType);
        
        // Only add isAssigned if it has a value (not empty string)
        if (filterParams.isAssigned && filterParams.isAssigned !== '') {
          // Convert 'true'/'false' string to boolean string for API
          params.append('isAssigned', filterParams.isAssigned === 'true' ? 'true' : 'false');
        }
        
        console.log('Fetching with params:', params.toString());
        
        const response = await axios.get(
          `${BASE_URL}/api/complaint/filter-complaints-assigned?${params.toString()}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setComplaints(response.data);
      } else {
        // If no filters, show all complaints from our initial fetch
        setComplaints(allComplaints);
      }
    } catch (err) {
      console.error("Error fetching filtered complaints:", err);
      
      if (err.response) {
        console.error("Error response data:", err.response.data);
        console.error("Error response status:", err.response.status);
        
        if (err.response.status === 400) {
          toast.error("Invalid filter parameters. Please check your selections.");
        } else if (err.response.status === 500) {
          toast.error("Server error. Please try again later.");
        } else {
          toast.error("Failed to apply filters");
        }
      } else if (err.request) {
        console.error("No response received:", err.request);
        toast.error("Network error. Please check your connection.");
      } else {
        console.error("Request setup error:", err.message);
        toast.error("Failed to apply filters");
      }
      
      // Fallback: Show all complaints if filter API fails
      setComplaints(allComplaints);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllEmployees = async () => {
    try {
      const res = await axios.get(
        `${BASE_URL}/api/employee/all-employee`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setEmployees(res.data);
    } catch (err) {
      console.error("Error fetching employees", err);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const applyFilters = () => {
    fetchFilteredComplaints(filters);
  };

  const resetFilters = () => {
    const resetFilters = {
      startDate: '',
      endDate: '',
      categoryType: '',
      statusType: '',
      isAssigned: '',
      urgencyType: ''
    };
    setFilters(resetFilters);
    // Show all complaints when resetting filters without calling API
    setComplaints(allComplaints);
  };

  const handleAssignClick = (complaintId) => {
    setSelectedComplaintId(complaintId);
    setShowEmployees(true);
  };

  const handleCommentClick = (complaintId) => {
    setSelectedComplaintId(complaintId);
    setShowCommentModal(true);
    setCommentText(""); // Reset comment text
  };

  const assignComplaint = async (empId) => {
    setAssigning(true);
    try {
      await axios.post(
        `${BASE_URL}/api/employee/assigned-complaints/${selectedComplaintId}/${empId}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      toast.success("✅ Complaint assigned successfully!");
      setShowEmployees(false);
      // Refresh all data after assignment
      fetchAllComplaints();
    } catch (err) {
      console.error("Assignment failed", err);
      toast.error("❌ Failed to assign complaint");
    } finally {
      setAssigning(false);
    }
  };

  const sendCommentToEmployee = async (empId) => {
    if (!commentText.trim()) {
      toast.error("Please enter a comment before sending");
      return;
    }

    setSendingComment(true);
    try {
      await axios.post(
        `${BASE_URL}/api/employee/comment-employee/${selectedComplaintId}/${empId}?desc=${encodeURIComponent(commentText)}`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      toast.success("✅ Comment sent to employee successfully!");
      setShowCommentModal(false);
      setCommentText("");
    } catch (err) {
      console.error("Failed to send comment", err);
      toast.error("❌ Failed to send comment");
    } finally {
      setSendingComment(false);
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

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric' 
    });
  };

  // Chart Data - Always based on all complaints statistics
  const assignmentChartData = {
    labels: ['Assigned', 'Not Assigned', 'Escalated'],
    datasets: [
      {
        data: [stats.assigned, stats.notAssigned, stats.escalated],
        backgroundColor: [
          'rgba(56, 178, 172, 0.8)',
          'rgba(237, 137, 54, 0.8)',
          'rgba(159, 122, 234, 0.8)'
        ],
        borderColor: [
          'rgb(56, 178, 172)',
          'rgb(237, 137, 54)',
          'rgb(159, 122, 234)'
        ],
        borderWidth: 2,
      },
    ],
  };

  // Category chart based on current displayed complaints
  const categoryChartData = {
    labels: ['Technical', 'Administrative', 'SERVICE'],
    datasets: [
      {
        label: 'Complaints by Category',
        data: [
          complaints.filter(c => c.categoryType === 'Technical').length,
          complaints.filter(c => c.categoryType === 'Administrative').length,
          complaints.filter(c => c.categoryType === 'SERVICE').length
        ],
        backgroundColor: 'rgba(102, 126, 234, 0.8)',
        borderColor: 'rgb(102, 126, 234)',
        borderWidth: 2,
      },
    ],
  };

  return (
    <div className="assign-container">
      {/* Header */}
      <div className="assign-header">
        <div className="assign-header-content">
          <h1 className="assign-main-title">📊 Assigned Complaints Dashboard</h1>
          <p className="assign-subtitle">Track, assign, and manage complaint assignments with analytics</p>
        </div>
        <div className="assign-header-actions">
          <button
            className="assign-refresh-btn"
            onClick={fetchAllComplaints}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="assign-spinner"></span>
                Refreshing...
              </>
            ) : (
              <>
                <span className="assign-btn-icon">🔄</span>
                Refresh Data
              </>
            )}
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="assign-stats-cards">
        <div className="assign-stat-card assigned-card">
          <div className="assign-stat-card-content">
            <div className="assign-stat-card-header">
              <span className="assign-stat-icon">📋</span>
              <span className="assign-stat-trend">Live</span>
            </div>
            <div className="assign-stat-card-body">
              <h3 className="assign-stat-value">{stats.assigned}</h3>
              <p className="assign-stat-label">Assigned Complaints</p>
            </div>
            <div className="assign-stat-card-footer">
              <span className="assign-stat-footer-text">Ready for action</span>
            </div>
          </div>
        </div>

        <div className="assign-stat-card not-assigned-card">
          <div className="assign-stat-card-content">
            <div className="assign-stat-card-header">
              <span className="assign-stat-icon">⏳</span>
              <span className="assign-stat-trend">Pending</span>
            </div>
            <div className="assign-stat-card-body">
              <h3 className="assign-stat-value">{stats.notAssigned}</h3>
              <p className="assign-stat-label">Not Assigned</p>
            </div>
            <div className="assign-stat-card-footer">
              <span className="assign-stat-footer-text">Need assignment</span>
            </div>
          </div>
        </div>

        <div className="assign-stat-card escalated-card">
          <div className="assign-stat-card-content">
            <div className="assign-stat-card-header">
              <span className="assign-stat-icon">🚨</span>
              <span className="assign-stat-trend">Critical</span>
            </div>
            <div className="assign-stat-card-body">
              <h3 className="assign-stat-value">{stats.escalated}</h3>
              <p className="assign-stat-label">Escalated</p>
            </div>
            <div className="assign-stat-card-footer">
              <span className="assign-stat-footer-text">Requires attention</span>
            </div>
          </div>
        </div>

        <div className="assign-stat-card total-card">
          <div className="assign-stat-card-content">
            <div className="assign-stat-card-header">
              <span className="assign-stat-icon">📊</span>
              <span className="assign-stat-trend">Total</span>
            </div>
            <div className="assign-stat-card-body">
              <h3 className="assign-stat-value">{stats.total}</h3>
              <p className="assign-stat-label">Total Complaints</p>
            </div>
            <div className="assign-stat-card-footer">
              <span className="assign-stat-footer-text">All categories</span>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="assign-charts-section">
        <div className="assign-chart-card">
          <div className="assign-chart-card-header">
            <h4>Assignment Distribution</h4>
            <p>Breakdown of all complaint assignments</p>
          </div>
          <div className="assign-chart-wrapper">
            <Pie 
              data={assignmentChartData} 
              options={{
                plugins: {
                  legend: {
                    position: 'bottom',
                    labels: {
                      color: '#333',
                      padding: 20
                    }
                  }
                }
              }} 
            />
          </div>
        </div>

        <div className="assign-chart-card">
          <div className="assign-chart-card-header">
            <h4>Category Distribution</h4>
            <p>Complaints by category type</p>
            <small className="assign-chart-note">
              {filters.categoryType ? `Filtered: ${filters.categoryType}` : 'All categories'}
            </small>
          </div>
          <div className="assign-chart-wrapper">
            <Bar 
              data={categoryChartData} 
              options={{
                plugins: {
                  legend: {
                    display: false
                  }
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      stepSize: 1
                    }
                  }
                }
              }} 
            />
          </div>
        </div>
      </div>

      {/* Filter Section */}
      <div className="assign-filters-section">
        <div className="filters-header">
          <h3>🔍 Filter Complaints</h3>
          <p>Apply filters to view specific complaints</p>
          <div className="filters-status">
            <span className="active-filters-count">
              Active filters: {Object.values(filters).filter(f => f !== '').length}
            </span>
          </div>
        </div>
        
        <div className="filters-grid">
          <div className="filter-group">
            <label>Start Date</label>
            <input
              type="date"
              name="startDate"
              value={filters.startDate}
              onChange={handleFilterChange}
              className="filter-input"
            />
          </div>

          <div className="filter-group">
            <label>End Date</label>
            <input
              type="date"
              name="endDate"
              value={filters.endDate}
              onChange={handleFilterChange}
              className="filter-input"
            />
          </div>

          <div className="filter-group">
            <label>Category</label>
            <select
              name="categoryType"
              value={filters.categoryType}
              onChange={handleFilterChange}
              className="filter-input"
            >
              <option value="">All Categories</option>
              <option value="Technical">Technical</option>
              <option value="Administrative">Administrative</option>
              <option value="SERVICE">SERVICE</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Status</label>
            <select
              name="statusType"
              value={filters.statusType}
              onChange={handleFilterChange}
              className="filter-input"
            >
              <option value="">All Status</option>
              <option value="Open">Open</option>
              <option value="InProgress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="PENDING">PENDING</option>
              <option value="Escalated">Escalated</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Assignment</label>
            <select
              name="isAssigned"
              value={filters.isAssigned}
              onChange={handleFilterChange}
              className="filter-input"
            >
              <option value="">All</option>
              <option value="true">Assigned</option>
              <option value="false">Not Assigned</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Urgency</label>
            <select
              name="urgencyType"
              value={filters.urgencyType}
              onChange={handleFilterChange}
              className="filter-input"
            >
              <option value="">All Urgency</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
              <option value="MILD">Mild</option>
            </select>
          </div>
        </div>

        <div className="filter-actions">
          <button className="apply-filters-btn" onClick={applyFilters}>
            <span className="btn-icon">🔍</span>
            Apply Filters
          </button>
          <button className="reset-filters-btn" onClick={resetFilters}>
            <span className="btn-icon">🔄</span>
            Reset Filters
          </button>
        </div>
      </div>

      {/* Complaints List */}
      <div className="assign-complaints-section">
        <div className="complaints-header">
          <h3>📋 {Object.values(filters).some(f => f !== '') ? 'Filtered' : 'All'} Complaints ({complaints.length})</h3>
          <p>
            {Object.values(filters).some(f => f !== '') 
              ? 'List of complaints based on applied filters' 
              : 'All complaints in the system'}
          </p>
        </div>

        {loading ? (
          <div className="assign-loading-container">
            <div className="assign-spinner-large"></div>
            <p>Loading complaints...</p>
          </div>
        ) : complaints.length === 0 ? (
          <div className="assign-empty-state">
            <div className="assign-empty-icon">📭</div>
            <h3>No Complaints Found</h3>
            <p>Try adjusting your filters or check back later</p>
            {Object.values(filters).some(f => f !== '') && (
              <button onClick={resetFilters} className="rec-retry-btn">
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="assign-complaints-grid">
            {complaints.map((complaint) => (
              <div className="assign-complaint-card" key={complaint.complaintsId}>
                {/* Card Header */}
                <div className="assign-card-header">
                  <div className="header-left">
                    <div className="complaint-id-section">
                      <span className="id-label">COMPLAINT ID</span>
                      <span className="id-number">#{complaint.complaintsId}</span>
                    </div>
                    {complaint.assigned ? (
                      <span className="assigned-tag">
                        <span className="tag-icon">✅</span>
                        Assigned
                      </span>
                    ) : (
                      <span className="not-assigned-tag">
                        <span className="tag-icon">⏳</span>
                        Not Assigned
                      </span>
                    )}
                  </div>
                  <div className="header-right">
                    <span 
                      className="status-badge"
                      style={{ backgroundColor: getStatusColor(complaint.statusType) }}
                    >
                      {complaint.statusType}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="assign-card-body">
                  <div className="issue-section">
                    <label className="section-label">
                      <span className="label-icon">📝</span>
                      Issue Description
                    </label>
                    <p className="issue-text">{complaint.description || 'No description provided'}</p>
                  </div>

                  <div className="complaint-meta">
                    <div className="meta-row">
                      <div className="meta-item">
                        <span className="meta-label">👤 User ID</span>
                        <span className="meta-value">#{complaint.anonymous ? 'Anonymous' : complaint.userId}</span>
                      </div>
                      <div className="meta-item">
                        <span className="meta-label">📅 Created</span>
                        <span className="meta-value">{formatDate(complaint.createdAt)}</span>
                      </div>
                    </div>
                    
                    <div className="meta-row">
                      <div className="meta-item">
                        <span className="meta-label">📂 Category</span>
                        <span className="meta-value">{complaint.categoryType || 'N/A'}</span>
                      </div>
                      <div className="meta-item">
                        <span className="meta-label">
                          <span className="urgency-icon">{getUrgencyIcon(complaint.urgencyType)}</span>
                          Urgency
                        </span>
                        <span 
                          className="meta-value urgency-value"
                          style={{ color: getUrgencyColor(complaint.urgencyType) }}
                        >
                          {complaint.urgencyType || 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="assign-card-footer">
                  {!complaint.assigned ? (
                    <div className="cmtt-footer-actions">
                      <button
                        className="assign-btn-primary"
                        onClick={() => handleAssignClick(complaint.complaintsId)}
                      >
                        <span className="btn-icon">👤</span>
                        Assign Complaint
                      </button>
                      <button
                        className="cmtt-comment-btn"
                        onClick={() => handleCommentClick(complaint.complaintsId)}
                      >
                        <span className="btn-icon">💬</span>
                        Comment
                      </button>
                    </div>
                  ) : (
                    <div className="assigned-info cmtt-footer-actions">
                      <span className="assigned-label">✅ Already Assigned</span>
                      <div className="cmtt-assigned-buttons">
                        <button
                          className="assign-btn-secondary"
                          onClick={() => handleAssignClick(complaint.complaintsId)}
                        >
                          <span className="btn-icon">🔄</span>
                          Reassign
                        </button>
                        <button
                          className="cmtt-comment-btn"
                          onClick={() => handleCommentClick(complaint.complaintsId)}
                        >
                          <span className="btn-icon">💬</span>
                          Comment
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Employee Modal for Assignment */}
      {showEmployees && (
        <div className="assign-modal-overlay">
          <div className="assign-modal">
            <div className="assign-modal-header">
              <h2>Assign Complaint #{selectedComplaintId}</h2>
              <button
                className="assign-close-btn"
                onClick={() => setShowEmployees(false)}
                disabled={assigning}
              >
                ✕
              </button>
            </div>

            <div className="assign-modal-content">
              {employees.length === 0 ? (
                <div className="assign-empty-employees">
                  <div className="assign-empty-icon">👥</div>
                  <p>No employees available for assignment</p>
                </div>
              ) : (
                <div className="assign-employees-grid">
                  {employees.map((emp) => (
                    <div className="assign-employee-card" key={emp.id}>
                      <div className="assign-employee-header">
                        <div className="employee-id">
                          <span className="id-label">EMP ID</span>
                          <span className="id-number">#{emp.id}</span>
                        </div>
                        <span className="employee-category">{emp.categoryType}</span>
                      </div>

                      <div className="assign-employee-info">
                        <div className="info-row">
                          <span className="info-label">👤 Username</span>
                          <span className="info-value">{emp.user?.username || 'N/A'}</span>
                        </div>
                        <div className="info-row">
                          <span className="info-label">📧 Email</span>
                          <span className="info-value">{emp.user?.email || 'Not provided'}</span>
                        </div>
                        <div className="info-row">
                          <span className="info-label">📂 Expertise</span>
                          <span className="info-value">{emp.categoryType || 'General'}</span>
                        </div>
                      </div>

                      <div className="assign-employee-actions">
                        <button
                          className="assign-employee-btn"
                          onClick={() => assignComplaint(emp.id)}
                          disabled={assigning}
                        >
                          {assigning ? (
                            <>
                              <span className="assign-spinner-small"></span>
                              Assigning...
                            </>
                          ) : (
                            <>
                              <span className="btn-icon">✅</span>
                              Assign to this Employee
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="assign-modal-footer">
              <button
                className="assign-cancel-btn"
                onClick={() => setShowEmployees(false)}
                disabled={assigning}
              >
                <span className="btn-icon">✖️</span>
                Cancel Assignment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Comment Modal */}
      {showCommentModal && (
        <div className="assign-modal-overlay cmtt-modal-overlay">
          <div className="assign-modal cmtt-comment-modal">
            <div className="assign-modal-header cmtt-modal-header">
              <h2>Send Comment for Complaint #{selectedComplaintId}</h2>
              <button
                className="assign-close-btn cmtt-close-btn"
                onClick={() => setShowCommentModal(false)}
                disabled={sendingComment}
              >
                ✕
              </button>
            </div>

            <div className="assign-modal-content cmtt-modal-content">
              <div className="cmtt-comment-input-section">
                <label className="cmtt-comment-label">
                  <span className="cmtt-label-icon">📝</span>
                  Enter your comment
                </label>
                <textarea
                  className="cmtt-comment-textarea"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Type your comment here... (e.g., Please verify documents, follow up with customer, etc.)"
                  rows={4}
                />
                <div className="cmtt-char-count">
                  {commentText.length}/500 characters
                </div>
              </div>

              <div className="cmtt-employees-section">
                <h3 className="cmtt-employees-title">
                  <span className="cmtt-title-icon">👥</span>
                  Select Employee to Send Comment
                </h3>
                <p className="cmtt-employees-subtitle">Choose an employee to receive this comment</p>
                
                {employees.length === 0 ? (
                  <div className="assign-empty-employees cmtt-empty-employees">
                    <div className="assign-empty-icon cmtt-empty-icon">👥</div>
                    <p>No employees available</p>
                  </div>
                ) : (
                  <div className="assign-employees-grid cmtt-employees-grid">
                    {employees.map((emp) => (
                      <div className="assign-employee-card cmtt-employee-card" key={emp.id}>
                        <div className="assign-employee-header cmtt-employee-header">
                          <div className="employee-id">
                            <span className="id-label">EMP ID</span>
                            <span className="id-number">#{emp.id}</span>
                          </div>
                          <span className="employee-category">{emp.categoryType}</span>
                        </div>

                        <div className="assign-employee-info cmtt-employee-info">
                          <div className="info-row">
                            <span className="info-label">👤 Username</span>
                            <span className="info-value">{emp.user?.username || 'N/A'}</span>
                          </div>
                          <div className="info-row">
                            <span className="info-label">📧 Email</span>
                            <span className="info-value">{emp.user?.email || 'Not provided'}</span>
                          </div>
                          <div className="info-row">
                            <span className="info-label">📂 Expertise</span>
                            <span className="info-value">{emp.categoryType || 'General'}</span>
                          </div>
                        </div>

                        <div className="assign-employee-actions cmtt-employee-actions">
                          <button
                            className="cmtt-send-btn"
                            onClick={() => sendCommentToEmployee(emp.id)}
                            disabled={sendingComment || !commentText.trim()}
                          >
                            {sendingComment ? (
                              <>
                                <span className="cmtt-spinner-small"></span>
                                Sending...
                              </>
                            ) : (
                              <>
                                <span className="cmtt-btn-icon">✉️</span>
                                Send Comment
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="assign-modal-footer cmtt-modal-footer">
              <button
                className="assign-cancel-btn cmtt-cancel-btn"
                onClick={() => setShowCommentModal(false)}
                disabled={sendingComment}
              >
                <span className="btn-icon">✖️</span>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AssignedComplaints;