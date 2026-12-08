import http from 'http';
import fs from 'fs';
import { WebSocket, WebSocketServer } from 'ws';

const PORT = 3001;

const server = http.createServer((req, res) => {
    const files = {
        "/": {
            path: "./public/index.html",
            contentType: "text/html"
        },
        "/index.html": {
            path: "./public/index.html",
            contentType: "text/html"
        },
        "/script.js": {
            path: "./public/script.js",
            contentType: "application/javascript"
        }
    }

    // Get file based on url path parameter
    const file = files[req.url];

    // If file is not found, send an error
    if (!file) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not found.')
        return;
    }

    // Else read the file if found
    fs.readFile(file.path, (err, data) => {
        // If no error occurs send a successful response
        if (!err) {
            res.writeHead(200, { 'Content-Type': file.contentType });
            res.end(data);
            return;
        }

        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end('Something went wrong');
    })
});

const wss = new WebSocketServer({ server });

// Helper function to prevent repetitive code
const broadcastHelper = (payload) => {
    const msg = JSON.stringify(payload);

    // Broadcast system message to all clients connected
    wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(msg);
        }
    })
}

wss.on('connection', (socket, req) => {
    const username = new URL(req.url, "http://localhost").searchParams.get("username",);
    console.log(`Client ${username} connected.`);

    broadcastHelper({ 
        "type": "system", 
        "text": `${username} joined` 
    });

    socket.on('message', (msg) => {
        const { username, text } = JSON.parse(msg.toString());

        console.log(`Client ${username} sent ${text}.`);

        broadcastHelper({ 
            "type": "chat", 
            username, 
            text 
        });
    });

    socket.on('close', () => {
        console.log(`Client ${username} left.`);
        
        broadcastHelper({ 
            "type": "system", 
            "text": `${username} left.` 
        });
    })
})

server.listen(PORT, () => {
    console.log(`Chat server running at http://localhost:${PORT}/`);
});