const express = require('express');
const http = require('http');
const socketIo = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Middleware to parse JSON from ESP32
app.use(express.json());
app.use(express.static('public')); // Serve the HTML file

// Store the latest state to show immediately upon connection
let lastData = null;

// --- API ROUTE FOR ESP32 ---
app.post('/api/data', (req, res) => {
    const data = req.body;
    
    console.log('Received from ESP32:', data);
    
    // Update local storage
    lastData = data;
    
    // ⚡ REAL-TIME PUSH: Send data to all connected web browsers instantly
    io.emit('sensor_update', data);

    res.status(200).send('Data Received');
});

// --- WEBSOCKET CONNECTION ---
io.on('connection', (socket) => {
    console.log('New Web Client Connected');
    
    // Send the last received data immediately so the graph isn't empty
    if (lastData) {
        socket.emit('sensor_update', lastData);
    }
});

// Start Server
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});