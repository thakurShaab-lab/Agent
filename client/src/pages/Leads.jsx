import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { Search, Filter, Mail, Play, Trash2, ChevronDown, CheckCircle, XCircle, Clock } from 'lucide-react';

const Leads = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', hasEmail: '' });
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLeads, setSelectedLeads] = useState([]);

  useEffect(() => {
    fetchLeads();
  }, [filters]);

  const fetchLeads = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/contacts/leads', {
        headers: { Authorization: `Bearer ${token}` },
        params: filters
      });
      setLeads(response.data.leads);
    } catch (error) {
      console.error('Error fetching leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAudit = async (websiteId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`/api/websites/${websiteId}/audit`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchLeads();
    } catch (error) {
      console.error('Error running audit:', error);
    }
  };

  const handleBulkAudit = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/websites/bulk-audit', { 
        websiteIds: selectedLeads 
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSelectedLeads([]);
      fetchLeads();
    } catch (error) {
      console.error('Error running bulk audit:', error);
    }
  };

  const handleSelectLead = (leadId) => {
    setSelectedLeads(prev => 
      prev.includes(leadId) 
        ? prev.filter(id => id !== leadId)
        : [...prev, leadId]
    );
  };

  const filteredLeads = leads.filter(lead => {
    const searchLower = searchTerm.toLowerCase();
    return (
      lead.businessName?.toLowerCase().includes(searchLower) ||
      lead.url?.toLowerCase().includes(searchLower) ||
      lead.industry?.toLowerCase().includes(searchLower)
    );
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <CheckCircle size={16} className="text-green-600" />;
      case 'auditing': return <Clock size={16} className="text-yellow-600" />;
      case 'failed': return <XCircle size={16} className="text-red-600" />;
      default: return <Clock size={16} className="text-gray-400" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Leads</h1>
          <p className="text-gray-600 mt-1">Manage and track your discovered websites</p>
        </div>
        {selectedLeads.length > 0 && (
          <button
            onClick={handleBulkAudit}
            className="btn-primary flex items-center gap-2"
          >
            <Play size={20} />
            Audit Selected ({selectedLeads.length})
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="glass-card p-4">
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search leads..."
                className="input-field pl-10"
              />
            </div>
          </div>
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="input-field min-w-[150px]"
          >
            <option value="">All Status</option>
            <option value="pending">Pending</option>
            <option value="auditing">Auditing</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
          </select>
          <select
            value={filters.hasEmail}
            onChange={(e) => setFilters({ ...filters, hasEmail: e.target.value })}
            className="input-field min-w-[150px]"
          >
            <option value="">All Leads</option>
            <option value="true">Has Email</option>
            <option value="false">No Email</option>
          </select>
        </div>
      </div>

      {/* Leads Table */}
      <div className="glass-card overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">
                <input
                  type="checkbox"
                  checked={selectedLeads.length === filteredLeads.length && filteredLeads.length > 0}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedLeads(filteredLeads.map(l => l._id));
                    } else {
                      setSelectedLeads([]);
                    }
                  }}
                  className="rounded"
                />
              </th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Website</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Industry</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Email</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Score</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredLeads.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-6 py-12 text-center text-gray-500">
                  No leads found. Start by discovering websites.
                </td>
              </tr>
            ) : (
              filteredLeads.map((lead) => (
                <tr key={lead._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <input
                      type="checkbox"
                      checked={selectedLeads.includes(lead._id)}
                      onChange={() => handleSelectLead(lead._id)}
                      className="rounded"
                    />
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-medium text-gray-900">{lead.businessName || 'N/A'}</p>
                      <p className="text-sm text-gray-500 truncate max-w-xs">{lead.url}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{lead.industry || 'N/A'}</td>
                  <td className="px-6 py-4">
                    {lead.contact?.emails?.length > 0 ? (
                      <div className="flex items-center gap-2">
                        <Mail size={16} className="text-green-600" />
                        <span className="text-sm text-gray-600">{lead.contact.emails[0].address}</span>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">No email</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {lead.audit ? (
                      <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                          lead.audit.overallScore >= 70 ? 'bg-green-100 text-green-700' :
                          lead.audit.overallScore >= 50 ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {lead.audit.overallScore}
                        </div>
                      </div>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(lead.status)}
                      <span className="text-sm text-gray-600 capitalize">{lead.status}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/leads/${lead._id}`}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        title="View Details"
                      >
                        <Filter size={18} className="text-gray-600" />
                      </Link>
                      {lead.status === 'pending' && (
                        <button
                          onClick={() => handleAudit(lead._id)}
                          className="p-2 hover:bg-green-100 rounded-lg transition-colors"
                          title="Run Audit"
                        >
                          <Play size={18} className="text-green-600" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          Showing {filteredLeads.length} of {leads.length} leads
        </p>
      </div>
    </div>
  );
};

export default Leads;
