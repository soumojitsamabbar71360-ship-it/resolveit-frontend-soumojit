import { useEffect, useState } from "react";
import axios from "axios";
import "./ComplaintStatus.css";
import { getUserIdFromToken } from "../utils/jwtUtils";
import { FaDownload, FaExternalLinkAlt, FaFileImage, FaFilePdf, FaFileWord, FaFileExcel, FaFileAlt, FaFileArchive } from "react-icons/fa";

const BASE_URL = "http://localhost:8080";

function ComplaintStatus() {
    const [complaints, setComplaints] = useState([]);
    const [expandedId, setExpandedId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshCount, setRefreshCount] = useState(0);
    const [fileCounter, setFileCounter] = useState(1);

    useEffect(() => {
        fetchComplaints();
    }, []);

    useEffect(() => {
        // Reset file counter for each complaint list render
        setFileCounter(1);
    }, [complaints]);

    const fetchComplaints = async () => {
        setLoading(true);
        try {
            const userId = getUserIdFromToken();
            const token = localStorage.getItem("jwtToken");

            const res = await axios.get(
                `${BASE_URL}/api/complaint/all-complaints/${userId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setComplaints(res.data);
        } catch (error) {
            console.error("Error fetching complaints:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleRefresh = () => {
        setRefreshCount(prev => prev + 1);
        fetchComplaints();
    };

    const handleDownloadFile = async (fileUrl, fileName) => {
        try {
            const link = document.createElement('a');
            link.href = fileUrl;
            link.setAttribute('download', fileName || 'attached_file');
            link.setAttribute('target', '_blank');
            link.setAttribute('rel', 'noopener noreferrer');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error("Error downloading file:", error);
            alert("Failed to download file. Please try again.");
        }
    };

    const getFriendlyFileName = (fileUrl, index) => {
        if (!fileUrl) return `UploadedFile${index}`;
        
        try {
            // Extract filename from Firebase URL
            const urlObj = new URL(fileUrl);
            const pathname = urlObj.pathname;
            const fileName = pathname.substring(pathname.lastIndexOf('/') + 1);
            
            // Clean up the filename
            if (fileName.includes('%2F')) {
                const parts = fileName.split('%2F');
                return parts[parts.length - 1] || `UploadedFile${index}`;
            }
            
            // Remove timestamp prefixes
            const cleanName = fileName.replace(/^\d+_/, '').replace(/[_-]/g, ' ');
            
            // Capitalize first letter of each word
            return cleanName
                .split('.')
                .slice(0, -1)
                .join('.')
                .split(' ')
                .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ') || `UploadedFile${index}`;
        } catch {
            return `UploadedFile${index}`;
        }
    };

    const getFileExtension = (fileUrl) => {
        if (!fileUrl) return '';
        try {
            const fileName = getFriendlyFileName(fileUrl, 1);
            const parts = fileName.split('.');
            return parts.length > 1 ? parts.pop().toLowerCase() : '';
        } catch {
            return '';
        }
    };

    const getFileType = (fileUrl) => {
        const extension = getFileExtension(fileUrl);
        if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg'].includes(extension)) return 'image';
        if (['pdf'].includes(extension)) return 'pdf';
        if (['doc', 'docx'].includes(extension)) return 'document';
        if (['xls', 'xlsx', 'csv'].includes(extension)) return 'spreadsheet';
        if (['txt', 'md', 'json', 'xml', 'js', 'jsx', 'ts', 'tsx'].includes(extension)) return 'text';
        if (['zip', 'rar', '7z', 'tar', 'gz'].includes(extension)) return 'archive';
        return 'file';
    };

    const getFileIconComponent = (fileUrl) => {
        const fileType = getFileType(fileUrl);
        switch (fileType) {
            case 'image': return <FaFileImage className="compst-file-type-icon" />;
            case 'pdf': return <FaFilePdf className="compst-file-type-icon" />;
            case 'document': return <FaFileWord className="compst-file-type-icon" />;
            case 'spreadsheet': return <FaFileExcel className="compst-file-type-icon" />;
            case 'text': return <FaFileAlt className="compst-file-type-icon" />;
            case 'archive': return <FaFileArchive className="compst-file-type-icon" />;
            default: return <FaFileAlt className="compst-file-type-icon" />;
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
            case 'escalated': return '#9f7aea';
            default: return '#718096';
        }
    };

    const getStatusIcon = (status) => {
        switch (status?.toLowerCase()) {
            case 'open': return '📄';
            case 'inprogress': return '⚡';
            case 'resolved': return '✅';
            case 'pending': return '⏳';
            case 'escalated': return '🚨';
            default: return '📊';
        }
    };

    const getUrgencyColor = (urgency) => {
        switch (urgency?.toLowerCase()) {
            case 'high': return '#f56565';
            case 'medium': return '#ed8936';
            case 'low': return '#48bb78';
            default: return '#718096';
        }
    };

    return (
        <div className="compst-container">
            {/* Header Section */}
            <div className="compst-header">
                <div className="compst-header-content">
                    <h1 className="compst-main-title">📋 Complaint Status</h1>
                    <p className="compst-subtitle">Track the progress of all your submitted complaints</p>
                </div>
                <div className="compst-header-actions">
                    <button
                        className="compst-refresh-btn"
                        onClick={handleRefresh}
                        disabled={loading}
                    >
                        {loading ? (
                            <>
                                <span className="compst-spinner"></span>
                                Refreshing...
                            </>
                        ) : (
                            <>
                                <span className="compst-btn-icon">🔄</span>
                                Refresh Status
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Stats Summary */}
            <div className="compst-stats-summary">
                <div className="compst-stat-card">
                    <div className="compst-stat-icon">📄</div>
                    <div className="compst-stat-info">
                        <span className="compst-stat-value">{complaints.length}</span>
                        <span className="compst-stat-label">Total Complaints</span>
                    </div>
                </div>
                <div className="compst-stat-card">
                    <div className="compst-stat-icon">⚡</div>
                    <div className="compst-stat-info">
                        <span className="compst-stat-value">
                            {complaints.filter(c => c.statusType?.toLowerCase() === 'inprogress').length}
                        </span>
                        <span className="compst-stat-label">In Progress</span>
                    </div>
                </div>
                <div className="compst-stat-card">
                    <div className="compst-stat-icon">✅</div>
                    <div className="compst-stat-info">
                        <span className="compst-stat-value">
                            {complaints.filter(c => c.statusType?.toLowerCase() === 'resolved').length}
                        </span>
                        <span className="compst-stat-label">Resolved</span>
                    </div>
                </div>
            </div>

            {/* Loading State */}
            {loading ? (
                <div className="compst-loading-container">
                    <div className="compst-spinner-large"></div>
                    <p>Loading your complaints...</p>
                </div>
            ) : complaints.length === 0 ? (
                <div className="compst-empty-state">
                    <div className="compst-empty-icon">📭</div>
                    <h3>No Complaints Found</h3>
                    <p>You haven't submitted any complaints yet.</p>
                </div>
            ) : (
                <div className="compst-complaints-list">
                    {complaints.map((complaint, complaintIndex) => {
                        const comments = complaint.comments || [];
                        const latestComment = comments[comments.length - 1];

                        const visibleComments =
                            expandedId === complaint.complaintsId
                                ? comments
                                : latestComment
                                    ? [latestComment]
                                    : [];

                        return (
                            <div className="compst-complaint-card" key={complaint.complaintsId}>
                                {/* Card Header */}
                                <div className="compst-card-header">
                                    <div className="compst-header-left">
                                        <div className="compst-complaint-id">
                                            <span className="compst-id-label">COMPLAINT ID</span>
                                            <span className="compst-id-number">#{complaint.complaintsId}</span>
                                        </div>
                                        <div className="compst-complaint-meta">
                                            <span className="compst-meta-item">
                                                <span className="compst-meta-label">📅 Created</span>
                                                <span className="compst-meta-value">{complaint.createdAt}</span>
                                            </span>
                                            <span className="compst-meta-item">
                                                <span className="compst-meta-label">📂 Category</span>
                                                <span className="compst-meta-value">{complaint.categoryType}</span>
                                            </span>
                                            {complaint.urgencyType && (
                                                <span
                                                    className="compst-urgency-badge"
                                                    style={{ backgroundColor: getUrgencyColor(complaint.urgencyType) }}
                                                >
                                                    {complaint.urgencyType} Priority
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="compst-header-right">
                                        <span
                                            className="compst-status-badge"
                                            style={{ backgroundColor: getStatusColor(complaint.statusType) }}
                                        >
                                            <span className="compst-status-icon">
                                                {getStatusIcon(complaint.statusType)}
                                            </span>
                                            {complaint.statusType}
                                        </span>
                                    </div>
                                </div>

                                {/* Issue Section */}
                                <div className="compst-issue-section">
                                    <div className="compst-section-label">
                                        <span className="compst-label-icon">📝</span>
                                        Issue Description
                                    </div>
                                    <p className="compst-issue-text">{complaint.description}</p>
                                </div>

                                {/* Attached Files Section */}
                                {complaint.attachedUrl && (
                                    <div className="compst-attachments-section">
                                        <div className="compst-section-label">
                                            <span className="compst-label-icon">📎</span>
                                            Attached File
                                        </div>
                                        <div className="compst-attachments-list">
                                            <div className="compst-attachment-item">
                                                <div className="compst-attachment-icon">
                                                    {getFileIconComponent(complaint.attachedUrl)}
                                                </div>
                                                <div className="compst-attachment-info">
                                                    <span className="compst-attachment-name">
                                                        {getFriendlyFileName(complaint.attachedUrl, complaintIndex + 1)}
                                                    </span>
                                                    <span className="compst-attachment-size">
                                                        {getFileSizeText(complaint.attachedUrl)}
                                                    </span>
                                                </div>
                                                <div className="compst-attachment-actions">
                                                    <button 
                                                        className="compst-download-attachment-btn"
                                                        onClick={() => handleDownloadFile(
                                                            complaint.attachedUrl,
                                                            getFriendlyFileName(complaint.attachedUrl, complaintIndex + 1)
                                                        )}
                                                        title="Download File"
                                                    >
                                                        <FaDownload />
                                                        Download
                                                    </button>
                                                    <button 
                                                        className="compst-open-attachment-btn"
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

                                {/* Timeline Section */}
                                <div className="compst-timeline-section">
                                    <div className="compst-section-label">
                                        <span className="compst-label-icon">🕒</span>
                                        Status Timeline
                                    </div>

                                    <div className="compst-timeline">
                                        {visibleComments.length === 0 ? (
                                            <div className="compst-no-comments">
                                                <span className="compst-no-comments-icon">📭</span>
                                                <p>No status updates available yet</p>
                                            </div>
                                        ) : (
                                            visibleComments.map((comment, index) => (
                                                <div className="compst-timeline-item" key={comment.commentId}>
                                                    <div className="compst-timeline-dot">
                                                        {index === 0 && (
                                                            <span className="compst-current-dot"></span>
                                                        )}
                                                    </div>
                                                    <div className="compst-timeline-content">
                                                        <div className="compst-timeline-header">
                                                            <span
                                                                className="compst-comment-status"
                                                                style={{ color: getStatusColor(comment.statusType) }}
                                                            >
                                                                <span className="compst-comment-status-icon">
                                                                    {getStatusIcon(comment.statusType)}
                                                                </span>
                                                                {comment.statusType || "SUBMITTED"}
                                                            </span>
                                                            <span className="compst-timeline-date">
                                                                <span className="compst-date-icon">📅</span>
                                                                {comment.date}
                                                            </span>
                                                        </div>
                                                        <p className="compst-timeline-text">{comment.description}</p>
                                                        {comment.userId && (
                                                            <div className="compst-comment-author">
                                                                <span className="compst-author-icon">👤</span>
                                                                Updated by: User #{comment.userId}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>

                                {/* Show More Button */}
                                {comments.length > 1 && (
                                    <div className="compst-show-more-container">
                                        <button
                                            className="compst-more-btn"
                                            onClick={() =>
                                                setExpandedId(
                                                    expandedId === complaint.complaintsId
                                                        ? null
                                                        : complaint.complaintsId
                                                )
                                            }
                                        >
                                            {expandedId === complaint.complaintsId ? (
                                                <>
                                                    <span className="compst-btn-icon">👆</span>
                                                    Show Less Timeline
                                                </>
                                            ) : (
                                                <>
                                                    <span className="compst-btn-icon">👇</span>
                                                    Show Full Timeline ({comments.length} updates)
                                                </>
                                            )}
                                        </button>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Footer */}
            {complaints.length > 0 && !loading && (
                <div className="compst-footer">
                    <div className="compst-footer-info">
                        <span className="compst-info-icon">ℹ️</span>
                        <p className="compst-info-text">
                            Showing {complaints.length} complaints •
                            Last updated: Just now •
                            Refreshed {refreshCount} times
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ComplaintStatus;