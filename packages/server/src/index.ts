import express from 'express';
import http from 'http';
import { randomUUID } from 'crypto';
import WebSocket, { WebSocketServer } from 'ws';
import { ChatMessage, ChatMessageType } from '../../shared/types/chat';

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const serialize = (message: ChatMessage) => JSON.stringify(message);

const broadcastMessage = (message: ChatMessage, exclude?: WebSocket) => {
  const payload = serialize(message);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN && client !== exclude) {
      client.send(payload);
    }
  });
};

const createMessage = (content: string, type: ChatMessageType, author: string): ChatMessage => ({
  id: randomUUID(),
  author,
  content,
  type,
  timestamp: Date.now(),
});

const formatClientLabel = (id: string) => `client-${id.slice(0, 8)}`;

// 处理WebSocket连接
wss.on('connection', (ws: WebSocket) => {
  const clientId = randomUUID();
  const clientLabel = formatClientLabel(clientId);
  console.log(`Client connected: ${clientLabel}`);

  const welcomeMessage = createMessage('Welcome to the WebSocket server!', 'system', 'server');
  ws.send(serialize(welcomeMessage));
  broadcastMessage(createMessage(`${clientLabel} joined the chat`, 'system', 'server'), ws);

  // 接收客户端消息
  ws.on('message', (rawMessage) => {
    const text = rawMessage.toString().trim();
    if (!text) {
      return;
    }

    console.log(`Received from ${clientLabel}: ${text}`);
    const chatMessage = createMessage(text, 'user', clientLabel);
    broadcastMessage(chatMessage);
  });

  // 客户端断开连接
  ws.on('close', () => {
    console.log(`Client disconnected: ${clientLabel}`);
    broadcastMessage(createMessage(`${clientLabel} left the chat`, 'system', 'server'));
  });

  ws.on('error', (error) => {
    console.error(`WebSocket error from ${clientLabel}:`, error);
  });
});

// 提供静态文件（用于生产环境）
app.use(express.static('public'));

// 简单的API端点
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

const PORT = Number(process.env.PORT) || 9091;
const HOST = process.env.HOST || '0.0.0.0';
server.listen(PORT, HOST, () => {
  console.log(`Server running on http://${HOST}:${PORT}`);
});
