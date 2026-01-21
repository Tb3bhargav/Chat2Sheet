"""WhatsApp chat parser for parsing exported chat files."""

import re
import io
import time as time_module
import zipfile
from dataclasses import dataclass
from typing import Optional


@dataclass
class ChatMessage:
    """Represents a single chat message."""
    id: str
    date: str
    time: str
    author: str
    content: str
    is_system: bool


@dataclass
class ChatStats:
    """Statistics about the parsed chat."""
    total_messages: int
    participants: list[str]
    date_range_start: Optional[str]
    date_range_end: Optional[str]


# Regex patterns for different WhatsApp export formats
# iOS: [dd/mm/yy, hh:mm:ss] Name: Message
# Android: dd/mm/yy, hh:mm - Name: Message
REGEX_IOS = re.compile(
    r"^\[(\d{1,2}[./-]\d{1,2}[./-]\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s?[AP]M)?)\]\s+(.*?):\s+(.*)",
    re.IGNORECASE
)
REGEX_ANDROID = re.compile(
    r"^(\d{1,2}[./-]\d{1,2}[./-]\d{2,4}),?\s+(\d{1,2}:\d{2}(?:\s?[AP]M)?)\s+-\s+(.*?):\s+(.*)",
    re.IGNORECASE
)
REGEX_SYSTEM_IOS = re.compile(
    r"^\[(\d{1,2}[./-]\d{1,2}[./-]\d{2,4}),?\s+(\d{1,2}:\d{2}(?::\d{2})?(?:\s?[AP]M)?)\]\s+(.*)",
    re.IGNORECASE
)
REGEX_SYSTEM_ANDROID = re.compile(
    r"^(\d{1,2}[./-]\d{1,2}[./-]\d{2,4}),?\s+(\d{1,2}:\d{2}(?:\s?[AP]M)?)\s+-\s+(.*)",
    re.IGNORECASE
)


def parse_whatsapp_chat(text: str) -> tuple[list[ChatMessage], ChatStats]:
    """
    Parse WhatsApp chat export text into structured messages and statistics.
    
    Args:
        text: The raw text content of the WhatsApp chat export
        
    Returns:
        Tuple of (list of ChatMessage objects, ChatStats object)
    """
    lines = text.split('\n')
    messages: list[ChatMessage] = []
    current_message: Optional[ChatMessage] = None
    participants: set[str] = set()
    
    for index, line in enumerate(lines):
        # Try to match a new message line
        match = REGEX_IOS.match(line) or REGEX_ANDROID.match(line)
        is_system = False
        date = time = author = content = None
        
        if match:
            # It is a standard message line
            date, time, author, content = match.groups()
        else:
            # Check for system messages
            sys_match = REGEX_SYSTEM_IOS.match(line) or REGEX_SYSTEM_ANDROID.match(line)
            if sys_match:
                date, time, content = sys_match.groups()
                author = 'System'
                is_system = True
        
        if date and time and content is not None:
            # Push previous message if exists
            if current_message:
                messages.append(current_message)
            
            # Start new message (include timestamp for ID uniqueness like TypeScript version)
            current_message = ChatMessage(
                id=f"msg-{index}-{int(time_module.time() * 1000)}",
                date=date,
                time=time,
                author=author,
                content=content,
                is_system=is_system
            )
            
            if not is_system:
                participants.add(author)
        else:
            # If it's a continuation of the previous message (multi-line message)
            if current_message:
                current_message.content += f"\n{line}"
    
    # Push the last message
    if current_message:
        messages.append(current_message)
    
    stats = ChatStats(
        total_messages=len(messages),
        participants=list(participants),
        date_range_start=messages[0].date if messages else None,
        date_range_end=messages[-1].date if messages else None
    )
    
    return messages, stats


def extract_txt_from_zip(zip_bytes: bytes) -> tuple[str, str]:
    """
    Extract chat text file from a WhatsApp zip export.
    
    Args:
        zip_bytes: The bytes of the zip file
        
    Returns:
        Tuple of (file content as string, file name)
        
    Raises:
        ValueError: If no valid text file found in zip
    """
    with zipfile.ZipFile(io.BytesIO(zip_bytes), 'r') as zip_file:
        file_list = zip_file.namelist()
        
        # Prioritize '_chat.txt' which is standard in some WhatsApp exports
        chat_file = None
        for name in file_list:
            if name.endswith('_chat.txt') and not name.startswith('__MACOSX'):
                chat_file = name
                break
        
        # If not found, look for any txt file
        if not chat_file:
            for name in file_list:
                if name.lower().endswith('.txt') and \
                   not name.startswith('__MACOSX') and \
                   not name.startswith('.'):
                    chat_file = name
                    break
        
        if chat_file:
            content = zip_file.read(chat_file).decode('utf-8')
            return content, chat_file
        
        raise ValueError("No valid .txt file found inside the zip archive.")
