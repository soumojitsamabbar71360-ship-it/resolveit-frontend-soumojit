import { useEffect, useState } from "react";
import axios from "axios";
import UpdateStatus from "./UpdateStatus";
import ViewComments from "./ViewComments";
import "./EmployeePanel.css";
import { getUserIdFromToken } from "../utils/jwtUtils";
import { 
  FaUser, 
  FaCalendarAlt, 
  FaFileDownload, 
  FaFileImage, 
  FaFilePdf, 
  FaFileWord, 
  FaFileExcel, 
  FaFileAlt, 
  FaFileArchive,
  FaExternalLinkAlt,
  FaSignOutAlt,
  FaCommentDots,
  FaClipboardList
} from "react-icons/fa";

const BASE_URL = "http://localhost:8080";
const categories = ["Technical", "Administrative", "SERVICE"];

function EmployeePanel() {
  const [complaintsByCategory, setComplaintsByCategory] = useState({});
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [activeView, setActiveView] = useState("STATUS");
  const [loading, setLoading] = useState(true);

  const handleLogout = () => {
    localStorage.removeItem("username");
    localStorage.removeItem("password");
    window.location.href = "/";
  };

  useEffect(() => {
    if (activeView === "STATUS") {
      fetchEmployeeComplaints();
    }
  }, [activeView]);

  const fetchEmployeeComplaints = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("jwtToken");
      const empId = getUserIdFromToken();

      const res = await axios.get(
        `${BASE_URL}/api/employee/all-complaints/${empId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const grouped = {};
      categories.forEach((cat) => {
        grouped[cat] = res.data.filter(
          (c) => c.categoryType === cat
        );
      });

      setComplaintsByCategory(grouped);
    } catch (err) {
      console.error("Error fetching employee complaints", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadFile = async (fileUrl) => {
    if (!fileUrl) {
      alert("No file attached to download");
      return;
    }

    try {
      const link = document.createElement('a');
      link.href = fileUrl;
      link.setAttribute('download', getFileNameFromUrl(fileUrl) || 'attached_file');
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Error downloading file:", err);
      alert("Failed to download file. Please try again.");
    }
  };

  const getFileNameFromUrl = (url) => {
    if (!url) return null;
    try {
      const urlObj = new URL(url);
      const pathname = urlObj.pathname;
      return pathname.substring(pathname.lastIndexOf('/') + 1);
    } catch {
      return url.split('/').pop();
    }
  };

  const getFriendlyFileName = (fileUrl) => {
    if (!fileUrl) return 'Attached File';
    const fileName = getFileNameFromUrl(fileUrl);
    if (!fileName) return 'Attached File';
    
    try {
      if (fileName.includes('%2F')) {
        const parts = fileName.split('%2F');
        return parts[parts.length - 1] || 'Attached File';
      }
      
      const decodedName = decodeURIComponent(fileName);
      const cleanName = decodedName.replace(/^\d+_/, '');
      
      return cleanName
        .split('.')
        .slice(0, -1)
        .join('.')
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ') || 'Attached File';
    } catch {
      return 'Attached File';
    }
  };

  const getFileExtension = (fileUrl) => {
    if (!fileUrl) return '';
    const fileName = getFileNameFromUrl(fileUrl);
    const parts = fileName.split('.');
    return parts.length > 1 ? parts.pop().toLowerCase() : '';
  };

  const getFileType = (fileUrl) => {
    const extension = getFileExtension(fileUrl);
    if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg'].includes(extension)) return 'image';
    if (['pdf'].includes(extension)) return 'pdf';
    if (['doc', 'docx'].includes(extension)) return 'document';
    if (['xls', 'xlsx', 'csv'].includes(extension)) return 'spreadsheet';
    if (['txt', 'md', 'json', 'xml'].includes(extension)) return 'text';
    if (['zip', 'rar', '7z', 'tar', 'gz'].includes(extension)) return 'archive';
    return 'file';
  };

  const getFileIconComponent = (fileUrl) => {
    const fileType = getFileType(fileUrl);
    switch (fileType) {
      case 'image': return <FaFileImage className="empp-file-icon" />;
      case 'pdf': return <FaFilePdf className="empp-file-icon" />;
      case 'document': return <FaFileWord className="empp-file-icon" />;
      case 'spreadsheet': return <FaFileExcel className="empp-file-icon" />;
      case 'text': return <FaFileAlt className="empp-file-icon" />;
      case 'archive': return <FaFileArchive className="empp-file-icon" />;
      default: return <FaFileAlt className="empp-file-icon" />;
    }
  };

  const getFileSizeText = (fileUrl) => {
    const fileType = getFileType(fileUrl);
    switch (fileType) {
      case 'image': return 'Image File';
      case 'pdf': return 'PDF Document';
      case 'document': return 'Word Document';
      case 'spreadsheet': return 'Excel Spreadsheet';
      case 'text': return 'Text File';
      case 'archive': return 'Compressed File';
      default: return 'File Attachment';
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'open': return '#4299e1';
      case 'inprogress': return '#ed8936';
      case 'resolved': return '#38a169';
      case 'pending': return '#d69e2e';
      default: return '#718096';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="empp-layout">
      {/* SIDEBAR */}
      <aside className="empp-sidebar">
        <div className="empp-profile">
          <div className="empp-avatar">👨‍💼</div>
          <div className="empp-profile-info">
            <h3>Employee Dashboard</h3>
            <p className="empp-role">Support Team</p>
          </div>
        </div>

        <div className="empp-sidebar-header">
          <h4>Navigation</h4>
        </div>

        <ul className="empp-menu">
          <li
            className={activeView === "STATUS" ? "active" : ""}
            onClick={() => setActiveView("STATUS")}
          >
            <FaClipboardList className="empp-menu-icon" />
            <span>Update Status</span>
          </li>

          <li
            className={activeView === "COMMENTS" ? "active" : ""}
            onClick={() => setActiveView("COMMENTS")}
          >
            <FaCommentDots className="empp-menu-icon" />
            <span>View Comments</span>
          </li>
        </ul>

        <div className="empp-sidebar-footer">
          <button 
            className="empp-logout-btn"
            onClick={handleLogout}
          >
            <FaSignOutAlt />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="empp-content">
        <div className="empp-content-header">
          <h1 className="empp-main-title">
            {activeView === "STATUS" ? "Complaint Management" : "Comments History"}
          </h1>
          <p className="empp-subtitle">
            {activeView === "STATUS" 
              ? "Manage and update assigned complaints" 
              : "View all your previous comments"}
          </p>
          
          {activeView === "STATUS" && (
            <div className="empp-header-actions">
              <button 
                className="empp-refresh-btn"
                onClick={fetchEmployeeComplaints}
                disabled={loading}
              >
                {loading ? "Refreshing..." : "Refresh Complaints"}
              </button>
            </div>
          )}
        </div>

        {activeView === "STATUS" && (
          <div className="empp-categories-container">
            {loading ? (
              <div className="empp-loading">
                <div className="empp-spinner"></div>
                <p>Loading complaints...</p>
              </div>
            ) : (
              <>
                {categories.map((category) => {
                  const complaints = complaintsByCategory[category] || [];
                  const totalCount = complaints.length;
                  
                  return (
                    <section key={category} className="empp-category-section">
                      <div className="empp-category-header">
                        <div className="empp-category-icon">
                          {category === "Technical" ? "🔧" : 
                           category === "Administrative" ? "📋" : "🛠️"}
                        </div>
                        <div className="empp-category-info">
                          <h2 className="empp-category-title">{category} Complaints</h2>
                          <div className="empp-category-stats">
                            <span className="empp-count-badge">
                              {totalCount} {totalCount === 1 ? 'complaint' : 'complaints'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {totalCount === 0 ? (
                        <div className="empp-empty-state">
                          <div className="empp-empty-icon">📭</div>
                          <p>No complaints available in this category</p>
                        </div>
                      ) : (
                        <div className="empp-complaints-grid">
                          {complaints.map((complaint) => (
                            <div
                              className="empp-card"
                              key={complaint.complaintsId}
                            >
                              <div className="empp-card-header">
                                <div className="empp-complaint-id">
                                  <span className="empp-id-label">COMPLAINT ID</span>
                                  <span className="empp-id-number">#{complaint.complaintsId}</span>
                                </div>
                                <span
                                  className="empp-status-badge"
                                  style={{ backgroundColor: getStatusColor(complaint.statusType) }}
                                >
                                  {complaint.statusType}
                                </span>
                              </div>

                              <div className="empp-card-body">
                                <div className="empp-issue-section">
                                  <div className="empp-section-label">
                                    <span className="empp-label-icon">📝</span>
                                    Issue Description
                                  </div>
                                  <p className="empp-issue-text">{complaint.description}</p>
                                </div>

                                <div className="empp-info-grid">
                                  <div className="empp-info-item">
                                    <FaUser className="empp-info-icon" />
                                    <div>
                                      <span className="empp-info-label">User ID</span>
                                      <span className="empp-info-value">
                                        {complaint.anonymous ? 'Anonymous' : complaint.userId}
                                      </span>
                                    </div>
                                  </div>
                                  <div className="empp-info-item">
                                    <FaCalendarAlt className="empp-info-icon" />
                                    <div>
                                      <span className="empp-info-label">Created Date</span>
                                      <span className="empp-info-value">{formatDate(complaint.createdAt)}</span>
                                    </div>
                                  </div>
                                  {complaint.categoryType && (
                                    <div className="empp-info-item">
                                      <span className="empp-info-icon">📂</span>
                                      <div>
                                        <span className="empp-info-label">Category</span>
                                        <span className="empp-info-value">{complaint.categoryType}</span>
                                      </div>
                                    </div>
                                  )}
                                </div>

                                {/* Attached File Section */}
                                {complaint.attachedUrl && (
                                  <div className="empp-attachments-section">
                                    <div className="empp-section-label">
                                      <span className="empp-label-icon">📎</span>
                                      Attached File
                                    </div>
                                    <div className="empp-attachments-list">
                                      <div className="empp-attachment-item">
                                        <div className="empp-attachment-icon">
                                          {getFileIconComponent(complaint.attachedUrl)}
                                        </div>
                                        <div className="empp-attachment-info">
                                          <span className="empp-attachment-name">
                                            {getFriendlyFileName(complaint.attachedUrl)}
                                          </span>
                                          <span className="empp-attachment-size">
                                            {getFileSizeText(complaint.attachedUrl)}
                                          </span>
                                        </div>
                                        <div className="empp-attachment-actions">
                                          <button 
                                            className="empp-download-attachment-btn"
                                            onClick={() => handleDownloadFile(complaint.attachedUrl)}
                                            title="Download File"
                                          >
                                            <FaFileDownload />
                                            Download
                                          </button>
                                          <button 
                                            className="empp-view-attachment-btn"
                                            onClick={() => window.open(complaint.attachedUrl, '_blank')}
                                            title="Open in New Tab"
                                          >
                                            <FaExternalLinkAlt />
                                            Open
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>

                              <div className="empp-card-footer">
                                <button
                                  className="empp-action-btn"
                                  onClick={() => setSelectedComplaint(complaint)}
                                >
                                  <span className="empp-btn-icon">✏️</span>
                                  Update Status
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </section>
                  );
                })}
              </>
            )}
          </div>
        )}

        {activeView === "COMMENTS" && <ViewComments />}
      </main>

      {selectedComplaint && (
        <UpdateStatus
          complaint={selectedComplaint}
          onClose={() => setSelectedComplaint(null)}
        />
      )}
    </div>
  );
}

export default EmployeePanel;