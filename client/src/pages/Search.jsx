import React, { useState } from 'react';
import axios from 'axios';
import { Search, Globe, MapPin, Newspaper, ExternalLink, Loader2 } from 'lucide-react';

const SearchWeb = () => {
  const [query, setQuery] = useState('');
  const [searchType, setSearchType] = useState('web');
  const [location, setLocation] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError('');
    setResults([]);

    try {
      const token = localStorage.getItem('token');
      let endpoint = `/api/search/${searchType}`;
      let params = { q: query };

      if (searchType === 'web' && location) {
        params.location = location;
      }

      const response = await axios.get(endpoint, {
        headers: { Authorization: `Bearer ${token}` },
        params
      });

      setResults(response.data.results || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Search failed. Please try again.');
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  const renderResult = (result, index) => {
    if (searchType === 'web') {
      return (
        <div key={index} className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
          <a href={result.link} target="_blank" rel="noopener noreferrer" className="flex items-start gap-3">
            <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Globe size={20} className="text-blue-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 hover:text-blue-600 transition-colors line-clamp-2">
                {result.title}
              </h3>
              <p className="text-sm text-green-600 truncate">{result.link}</p>
              <p className="text-sm text-gray-600 mt-1 line-clamp-2">{result.snippet}</p>
            </div>
            <ExternalLink size={16} className="text-gray-400 flex-shrink-0" />
          </a>
        </div>
      );
    } else if (searchType === 'local') {
      return (
        <div key={index} className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
              <MapPin size={20} className="text-purple-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 line-clamp-2">{result.title}</h3>
              {result.address && <p className="text-sm text-gray-600 mt-1">{result.address}</p>}
              {result.phone && <p className="text-sm text-gray-600">{result.phone}</p>}
              {result.rating && (
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-yellow-500">★</span>
                  <span className="text-sm text-gray-600">{result.rating}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      );
    } else if (searchType === 'news') {
      return (
        <div key={index} className="p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
          <a href={result.link} target="_blank" rel="noopener noreferrer" className="flex items-start gap-3">
            <div className="flex-shrink-0 w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <Newspaper size={20} className="text-red-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-gray-900 hover:text-blue-600 transition-colors line-clamp-2">
                {result.title}
              </h3>
              {result.source && <p className="text-sm text-gray-600 mt-1">{result.source}</p>}
              {result.date && <p className="text-sm text-gray-500">{result.date}</p>}
              <p className="text-sm text-gray-600 mt-1 line-clamp-2">{result.snippet}</p>
            </div>
            <ExternalLink size={16} className="text-gray-400 flex-shrink-0" />
          </a>
        </div>
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Web Search</h1>
        <p className="text-gray-600 mt-1">Search the web using SERPAPI</p>
      </div>

      {/* Search Form */}
      <div className="glass-card p-6">
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Enter your search query..."
                className="input-field w-full"
                required
              />
            </div>
            <select
              value={searchType}
              onChange={(e) => setSearchType(e.target.value)}
              className="input-field w-40"
            >
              <option value="web">Web</option>
              <option value="local">Local</option>
              <option value="news">News</option>
            </select>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex items-center gap-2 px-6"
            >
              {loading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  Searching...
                </>
              ) : (
                <>
                  <Search size={20} />
                  Search
                </>
              )}
            </button>
          </div>

          {searchType === 'web' && (
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location (optional, e.g., New York, USA)"
              className="input-field w-full"
            />
          )}
        </form>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {/* Results */}
      {results.length > 0 && (
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">
              {results.length} {results.length === 1 ? 'Result' : 'Results'} Found
            </h2>
          </div>
          <div className="space-y-3">
            {results.map((result, index) => renderResult(result, index))}
          </div>
        </div>
      )}

      {/* No Results */}
      {!loading && results.length === 0 && query && !error && (
        <div className="glass-card p-12 text-center">
          <Search size={48} className="text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No results found. Try a different search query.</p>
        </div>
      )}

      {/* Initial State */}
      {!query && !loading && (
        <div className="glass-card p-12 text-center">
          <Search size={48} className="text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">Enter a search query to get started</p>
        </div>
      )}
    </div>
  );
};

export default SearchWeb;
