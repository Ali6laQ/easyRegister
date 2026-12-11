const express = require('express');
const router = express.Router();
const whatsapp = require('../whatsapp');

router.get('/status', (req, res) => {
    res.json(whatsapp.getStatus());
});

router.get('/groups', async (req, res) => {
    try {
        const groups = await whatsapp.getGroups();
        res.json(groups);
    } catch (error) {
        res.status(500).json({ error: 'فشل في جلب القروبات' });
    }
});

module.exports = router;