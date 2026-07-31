import React, { useState, useEffect } from 'react';
import { getAdminStatsApi } from '../../services/api';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import './Admin.css';

const ProgressCircle = ({ percent, color }) => {
  const radius = 35;
  const stroke = 5;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percent / 100) * circumference;

  return (
    <div className="position-relative d-inline-flex align-items-center justify-content-center" style={{ width: '80px', height: '80px' }}>
      <svg height={radius * 2} width={radius * 2}>
        <circle stroke="#f1f5f9" fill="transparent" strokeWidth={stroke} r={normalizedRadius} cx={radius} cy={radius} />
        <circle
          stroke={color}
          fill="transparent"
          strokeWidth={stroke}
          strokeDasharray={circumference + ' ' + circumference}
          style={{ 
            strokeDashoffset, 
            transform: 'rotate(-90deg)', 
            transformOrigin: '50% 50%', 
            transition: 'stroke-dashoffset 0.35s',
            strokeLinecap: 'round'
          }}
          r={normalizedRadius}
          cx={radius}
          cy={radius}
        />
      </svg>
      <span className="position-absolute small fw-bold" style={{ fontSize: '11px', color: '#333' }}>{percent}%</span>
    </div>
  );
};

export const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalPOSP: 0,
    pendingVerification: 0,
    activePOSP: 0,
    newApprovals: 0,
    activeMISPs: 0,
    examScore: 0
  });
  const [chartData, setChartData] = useState([]);
  const [pieData, setPieData] = useState([]);
  const [trendData, setTrendData] = useState([]);
  const [recentRegistrations, setRecentRegistrations] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await getAdminStatsApi();
        const { stats, chartData, pieData, trendData, recentRegistrations, leaderboard } = response.data;
        if (stats) setStats(stats);
        if (chartData) setChartData(chartData);
        if (pieData) setPieData(pieData);
        if (trendData) setTrendData(trendData);
        if (recentRegistrations) setRecentRegistrations(recentRegistrations);
        if (leaderboard) setLeaderboard(leaderboard);
      } catch (err) {
        console.error('Failed to load dashboard statistics:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="d-flex align-items-center justify-content-center min-vh-100 w-100 bg-light">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading Dashboard...</span>
        </div>
      </div>
    );
  }

  // Calculate percentages dynamically
  const inProgressPercent = stats.totalPOSP ? Math.round((stats.pendingVerification / stats.totalPOSP) * 100) : 0;
  const completedPercent = stats.totalPOSP ? Math.round((stats.activePOSP / stats.totalPOSP) * 100) : 0;
  const newApprovalsPercent = stats.totalPOSP ? Math.round((stats.newApprovals / stats.totalPOSP) * 100) : 0;

  return (
    <div className="admin-dashboard-wrapper w-100 small animate-fade-in">
      {/* Row 1: Top Metrics Cards */}
      <div className="row g-3 mb-4">
        <div className="col-md-2">
          <div className="card shadow-sm border-0 p-3 bg-white d-flex flex-row align-items-center justify-content-between rounded h-100">
            <div>
              <span className="text-muted small fw-semibold">Registered</span>
              <h4 className="fw-bold text-dark mt-2 mb-0">{stats.totalPOSP}</h4>
            </div>
            <ProgressCircle percent={100} color="#26c6da" />
          </div>
        </div>
        <div className="col-md-2">
          <div className="card shadow-sm border-0 p-3 bg-white d-flex flex-row align-items-center justify-content-between rounded h-100">
            <div>
              <span className="text-muted small fw-semibold">In Progress</span>
              <h4 className="fw-bold text-dark mt-2 mb-0">{stats.pendingVerification}</h4>
            </div>
            <ProgressCircle percent={inProgressPercent} color="#f44336" />
          </div>
        </div>
        <div className="col-md-2">
          <div className="card shadow-sm border-0 p-3 bg-white d-flex flex-row align-items-center justify-content-between rounded h-100">
            <div>
              <span className="text-muted small fw-semibold">Completed</span>
              <h4 className="fw-bold text-dark mt-2 mb-0">{stats.activePOSP}</h4>
            </div>
            <ProgressCircle percent={completedPercent} color="#ab47bc" />
          </div>
        </div>
        <div className="col-md-2">
          <div className="card shadow-sm border-0 p-3 bg-white d-flex flex-row align-items-center justify-content-between rounded h-100">
            <div>
              <span className="text-muted small fw-semibold">Awaiting Audit</span>
              <h4 className="fw-bold text-warning mt-2 mb-0">{stats.newApprovals}</h4>
            </div>
            <ProgressCircle percent={newApprovalsPercent} color="#ff9800" />
          </div>
        </div>
        <div className="col-md-2">
          <div className="card shadow-sm border-0 p-3 bg-white d-flex flex-row align-items-center justify-content-between rounded h-100">
            <div>
              <span className="text-muted small fw-semibold">MISP Firms</span>
              <h4 className="fw-bold text-dark mt-2 mb-0">{stats.activeMISPs}</h4>
            </div>
            <ProgressCircle percent={stats.activeMISPs ? 100 : 0} color="#4caf50" />
          </div>
        </div>
        <div className="col-md-2">
          <div className="card shadow-sm border-0 p-3 bg-white d-flex flex-row align-items-center justify-content-between rounded h-100">
            <div>
              <span className="text-muted small fw-semibold">Exam Avg</span>
              <h4 className="fw-bold text-dark mt-2 mb-0">{stats.examScore}%</h4>
            </div>
            <ProgressCircle percent={Math.round(stats.examScore)} color="#3f51b5" />
          </div>
        </div>
      </div>

      {/* Row 2: Charts Grid */}
      <div className="row g-3 mb-4">
        {/* Left Side: POSP Statistics Bar Chart */}
        <div className="col-md-8">
          <div className="card shadow-sm border-0 p-4 bg-white rounded h-100">
            <h5 className="fw-bold text-dark mb-3 font-heading">POSP Recruitment & Licensing</h5>
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer>
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <Tooltip />
                  <Legend verticalAlign="top" height={36} iconType="rect" iconSize={12} />
                  <Bar dataKey="Enrolled" fill="#0ea5e9" radius={[2, 2, 0, 0]} name="Enrolled Candidates" />
                  <Bar dataKey="Completed" fill="#ab47bc" radius={[2, 2, 0, 0]} name="Certified Agents" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right Side: Role Distribution Pie Chart */}
        <div className="col-md-4">
          <div className="card shadow-sm border-0 p-4 bg-white rounded h-100">
            <h5 className="fw-bold text-dark mb-3 font-heading">Portal Role Distribution</h5>
            <div style={{ width: '100%', height: 200 }} className="d-flex justify-content-center">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={pieData} innerRadius={50} outerRadius={75} paddingAngle={3} dataKey="value">
                    {pieData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="d-flex justify-content-around mt-2">
              {pieData.map((d, i) => (
                <div key={i} className="text-center">
                  <span className="d-block small text-muted" style={{ fontSize: '9px' }}>{d.name}</span>
                  <span className="fw-bold small" style={{ color: d.color }}>{d.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Submission Trend Area Chart */}
      <div className="card shadow-sm border-0 p-4 bg-white rounded mb-4">
        <h5 className="fw-bold text-dark mb-3 font-heading">Onboarding Velocity (Last 6 Months)</h5>
        <div style={{ width: '100%', height: 200 }}>
          <ResponsiveContainer>
            <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorSub" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3f51b5" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#3f51b5" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorApp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
              <Tooltip />
              <Legend verticalAlign="top" height={36} />
              <Area type="monotone" dataKey="Submissions" stroke="#3f51b5" fillOpacity={1} fill="url(#colorSub)" name="New Submissions" />
              <Area type="monotone" dataKey="Approvals" stroke="#10b981" fillOpacity={1} fill="url(#colorApp)" name="Final Approvals" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 4: Recent Ledger & Leaderboard */}
      <div className="row g-3">
        {/* Recent Applications Ledger */}
        <div className="col-md-6">
          <div className="card shadow-sm border-0 p-4 bg-white rounded h-100">
            <h5 className="fw-bold text-dark mb-3 font-heading">Recent Registrations</h5>
            <div className="table-responsive">
              <table className="table table-bordered table-sm align-middle text-center mb-0" style={{ fontSize: '11px' }}>
                <thead className="table-light text-muted">
                  <tr>
                    <th>Name / Firm</th>
                    <th>Role</th>
                    <th>Mobile</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentRegistrations.map((reg, idx) => (
                    <tr key={idx}>
                      <td className="text-start fw-semibold">{reg.name}</td>
                      <td>{reg.role}</td>
                      <td>{reg.mobile}</td>
                      <td>
                        <span className={`badge bg-${reg.status === 'APPROVED' || reg.status === 'ACTIVE' ? 'success' : reg.status === 'REJECTED' ? 'danger' : 'warning text-dark'}`}>
                          {reg.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {recentRegistrations.length === 0 && (
                    <tr>
                      <td colSpan="4" className="text-muted py-3">No registrations found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* RM Leaderboard */}
        <div className="col-md-6">
          <div className="card shadow-sm border-0 p-4 bg-white rounded h-100">
            <h5 className="fw-bold text-dark mb-3 font-heading">RM Performance Leaderboard</h5>
            <div className="table-responsive">
              <table className="table table-bordered table-sm align-middle text-center mb-0" style={{ fontSize: '11px' }}>
                <thead className="table-light text-muted">
                  <tr>
                    <th>RM Code</th>
                    <th>RM Name</th>
                    <th>Active Agents</th>
                    <th>Target Ratio</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((rm, idx) => (
                    <tr key={idx}>
                      <td className="fw-semibold">{rm.rmCode}</td>
                      <td className="text-start">{rm.rmName}</td>
                      <td>{rm.activeAgents}</td>
                      <td>
                        <div className="progress" style={{ height: '6px' }}>
                          <div className={`progress-bar bg-${idx === 0 ? 'success' : idx === 1 ? 'primary' : 'warning'}`} style={{ width: `${rm.targetPercent}%` }} />
                        </div>
                      </td>
                    </tr>
                  ))}
                  {leaderboard.length === 0 && (
                    <tr>
                      <td colSpan="4" className="text-muted py-3">No leaderboard data available</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
