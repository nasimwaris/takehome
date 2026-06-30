const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const axios = require('axios');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory store for saved profiles (Simulating DynamoDB/S3)
const savedProfiles = {};

// MongoDB connection (placeholder)
// mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/company_profiles', {
//   useNewUrlParser: true,
//   useUnifiedTopology: true,
// }).then(() => console.log('MongoDB connected'))
//   .catch(err => console.error('MongoDB connection error:', err));

// Route to start profile build job
app.post('/api/profile/start', async (req, res) => {
    try {
        const { ticker } = req.body;
        // Call Python Stub
        const response = await axios.post('http://localhost:9000/build', { ticker });
        res.json(response.data);
    } catch (error) {
        console.error("Error starting job:", error.message);
        res.status(500).json({ error: "Failed to start job" });
    }
});

// Route to check job status
app.get('/api/profile/status/:jobId', async (req, res) => {
    try {
        const { jobId } = req.params;
        const response = await axios.get(`http://localhost:9000/build/${jobId}`);
        res.json(response.data);
    } catch (error) {
        console.error("Error checking status:", error.message);
        res.status(500).json({ error: "Failed to check status" });
    }
});

// Route to save a profile
app.post('/api/profile/save', (req, res) => {
    try {
        const { ticker, profile } = req.body;
        if (!ticker || !profile) {
            return res.status(400).json({ error: "Ticker and profile data are required" });
        }
        const upperTicker = ticker.toUpperCase();
        savedProfiles[upperTicker] = profile;
        res.json({ message: "Profile saved successfully", ticker: upperTicker });
    } catch (error) {
        console.error("Error saving profile:", error.message);
        res.status(500).json({ error: "Failed to save profile" });
    }
});

// Route to get a saved profile
app.get('/api/profile/saved/:ticker', (req, res) => {
    try {
        const { ticker } = req.params;
        const upperTicker = ticker.toUpperCase();
        if (savedProfiles[upperTicker]) {
            res.json({ profile: savedProfiles[upperTicker] });
        } else {
            res.status(404).json({ error: "Profile not found" });
        }
    } catch (error) {
        console.error("Error getting saved profile:", error.message);
        res.status(500).json({ error: "Failed to get saved profile" });
    }
});

// Basic check route
app.get('/', (req, res) => {
    res.send('Backend is running');
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
