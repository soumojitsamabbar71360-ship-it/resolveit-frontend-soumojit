import { useState } from "react";
import axios from "axios";
import "./Complaints.css";
import { toast } from "react-toastify";
import { storage } from "../utils/firebaseConfig";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";

function decodeJWT(token) {
  try {
    const payload = token.split(".")[1];
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
}

function Complaints() {
  const [formData, setFormData] = useState({
    isAnonymous: false,
    categoryType: "",
    statusType: "PENDING",
    description: "",
    urgencyType: "",
    attachedUrl: "",
    userId: null,
    isAssigned: false,
  });

  const [uploading, setUploading] = useState(false);
  const [fileName, setFileName] = useState("");

  const jwtToken = localStorage.getItem("jwtToken");
  const decoded = decodeJWT(jwtToken);
  const extractedUserId = decoded?.userId;

  /* 🔹 Firebase File Upload */
  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setUploading(true);
      setFileName(file.name);

      const fileRef = ref(
        storage,
        `complaints/${extractedUserId}/${Date.now()}_${file.name}`
      );

      await uploadBytes(fileRef, file);
      const downloadURL = await getDownloadURL(fileRef);

      setFormData((prev) => ({
        ...prev,
        attachedUrl: downloadURL,
      }));

      toast.success("✅ File uploaded successfully!");
    } catch (error) {
      console.error(error);
      toast.error("❌ File upload failed");
      setFileName("");
    } finally {
      setUploading(false);
    }
  };

  /* 🔹 Submit Complaint */
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.categoryType) {
      toast.error("Please select a category");
      return;
    }
    
    if (!formData.description.trim()) {
      toast.error("Please enter a description");
      return;
    }
    
    if (!formData.urgencyType) {
      toast.error("Please select urgency level");
      return;
    }

    const finalData = {
      ...formData,
      userId: extractedUserId,
    };

    try {
      const res = await axios.post(
        "http://localhost:8080/api/complaint/add-complaint",
        finalData,
        {
          headers: {
            Authorization: `Bearer ${jwtToken}`,
          },
        }
      );

      toast.success("🎉 Complaint Submitted Successfully!");
      console.log(res.data);
      
      // Reset form
      setFormData({
        isAnonymous: false,
        categoryType: "",
        statusType: "PENDING",
        description: "",
        urgencyType: "",
        attachedUrl: "",
        userId: null,
        isAssigned: false,
      });
      setFileName("");
    } catch (error) {
      console.error(error);
      toast.error("❌ Failed to submit complaint.");
    }
  };

  const getUrgencyColor = (urgency) => {
    switch(urgency) {
      case 'HIGH': return '#f56565';
      case 'MEDIUM': return '#ed8936';
      case 'LOW': return '#48bb78';
      case 'MILD': return '#4299e1';
      default: return '#718096';
    }
  };

  const getUrgencyIcon = (urgency) => {
    switch(urgency) {
      case 'HIGH': return '🔥';
      case 'MEDIUM': return '⚠️';
      case 'LOW': return '👍';
      case 'MILD': return '😊';
      default: return '📊';
    }
  };

  const getCategoryIcon = (category) => {
    switch(category) {
      case 'Technical': return '💻';
      case 'Administrative': return '📋';
      case 'SERVICE': return '🛠️';
      default: return '📄';
    }
  };

  return (
    <div className="compt-container">
      {/* Header Section */}
      <div className="compt-header">
        <div className="compt-header-content">
          <h1 className="compt-main-title">📝 File a Complaint</h1>
          <p className="compt-subtitle">Report your issues and concerns - We're here to help!</p>
        </div>
        <div className="compt-header-stats">
          <div className="compt-stat-badge">
            <span className="compt-stat-icon">⚡</span>
            <span className="compt-stat-text">Quick & Easy</span>
          </div>
          <div className="compt-stat-badge">
            <span className="compt-stat-icon">🔒</span>
            <span className="compt-stat-text">Secure & Confidential</span>
          </div>
        </div>
      </div>

      {/* Form Container */}
      <div className="compt-form-container">
        <div className="compt-form-card">
          <div className="compt-form-header">
            <div className="compt-form-title-wrapper">
              <h2>Complaint Details</h2>
              <p>Fill in the details below to submit your complaint</p>
            </div>
            <div className="compt-form-progress">
              <div className="compt-progress-step compt-active-step">
                <div className="compt-step-number">1</div>
                <span className="compt-step-text">Complaint Type</span>
              </div>
              <div className="compt-progress-line"></div>
              <div className="compt-progress-step">
                <div className="compt-step-number">2</div>
                <span className="compt-step-text">Details</span>
              </div>
              <div className="compt-progress-line"></div>
              <div className="compt-progress-step">
                <div className="compt-step-number">3</div>
                <span className="compt-step-text">Submit</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="compt-form">
            {/* Complaint Type Section */}
            <div className="compt-form-section">
              <div className="compt-section-header">
                <div className="compt-section-icon">👤</div>
                <div>
                  <h3 className="compt-section-title">Complaint Type</h3>
                  <p className="compt-section-subtitle">Choose how you want to file the complaint</p>
                </div>
              </div>
              
              <div className="compt-radio-cards">
                <label className={`compt-radio-card ${formData.isAnonymous ? 'compt-selected' : ''}`}>
                  <input
                    type="radio"
                    name="anonymous"
                    className="compt-radio-input"
                    onChange={() => setFormData({ ...formData, isAnonymous: true })}
                  />
                  <div className="compt-card-content">
                    <div className="compt-card-icon">🕵️‍♂️</div>
                    <h4>Anonymous</h4>
                    <p>Your identity will remain confidential</p>
                    <div className="compt-card-tag">Recommended for sensitive issues</div>
                  </div>
                </label>

                <label className={`compt-radio-card ${!formData.isAnonymous ? 'compt-selected' : ''}`}>
                  <input
                    type="radio"
                    name="anonymous"
                    className="compt-radio-input"
                    onChange={() => setFormData({ ...formData, isAnonymous: false })}
                  />
                  <div className="compt-card-content">
                    <div className="compt-card-icon">🙋‍♂️</div>
                    <h4>Public</h4>
                    <p>File with your identity visible</p>
                    <div className="compt-card-tag">Enables personalized follow-up</div>
                  </div>
                </label>
              </div>
            </div>

            {/* Category & Urgency Section */}
            <div className="compt-form-section">
              <div className="compt-section-header">
                <div className="compt-section-icon">📋</div>
                <div>
                  <h3 className="compt-section-title">Complaint Details</h3>
                  <p className="compt-section-subtitle">Provide specific details about your issue</p>
                </div>
              </div>

              <div className="compt-form-grid">
                <div className="compt-form-group">
                  <label className="compt-form-label">
                    <span className="compt-label-icon">{getCategoryIcon(formData.categoryType) || '📂'}</span>
                    Category Type
                  </label>
                  <select
                    className="compt-form-select"
                    value={formData.categoryType}
                    onChange={(e) => setFormData({ ...formData, categoryType: e.target.value })}
                  >
                    <option value="">Select Category</option>
                    <option value="Technical">Technical 💻</option>
                    <option value="Administrative">Administrative 📋</option>
                    <option value="SERVICE">Service 🛠️</option>
                  </select>
                  {formData.categoryType && (
                    <div className="compt-selected-category">
                      Selected: {formData.categoryType} {getCategoryIcon(formData.categoryType)}
                    </div>
                  )}
                </div>

                <div className="compt-form-group">
                  <label className="compt-form-label">
                    <span className="compt-label-icon">{getUrgencyIcon(formData.urgencyType) || '⚡'}</span>
                    Urgency Level
                  </label>
                  <select
                    className="compt-form-select"
                    value={formData.urgencyType}
                    onChange={(e) => setFormData({ ...formData, urgencyType: e.target.value })}
                    style={formData.urgencyType ? {
                      borderColor: getUrgencyColor(formData.urgencyType),
                      color: getUrgencyColor(formData.urgencyType)
                    } : {}}
                  >
                    <option value="">Select Urgency Level</option>
                    <option value="HIGH">High 🔥</option>
                    <option value="MEDIUM">Medium ⚠️</option>
                    <option value="LOW">Low 👍</option>
                    <option value="MILD">Mild 😊</option>
                  </select>
                  {formData.urgencyType && (
                    <div className="compt-selected-urgency" style={{ color: getUrgencyColor(formData.urgencyType) }}>
                      <span className="compt-urgency-icon">{getUrgencyIcon(formData.urgencyType)}</span>
                      {formData.urgencyType} Priority
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Description Section */}
            <div className="compt-form-section">
              <div className="compt-section-header">
                <div className="compt-section-icon">📝</div>
                <div>
                  <h3 className="compt-section-title">Issue Description</h3>
                  <p className="compt-section-subtitle">Describe your issue in detail</p>
                </div>
              </div>

              <div className="compt-form-group">
                <label className="compt-form-label">
                  <span className="compt-label-icon">✍️</span>
                  Detailed Description
                </label>
                <textarea
                  className="compt-form-textarea"
                  placeholder="Please provide a detailed description of your issue. Include relevant information like dates, times, and specific details that will help us understand and resolve your complaint..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={6}
                />
                <div className="compt-char-counter">
                  <span className={formData.description.length > 1000 ? 'compt-char-warning' : ''}>
                    {formData.description.length}/1000 characters
                  </span>
                  <span className="compt-char-hint">
                    {formData.description.length < 50 ? 'Please provide more details' : 'Good description'}
                  </span>
                </div>
              </div>
            </div>

            {/* File Upload Section */}
            <div className="compt-form-section">
              <div className="compt-section-header">
                <div className="compt-section-icon">📎</div>
                <div>
                  <h3 className="compt-section-title">Attachments</h3>
                  <p className="compt-section-subtitle">Upload relevant files (optional)</p>
                </div>
              </div>

              <div className="compt-file-upload-container">
                <label className="compt-file-upload-label">
                  <div className="compt-file-upload-box">
                    <div className="compt-file-icon">📁</div>
                    <div className="compt-file-content">
                      <h4>Upload Supporting Documents</h4>
                      <p>Click on the highlighted area to upload files</p>
                      <div className="compt-file-hints">
                        <span className="compt-file-hint">• Supported: PDF, JPG, PNG, DOC</span>
                        <span className="compt-file-hint">• Max size: 5MB</span>
                      </div>
                    </div>
                  </div>
                  <input
                    type="file"
                    className="compt-file-input"
                    onChange={handleFileUpload}
                    disabled={uploading}
                  />
                </label>

                {uploading && (
                  <div className="compt-upload-progress">
                    <div className="compt-progress-spinner"></div>
                    <div className="compt-progress-text">
                      <span>Uploading {fileName}...</span>
                      <span className="compt-progress-percent">Please wait</span>
                    </div>
                  </div>
                )}

                {formData.attachedUrl && !uploading && (
                  <div className="compt-file-preview">
                    <div className="compt-file-preview-content">
                      <div className="compt-file-success-icon">✅</div>
                      <div className="compt-file-details">
                        <h5>File Uploaded Successfully!</h5>
                        <p>{fileName}</p>
                      </div>
                      <button
                        type="button"
                        className="compt-file-remove-btn"
                        onClick={() => {
                          setFormData({ ...formData, attachedUrl: "" });
                          setFileName("");
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Submit Section */}
            <div className="compt-submit-section">
              <div className="compt-submit-info">
                <div className="compt-info-item">
                  <span className="compt-info-icon">🆔</span>
                  <span className="compt-info-text">User ID: #{extractedUserId || 'Anonymous'}</span>
                </div>
                <div className="compt-info-item">
                  <span className="compt-info-icon">⏳</span>
                  <span className="compt-info-text">Status: {formData.statusType}</span>
                </div>
              </div>

              <div className="compt-submit-actions">
                <button
                  type="button"
                  className="compt-reset-btn"
                  onClick={() => {
                    setFormData({
                      isAnonymous: false,
                      categoryType: "",
                      statusType: "PENDING",
                      description: "",
                      urgencyType: "",
                      attachedUrl: "",
                      userId: null,
                      isAssigned: false,
                    });
                    setFileName("");
                    toast.info("Form cleared");
                  }}
                >
                  <span className="compt-btn-icon">🔄</span>
                  Clear Form
                </button>
                <button 
                  type="submit" 
                  className="compt-submit-btn"
                  disabled={uploading}
                >
                  {uploading ? (
                    <>
                      <span className="compt-btn-spinner"></span>
                      Submitting...
                    </>
                  ) : (
                    <>
                      <span className="compt-btn-icon">📤</span>
                      Submit Complaint
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Sidebar Tips */}
        <div className="compt-sidebar">
          <div className="compt-sidebar-card">
            <div className="compt-sidebar-header">
              <h3>💡 Tips for Effective Complaints</h3>
            </div>
            <div className="compt-sidebar-tips">
              <div className="compt-tip">
                <div className="compt-tip-icon">🎯</div>
                <div className="compt-tip-content">
                  <h4>Be Specific</h4>
                  <p>Include dates, times, and exact details of the issue</p>
                </div>
              </div>
              <div className="compt-tip">
                <div className="compt-tip-icon">📋</div>
                <div className="compt-tip-content">
                  <h4>Choose Correct Category</h4>
                  <p>Selecting the right category ensures faster resolution</p>
                </div>
              </div>
              <div className="compt-tip">
                <div className="compt-tip-icon">⚡</div>
                <div className="compt-tip-content">
                  <h4>Set Appropriate Urgency</h4>
                  <p>Use High only for critical issues needing immediate attention</p>
                </div>
              </div>
              <div className="compt-tip">
                <div className="compt-tip-icon">📎</div>
                <div className="compt-tip-content">
                  <h4>Attach Evidence</h4>
                  <p>Screenshots, documents, or photos help us understand better</p>
                </div>
              </div>
            </div>
          </div>

          <div className="compt-sidebar-card">
            <div className="compt-sidebar-header">
              <h3>⏱️ What Happens Next?</h3>
            </div>
            <div className="compt-process-steps">
              <div className="compt-process-step">
                <div className="compt-step-number">1</div>
                <div className="compt-step-content">
                  <h4>Submission Review</h4>
                  <p>Your complaint will be reviewed within 24 hours</p>
                </div>
              </div>
              <div className="compt-process-step">
                <div className="compt-step-number">2</div>
                <div className="compt-step-content">
                  <h4>Assignment</h4>
                  <p>An appropriate team member will be assigned</p>
                </div>
              </div>
              <div className="compt-process-step">
                <div className="compt-step-number">3</div>
                <div className="compt-step-content">
                  <h4>Resolution</h4>
                  <p>You'll receive updates as we work on your issue</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Complaints;