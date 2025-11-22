import { GetServerSideProps } from 'next';
import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import type { Link as LinkType } from '@/lib/types';
import { getBaseUrl } from '@/lib/utils';

interface StatsPageProps {
  link: LinkType;
  baseUrl: string;
}

export default function StatsPage({ link, baseUrl }: StatsPageProps) {
  const [copied, setCopied] = useState(false);
  const shortUrl = `${baseUrl}/${link.code}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <Head>
        <title>Stats - {link.code} | TinyLink</title>
      </Head>
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex flex-row justify-between items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-gray-900">TinyLink</h1>
              <Link href="/" className="text-sm sm:text-base text-blue-600 hover:text-blue-800">
                ← Back to Dashboard
              </Link>
            </div>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-8">
          <div className="bg-white rounded-xl-xl shadow p-4 sm:p-6 rounded-lg">
            <h2 className="text-[17px] sm:text-2xl font-semibold sm:font-bold text-gray-900 mb-2 sm:mb-6">Link Statistics</h2>
            
            <div className="grid gird-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[13px] sm:text-sm font-medium text-gray-700 mb-1">
                  Short Code
                </label>
                <div className="flex items-center gap-2">
                  <code className="flex-1 px-3 sm:px-4 py-1.5 sm:py-2 bg-gray-100 rounded-xl text-[14px] sm:text-lg font-mono break-all">
                    {link.code}
                  </code>
                </div>
              </div>

              <div>
                <label className="block text-[13px] sm:text-sm font-medium text-gray-700 mb-1">
                  Short URL
                </label>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <input
                    type="text"
                    value={shortUrl}
                    readOnly
                    className="flex-1 px-3 sm:px-4 py-1.5 sm:py-2 border border-gray-300 rounded-xl text-[13px] sm:text-base"
                  />
                  <button
                    onClick={copyToClipboard}
                    className="px-4 py-1.5 sm:py-2 bg-blue-600 text-white text-sm sm:text-base rounded-xl hover:bg-blue-700 whitespace-nowrap"
                  >
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[13px] sm:text-sm font-medium text-gray-700 mb-1">
                  Target URL
                </label>
                <a
                  href={link.target_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block px-3 sm:px-4 py-1.5 sm:py-2 bg-gray-100 rounded-xl text-blue-600 hover:text-blue-800 break-all text-[13px] sm:text-base"
                >
                  {link.target_url}
                </a>
              </div>

             
            </div>
             <div className="grid grid-cols-2 gap-3 sm:gap-4 pt-6 mb-6">
                <div className="bg-blue-50 rounded-xl p-3 sm:p-4">
                  <div className="text-[12px] sm:text-sm font-medium text-gray-700">Total Clicks</div>
                  <div className="text-base sm:text-3xl font-bold text-blue-600 mt-1 sm:mt-2">
                    {link.total_clicks}
                  </div>
                </div>

                <div className="bg-green-50 rounded-xl p-3 sm:p-4">
                  <div className="text-[12px] sm:text-sm font-medium text-gray-700">Last Clicked</div>
                  <div className="text-[12.5px] sm:text-lg font-semibold text-green-600 mt-1 sm:mt-2 break-all">
                    {link.last_clicked
                      ? new Date(link.last_clicked).toISOString().replace('T', ' ').substring(0, 19)
                      : 'Never'}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t">
                <div className="text-xs sm:text-sm text-gray-500">
                  Created: {new Date(link.created_at).toISOString().replace('T', ' ').substring(0, 19)}
                </div>
              </div>
          </div>
        </main>
      </div>
    </>
  );
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const { code } = context.params as { code: string };
  const baseUrl = getBaseUrl();

  try {
    const response = await fetch(`${baseUrl}/api/links/${code}`);
    
    if (!response.ok) {
      return {
        notFound: true,
      };
    }

    const link = await response.json();

    return {
      props: {
        link,
        baseUrl,
      },
    };
  } catch (error) {
    console.error('Error fetching link stats:', error);
    return {
      notFound: true,
    };
  }
};
