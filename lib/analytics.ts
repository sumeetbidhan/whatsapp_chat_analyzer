/**
 * Analytics Logic
 * 
 * Calculates engagement metrics for the last 7 days from a given date.
 * All calculations are based on the last 7 days only.
 */

import { ParsedMessage } from './parser';

export interface DailyMetrics {
  date: string; // ISO date string (YYYY-MM-DD)
  activeUsers: number; // Count of unique users who sent messages
  newUsers: number; // Count of users who joined that day
}

export interface AnalyticsResult {
  dailyMetrics: DailyMetrics[];
  highlyActiveUsers: string[]; // Users active on 4+ days in last 7 days
}

/**
 * Calculates engagement analytics for the last 7 days
 * 
 * @param messages - All parsed messages from the chat
 * @param referenceDate - Date to calculate "last 7 days" from (defaults to today)
 * @returns Analytics result with daily metrics and highly active users
 */
export function calculateAnalytics(
  messages: ParsedMessage[],
  referenceDate: Date = new Date()
): AnalyticsResult {
  // Calculate the date range (last 7 days, including today)
  const endDate = new Date(referenceDate);
  endDate.setHours(23, 59, 59, 999); // End of today
  
  const startDate = new Date(endDate);
  startDate.setDate(startDate.getDate() - 6); // 7 days ago (inclusive)
  startDate.setHours(0, 0, 0, 0); // Start of that day
  
  // Filter messages to last 7 days only
  const recentMessages = messages.filter(
    msg => msg.date >= startDate && msg.date <= endDate
  );
  
  // Generate array of last 7 days
  const days: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const day = new Date(startDate);
    day.setDate(day.getDate() + i);
    days.push(day);
  }
  
  // Calculate daily metrics
  const dailyMetrics: DailyMetrics[] = days.map(day => {
    const dayStart = new Date(day);
    dayStart.setHours(0, 0, 0, 0);
    const dayEnd = new Date(day);
    dayEnd.setHours(23, 59, 59, 999);
    
    // Messages on this specific day
    const dayMessages = recentMessages.filter(
      msg => msg.date >= dayStart && msg.date <= dayEnd
    );
    
    // Daily Active Users: unique users who sent at least one message
    const activeUserSet = new Set<string>();
    dayMessages.forEach(msg => {
      if (msg.messageType === 'user' && msg.userName) {
        activeUserSet.add(msg.userName);
      }
    });
    
    // Daily New Users: users who joined on this day
    const newUserSet = new Set<string>();
    dayMessages.forEach(msg => {
      if (msg.messageType === 'system_join' && msg.userName) {
        newUserSet.add(msg.userName);
      }
    });
    
    return {
      date: formatDate(day),
      activeUsers: activeUserSet.size,
      newUsers: newUserSet.size,
    };
  });
  
  // Calculate Highly Active Users (active on 4+ days in last 7 days)
  const userActivityMap = new Map<string, Set<string>>(); // user -> set of dates they were active
  
  recentMessages.forEach(msg => {
    if (msg.messageType === 'user' && msg.userName) {
      const dateKey = formatDate(msg.date);
      if (!userActivityMap.has(msg.userName)) {
        userActivityMap.set(msg.userName, new Set());
      }
      userActivityMap.get(msg.userName)!.add(dateKey);
    }
  });
  
  const highlyActiveUsers = Array.from(userActivityMap.entries())
    .filter(([_, activeDates]) => activeDates.size >= 4)
    .map(([userName, _]) => userName)
    .sort();
  
  return {
    dailyMetrics,
    highlyActiveUsers,
  };
}

/**
 * Formats a date to YYYY-MM-DD string
 */
function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
