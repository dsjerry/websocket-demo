import { useState, useEffect, useRef } from 'react';

function App() {
  const [messages, setMessages] = useState<string[]>([]);
  const [input, setInput] = useState('');
  const socketRef = useRef<WebSocket | null>(null);

  // 建立WebSocket连接
  useEffect(() => {
    // 开发环境使用ws，生产环境使用wss
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = import.meta.env.VITE_WS_HOST || window.location.hostname;
    const port = import.meta.env.VITE_WS_PORT || '9091';
    const socket = new WebSocket(`${protocol}//${host}:${port}`);
    socketRef.current = socket;

    // 监听消息
    socket.onmessage = (event) => {
      setMessages(prev => [...prev, event.data]);
    };

    // 监听连接打开
    socket.onopen = () => {
      setMessages(prev => [...prev, 'Connected to server']);
    };

    // 监听连接关闭
    socket.onclose = () => {
      setMessages(prev => [...prev, 'Disconnected from server']);
    };

    // 监听错误
    socket.onerror = (error) => {
      setMessages(prev => [...prev, `Error: ${error}`]);
    };

    // 组件卸载时关闭连接
    return () => {
      socket.close();
    };
  }, []);

  // 发送消息
  const sendMessage = () => {
    if (input.trim() && socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(input);
      setMessages(prev => [...prev, `You: ${input}`]);
      setInput('');
    }
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <h1>WebSocket Chat</h1>
      <div 
        style={{ 
          border: '1px solid #ccc', 
          height: '400px', 
          overflow: 'auto', 
          marginBottom: '10px',
          padding: '10px'
        }}
      >
        {messages.map((msg, index) => (
          <div key={index} style={{ margin: '5px 0' }}>{msg}</div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: '10px' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
          style={{ flex: 1, padding: '8px' }}
          placeholder="Type your message..."
        />
        <button 
          onClick={sendMessage}
          style={{ padding: '8px 16px' }}
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default App;
