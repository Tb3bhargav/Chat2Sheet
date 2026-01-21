"""
Chat2Sheet - Streamlit App
Convert WhatsApp chats to spreadsheets with AI-powered insights
"""

import os
import io

import pandas as pd
import streamlit as st
from dotenv import load_dotenv

from services.whatsapp_parser import parse_whatsapp_chat, extract_txt_from_zip, ChatMessage
from services.gemini_service import analyze_chat_with_gemini

# Load environment variables
load_dotenv()

# Page configuration
st.set_page_config(
    page_title="Chat2Sheet - AI Powered Parser",
    page_icon="💬",
    layout="wide",
    initial_sidebar_state="collapsed"
)

# Custom CSS for styling
st.markdown("""
<style>
    .main-header {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 1rem 0;
        border-bottom: 1px solid #e2e8f0;
        margin-bottom: 1rem;
    }
    .logo-icon {
        background-color: #22c55e;
        padding: 10px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    .stat-card {
        background-color: white;
        padding: 1rem;
        border-radius: 12px;
        border: 1px solid #e2e8f0;
        box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }
    .stat-label {
        font-size: 0.75rem;
        font-weight: 600;
        color: #94a3b8;
        text-transform: uppercase;
        letter-spacing: 0.05em;
    }
    .stat-value {
        font-size: 1.5rem;
        font-weight: 700;
        color: #1e293b;
    }
    .insight-card {
        background: linear-gradient(to bottom right, #eef2ff, #dbeafe);
        border-radius: 12px;
        padding: 1.5rem;
        border: 1px solid #c7d2fe;
    }
    .topic-tag {
        display: inline-block;
        padding: 0.25rem 0.75rem;
        border-radius: 9999px;
        font-size: 0.75rem;
        font-weight: 600;
        margin: 0.25rem;
    }
    .sentiment-positive { background-color: #dcfce7; color: #15803d; }
    .sentiment-negative { background-color: #fee2e2; color: #b91c1c; }
    .sentiment-neutral { background-color: #f1f5f9; color: #475569; }
    .sentiment-mixed { background-color: #fef3c7; color: #92400e; }
</style>
""", unsafe_allow_html=True)


def main():
    """Main application function."""
    # Initialize session state
    if 'messages' not in st.session_state:
        st.session_state.messages = []
    if 'stats' not in st.session_state:
        st.session_state.stats = None
    if 'file_name' not in st.session_state:
        st.session_state.file_name = ''
    if 'ai_insight' not in st.session_state:
        st.session_state.ai_insight = None
    
    # Check for API key
    api_key = os.getenv('GEMINI_API_KEY', '')
    
    # Header
    col1, col2 = st.columns([6, 1])
    with col1:
        st.markdown("""
        <div class="main-header">
            <div class="logo-icon">
                <span style="font-size: 24px;">💬</span>
            </div>
            <div>
                <h1 style="margin: 0; font-size: 1.5rem; color: #1e293b;">Chat2Sheet</h1>
                <p style="margin: 0; font-size: 0.625rem; color: #94a3b8; font-weight: 500; text-transform: uppercase; letter-spacing: 0.1em;">AI Powered Parser</p>
            </div>
        </div>
        """, unsafe_allow_html=True)
    
    with col2:
        if not api_key:
            st.warning("⚠️ API Key Missing", icon="🔑")
        if st.session_state.messages:
            if st.button("🔄 Reset", use_container_width=True):
                st.session_state.messages = []
                st.session_state.stats = None
                st.session_state.file_name = ''
                st.session_state.ai_insight = None
                st.rerun()
    
    # Main content
    if not st.session_state.messages:
        # Upload section
        st.markdown("""
        <div style="text-align: center; padding: 2rem 0;">
            <h2 style="font-size: 2.5rem; font-weight: 800; color: #0f172a; margin-bottom: 1rem;">
                Turn your chats into <span style="color: #16a34a;">Insights</span>
            </h2>
            <p style="font-size: 1.125rem; color: #475569; max-width: 40rem; margin: 0 auto;">
                Upload your WhatsApp export file. We'll parse it into a clean spreadsheet format 
                and use <span style="font-weight: 600; color: #4f46e5;">Gemini AI</span> to uncover hidden trends.
            </p>
        </div>
        """, unsafe_allow_html=True)
        
        # File uploader
        uploaded_file = st.file_uploader(
            "Upload WhatsApp Chat",
            type=['txt', 'zip'],
            help="Drag & drop your .txt or .zip file exported from WhatsApp",
            key="file_uploader"
        )
        
        if uploaded_file is not None:
            with st.spinner("Processing your chat..."):
                try:
                    if uploaded_file.name.lower().endswith('.zip'):
                        content, file_name = extract_txt_from_zip(uploaded_file.read())
                    else:
                        content = uploaded_file.read().decode('utf-8')
                        file_name = uploaded_file.name
                    
                    messages, stats = parse_whatsapp_chat(content)
                    
                    if messages:
                        st.session_state.messages = messages
                        st.session_state.stats = stats
                        st.session_state.file_name = file_name
                        st.rerun()
                    else:
                        st.error("No messages found in the file. Please check the file format.")
                except Exception as e:
                    st.error(f"Error processing file: {str(e)}")
        
        # Help text
        st.markdown("""
        <div style="display: flex; justify-content: center; gap: 1rem; margin-top: 1rem;">
            <span style="font-size: 0.75rem; color: #94a3b8;">📄 Supports Text Files</span>
            <span style="color: #94a3b8;">•</span>
            <span style="font-size: 0.75rem; color: #94a3b8;">📦 Supports Zip Archives</span>
        </div>
        """, unsafe_allow_html=True)
    
    else:
        # Data view section
        col_left, col_right = st.columns([2, 1])
        
        with col_left:
            # Stats cards
            if st.session_state.stats:
                stats = st.session_state.stats
                stat_cols = st.columns(3)
                
                with stat_cols[0]:
                    st.markdown(f"""
                    <div class="stat-card">
                        <div class="stat-label">Messages</div>
                        <div class="stat-value">{stats.total_messages:,}</div>
                    </div>
                    """, unsafe_allow_html=True)
                
                with stat_cols[1]:
                    st.markdown(f"""
                    <div class="stat-card">
                        <div class="stat-label">Participants</div>
                        <div class="stat-value">{len(stats.participants)}</div>
                    </div>
                    """, unsafe_allow_html=True)
                
                with stat_cols[2]:
                    st.markdown(f"""
                    <div class="stat-card">
                        <div class="stat-label">Date Range</div>
                        <div style="font-size: 0.75rem; color: #475569; margin-top: 0.5rem;">{stats.date_range_start or 'N/A'}</div>
                        <div style="font-size: 0.75rem; color: #94a3b8;">- {stats.date_range_end or 'N/A'}</div>
                    </div>
                    """, unsafe_allow_html=True)
            
            st.markdown("<br>", unsafe_allow_html=True)
            
            # Data table header
            header_cols = st.columns([4, 2])
            with header_cols[0]:
                st.markdown(f"""
                <div style="display: flex; align-items: center; gap: 0.5rem;">
                    <span style="color: #16a34a; font-size: 1.25rem;">📊</span>
                    <h3 style="margin: 0; font-weight: 700; color: #1e293b;">Parsed Data</h3>
                </div>
                """, unsafe_allow_html=True)
            with header_cols[1]:
                st.markdown(f"""
                <span style="font-size: 0.75rem; color: #94a3b8; font-family: monospace; background: #f1f5f9; padding: 0.25rem 0.5rem; border-radius: 4px;">
                    {st.session_state.file_name}
                </span>
                """, unsafe_allow_html=True)
            
            # Search and filter
            filter_cols = st.columns([2, 1])
            with filter_cols[0]:
                search_term = st.text_input("🔍 Search messages", placeholder="Search by content or author...")
            with filter_cols[1]:
                authors = list(set(m.author for m in st.session_state.messages if m.author != 'System'))
                author_filter = st.selectbox("Filter by Author", ["All"] + authors)
            
            # Filter messages
            filtered_messages = st.session_state.messages
            if search_term:
                filtered_messages = [
                    m for m in filtered_messages 
                    if search_term.lower() in m.content.lower() or search_term.lower() in m.author.lower()
                ]
            if author_filter != "All":
                filtered_messages = [m for m in filtered_messages if m.author == author_filter]
            
            st.caption(f"Showing {len(filtered_messages)} messages")
            
            # Convert to DataFrame for display
            df = pd.DataFrame([
                {
                    'Date': m.date,
                    'Time': m.time,
                    'Author': m.author,
                    'Message': m.content
                }
                for m in filtered_messages
            ])
            
            # Display table
            st.dataframe(
                df,
                use_container_width=True,
                height=400,
                hide_index=True
            )
            
            # Export button
            if st.session_state.messages:
                csv = df.to_csv(index=False)
                st.download_button(
                    label="⬇️ Export CSV",
                    data=csv,
                    file_name="whatsapp_export.csv",
                    mime="text/csv",
                    type="primary"
                )
        
        with col_right:
            # AI Insights panel
            st.markdown("""
            <div style="background: linear-gradient(to bottom right, #eef2ff, #dbeafe); border-radius: 12px; padding: 1.5rem; border: 1px solid #c7d2fe; min-height: 400px;">
            """, unsafe_allow_html=True)
            
            if st.session_state.ai_insight is None:
                st.markdown("""
                <div style="text-align: center; padding: 2rem 0;">
                    <div style="background: white; width: 60px; height: 60px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem;">
                        <span style="font-size: 2rem;">✨</span>
                    </div>
                    <h3 style="color: #312e81; margin-bottom: 0.5rem;">Unlock AI Insights</h3>
                    <p style="color: #4338ca; font-size: 0.875rem; opacity: 0.8; margin-bottom: 1.5rem;">
                        Use Google's Gemini to analyze this chat. Get summaries, sentiment analysis, and topic extraction instantly.
                    </p>
                </div>
                """, unsafe_allow_html=True)
                
                if api_key:
                    if st.button("✨ Analyze with Gemini", use_container_width=True, type="primary"):
                        with st.spinner("Consulting Gemini..."):
                            try:
                                insight = analyze_chat_with_gemini(st.session_state.messages, api_key)
                                st.session_state.ai_insight = insight
                                st.rerun()
                            except Exception as e:
                                st.error(f"Failed to analyze: {str(e)}")
                else:
                    st.info("Set GEMINI_API_KEY in .env to enable AI analysis")
            
            else:
                insight = st.session_state.ai_insight
                
                # Header
                st.markdown("""
                <div style="background: linear-gradient(to right, #4f46e5, #7c3aed); padding: 1rem; border-radius: 8px; margin-bottom: 1rem;">
                    <div style="display: flex; align-items: center; gap: 0.5rem; color: white;">
                        <span>✨</span>
                        <span style="font-weight: 700;">Gemini Intelligence</span>
                    </div>
                </div>
                """, unsafe_allow_html=True)
                
                # Sentiment
                sentiment_class = {
                    'Positive': 'sentiment-positive',
                    'Negative': 'sentiment-negative',
                    'Neutral': 'sentiment-neutral',
                    'Mixed': 'sentiment-mixed'
                }.get(insight.sentiment, 'sentiment-neutral')
                
                st.markdown(f"""
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                    <span style="font-size: 0.875rem; font-weight: 500; color: #64748b;">Overall Vibe</span>
                    <span class="{sentiment_class}" style="padding: 0.25rem 0.75rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 700;">
                        {insight.sentiment}
                    </span>
                </div>
                """, unsafe_allow_html=True)
                
                # Summary
                st.markdown("**💬 Summary**")
                st.markdown(f"""
                <div style="background: #f8fafc; padding: 0.75rem; border-radius: 8px; border: 1px solid #e2e8f0; font-size: 0.875rem; color: #475569;">
                    {insight.summary}
                </div>
                """, unsafe_allow_html=True)
                
                # Topics
                st.markdown("<br>", unsafe_allow_html=True)
                st.markdown("**💡 Main Topics**")
                
                topic_colors = [
                    ('bg-blue-50', '#3b82f6'),
                    ('bg-emerald-50', '#10b981'),
                    ('bg-violet-50', '#8b5cf6'),
                    ('bg-amber-50', '#f59e0b'),
                    ('bg-rose-50', '#f43f5e'),
                ]
                
                topics_html = ""
                for i, topic in enumerate(insight.main_topics):
                    color = topic_colors[i % len(topic_colors)][1]
                    topics_html += f'<span style="display: inline-block; background: {color}20; color: {color}; padding: 0.25rem 0.75rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 600; margin: 0.25rem;">🏷️ {topic}</span>'
                
                st.markdown(f'<div style="display: flex; flex-wrap: wrap; gap: 0.25rem;">{topics_html}</div>', unsafe_allow_html=True)
                
                # Action Items
                if insight.actionable_items:
                    st.markdown("<br>", unsafe_allow_html=True)
                    st.markdown("**⚡ Action Items**")
                    for item in insight.actionable_items:
                        st.markdown(f"• {item}")
                
                # Fun Fact
                st.markdown("<br>", unsafe_allow_html=True)
                st.markdown(f"""
                <div style="background: linear-gradient(to bottom right, #fef3c7, #ffedd5); border: 1px solid #fcd34d; border-radius: 8px; padding: 1rem;">
                    <div style="font-size: 0.75rem; font-weight: 700; color: #92400e; text-transform: uppercase; margin-bottom: 0.25rem;">
                        👍 Fun Fact
                    </div>
                    <p style="font-size: 0.875rem; color: #78350f; font-style: italic; margin: 0;">
                        "{insight.fun_fact}"
                    </p>
                </div>
                """, unsafe_allow_html=True)
            
            st.markdown("</div>", unsafe_allow_html=True)


if __name__ == "__main__":
    main()
