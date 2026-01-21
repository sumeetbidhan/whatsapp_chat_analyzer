/**
 * Main Dashboard Page
 * 
 * Displays WhatsApp group engagement analytics for the last 7 days.
 * Fetches data from the API route and renders the dashboard.
 * Allows selecting a reference date to analyze different time periods.
 */

'use client';

import { useEffect, useState } from 'react';
import BarChart from '@/components/BarChart';

interface DailyMetrics {
  date: string;
  activeUsers: number;
  newUsers: number;
}

interface AnalyticsResult {
  dailyMetrics: DailyMetrics[];
  highlyActiveUsers: string[];
}

export default function Home() {
  // Default to April 7, 2021 (last date in the sample data)
  const defaultDate = '2021-04-07';
  const [referenceDate, setReferenceDate] = useState(defaultDate);
  const [analytics, setAnalytics] = useState<AnalyticsResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  useEffect(() => {
    // Fetch analytics data from API
    async function fetchAnalytics() {
      try {
        setLoading(true);
        const url = `/api/analyze?referenceDate=${referenceDate}`;
        const response = await fetch(url);
        
        if (!response.ok) {
          throw new Error('Failed to fetch analytics');
        }
        
        const data = await response.json();
        setAnalytics(data);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    }
    
    fetchAnalytics();
  }, [referenceDate]);
  
  // Calculate date range for display
  const getDateRange = () => {
    if (!analytics || analytics.dailyMetrics.length === 0) return '';
    const dates = analytics.dailyMetrics.map(m => m.date);
    const startDate = new Date(dates[0]);
    const endDate = new Date(dates[dates.length - 1]);
    return `${startDate.toLocaleDateString()} - ${endDate.toLocaleDateString()}`;
  };
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg text-gray-600">Loading analytics...</div>
        </div>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg text-red-600">Error: {error}</div>
        </div>
      </div>
    );
  }
  
  if (!analytics) {
    return null;
  }
  
  return (
    <main className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            WhatsApp Group Engagement Analyzer
          </h1>
          <p className="text-gray-600 mb-4">
            Analytics for the last 7 days
          </p>
          
          {/* Date Filter */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 bg-white rounded-lg shadow-sm p-4">
            <label htmlFor="referenceDate" className="text-sm font-medium text-gray-700 whitespace-nowrap">
              Reference Date:
            </label>
            <input
              type="date"
              id="referenceDate"
              value={referenceDate}
              onChange={(e) => setReferenceDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            <span className="text-sm text-gray-500">
              (Analyzing 7 days ending on this date)
            </span>
          </div>
          
          {analytics && analytics.dailyMetrics.length > 0 && (
            <p className="text-sm text-gray-500 mt-2">
              Showing data for: {getDateRange()}
            </p>
          )}
        </div>
        
        {/* Bar Chart Section */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Daily Engagement Metrics
          </h2>
          <BarChart data={analytics.dailyMetrics} />
        </div>
        
        {/* Highly Active Users Section */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">
            Highly Active Users
          </h2>
          <p className="text-sm text-gray-600 mb-4">
            Users who were active on at least 4 different days in the last 7 days
          </p>
          
          {analytics.highlyActiveUsers.length === 0 ? (
            <div className="text-gray-500 italic">
              No users met the criteria (4+ active days).
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {analytics.highlyActiveUsers.map((user, index) => (
                <div
                  key={index}
                  className="bg-gray-50 border border-gray-200 rounded px-4 py-2 text-gray-800"
                >
                  {user}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
