import { useState, useEffect, useRef, useCallback } from 'react';

const generateId = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`;

type ChatMessageType = 'system' | 'user';

interface ChatMessage {
  id: string;
  author: string;
  content: string;
  type: ChatMessageType;
  timestamp: number;
}

const parseMessage = (payload: string): ChatMessage => {
  try {
    const parsed = JSON.parse(payload);
    if (parsed && typeof parsed === 'object' && 'content' in parsed) {
      return parsed as ChatMessage;
    }
  } catch (error) {
    console.warn('Failed to parse incoming message', error);
  }

  return {
    id: generateId(),
    author: 'server',
    content: payload,
    type: 'system',
    timestamp: Date.now(),
  };
};

const useChatSocket = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [status, setStatus] = useState<'connecting' | 'open' | 'closed' | 'error'>('connecting');
  const socketRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = import.meta.env.VITE_WS_HOST || window.location.hostname;
    const port = import.meta.env.VITE_WS_PORT || '9091';
    const socket = new WebSocket(`${protocol}//${host}:${port}`);
    socketRef.current = socket;

    socket.onopen = () => {
      setStatus('open');
    };

    socket.onmessage = (event) => {
      setMessages((prev) => [...prev, parseMessage(event.data)]);
    };

    socket.onclose = () => {
      setStatus('closed');
      setMessages((prev) => [...prev, {
        id: generateId(),
        content: 'Disconnected from server',
        author: 'system',
        timestamp: Date.now(),
        type: 'system',
      }]);
    };

    socket.onerror = () => {
      setStatus('error');
      setMessages((prev) => [...prev, {
        id: generateId(),
        content: 'Connection error',
        author: 'system',
        timestamp: Date.now(),
        type: 'system',
      }]);
    };

    return () => {
      socket.close();
    };
  }, []);

  const sendMessage = useCallback((content: string) => {
    const socket = socketRef.current;
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      setMessages((prev) => [...prev, {
        id: generateId(),
        content: 'Unable to send: connection not open',
        author: 'system',
        timestamp: Date.now(),
        type: 'system',
      }]);
      return;
    }

    socket.send(content);
  }, []);

  return { messages, status, sendMessage };
};

const formatTimestamp = (timestamp: number) => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString();
};

function App() {
  const { messages, status, sendMessage } = useChatSocket();
  const [input, setInput] = useState('');

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed) {
      return;
    }

    sendMessage(trimmed);
    setInput('');
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <h1>WebSocket Chat</h1>
      <p>Status: {status}</p>
      <div 
        style={{ 
          border: '1px solid #ccc', 
          height: '400px', 
          overflow: 'auto', 
          marginBottom: '10px',
          padding: '10px'
        }}
      >
        {messages.map((msg) => (
          <div key={msg.id} style={{ margin: '5px 0', color: msg.type === 'system' ? '#666' : '#000' }}>
            <div style={{ fontSize: '12px', color: '#888' }}>
              {msg.author} · {formatTimestamp(msg.timestamp)}
            </div>
            <div>{msg.content}</div>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: '10px' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          style={{ flex: 1, padding: '8px' }}
          placeholder="Type your message..."
        />
        <button 
          onClick={handleSend}
          style={{ padding: '8px 16px' }}
          disabled={status !== 'open'}
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default App;
