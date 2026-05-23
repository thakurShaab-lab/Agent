import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Plus, TrendingUp, Users, Mail, BarChart3, Play, RefreshCw } from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentWebsites, setRecentWebsites] = useState([]);
  const [recentAudits, setRecentAudits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDiscovery, setShowDiscovery] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [discovering, setDiscovering] = useState(false);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/analytics/dashboard', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(response.data.stats);
      setRecentWebsites(response.data.recentWebsites);
      setRecentAudits(response.data.recentAudits);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDiscover = async (e) => {
    e.preventDefault();
    setDiscovering(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/websites/discover', { keyword, location }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setShowDiscovery(false);
      fetchDashboardData();
    } catch (error) {
      console.error('Error discovering websites:', error);
    } finally {
      setDiscovering(false);
    }
  };

  const StatCard = ({ icon: Icon, label, value, color }) => (
    <div className="glass-card p-6 card-hover">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
          <Icon size={24} className="text-white" />
        </div>
        <RefreshCw 
          size={16} 
          className="text-gray-400 cursor-pointer hover:text-gray-600" 
          onClick={fetchDashboardData}
        />
      </div>
      <p className="text-3xl font-bold text-gray-900">{value || 0}</p>
      <p className="text-gray-600 text-sm">{label}</p>
    </div>
  );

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
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-1">Overview of your lead generation activity</p>
        </div>
        <button
          onClick={() => setShowDiscovery(!showDiscovery)}
          className="btn-primary flex items-center gap-2"
        >
          <Search size={20} />
          Discover Websites
        </button>
      </div>

      {/* Discovery Form */}
      {showDiscovery && (
        <div className="glass-card p-6 animate-fade-in">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Discover New Websites</h2>
          <form onSubmit={handleDiscover} className="flex gap-4">
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Keyword (e.g., restaurants)"
              className="input-field flex-1"
              required
            />
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location (e.g., Delhi)"
              className="input-field flex-1"
            />
            <button
              type="submit"
              disabled={discovering}
              className="btn-primary flex items-center gap-2"
            >
              {discovering ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Discovering...
                </>
              ) : (
                <>
                  <Search size={20} />
                  Search
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={Users} label="Total Websites" value={stats?.totalWebsites} color="bg-gradient-to-r from-blue-500 to-blue-600" />
        <StatCard icon={BarChart3} label="Audited Websites" value={stats?.auditedWebsites} color="bg-gradient-to-r from-green-500 to-green-600" />
        <StatCard icon={Mail} label="Contacts Found" value={stats?.totalContacts} color="bg-gradient-to-r from-purple-500 to-purple-600" />
        <StatCard icon={TrendingUp} label="Emails Sent" value={stats?.totalEmails} color="bg-gradient-to-r from-orange-500 to-orange-600" />
      </div>

      {/* Recent Activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Websites */}
        <div className="glass-card p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Websites</h2>
          <div className="space-y-3">
            {recentWebsites.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No websites discovered yet</p>
            ) : (
              recentWebsites.map((website) => (
                <div key={website._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{website.businessName || website.url}</p>
                    <p className="text-sm text-gray-500 truncate">{website.url}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    website.status === 'completed' ? 'bg-green-100 text-green-700' :
                    website.status === 'auditing' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {website.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Audits */}
        <div className="glass-card p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Audits</h2>
          <div className="space-y-3">
            {recentAudits.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No audits completed yet</p>
            ) : (
              recentAudits.map((audit) => (
                <div key={audit._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{audit.websiteId?.businessName || audit.websiteId?.url}</p>
                    <p className="text-sm text-gray-500">Score: {audit.overallScore}/100</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-primary-500 to-secondary-500 flex items-center justify-center text-white text-xs font-bold">
                      {audit.overallScore}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="glass-card p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="p-4 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl hover:shadow-lg transition-all flex items-center gap-3">
            <Plus size={24} />
            <div className="text-left">
              <p className="font-semibold">Add Website</p>
              <p className="text-sm opacity-90">Manually add a URL</p>
            </div>
          </button>
          <button className="p-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:shadow-lg transition-all flex items-center gap-3">
            <Play size={24} />
            <div className="text-left">
              <p className="font-semibold">Run Audit</p>
              <p className="text-sm opacity-90">Audit pending websites</p>
            </div>
          </button>
          <button className="p-4 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl hover:shadow-lg transition-all flex items-center gap-3">
            <Mail size={24} />
            <div className="text-left">
              <p className="font-semibold">Send Emails</p>
              <p className="text-sm opacity-90">Outreach to leads</p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
