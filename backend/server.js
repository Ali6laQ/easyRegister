const express = require('express');
const cors = require('cors');
const db = require('./db');
const whatsapp = require('./whatsapp');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/whatsapp/status', (req, res) => {
    res.json(whatsapp.getStatus());
});

app.get('/api/whatsapp/groups', async (req, res) => {
    try {
        const groups = await whatsapp.getGroups();
        res.json(groups);
    } catch (error) {
        res.status(500).json({ error: 'فشل في جلب القروبات' });
    }
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`🚀 السيرفر شغال الآن على الرابط: http://localhost:${PORT}`);
});

