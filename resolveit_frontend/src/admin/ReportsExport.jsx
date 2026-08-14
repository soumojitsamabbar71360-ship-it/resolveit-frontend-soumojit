import { useState } from "react";
import axios from "axios";
import "./ReportsExport.css";
import { toast } from 'react-toastify';
import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
  Filler
} from 'chart.js';
import { Pie, Bar, Line } from 'react-chartjs-2';

ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
  Filler
);

const BASE_URL = "http://localhost:8080";

function ReportsExport() {
  const [filters, setFilters] = useState({
    startDate: "",
    endDate: "",
    categoryType: "",
    statusType: "",
    urgencyType: "",
  });

  const [complaints, setComplaints] = useState([]);
  const [showAll, setShowAll] = useState(false);
  const [exportType, setExportType] = useState(""); 
  const [isGenerating, setIsGenerating] = useState(false);

  const handleChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const generateReport = async () => {
    setIsGenerating(true);
    try {
      const token = localStorage.getItem("jwtToken");

      // Clean params before sending
      const cleanParams = {};
      Object.keys(filters).forEach(key => {
        if (filters[key] !== "") {
          cleanParams[key] = filters[key];
        }
      });

      const res = await axios.get(
        `${BASE_URL}/api/complaint/filter-complaints`,
        {
          params: cleanParams,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setComplaints(res.data);
      setShowAll(false);
      toast.success(`✅ Report generated with ${res.data.length} complaints`);
    } catch (err) {
      console.error("Error generating report:", err);
      toast.error("❌ Failed to generate report");
    } finally {
      setIsGenerating(false);
    }
  };

  const exportReport = () => {
  if (!exportType) {
    toast.error("Please select CSV or PDF");
    return;
  }

  // Build URLSearchParams with all filter parameters
  const params = new URLSearchParams();
  
  // Add all filter parameters
  if (filters.startDate) params.append('startDate', filters.startDate);
  if (filters.endDate) params.append('endDate', filters.endDate);
  if (filters.categoryType) params.append('categoryType', filters.categoryType);
  if (filters.statusType) params.append('statusType', filters.statusType);
  if (filters.urgencyType) params.append('urgencyType', filters.urgencyType);
  params.append('exportType', exportType.toLowerCase());

  const url = `${BASE_URL}/api/complaint/export/csv?${params.toString()}`;
  console.log('Export URL:', url); // For debugging
  
  window.open(url, "_blank");
  toast.success(`✅ ${exportType} report download started`);
};

  const clearFilters = () => {
    setFilters({
      startDate: "",
      endDate: "",
      categoryType: "",
      statusType: "",
      urgencyType: "",
    });
    setComplaints([]);
    setExportType("");
  };

  // Helper functions for charts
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

  // Chart Data Calculations
  const calculateChartData = () => {
    if (complaints.length === 0) return null;

    // Status Distribution
    const statusCounts = {};
    complaints.forEach(complaint => {
      const status = complaint.statusType || 'Unknown';
      statusCounts[status] = (statusCounts[status] || 0) + 1;
    });

    // Category Distribution
    const categoryCounts = {};
    complaints.forEach(complaint => {
      const category = complaint.categoryType || 'Other';
      categoryCounts[category] = (categoryCounts[category] || 0) + 1;
    });

    // Urgency Distribution
    const urgencyCounts = {};
    complaints.forEach(complaint => {
      const urgency = complaint.urgencyType || 'Unknown';
      urgencyCounts[urgency] = (urgencyCounts[urgency] || 0) + 1;
    });

    // Monthly Trend (based on createdAt)
    const monthlyData = {};
    complaints.forEach(complaint => {
      if (complaint.createdAt) {
        const date = new Date(complaint.createdAt);
        const month = date.toLocaleString('default', { month: 'short' });
        monthlyData[month] = (monthlyData[month] || 0) + 1;
      }
    });

    return {
      status: {
        labels: Object.keys(statusCounts),
        data: Object.values(statusCounts),
        colors: Object.keys(statusCounts).map(status => getStatusColor(status))
      },
      category: {
        labels: Object.keys(categoryCounts),
        data: Object.values(categoryCounts),
        colors: ['#ff6384', '#36a2eb', '#ffce56', '#4bc0c0', '#9966ff']
      },
      urgency: {
        labels: Object.keys(urgencyCounts),
        data: Object.values(urgencyCounts),
        colors: Object.keys(urgencyCounts).map(urgency => getUrgencyColor(urgency))
      },
      monthly: {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        data: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map(month => 
          monthlyData[month] || 0
        )
      }
    };
  };

  const chartData = calculateChartData();
  const visibleComplaints = showAll ? complaints : complaints.slice(0, 6);

  return (
    <div className="export-container">
      <div className="export-header">
        <h1 className="export-title">📊 Reports & Export</h1>
        <p className="export-subtitle">Generate and export complaint reports with detailed analytics</p>
      </div>

      {/* FILTERS SECTION */}
      <div className="export-filters-section">
        <h2 className="export-section-title">Filter Parameters</h2>
        
        <div className="export-filters-grid">
          <div className="export-filter-group">
            <label className="export-filter-label">
              <span className="export-label-icon">📅</span>
              Start Date
            </label>
            <input
              type="date"
              name="startDate"
              value={filters.startDate}
              onChange={handleChange}
              className="export-filter-input"
            />
          </div>

          <div className="export-filter-group">
            <label className="export-filter-label">
              <span className="export-label-icon">📅</span>
              End Date
            </label>
            <input
              type="date"
              name="endDate"
              value={filters.endDate}
              onChange={handleChange}
              className="export-filter-input"
            />
          </div>

          <div className="export-filter-group">
            <label className="export-filter-label">
              <span className="export-label-icon">📂</span>
              Category
            </label>
            <select
              name="categoryType"
              value={filters.categoryType}
              onChange={handleChange}
              className="export-filter-select"
            >
              <option value="">All Categories</option>
              <option value="Technical">Technical</option>
              <option value="Administrative">Administrative</option>
              <option value="SERVICE">SERVICE</option>
            </select>
          </div>

          <div className="export-filter-group">
            <label className="export-filter-label">
              <span className="export-label-icon">🔄</span>
              Status
            </label>
            <select
              name="statusType"
              value={filters.statusType}
              onChange={handleChange}
              className="export-filter-select"
            >
              <option value="">All Status</option>
              <option value="Open">Open</option>
              <option value="InProgress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="PENDING">PENDING</option>
              <option value="Escalated">Escalated</option>
            </select>
          </div>

          <div className="export-filter-group">
            <label className="export-filter-label">
              <span className="export-label-icon">⚡</span>
              Urgency
            </label>
            <select
              name="urgencyType"
              value={filters.urgencyType}
              onChange={handleChange}
              className="export-filter-select"
            >
              <option value="">All Urgency</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
              <option value="MILD">Mild</option>
            </select>
          </div>
        </div>

        <div className="export-filter-actions">
          <button 
            className="export-clear-btn" 
            onClick={clearFilters}
            disabled={isGenerating}
          >
            <span className="export-btn-icon">🗑️</span>
            Clear All
          </button>
          <button 
            className="export-generate-btn" 
            onClick={generateReport}
            disabled={isGenerating}
          >
            {isGenerating ? (
              <>
                <span className="export-spinner"></span>
                Generating...
              </>
            ) : (
              <>
                <span className="export-btn-icon">📈</span>
                Generate Report
              </>
            )}
          </button>
        </div>
      </div>

      {/* CHARTS SECTION - Only show if we have data */}
      {complaints.length > 0 && chartData && (
        <div className="export-charts-section">
          <div className="export-charts-header">
            <h2 className="export-section-title">
              <span className="export-section-icon">📊</span>
              Analytics & Insights
            </h2>
            <p className="export-charts-subtitle">
              Visual analysis of {complaints.length} filtered complaints
            </p>
          </div>

          <div className="export-charts-grid">
            {/* Status Distribution Pie Chart */}
            <div className="export-chart-card">
              <div className="export-chart-card-header">
                <h3>Status Distribution</h3>
                <p>Breakdown by complaint status</p>
              </div>
              <div className="export-chart-wrapper">
                <Pie 
                  data={{
                    labels: chartData.status.labels,
                    datasets: [{
                      data: chartData.status.data,
                      backgroundColor: chartData.status.colors,
                      borderWidth: 2,
                      borderColor: '#fff'
                    }]
                  }}
                  options={{
                    plugins: {
                      legend: {
                        position: 'bottom',
                        labels: {
                          padding: 20
                        }
                      }
                    }
                  }}
                />
              </div>
            </div>

            {/* Category Distribution Bar Chart */}
            <div className="export-chart-card">
              <div className="export-chart-card-header">
                <h3>Category Distribution</h3>
                <p>Complaints by category type</p>
              </div>
              <div className="export-chart-wrapper">
                <Bar 
                  data={{
                    labels: chartData.category.labels,
                    datasets: [{
                      label: 'Number of Complaints',
                      data: chartData.category.data,
                      backgroundColor: chartData.category.colors,
                      borderWidth: 2
                    }]
                  }}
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

            {/* Urgency Distribution Pie Chart */}
            <div className="export-chart-card">
              <div className="export-chart-card-header">
                <h3>Urgency Level</h3>
                <p>Distribution by urgency type</p>
              </div>
              <div className="export-chart-wrapper">
                <Pie 
                  data={{
                    labels: chartData.urgency.labels,
                    datasets: [{
                      data: chartData.urgency.data,
                      backgroundColor: chartData.urgency.colors,
                      borderWidth: 2,
                      borderColor: '#fff'
                    }]
                  }}
                  options={{
                    plugins: {
                      legend: {
                        position: 'bottom'
                      }
                    }
                  }}
                />
              </div>
            </div>

            {/* Monthly Trend Line Chart */}
            <div className="export-chart-card export-chart-wide">
              <div className="export-chart-card-header">
                <h3>Monthly Trend</h3>
                <p>Complaint frequency over months</p>
              </div>
              <div className="export-chart-wrapper-trend">
                <Line 
                  data={{
                    labels: chartData.monthly.labels,
                    datasets: [{
                      label: 'Number of Complaints',
                      data: chartData.monthly.data,
                      borderColor: '#4299e1',
                      backgroundColor: 'rgba(66, 153, 225, 0.1)',
                      borderWidth: 3,
                      fill: true,
                      tension: 0.4
                    }]
                  }}
                  options={{
                    plugins: {
                      legend: {
                        display: false
                      }
                    },
                    scales: {
                      y: {
                        beginAtZero: true
                      }
                    }
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EXPORT SECTION */}
      {complaints.length > 0 && (
        <div className="export-export-section">
          <div className="export-export-header">
            <h2 className="export-section-title">
              <span className="export-section-icon">💾</span>
              Export Report
            </h2>
            <div className="export-results-count">
              <span className="export-count-badge">{complaints.length}</span>
              complaints found
            </div>
          </div>

          <div className="export-options">
            <div className="export-format-selector">
              <button
                className={`export-format-btn ${exportType === "CSV" ? "export-format-active" : ""}`}
                onClick={() => setExportType("CSV")}
              >
                <span className="export-format-icon">📄</span>
                CSV Format
              </button>

              <button
                className={`export-format-btn ${exportType === "PDF" ? "export-format-active" : ""}`}
                onClick={() => setExportType("PDF")}
              >
                <span className="export-format-icon">📑</span>
                PDF Format
              </button>
            </div>

            <div className="export-selected-format">
              {exportType && (
                <>
                  <span className="export-selected-label">Selected:</span>
                  <span className="export-selected-type">{exportType}</span>
                </>
              )}
            </div>

            <button 
              className="export-export-btn" 
              onClick={exportReport}
              disabled={!exportType}
            >
              <span className="export-btn-icon">⬇️</span>
              Download {exportType} Report
            </button>
          </div>
        </div>
      )}

      {/* RESULTS SECTION */}
      {complaints.length > 0 && (
        <div className="export-results-section">
          <div className="export-results-header">
            <h2 className="export-section-title">
              <span className="export-section-icon">📋</span>
              Complaint Results
            </h2>
            <div className="export-results-stats">
              <span className="export-stat-item">
                <span className="export-stat-icon">📊</span>
                Showing {visibleComplaints.length} of {complaints.length} complaints
              </span>
            </div>
          </div>

          <div className="export-report-list">
            {visibleComplaints.map((complaint) => (
              <div className="export-report-card" key={complaint.complaintsId}>
                <div className="export-card-header">
                  <div className="export-header-left">
                    <div className="export-complaint-id">
                      <span className="export-id-label">COMPLAINT ID</span>
                      <span className="export-id-number">#{complaint.complaintsId}</span>
                    </div>
                    <div className="export-card-tags">
                      <span 
                        className="export-status-badge"
                        style={{ backgroundColor: getStatusColor(complaint.statusType) }}
                      >
                        {complaint.statusType}
                      </span>
                      {complaint.urgencyType && (
                        <span 
                          className="export-urgency-badge"
                          style={{ backgroundColor: getUrgencyColor(complaint.urgencyType) }}
                        >
                          <span className="export-urgency-icon">{getUrgencyIcon(complaint.urgencyType)}</span>
                          {complaint.urgencyType}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="export-header-right">
                    {complaint.createdAt && (
                      <span className="export-date-badge">
                        <span className="export-date-icon">📅</span>
                        {formatDate(complaint.createdAt)}
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="export-card-body">
                  <div className="export-issue-section">
                    <label className="export-section-label">
                      <span className="export-label-icon">📝</span>
                      Issue Description
                    </label>
                    <p className="export-complaint-description">
                      {complaint.description || 'No description provided'}
                    </p>
                  </div>

                  <div className="export-complaint-meta">
                    <div className="export-meta-row">
                      <div className="export-meta-item">
                        <span className="export-meta-label">👤 User ID</span>
                        <span className="export-meta-value">#{complaint.anonymous ? 'Anonymous' : complaint.userId}</span>
                      </div>
                      <div className="export-meta-item">
                        <span className="export-meta-label">📂 Category</span>
                        <span className="export-meta-value">{complaint.categoryType || 'N/A'}</span>
                      </div>
                    </div>
                    
                    {complaint.attachedUrl && (
                      <div className="export-meta-row">
                        <div className="export-meta-item export-full-width">
                          <span className="export-meta-label">📎 Attachments</span>
                          <span className="export-meta-value">
                            <a 
                              href={complaint.attachedUrl} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="export-attachment-link"
                            >
                              View Attachment
                            </a>
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {complaint.comments && complaint.comments.length > 0 && (
                  <div className="export-comments-section">
                    <label className="export-section-label">
                      <span className="export-label-icon">💬</span>
                      Latest Comments
                    </label>
                    <div className="export-comments-list">
                      {complaint.comments.slice(0, 2).map((comment, index) => (
                        <div className="export-comment-item" key={comment.commentId || index}>
                          <div className="export-comment-content">
                            <p className="export-comment-text">{comment.description}</p>
                            <div className="export-comment-meta">
                              <span className="export-comment-status">{comment.statusType}</span>
                              {comment.date && (
                                <span className="export-comment-date">
                                  {new Date(comment.date).toLocaleDateString()}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {complaints.length > 6 && (
            <div className="export-show-more-container">
              <button 
                className="export-show-more-btn" 
                onClick={() => setShowAll(!showAll)}
              >
                {showAll ? (
                  <>
                    <span className="export-btn-icon">👆</span>
                    Show Less
                  </>
                ) : (
                  <>
                    <span className="export-btn-icon">👇</span>
                    Show More ({complaints.length - 6} more)
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ReportsExport;