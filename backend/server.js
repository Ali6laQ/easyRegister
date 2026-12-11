const express = require('express');
const cors = require('cors');
require('./db');
require('./whatsapp');
const webhookRoutes = require('./routes/webhook');


const whatsappRoutes = require('./routes/whatsapp');
const coursesRoutes = require('./routes/courses');

const app = express();
app.use(cors());
app.use(express.json());

// توجيه كل رابط لملفه الخاص
app.use('/api/whatsapp', whatsappRoutes);
app.use('/api/courses', coursesRoutes);
app.use('/api/webhook', webhookRoutes);

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`🚀 السيرفر شغال الآن على الرابط: http://localhost:${PORT}`);
});