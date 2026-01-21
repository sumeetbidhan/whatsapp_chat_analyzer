/**
 * WhatsApp Chat Parser
 * 
 * Parses WhatsApp exported chat text files and extracts structured message data.
 * Handles both user messages and system messages (like user joins).
 */

export type MessageType = 'user' | 'system_join';

export interface ParsedMessage {
  date: Date;
  userName: string | null; // null for system messages without a specific user
  messageType: MessageType;
  content: string;
}

/**
 * Parses a WhatsApp chat export text file
 * 
 * Expected format:
 * - User messages: "M/D/YY, H:MM AM/PM - UserName: message content"
 * - System messages: "M/D/YY, H:MM AM/PM - System message"
 * - Multi-line messages: continuation lines without date prefix
 * 
 * @param chatText - Raw text content from WhatsApp export
 * @returns Array of parsed messages
 */
export function parseWhatsAppChat(chatText: string): ParsedMessage[] {
  const lines = chatText.split('\n');
  const messages: ParsedMessage[] = [];
  
  // Regex to match the date pattern: "M/D/YY, H:MM AM/PM"
  const datePattern = /^(\d{1,2}\/\d{1,2}\/\d{2,4}),\s+(\d{1,2}:\d{2}\s+(?:AM|PM))\s+-\s+(.+)$/;
  
  let currentMessage: ParsedMessage | null = null;
  
  for (const line of lines) {
    const trimmedLine = line.trim();
    if (!trimmedLine) continue;
    
    const match = trimmedLine.match(datePattern);
    
    if (match) {
      // Save previous message if exists
      if (currentMessage) {
        messages.push(currentMessage);
      }
      
      // Parse date
      const dateStr = `${match[1]}, ${match[2]}`;
      const date = parseDate(dateStr);
      
      // Parse message content
      const content = match[3];
      
      // Check if it's a system message (user joined/added)
      if (isSystemJoinMessage(content)) {
        const userName = extractUserNameFromSystemMessage(content);
        currentMessage = {
          date,
          userName,
          messageType: 'system_join',
          content: content.trim(),
        };
      } else {
        // Regular user message
        const colonIndex = content.indexOf(':');
        if (colonIndex > 0) {
          const userName = content.substring(0, colonIndex).trim();
          const messageContent = content.substring(colonIndex + 1).trim();
          currentMessage = {
            date,
            userName,
            messageType: 'user',
            content: messageContent,
          };
        } else {
          // System message without user (like encryption notice)
          currentMessage = {
            date,
            userName: null,
            messageType: 'user',
            content: content.trim(),
          };
        }
      }
    } else if (currentMessage) {
      // Continuation of previous message (multi-line message)
      currentMessage.content += ' ' + trimmedLine;
    }
  }
  
  // Don't forget the last message
  if (currentMessage) {
    messages.push(currentMessage);
  }
  
  return messages;
}

/**
 * Checks if a message is a system message indicating a user joined
 */
function isSystemJoinMessage(content: string): boolean {
  const joinPatterns = [
    /added you/i,
    /added .+/i,
    /joined using this group's invite link/i,
    /left$/i,
    /removed .+/i,
  ];
  
  return joinPatterns.some(pattern => pattern.test(content));
}

/**
 * Extracts user name from system join messages
 * Example: "+91 16 91994 added you" -> "+91 16 91994"
 */
function extractUserNameFromSystemMessage(content: string): string | null {
  // Pattern: "UserName added ..." or "UserName joined ..."
  const match = content.match(/^([^:]+?)\s+(?:added|joined|left|removed)/i);
  return match ? match[1].trim() : null;
}

/**
 * Parses WhatsApp date string to Date object
 * Handles formats like "3/30/21, 1:23 PM" or "3/30/2021, 1:23 PM"
 */
function parseDate(dateStr: string): Date {
  // Match: M/D/YY or M/D/YYYY, followed by time
  const match = dateStr.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4}),\s+(\d{1,2}):(\d{2})\s+(AM|PM)$/i);
  
  if (!match) {
    throw new Error(`Invalid date format: ${dateStr}`);
  }
  
  let month = parseInt(match[1]) - 1; // JavaScript months are 0-indexed
  const day = parseInt(match[2]);
  let year = parseInt(match[3]);
  let hour = parseInt(match[4]);
  const minute = parseInt(match[5]);
  const ampm = match[6].toUpperCase();
  
  // Convert 2-digit year to 4-digit (assuming 2000-2099)
  if (year < 100) {
    year = year < 50 ? 2000 + year : 1900 + year;
  }
  
  // Convert 12-hour to 24-hour format
  if (ampm === 'PM' && hour !== 12) {
    hour += 12;
  } else if (ampm === 'AM' && hour === 12) {
    hour = 0;
  }
  
  const date = new Date(year, month, day, hour, minute);
  
  // Validate date
  if (isNaN(date.getTime())) {
    throw new Error(`Invalid date format: ${dateStr}`);
  }
  
  return date;
}
