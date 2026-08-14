import { useEffect, useState } from "react";
import axios from "axios";
import "./Statatics.css";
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
  LineElement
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
  LineElement
);

const BASE_URL = "http://localhost:8080";

function Statistics() {
  const [stats, setStats] = useState([
    { label: "Total Complaints", value: "0", loading: true },
    { label: "Open Complaints", value: "0", loading: true },
    { label: "Resolved Complaints", value: "0", loading: true },
    { label: "Pending Complaints", value: "0", loading: true },
    { label: "In Progress", value: "0", loading: true },
    { label: "Avg Resolution Time", value: "0 Days", loading: true },
  ]);
  const [loading, setLoading] = useState(true);
  const [complaintsData, setComplaintsData] = useState([]);
  const [showCharts, setShowCharts] = useState(true);
  const [chartData, setChartData] = useState({
    statusCounts: {},
    categoryCounts: {},
    monthlyData: { resolved: Array(12).fill(0), pending: Array(12).fill(0) },
    resolutionTimes: [],
    urgencyCounts: {}
  });

  useEffect(() => {
    fetchComplaintsData();
  }, []);

  const fetchComplaintsData = async () => {
    try {
      const token = localStorage.getItem("jwtToken");
      const response = await axios.get(`${BASE_URL}/api/complaint/all-complaints`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const complaints = response.data;
      setComplaintsData(complaints);
      calculateStatistics(complaints);
    } catch (error) {
      console.error("Error fetching complaints:", error);
      setStats(prevStats => prevStats.map(stat => ({ ...stat, loading: false })));
    } finally {
      setLoading(false);
    }
  };

  const calculateStatistics = (complaints) => {
    // Count complaints by status
    const statusCounts = {
      Open: 0,
      Resolved: 0,
      PENDING: 0,
      InProgress: 0,
      Escalated: 0
    };

    // Count by category
    const categoryCounts = {
      Technical: 0,
      Administrative: 0,
      SERVICE: 0,
      Other: 0
    };

    // Count by urgency
    const urgencyCounts = {
      HIGH: 0,
      MEDIUM: 0,
      LOW: 0,
      MILD: 0
    };

    // Monthly data
    const monthlyData = {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      resolved: Array(12).fill(0),
      pending: Array(12).fill(0),
      total: Array(12).fill(0)
    };

    const resolutionTimes = [];
    const totalComplaints = complaints.length;

    complaints.forEach(complaint => {
      const status = complaint.statusType;
      const category = complaint.categoryType || 'Other';
      const urgency = complaint.urgencyType || 'MEDIUM';

      // Count by status
      if (statusCounts[status] !== undefined) {
        statusCounts[status]++;
      } else if (status === "PENDING") {
        statusCounts.PENDING++;
      } else {
        statusCounts.Other = (statusCounts.Other || 0) + 1;
      }

      // Count by category
      if (categoryCounts[category] !== undefined) {
        categoryCounts[category]++;
      } else {
        categoryCounts.Other++;
      }

      // Count by urgency
      if (urgencyCounts[urgency] !== undefined) {
        urgencyCounts[urgency]++;
      }

      // Monthly data
      if (complaint.createdAt) {
        const date = new Date(complaint.createdAt);
        const month = date.getMonth();

        monthlyData.total[month]++;

        if (status === 'Resolved') {
          monthlyData.resolved[month]++;
        } else if (status === 'Open' || status === 'InProgress' || status === 'PENDING' || status === 'Escalated') {
          monthlyData.pending[month]++;
        }
      }

      // Resolution time calculation
      if (status === "Resolved" && complaint.comments && complaint.comments.length > 0) {
        const openComment = complaint.comments.find(c => c.statusType === "Open");
        const resolvedComment = complaint.comments.find(c => c.statusType === "Resolved");

        if (openComment && resolvedComment && openComment.date && resolvedComment.date) {
          const openDate = new Date(openComment.date);
          const resolvedDate = new Date(resolvedComment.date);
          const diffTime = Math.abs(resolvedDate - openDate);
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

          if (diffDays > 0) {
            resolutionTimes.push(diffDays);
          }
        }
      }
    });

    // Calculate average resolution time
    let avgResolutionTime = 0;
    if (resolutionTimes.length > 0) {
      const totalDays = resolutionTimes.reduce((sum, days) => sum + days, 0);
      avgResolutionTime = Math.round(totalDays / resolutionTimes.length);
    }

    // Calculate resolution time distribution
    const resolutionDistribution = {
      '<1 Day': 0,
      '1-3 Days': 0,
      '3-7 Days': 0,
      '1-2 Weeks': 0,
      '>2 Weeks': 0
    };

    resolutionTimes.forEach(days => {
      if (days < 1) resolutionDistribution['<1 Day']++;
      else if (days <= 3) resolutionDistribution['1-3 Days']++;
      else if (days <= 7) resolutionDistribution['3-7 Days']++;
      else if (days <= 14) resolutionDistribution['1-2 Weeks']++;
      else resolutionDistribution['>2 Weeks']++;
    });

    // Update chart data
    setChartData({
      statusCounts,
      categoryCounts,
      monthlyData,
      resolutionTimes: resolutionDistribution,
      urgencyCounts,
      resolutionDistribution
    });

    // Update stats
    setStats([
      {
        label: "Total Complaints",
        value: totalComplaints.toLocaleString(),
        icon: "📊",
        loading: false
      },
      {
        label: "Open Complaints",
        value: statusCounts.Open.toLocaleString(),
        icon: "📄",
        loading: false
      },
      {
        label: "Resolved Complaints",
        value: statusCounts.Resolved.toLocaleString(),
        icon: "✅",
        loading: false
      },
      {
        label: "Pending Complaints",
        value: statusCounts.PENDING.toLocaleString(),
        icon: "⏳",
        loading: false
      },
      {
        label: "In Progress",
        value: statusCounts.InProgress.toLocaleString(),
        icon: "⚡",
        loading: false
      },
      {
        label: "Avg Resolution Time",
        value: avgResolutionTime > 0 ? `${avgResolutionTime} Day${avgResolutionTime > 1 ? 's' : ''}` : "N/A",
        icon: "⏱️",
        loading: false
      },
    ]);
  };

  const getStatColor = (index) => {
    const colors = [
      'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      'linear-gradient(135deg, #4299e1 0%, #3182ce 100%)',
      'linear-gradient(135deg, #38b2ac 0%, #319795 100%)',
      'linear-gradient(135deg, #ed8936 0%, #dd6b20 100%)',
      'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      'linear-gradient(135deg, #4fd1c7 0%, #319795 100%)'
    ];
    return colors[index % colors.length];
  };

  const handleRefresh = () => {
    setLoading(true);
    fetchComplaintsData();
  };

  // Status Distribution Pie Chart Data
  const statusChartData = {
    labels: Object.keys(chartData.statusCounts || {}).filter(key => chartData.statusCounts[key] > 0),
    datasets: [
      {
        label: 'Number of Complaints',
        data: Object.keys(chartData.statusCounts || {})
          .filter(key => chartData.statusCounts[key] > 0)
          .map(key => chartData.statusCounts[key]),
        backgroundColor: [
          'rgba(102, 126, 234, 0.8)',    // Open - Blue
          'rgba(56, 178, 172, 0.8)',     // Resolved - Teal
          'rgba(237, 137, 54, 0.8)',     // Pending - Orange
          'rgba(240, 147, 251, 0.8)',    // In Progress - Purple
          'rgba(239, 68, 68, 0.8)',      // Escalated - Red
          'rgba(156, 163, 175, 0.8)'     // Other - Gray
        ],
        borderColor: [
          'rgb(102, 126, 234)',
          'rgb(56, 178, 172)',
          'rgb(237, 137, 54)',
          'rgb(240, 147, 251)',
          'rgb(239, 68, 68)',
          'rgb(156, 163, 175)'
        ],
        borderWidth: 2,
      },
    ],
  };

  const statusChartOptions = {
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#333',
          font: {
            size: 12
          },
          padding: 20,
          usePointStyle: true,
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        titleColor: '#fff',
        bodyColor: '#fff',
        callbacks: {
          label: function (context) {
            const label = context.label || '';
            const value = context.raw || 0;
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = Math.round((value / total) * 100);
            return `${label}: ${value} (${percentage}%)`;
          }
        }
      }
    }
  };

  // Category Distribution Bar Chart Data
  const categoryChartData = {
    labels: Object.keys(chartData.categoryCounts || {}),
    datasets: [
      {
        label: 'Number of Complaints',
        data: Object.keys(chartData.categoryCounts || {}).map(key => chartData.categoryCounts[key]),
        backgroundColor: [
          'rgba(255, 99, 132, 0.8)',    // Technical - Red
          'rgba(54, 162, 235, 0.8)',    // Administrative - Blue
          'rgba(255, 206, 86, 0.8)',    // SERVICE - Yellow
          'rgba(75, 192, 192, 0.8)',    // Other - Teal
          'rgba(153, 102, 255, 0.8)',   // Extra color if needed
        ],
        borderColor: [
          'rgb(255, 99, 132)',
          'rgb(54, 162, 235)',
          'rgb(255, 206, 86)',
          'rgb(75, 192, 192)',
          'rgb(153, 102, 255)'
        ],
        borderWidth: 1,
      },
    ],
  };

  // Monthly Trends Line Chart Data
  const monthlyChartData = {
    labels: chartData.monthlyData?.labels || ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [
      {
        label: 'Total Complaints',
        data: chartData.monthlyData?.total || Array(12).fill(0),
        borderColor: 'rgb(102, 126, 234)',
        backgroundColor: 'rgba(102, 126, 234, 0.1)',
        tension: 0.4,
        fill: true,
        borderWidth: 3
      },
      {
        label: 'Resolved',
        data: chartData.monthlyData?.resolved || Array(12).fill(0),
        borderColor: 'rgb(56, 178, 172)',
        backgroundColor: 'rgba(56, 178, 172, 0.1)',
        tension: 0.4,
        fill: true,
        borderWidth: 2
      },
      {
        label: 'Pending',
        data: chartData.monthlyData?.pending || Array(12).fill(0),
        borderColor: 'rgb(237, 137, 54)',
        backgroundColor: 'rgba(237, 137, 54, 0.1)',
        tension: 0.4,
        fill: true,
        borderWidth: 2
      },
    ],
  };

  const monthlyChartOptions = {
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: '#333',
          font: {
            size: 12
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)'
        },
        title: {
          display: true,
          text: 'Number of Complaints',
          color: '#666'
        }
      },
      x: {
        grid: {
          color: 'rgba(0, 0, 0, 0.05)'
        },
        title: {
          display: true,
          text: 'Month',
          color: '#666'
        }
      }
    }
  };

  // Resolution Time Distribution Bar Chart Data
  const resolutionChartData = {
    labels: chartData.resolutionDistribution ? Object.keys(chartData.resolutionDistribution) : ['<1 Day', '1-3 Days', '3-7 Days', '1-2 Weeks', '>2 Weeks'],
    datasets: [
      {
        label: 'Number of Complaints',
        data: chartData.resolutionDistribution ? Object.values(chartData.resolutionDistribution) : [0, 0, 0, 0, 0],
        backgroundColor: 'rgba(102, 126, 234, 0.8)',
        borderColor: 'rgb(102, 126, 234)',
        borderWidth: 2,
      },
    ],
  };

  return (
    <div className="stat-container">
      <div className="stat-header">
        <div className="stat-header-content">
          <h2 className="stat-main-title">📈 Complaint Statistics Dashboard</h2>
          <p className="stat-subtitle">Real-time analytics and visual insights into complaint management</p>
        </div>
        <div className="stat-header-actions">
          <button
            className="stat-charts-toggle"
            onClick={() => setShowCharts(!showCharts)}
          >
            {showCharts ? '📊 Hide Charts' : '📈 Show Charts'}
          </button>
          <button
            className="stat-refresh-btn"
            onClick={handleRefresh}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="stat-spinner"></span>
                Refreshing...
              </>
            ) : (
              <>
                <span className="stat-btn-icon">🔄</span>
                Refresh Stats
              </>
            )}
          </button>
        </div>
      </div>

      <div className="stat-cards-grid">
        {stats.map((stat, index) => (
          <div
            className="stat-card"
            key={index}
            style={{ background: getStatColor(index) }}
          >
            <div className="stat-card-content">
              <div className="stat-card-header">
                <div className="stat-icon-wrapper">
                  <span className="stat-icon">{stat.icon}</span>
                </div>
                <div className="stat-card-trend">
                  <span className="stat-trend-icon">📈</span>
                  <span className="stat-trend-text">Live Data</span>
                </div>
              </div>

              <div className="stat-card-body">
                {stat.loading ? (
                  <div className="stat-loading">
                    <span className="stat-mini-spinner"></span>
                  </div>
                ) : (
                  <h3 className="stat-value">{stat.value}</h3>
                )}
                <p className="stat-label">{stat.label}</p>
              </div>

              <div className="stat-card-footer">
                <span className="stat-update-time">
                  <span className="stat-time-icon">🕒</span>
                  Updated just now
                </span>
              </div>
            </div>

            <div className="stat-card-decoration">
              <div className="stat-decoration-circle stat-circle-1"></div>
              <div className="stat-decoration-circle stat-circle-2"></div>
              <div className="stat-decoration-circle stat-circle-3"></div>
            </div>
          </div>
        ))}
      </div>

      {showCharts && (
        <div className="charts-container">
          <div className="charts-header">
            <h3 className="charts-title">📊 Visual Analytics</h3>
            <p className="charts-subtitle">Interactive charts showing complaint patterns and trends</p>
          </div>

          <div className="charts-grid">
            {/* Pie Chart - Status Distribution */}
            <div className="chart-card">
              <div className="chart-card-header">
                <h4 className="chart-title">Status Distribution</h4>
                <span className="chart-subtitle">Breakdown of complaint statuses</span>
              </div>
              <div className="chart-wrapper">
                {Object.keys(chartData.statusCounts || {}).filter(key => chartData.statusCounts[key] > 0).length > 0 ? (
                  <Pie data={statusChartData} options={statusChartOptions} />
                ) : (
                  <div className="no-data-message">
                    <span className="no-data-icon">📊</span>
                    <p>No status data available</p>
                  </div>
                )}
              </div>
            </div>

            {/* Bar Chart - Category Distribution */}
            <div className="chart-card">
              <div className="chart-card-header">
                <h4 className="chart-title">Category Breakdown</h4>
                <span className="chart-subtitle">Complaints by category type</span>
              </div>
              <div className="chart-wrapper">
                {Object.values(chartData.categoryCounts || {}).some(val => val > 0) ? (
                  <Bar
                    data={categoryChartData}
                    options={{
                      plugins: {
                        legend: {
                          display: false
                        },
                        tooltip: {
                          callbacks: {
                            label: function (context) {
                              return `${context.dataset.label}: ${context.raw}`;
                            }
                          }
                        }
                      },
                      scales: {
                        y: {
                          beginAtZero: true,
                          grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                          },
                          ticks: {
                            stepSize: 1
                          }
                        },
                        x: {
                          ticks: {
                            autoSkip: false,
                            maxRotation: 45,
                            minRotation: 45
                          }
                        }
                      }
                    }}
                  />
                ) : (
                  <div className="no-data-message">
                    <span className="no-data-icon">📋</span>
                    <p>No category data available</p>
                  </div>
                )}
              </div>
            </div>

            {/* Line Chart - Monthly Trends */}
            <div className="chart-card chart-wide">
              <div className="chart-card-header">
                <h4 className="chart-title">Monthly Trends</h4>
                <span className="chart-subtitle">Complaint trends over months</span>
              </div>
              <div className="chart-wrapper">
                {chartData.monthlyData?.total?.some(val => val > 0) ? (
                  <Line data={monthlyChartData} options={monthlyChartOptions} />
                ) : (
                  <div className="no-data-message">
                    <span className="no-data-icon">📅</span>
                    <p>No monthly data available</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="stat-footer">
        <div className="stat-info-note">
          <span className="stat-note-icon">ℹ️</span>
          <p className="stat-note-text">
            Statistics are calculated from all complaints in the system. Average resolution time is based on resolved complaints only. Charts update in real-time.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Statistics;