/**
 * API Route: /api/analyze
 * 
 * Fetches the WhatsApp chat data from GitHub and calculates analytics.
 * This is a server-side API route that processes the data.
 * 
 * Query parameters:
 * - referenceDate: Optional date string (YYYY-MM-DD) to calculate "last 7 days" from.
 *   If not provided, uses today's date.
 */

import { NextResponse } from 'next/server';
import { parseWhatsAppChat } from '@/lib/parser';
import { calculateAnalytics } from '@/lib/analytics';

export async function GET(request: Request) {
  try {
    // Get reference date from query parameters
    const { searchParams } = new URL(request.url);
    const referenceDateParam = searchParams.get('referenceDate');
    
    let referenceDate = new Date();
    if (referenceDateParam) {
      const parsedDate = new Date(referenceDateParam);
      if (!isNaN(parsedDate.getTime())) {
        referenceDate = parsedDate;
      }
    }
    
    // Fetch the chat data from GitHub
    const response = await fetch(
      'https://raw.githubusercontent.com/itsshivampal/WhatsApp-Chat-Analyser/master/assets/data.txt'
    );
    
    if (!response.ok) {
      throw new Error(`Failed to fetch chat data: ${response.statusText}`);
    }
    
    const chatText = await response.text();
    
    // Parse the chat messages
    const messages = parseWhatsAppChat(chatText);
    
    // Calculate analytics for last 7 days from reference date
    const analytics = calculateAnalytics(messages, referenceDate);
    
    return NextResponse.json(analytics);
  } catch (error) {
    console.error('Error analyzing chat:', error);
    return NextResponse.json(
      { error: 'Failed to analyze chat data' },
      { status: 500 }
    );
  }
}
