import { useState, useEffect } from "react";
import "./Dashboard.css";
import Complaints from "./Complaints";
import ComplaintStatus from "./ComplaintStatus";
import Feedback from "./Feedback";

function Dashboard() {
  const [activePage, setActivePage] = useState("create");
  const [username, setUsername] = useState("User");

  useEffect(() => {
    // Get username from localStorage
    const storedUsername = localStorage.getItem("username");
    if (storedUsername) {
      setUsername(storedUsername);
    }
  }, []);
 const handleLogout = () => {
    localStorage.removeItem("username");
    localStorage.removeItem("password");
    window.location.href = "/";
  };

  return (
    <div className="dzb-layout">
      {/* SIDEBAR */}
      <aside className="dzb-sidebar">
        <div className="dzb-sidebar-header">
          <div className="dzb-user-circle">
            <span className="dzb-user-initial">{username.charAt(0).toUpperCase()}</span>
          </div>
          <div className="dzb-user-info">
            <h3 className="dzb-user-name">{username}</h3>
            <p className="dzb-user-role">User Dashboard</p>
          </div>
        </div>

        <div className="dzb-menu-section">
          <h4 className="dzb-menu-title">MAIN NAVIGATION</h4>
          <ul className="dzb-menu">
            <li
              className={`dzb-menu-item ${activePage === "create" ? "dzb-active" : ""}`}
              onClick={() => setActivePage("create")}
            >
              <div className="dzb-menu-icon">📝</div>
              <span className="dzb-menu-text">Create Complaint</span>
              {activePage === "create" && <div className="dzb-active-indicator"></div>}
            </li>

            <li
              className={`dzb-menu-item ${activePage === "status" ? "dzb-active" : ""}`}
              onClick={() => setActivePage("status")}
            >
              <div className="dzb-menu-icon">📊</div>
              <span className="dzb-menu-text">Complaint Status</span>
              {activePage === "status" && <div className="dzb-active-indicator"></div>}
            </li>

            <li
              className={`dzb-menu-item ${activePage === "feedback" ? "dzb-active" : ""}`}
              onClick={() => setActivePage("feedback")}
            >
              <div className="dzb-menu-icon">⭐</div>
              <span className="dzb-menu-text">Feedback & Rating</span>
              {activePage === "feedback" && <div className="dzb-active-indicator"></div>}
            </li>
          </ul>
        </div>

        <div className="dzb-sidebar-footer">
          <div className="dzb-footer-info">
            <div className="dzb-footer-icon">🛡️</div>
            <div className="dzb-footer-text">
              <p>Secure Session</p>
              <small>Protected & Encrypted</small>
            </div>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="dzb-main">
        {/* TOP NAVBAR */}
        <nav className="dzb-navbar">
          <div className="dzb-nav-left">
            <div className="dzb-breadcrumb">
              <span className="dzb-breadcrumb-icon">{getPageIcon(activePage)}</span>
              <span className="dzb-breadcrumb-text">{getPageTitle(activePage)}</span>
            </div>
            <div className="dzb-welcome-message">
              Welcome back, <span className="dzb-welcome-name">{username}</span> 👋
            </div>
          </div>

          <div className="dzb-nav-right">
           
            <button className="dzb-logout-btn" onClick={handleLogout}>
              <span className="dzb-logout-icon">🚪</span>
              <span className="dzb-logout-text">Logout</span>
            </button>
          </div>
        </nav>

        {/* MAIN CONTENT AREA */}
        <main className="dzb-content">
          <div className="dzb-content-header">
            <h1 className="dzb-content-title">{getPageTitle(activePage)}</h1>
            <p className="dzb-content-subtitle">{getPageDescription(activePage)}</p>
          </div>
          
          <div className="dzb-content-wrapper">
            {activePage === "create" && <Complaints />}
            {activePage === "status" && <ComplaintStatus />}
            {activePage === "feedback" && <Feedback />}
          </div>
        </main>
      </div>
    </div>
  );
}

// Helper functions for page content
function getPageIcon(page) {
  switch(page) {
    case "create": return "📝";
    case "status": return "📊";
    case "feedback": return "⭐";
    default: return "📋";
  }
}

function getPageTitle(page) {
  switch(page) {
    case "create": return "Create Complaint";
    case "status": return "Complaint Status";
    case "feedback": return "Feedback & Rating";
    default: return "Dashboard";
  }
}

function getPageDescription(page) {
  switch(page) {
    case "create": return "File a new complaint and track its progress";
    case "status": return "Monitor the status of your submitted complaints";
    case "feedback": return "Share your experience and rate our service";
    default: return "User Dashboard";
  }
}

export default Dashboard;