import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Mail, Play, Download, Share2, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

const LeadDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lead, setLead] = useState(null);
  const [audit, setAudit] = useState(null);
  const [contact, setContact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [auditing, setAuditing] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);

  useEffect(() => {
    fetchLeadData();
  }, [id]);

  const fetchLeadData = async () => {
    try {
      const token = localStorage.getItem('token');
      const [websiteRes, auditRes, contactRes] = await Promise.all([
        axios.get(`/api/websites/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`/api/audits/`, {
          headers: { Authorization: `Bearer ${token}` },
          params: { websiteId: id }
        }),
        axios.get(`/api/contacts/`, {
          headers: { Authorization: `Bearer ${token}` },
          params: { websiteId: id }
        })
      ]);
      
      setLead(websiteRes.data.website);
      setAudit(auditRes.data.audits[0] || null);
      setContact(contactRes.data.contacts[0] || null);
    } catch (error) {
      console.error('Error fetching lead data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAudit = async () => {
    setAuditing(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`/api/websites/${id}/audit`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAudit(response.data.audit);
      setContact(response.data.contact);
      fetchLeadData();
    } catch (error) {
      console.error('Error running audit:', error);
    } finally {
      setAuditing(false);
    }
  };

  const handleSendEmail = async () => {
    setSendingEmail(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/emails/send', { 
        websiteId: id 
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Email sent successfully!');
    } catch (error) {
      console.error('Error sending email:', error);
      alert('Failed to send email. Please check your email configuration.');
    } finally {
      setSendingEmail(false);
    }
  };

  const getScoreColor = (score) => {
    if (score >= 70) return 'text-green-600 bg-green-100';
    if (score >= 50) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'critical': return <XCircle size={16} className="text-red-600" />;
      case 'high': return <AlertTriangle size={16} className="text-orange-600" />;
      case 'medium': return <AlertTriangle size={16} className="text-yellow-600" />;
      default: return <CheckCircle size={16} className="text-blue-600" />;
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
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/leads')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft size={24} className="text-gray-600" />
        </button>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900">{lead?.businessName || 'Website Details'}</h1>
          <p className="text-gray-600 mt-1">{lead?.url}</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleAudit}
            disabled={auditing || lead?.status === 'auditing'}
            className="btn-primary flex items-center gap-2"
          >
            {auditing ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Auditing...
              </>
            ) : (
              <>
                <Play size={20} />
                Run Audit
              </>
            )}
          </button>
          {contact?.emails?.length > 0 && audit && (
            <button
              onClick={handleSendEmail}
              disabled={sendingEmail}
              className="btn-secondary flex items-center gap-2"
            >
              {sendingEmail ? (
                <>
                  <div className="w-5 h-5 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Mail size={20} />
                  Send Email
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Website Info */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Audit Scores */}
          {audit ? (
            <div className="glass-card p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Audit Results</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <ScoreCard label="Performance" score={audit.lighthouseScores?.performance || 0} />
                <ScoreCard label="Accessibility" score={audit.lighthouseScores?.accessibility || 0} />
                <ScoreCard label="Best Practices" score={audit.lighthouseScores?.bestPractices || 0} />
                <ScoreCard label="SEO" score={audit.lighthouseScores?.seo || 0} />
              </div>

              {/* Issues */}
              <div className="space-y-4">
                <IssueSection title="UI/UX Issues" issues={audit.uiIssues} getSeverityIcon={getSeverityIcon} />
                <IssueSection title="SEO Issues" issues={audit.seoIssues} getSeverityIcon={getSeverityIcon} />
                <IssueSection title="Accessibility Issues" issues={audit.accessibilityIssues} getSeverityIcon={getSeverityIcon} />
                <IssueSection title="Mobile Issues" issues={audit.mobileIssues} getSeverityIcon={getSeverityIcon} />
                <IssueSection title="Security Issues" issues={audit.securityIssues} getSeverityIcon={getSeverityIcon} />
              </div>

              {/* AI Summary */}
              {audit.aiSummary && (
                <div className="mt-6 p-4 bg-gradient-to-r from-primary-50 to-secondary-50 rounded-xl">
                  <h3 className="font-bold text-gray-900 mb-2">AI Analysis</h3>
                  <p className="text-sm text-gray-600 mb-2"><strong>Problems:</strong> {audit.aiSummary.problems}</p>
                  <p className="text-sm text-gray-600 mb-2"><strong>Impact:</strong> {audit.aiSummary.impact}</p>
                  <p className="text-sm text-gray-600"><strong>Recommendations:</strong> {audit.aiSummary.recommendations}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="glass-card p-12 text-center">
              <AlertTriangle size={48} className="text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 mb-2">No Audit Yet</h3>
              <p className="text-gray-600 mb-4">Run an audit to see detailed analysis and recommendations</p>
              <button
                onClick={handleAudit}
                disabled={auditing}
                className="btn-primary"
              >
                {auditing ? 'Auditing...' : 'Run Audit'}
              </button>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Contact Info */}
          <div className="glass-card p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Contact Information</h2>
            {contact ? (
              <div className="space-y-4">
                {contact.emails?.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">Emails</p>
                    {contact.emails.map((email, idx) => (
                      <div key={idx} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                        <Mail size={16} className="text-gray-400" />
                        <span className="text-sm text-gray-900">{email.address}</span>
                      </div>
                    ))}
                  </div>
                )}
                {contact.phones?.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">Phones</p>
                    {contact.phones.map((phone, idx) => (
                      <div key={idx} className="p-2 bg-gray-50 rounded-lg">
                        <span className="text-sm text-gray-900">{phone.number}</span>
                      </div>
                    ))}
                  </div>
                )}
                {contact.socialLinks?.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-700 mb-2">Social Media</p>
                    {contact.socialLinks.map((social, idx) => (
                      <div key={idx} className="p-2 bg-gray-50 rounded-lg">
                        <span className="text-sm text-gray-900 capitalize">{social.platform}: {social.url}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-4">No contact information available</p>
            )}
          </div>

          {/* Website Details */}
          <div className="glass-card p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Website Details</h2>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-500">Industry</p>
                <p className="font-medium text-gray-900">{lead?.industry || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Location</p>
                <p className="font-medium text-gray-900">{lead?.location || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Status</p>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  lead?.status === 'completed' ? 'bg-green-100 text-green-700' :
                  lead?.status === 'auditing' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-gray-100 text-gray-700'
                }`}>
                  {lead?.status}
                </span>
              </div>
              <div>
                <p className="text-sm text-gray-500">Discovered</p>
                <p className="font-medium text-gray-900">
                  {lead?.discoveredAt ? new Date(lead.discoveredAt).toLocaleDateString() : 'N/A'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ScoreCard = ({ label, score }) => (
  <div className="text-center p-4 bg-gray-50 rounded-xl">
    <p className="text-3xl font-bold text-gray-900">{score}</p>
    <p className="text-sm text-gray-600">{label}</p>
  </div>
);

const IssueSection = ({ title, issues, getSeverityIcon }) => (
  <div>
    <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
    {issues?.length > 0 ? (
      <div className="space-y-2">
        {issues.map((issue, idx) => (
          <div key={idx} className="p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              {getSeverityIcon(issue.severity)}
              <span className="font-medium text-gray-900">{issue.type}</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-gray-200 text-gray-700 capitalize">
                {issue.severity}
              </span>
            </div>
            <p className="text-sm text-gray-600">{issue.description}</p>
          </div>
        ))}
      </div>
    ) : (
      <p className="text-sm text-gray-500">No issues found</p>
    )}
  </div>
);

export default LeadDetail;
