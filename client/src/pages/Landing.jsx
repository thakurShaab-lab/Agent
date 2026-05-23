import React from 'react';
import { Link } from 'react-router-dom';
import { Search, BarChart3, Mail, Zap, Shield, TrendingUp, ArrowRight } from 'lucide-react';

const Landing = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-500/10 to-secondary-500/10" />
        <div className="container mx-auto px-6 py-20 relative">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 animate-fade-in">
              Discover Websites That Need
              <span className="bg-gradient-to-r from-primary-500 to-secondary-500 bg-clip-text text-transparent">
                {' '}Your Help
              </span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 animate-slide-up">
              AI-powered platform that finds websites with poor performance, extracts contact information, 
              and helps you acquire clients with automated audit reports and outreach emails.
            </p>
            <div className="flex gap-4 justify-center animate-slide-up">
              <Link to="/register" className="btn-primary flex items-center gap-2">
                Get Started Free
                <ArrowRight size={20} />
              </Link>
              <Link to="/login" className="btn-secondary">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-12">
            Everything You Need to Grow Your Freelance Business
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard
              icon={Search}
              title="Website Discovery"
              description="Automatically discover websites from Google search, business directories, and more using keywords and locations."
            />
            <FeatureCard
              icon={BarChart3}
              title="Automated Audits"
              description="Run comprehensive performance, SEO, accessibility, and UI/UX audits using Google Lighthouse."
            />
            <FeatureCard
              icon={Mail}
              title="Contact Extraction"
              description="Extract emails, phone numbers, and social media profiles from websites automatically."
            />
            <FeatureCard
              icon={Zap}
              title="AI Reports"
              description="Generate professional audit reports with AI-powered insights and recommendations."
            />
            <FeatureCard
              icon={Shield}
              title="Lead Management"
              description="CRM dashboard with filtering, analytics, and lead tracking to manage your prospects."
            />
            <FeatureCard
              icon={TrendingUp}
              title="Email Automation"
              description="Send personalized outreach emails with attached reports to convert leads into clients."
            />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-6">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-12">
            How It Works
          </h2>
          <div className="max-w-4xl mx-auto">
            <Step
              number="1"
              title="Discover Websites"
              description="Enter keywords and location to find websites that need improvement"
            />
            <Step
              number="2"
              title="Run Audits"
              description="Our AI analyzes performance, SEO, accessibility, and UI/UX automatically"
            />
            <Step
              number="3"
              title="Extract Contacts"
              description="Get email addresses, phone numbers, and social media profiles"
            />
            <Step
              number="4"
              title="Send Outreach"
              description="Send personalized emails with professional audit reports"
            />
            <Step
              number="5"
              title="Get Clients"
              description="Convert leads into paying clients with your expertise"
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary-500 to-secondary-500">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Grow Your Freelance Business?
          </h2>
          <p className="text-xl text-white/90 mb-8">
            Start discovering leads and sending professional outreach emails today.
          </p>
          <Link to="/register" className="inline-block bg-white text-primary-600 px-8 py-4 rounded-xl font-semibold text-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200">
            Get Started Free
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 bg-gray-900 text-gray-400 text-center">
        <p>&copy; 2024 SiteRevive AI. All rights reserved.</p>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon: Icon, title, description }) => (
  <div className="glass-card p-6 card-hover">
    <div className="w-12 h-12 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-xl flex items-center justify-center mb-4">
      <Icon size={24} className="text-white" />
    </div>
    <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
    <p className="text-gray-600">{description}</p>
  </div>
);

const Step = ({ number, title, description }) => (
  <div className="flex gap-6 mb-8">
    <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
      {number}
    </div>
    <div>
      <h3 className="text-xl font-bold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  </div>
);

export default Landing;
