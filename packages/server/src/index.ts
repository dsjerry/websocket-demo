import express from 'express';
import http from 'http';
import WebSocket, { WebSocketServer } from 'ws';

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

// 处理WebSocket连接
wss.on('connection', (ws: WebSocket) => {
  console.log('Client connected');

  // 接收客户端消息
  ws.on('message', (message) => {
    console.log(`Received: ${message}`);
    
    // 广播消息给所有客户端
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        (client as WebSocket).send(`Server: ${message}`);
      }
    });
  });

  // 客户端断开连接
  ws.on('close', () => {
    console.log('Client disconnected');
  });

  // 发送欢迎消息
  ws.send('Welcome to the WebSocket server!');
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
