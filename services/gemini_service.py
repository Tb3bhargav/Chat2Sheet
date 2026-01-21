"""Gemini AI service for analyzing WhatsApp chat data."""

import json
import os
from dataclasses import dataclass
from typing import Literal

from google import genai
from google.genai import types

from .whatsapp_parser import ChatMessage


@dataclass
class AiInsight:
    """AI-generated insights from chat analysis."""
    summary: str
    main_topics: list[str]
    sentiment: Literal['Positive', 'Neutral', 'Negative', 'Mixed']
    actionable_items: list[str]
    fun_fact: str


def analyze_chat_with_gemini(messages: list[ChatMessage], api_key: str) -> AiInsight:
    """
    Analyze WhatsApp chat messages using Google's Gemini AI.
    
    Args:
        messages: List of ChatMessage objects to analyze
        api_key: Google Gemini API key
        
    Returns:
        AiInsight object with analysis results
        
    Raises:
        ValueError: If API key is missing or API call fails
    """
    if not api_key:
        raise ValueError("API Key is missing")
    
    client = genai.Client(api_key=api_key)
    
    # Prepare message text (limit to avoid token limits)
    if len(messages) > 1000:
        start = messages[:400]
        end = messages[-400:]
        subset = start + end
    else:
        subset = messages
    
    text_to_analyze = json.dumps([
        f"{m.date} {m.author}: {m.content}" for m in subset
    ])
    
    prompt = f'''Analyze the following WhatsApp chat export data.
Provide a concise summary, identify main topics discussed, determine the overall sentiment,
suggest any actionable items if detected (e.g. "meet at 5", "buy milk"), and provide one fun fact about the conversation stats or content.

Return your response as a valid JSON object with this exact structure:
{{
    "summary": "A concise summary of the conversation",
    "mainTopics": ["topic1", "topic2", "topic3"],
    "sentiment": "Positive" or "Neutral" or "Negative" or "Mixed",
    "actionableItems": ["item1", "item2"],
    "funFact": "An interesting observation about the chat"
}}

Chat Data:
{text_to_analyze}'''

    response = client.models.generate_content(
        model='gemini-2.0-flash',
        contents=prompt
    )
    
    if response.text:
        # Clean the response text (remove markdown code blocks if present)
        text = response.text.strip()
        if text.startswith('```json'):
            text = text[7:]
        if text.startswith('```'):
            text = text[3:]
        if text.endswith('```'):
            text = text[:-3]
        text = text.strip()
        
        data = json.loads(text)
        return AiInsight(
            summary=data.get('summary', ''),
            main_topics=data.get('mainTopics', []),
            sentiment=data.get('sentiment', 'Neutral'),
            actionable_items=data.get('actionableItems', []),
            fun_fact=data.get('funFact', '')
        )
    
    raise ValueError("Failed to generate insights from Gemini")
