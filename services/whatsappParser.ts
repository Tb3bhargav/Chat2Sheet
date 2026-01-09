import { ChatMessage, ChatStats } from '../types';

// Regex patterns for different WhatsApp export formats
// 1. iOS: [dd/mm/yy, hh:mm:ss] Name: Message
// 2. Android: dd/mm/yy, hh:mm - Name: Message
// 3. 24h/12h variations
const REGEX_IOS = /^\[(\d{1,2}[./-]\d{1,2}[./-]\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s?[AP]M)?)\]\s+(.*?):\s+(.*)/i;
const REGEX_ANDROID = /^(\d{1,2}[./-]\d{1,2}[./-]\d{2,4}),?\s+(\d{1,2}:\d{2}(?:\s?[AP]M)?)\s+-\s+(.*?):\s+(.*)/i;
const REGEX_SYSTEM_IOS = /^\[(\d{1,2}[./-]\d{1,2}[./-]\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s?[AP]M)?)\]\s+(.*)/i;
const REGEX_SYSTEM_ANDROID = /^(\d{1,2}[./-]\d{1,2}[./-]\d{2,4}),?\s+(\d{1,2}:\d{2}(?:\s?[AP]M)?)\s+-\s+(.*)/i;

export const parseWhatsAppChat = (text: string): { messages: ChatMessage[], stats: ChatStats } => {
  const lines = text.split(/\r?\n/);
  const messages: ChatMessage[] = [];
  let currentMessage: ChatMessage | null = null;
  const participants = new Set<string>();

  lines.forEach((line, index) => {
    // Try to match a new message line
    let match = line.match(REGEX_IOS) || line.match(REGEX_ANDROID);
    let isSystem = false;
    let date, time, author, content;

    if (match) {
      // It is a standard message line
      [, date, time, author, content] = match;
    } else {
      // Check for system messages (e.g., "XYZ added ABC", "Messages are encrypted")
      // These often look like standard lines but without the "Name:" part before the message
      const sysMatch = line.match(REGEX_SYSTEM_IOS) || line.match(REGEX_SYSTEM_ANDROID);
      if (sysMatch) {
         // It might be a system message or just a line that starts with a date pattern by coincidence,
         // but in WhatsApp exports, if it starts with date/time and no colon separator, it's usually system.
         [, date, time, content] = sysMatch;
         author = 'System';
         isSystem = true;
      }
    }

    if (date && time && content !== undefined) {
      // Push previous message if exists
      if (currentMessage) {
        messages.push(currentMessage);
      }

      // Start new message
      currentMessage = {
        id: `msg-${index}-${Date.now()}`,
        date,
        time,
        author,
        content,
        isSystem
      };

      if (!isSystem) {
        participants.add(author);
      }
    } else {
      // If it's a continuation of the previous message (multi-line message)
      if (currentMessage) {
        currentMessage.content += `\n${line}`;
      }
    }
  });

  // Push the last message
  if (currentMessage) {
    messages.push(currentMessage);
  }

  const stats: ChatStats = {
    totalMessages: messages.length,
    participants: Array.from(participants),
    dateRange: {
      start: messages.length > 0 ? messages[0].date : null,
      end: messages.length > 0 ? messages[messages.length - 1].date : null
    }
  };

  return { messages, stats };
};

export const exportToCSV = (messages: ChatMessage[]) => {
  const headers = ['Date', 'Time', 'Author', 'Message'];
  const csvContent = [
    headers.join(','),
    ...messages.map(msg => {
      // Escape quotes and wrap content in quotes to handle commas within messages
      const safeContent = `"${msg.content.replace(/"/g, '""')}"`;
      const safeAuthor = `"${msg.author.replace(/"/g, '""')}"`;
      return `${msg.date},${msg.time},${safeAuthor},${safeContent}`;
    })
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', 'whatsapp_export.csv');
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
