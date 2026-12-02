import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../services/api';

export default function ChatDrawer({ rideId, isOpen, onClose }) {
  const { user } = useAuth();
  const { socket } = useSocket();
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const chatEndRef = useRef(null);

  // Load chat history from MongoDB
  useEffect(() => {
    if (!rideId) return;
    const fetchChat = async () => {
      try {
        const data = await api.get(`/chat/${rideId}`);
        setMessages(data.messages || []);
      } catch (err) {
        console.error('Failed to load chat:', err.message);
      }
    };
    fetchChat();
  }, [rideId]);

  // Listen for real-time messages
  useEffect(() => {
    if (!socket) return;
    const handler = (newMsg) => {
      setMessages((prev) => [...prev, newMsg]);
    };
    socket.on('receive_chat_message', handler);
    return () => socket.off('receive_chat_message', handler);
  }, [socket]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const text = inputMessage.trim();
    setInputMessage('');

    // Emit over socket
    if (socket) {
      socket.emit('send_chat_message', {
        rideId,
        message: text,
        user: { id: user._id || user.id, name: user.name }
      });
    }

    // Persist to MongoDB
    try {
      await api.post(`/chat/${rideId}`, { message: text });
    } catch (err) {
      console.error('Failed to save message:', err.message);
    }
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      width: '360px',
      height: '500px',
      backgroundColor: 'rgba(15, 15, 25, 0.98)',
      border: '1.5px solid rgba(255, 255, 255, 0.15)',
      borderRadius: '16px',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 1100,
      boxShadow: '0 12px 40px rgba(0, 0, 0, 0.8)',
      backdropFilter: 'blur(16px)'
    }}>
      {/* Header */}
      <div style={{
        padding: '14px 18px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '1.1rem' }}>💬</span>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '0.95rem' }}>Group Ride Chat</span>
        </div>
        <button onClick={onClose} style={{ background: 'none', color: '#fff', fontSize: '1.2rem' }}>✕</button>
      </div>

      {/* Message List */}
      <div style={{ flex: 1, padding: '16px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {messages.length === 0 ? (
          <div style={{ color: 'var(--color-text-muted)', textAlign: 'center', margin: 'auto', fontSize: '0.85rem' }}>
            No messages yet. Say hi to the crew! 🏎️
          </div>
        ) : (
          messages.map((m, idx) => {
            const isMe = (m.user?._id || m.user) === (user._id || user.id);
            return (
              <div key={idx} style={{
                alignSelf: isMe ? 'flex-end' : 'flex-start',
                maxWidth: '80%'
              }}>
                <div style={{
                  fontSize: '0.75rem',
                  color: isMe ? 'var(--color-orange)' : 'var(--color-cyan)',
                  marginBottom: '2px',
                  fontWeight: 600
                }}>
                  {isMe ? 'You' : m.senderName}
                </div>
                <div style={{
                  backgroundColor: isMe ? 'var(--color-racing-red)' : 'var(--color-charcoal-light)',
                  color: '#fff',
                  padding: '8px 12px',
                  borderRadius: isMe ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                  fontSize: '0.85rem',
                  lineHeight: 1.4,
                  wordBreak: 'break-word'
                }}>
                  {m.message}
                </div>
              </div>
            );
          })
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input Form */}
      <form onSubmit={handleSend} style={{
        padding: '12px',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        display: 'flex',
        gap: '8px'
      }}>
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          placeholder="Message riders..."
          style={{
            flex: 1,
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '8px',
            color: '#fff',
            padding: '8px 12px',
            fontSize: '0.85rem'
          }}
        />
        <button type="submit" className="btn-primary" style={{ padding: '8px 14px', fontSize: '0.85rem' }}>
          Send
        </button>
      </form>
    </div>
  );
}
