import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import type { Link as LinkType } from '@/lib/types';

export default function Dashboard() {
  const [links, setLinks] = useState<LinkType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [targetUrl, setTargetUrl] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [deleteModal, setDeleteModal] = useState<{ show: boolean; code: string; }>({ show: false, code: '' });
  const itemsPerPage = 5;

  useEffect(() => {
    fetchLinks();
  }, []);

  const fetchLinks = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/links');
      if (!response.ok) throw new Error('Failed to fetch links');
      const data = await response.json();
      setLinks(data);
      setError('');
    } catch (err) {
      setError('Failed to load links');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormLoading(true);

    try {
      const response = await fetch('/api/links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetUrl,
          customCode: customCode || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create link');
      }

      setSuccessMessage(`Link created: ${data.shortUrl}`);
      setTargetUrl('');
      setCustomCode('');
      setShowAddForm(false);
      fetchLinks();

      setTimeout(() => setSuccessMessage(''), 5000);
    } catch (err: any) {
      setFormError(err.message);
    } finally {
      setFormLoading(false);
    }
  };

  const openDeleteModal = (code: string) => {
    setDeleteModal({ show: true, code });
  };

  const closeDeleteModal = () => {
    setDeleteModal({ show: false, code: '' });
  };

  const handleDelete = async () => {
    const code = deleteModal.code;
    closeDeleteModal();

    try {
      const response = await fetch(`/api/links/${code}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete link');
      }

      fetchLinks();
    } catch (err) {
      setError('Failed to delete link');
      console.error(err);
    }
  };

  const copyToClipboard = (code: string) => {
    const url = `${window.location.origin}/${code}`;
    navigator.clipboard.writeText(url);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const filteredLinks = links.filter(
    (link) =>
      link.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      link.target_url.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination calculations
  const totalPages = Math.ceil(filteredLinks.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentLinks = filteredLinks.slice(startIndex, endIndex);

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  return (
    <>
      <Head>
        <title>Dashboard | TinyLink</title>
        <meta name="description" content="URL shortener dashboard" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <h1 className="text-2xl font-bold text-gray-900">TinyLink Dashboard</h1>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {successMessage && (
            <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-xl text-green-800">
              {successMessage}
            </div>
          )}

          <div className="mb-6 flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center">
            <input
              type="text"
              placeholder="Search by code or URL..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 px-4 py-1.5 sm:py-2 border border-gray-300 text-[14px] sm:text-base rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full"
            />
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="w-full sm:w-auto px-6 py-1.5 sm:py-2 font-bold bg-blue-600 text-white text-[14px] sm:text-base rounded-xl hover:bg-blue-700 transition-colors whitespace-nowrap"
            >
              {showAddForm ? 'Cancel' : '+ Add Link'}
            </button>
          </div>

          {showAddForm && (
            <div className="mb-6 bg-white rounded-xl shadow p-4 sm:p-6">
              <h2 className="text-base sm:text-xl font-semibold mb-2 sm:mb-4">Create New Short Link</h2>
              <form onSubmit={handleSubmit} className=" grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label htmlFor="targetUrl" className="block text-[13px] sm:text-sm font-medium text-gray-700 mb-1">
                    Target URL *
                  </label>
                  <input
                    type="url"
                    id="targetUrl"
                    value={targetUrl}
                    onChange={(e) => setTargetUrl(e.target.value)}
                    placeholder="https://example.com"
                    required
                    className="w-full px-3 sm:px-4 py-1.5 sm:py-2 border border-gray-300 rounded-xl text-[14px] sm:text-base focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label htmlFor="customCode" className="block text-[13px] sm:text-sm font-medium text-gray-700 mb-1">
                    Custom Code (optional)
                  </label>
                  <input
                    type="text"
                    id="customCode"
                    value={customCode}
                    onChange={(e) => setCustomCode(e.target.value)}
                    placeholder="mycode (6-8 alphanumeric characters)"
                    pattern="[A-Za-z0-9]{6,8}"
                    className="w-full px-3 sm:px-4 py-1.5 sm:py-2 border border-gray-300 text-[14px] sm:text-base rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <p className="mt-1 text-[12px] sm:text-sm text-gray-500">
                    Leave empty to generate automatically
                  </p>
                </div>

                {formError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded text-red-800 text-sm">
                    {formError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={formLoading}
                  className="w-full sm:col-span-2 px-6 py-1.5 sm:py-2 bg-blue-600 text-white rounded-xl text-[14px] sm:text-base hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                >
                  {formLoading ? 'Creating...' : 'Create Link'}
                </button>
              </form>
            </div>
          )}

          <div className="bg-white rounded-xl shadow overflow-hidden">
            {loading ? (
              <div className="p-8 text-center text-gray-500">Loading links...</div>
            ) : error ? (
              <div className="p-8 text-center text-red-600">{error}</div>
            ) : filteredLinks.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                {searchTerm ? 'No links match your search' : 'No links yet. Create your first one!'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-3 sm:px-6 py-2.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Code
                      </th>
                      <th className="px-3 sm:px-6 py-2.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        URL
                      </th>
                      <th className="px-3 sm:px-6 py-2.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Clicks
                      </th>
                      <th className="px-3 sm:px-6 py-2.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">
                        Last Clicked
                      </th>
                      <th className="px-3 sm:px-6 py-2.5 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentLinks.map((link) => (
                      <tr key={link.id} className="hover:bg-gray-50">
                        <td className="px-3 sm:px-6 p-2 sm:py-2.5 whitespace-nowrap">
                          <code className="text-xs sm:text-sm font-mono text-blue-600">{link.code}</code>
                        </td>
                        <td className="px-3 sm:px-6 p-2 sm:py-2.5">
                          <div className="text-xs sm:text-sm text-gray-900 truncate max-w-[150px] sm:max-w-xs" title={link.target_url}>
                            {link.target_url}
                          </div>
                        </td>
                        <td className="px-3 sm:px-6 p-2 sm:py-2.5 whitespace-nowrap text-xs sm:text-sm text-gray-900">
                          {link.total_clicks}
                        </td>
                        <td className="px-3 sm:px-6 p-2 sm:py-2.5 whitespace-nowrap text-xs sm:text-sm text-gray-500 hidden sm:table-cell">
                          {link.last_clicked
                            ? new Date(link.last_clicked).toISOString().split('T')[0]
                            : 'Never'}
                        </td>
                        <td className="px-3 sm:px-6 p-2 sm:py-2.5 whitespace-nowrap text-xs sm:text-sm">
                          <div className="flex items-center gap-3">
                            {/* Copy Icon */}
                            <button
                              onClick={() => copyToClipboard(link.code)}
                              className="text-blue-600 hover:text-blue-800 transition-colors"
                              title="Copy short URL"
                            >
                              {copiedCode === link.code ? (
                                <svg className="w-4 sm:w-5 h-4 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              ) : (
                                <svg className="w-4 sm:w-5 h-4 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                              )}
                            </button>

                            {/* Stats Icon */}
                            <Link
                              href={`/code/${link.code}`}
                              className="text-green-600 hover:text-green-800 transition-colors"
                              title="View statistics"
                            >
                              <svg className="w-4 sm:w-5 h-4 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                              </svg>
                            </Link>

                            {/* Delete Icon */}
                            <button
                              onClick={() => openDeleteModal(link.code)}
                              className="text-red-600 hover:text-red-800 transition-colors"
                              title="Delete link"
                            >
                              <svg className="w-4 sm:w-5 h-4 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 sm:px-6">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
                      <div className="text-sm text-gray-700">
                        Showing <span className="font-medium">{startIndex + 1}</span> to{' '}
                        <span className="font-medium">{Math.min(endIndex, filteredLinks.length)}</span> of{' '}
                        <span className="font-medium">{filteredLinks.length}</span> links
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                          disabled={currentPage === 1}
                          className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Previous
                        </button>
                        <div className="flex gap-1">
                          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                            <button
                              key={page}
                              onClick={() => setCurrentPage(page)}
                              className={`px-3 py-1 text-sm border rounded-md ${currentPage === page
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'border-gray-300 hover:bg-gray-100'
                                }`}
                            >
                              {page}
                            </button>
                          ))}
                        </div>
                        <button
                          onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                          disabled={currentPage === totalPages}
                          className="px-3 py-1 text-sm border border-gray-300 rounded-md hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </main>

        <footer className="mt-12 py-6 border-t border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-gray-500 text-sm">
            TinyLink - URL Shortener © 2025
          </div>
        </footer>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModal.show && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 animate-fade-in">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-shrink-0 w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Delete Link</h3>
                <p className="text-sm text-gray-500">This action cannot be undone</p>
              </div>
            </div>

            <div className="mb-6">
              <p className="text-gray-700 mb-3">
                Are you sure you want to delete this link?
              </p>
              <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                <div className="text-xs text-gray-500 mb-1">Short URL</div>
                <code className="text-sm text-blue-600 font-mono break-all">
                  {typeof window !== 'undefined' ? window.location.origin : ''}/{deleteModal.code}
                </code>
              </div>
              <p className="text-sm text-gray-600 mt-3">
                This will permanently remove the link and it will no longer redirect.
              </p>
            </div>

            <div className="flex gap-3 justify-end">
              <button
                onClick={closeDeleteModal}
                className="px-4 py-2 border border-gray-300 rounded-xl  text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
