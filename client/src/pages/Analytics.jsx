import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, Mail, Users, BarChart3, RefreshCw } from 'lucide-react';

const Analytics = () => {
  const [stats, setStats] = useState(null);
  const [trends, setTrends] = useState([]);
  const [industryBreakdown, setIndustryBreakdown] = useState([]);
  const [scoreDistribution, setScoreDistribution] = useState([]);
  const [emailAnalytics, setEmailAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    try {
      const token = localStorage.getItem('token');
      const [statsRes, trendsRes, industryRes, scoreRes, emailRes] = await Promise.all([
        axios.get('/api/analytics/dashboard', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('/api/analytics/trends', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('/api/analytics/industry', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('/api/analytics/score-distribution', {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get('/api/analytics/email', {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      setStats(statsRes.data.stats);
      setTrends(trendsRes.data.trends);
      setIndustryBreakdown(industryRes.data.breakdown);
      setScoreDistribution(scoreRes.data.distribution);
      setEmailAnalytics(emailRes.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#667eea', '#764ba2', '#f59e0b', '#10b981', '#ef4444'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-600 mt-1">Track your lead generation performance</p>
        </div>
        <button
          onClick={fetchAnalyticsData}
          className="btn-secondary flex items-center gap-2"
        >
          <RefreshCw size={20} />
          Refresh
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={Users} label="Total Websites" value={stats?.totalWebsites || 0} color="from-blue-500 to-blue-600" />
        <StatCard icon={BarChart3} label="Audited Websites" value={stats?.auditedWebsites || 0} color="from-green-500 to-green-600" />
        <StatCard icon={Mail} label="Emails Sent" value={stats?.totalEmails || 0} color="from-purple-500 to-purple-600" />
        <StatCard icon={TrendingUp} label="Avg Score" value={Math.round(stats?.avgScore || 0)} color="from-orange-500 to-orange-600" />
      </div>

      {/* Performance Trends */}
      <div className="glass-card p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Performance Trends</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={trends}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="_id" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="avgPerformance" stroke="#667eea" name="Performance" />
            <Line type="monotone" dataKey="avgSEO" stroke="#764ba2" name="SEO" />
            <Line type="monotone" dataKey="avgAccessibility" stroke="#10b981" name="Accessibility" />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Industry Breakdown */}
        <div className="glass-card p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Industry Breakdown</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={industryBreakdown}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="_id" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#667eea" name="Websites" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Score Distribution */}
        <div className="glass-card p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Score Distribution</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={scoreDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={(entry) => `${entry.count}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="count"
              >
                {scoreDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Email Analytics */}
      <div className="glass-card p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-6">Email Analytics</h2>
        {emailAnalytics ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <EmailMetric label="Total Sent" value={emailAnalytics.analytics.total} color="bg-blue-100 text-blue-700" />
            <EmailMetric label="Opened" value={emailAnalytics.analytics.opened} color="bg-green-100 text-green-700" />
            <EmailMetric label="Clicked" value={emailAnalytics.analytics.clicked} color="bg-purple-100 text-purple-700" />
            <EmailMetric label="Failed" value={emailAnalytics.analytics.failed} color="bg-red-100 text-red-700" />
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No email data available</p>
        )}
        
        {emailAnalytics && (
          <div className="mt-6 grid grid-cols-2 gap-6">
            <div className="p-4 bg-gray-50 rounded-xl text-center">
              <p className="text-3xl font-bold text-gray-900">{emailAnalytics.openRate}%</p>
              <p className="text-sm text-gray-600">Open Rate</p>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl text-center">
              <p className="text-3xl font-bold text-gray-900">{emailAnalytics.clickRate}%</p>
              <p className="text-sm text-gray-600">Click Rate</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="glass-card p-6 card-hover">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-r ${color}`}>
      <Icon size={24} className="text-white" />
    </div>
    <p className="text-3xl font-bold text-gray-900 mt-4">{value}</p>
    <p className="text-gray-600 text-sm">{label}</p>
  </div>
);

const EmailMetric = ({ label, value, color }) => (
  <div className={`p-4 rounded-xl text-center ${color}`}>
    <p className="text-3xl font-bold">{value}</p>
    <p className="text-sm opacity-90">{label}</p>
  </div>
);

export default Analytics;
