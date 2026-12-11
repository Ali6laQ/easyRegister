const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcodeTerminal = require('qrcode-terminal');
const QRCode = require('qrcode');

let whatsappStatus = 'disconnected';
let currentQrDataUrl = null;

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

client.on('qr', async (qr) => {
    whatsappStatus = 'qr';
    console.log('📱 امسح هذا الرمز من تطبيق الواتساب (الأجهزة المرتبطة):');
    qrcodeTerminal.generate(qr, { small: true });
    currentQrDataUrl = await QRCode.toDataURL(qr);
});

client.on('authenticated', () => {
    console.log('🔐 تم التحقق من الجلسة بنجاح! جاري تحميل المحادثات...');
});

client.on('loading_screen', (percent, message) => {
    console.log(`⏳ جاري التحميل: ${percent}% - ${message}`);
});

client.on('ready', () => {
    whatsappStatus = 'connected';
    currentQrDataUrl = null;
    console.log('🟢 تم الاتصال بواتساب بنجاح! السيرفر جاهز للعمل.');
});

client.on('disconnected', (reason) => {
    whatsappStatus = 'disconnected';
    console.log('🔴 انقطع الاتصال بواتساب:', reason);
});

async function getGroups() {
    if (whatsappStatus !== 'connected') return [];
    const chats = await client.getChats();
    return chats
        .filter(chat => chat.isGroup)
        .map(group => ({
            id: group.id._serialized,
            name: group.name
        }));
}

async function addParticipantToGroup(groupId, phone) {
    if (whatsappStatus !== 'connected') {
        throw new Error('الواتساب غير متصل');
    }
    const chat = await client.getChatById(groupId);
    const participantId = `${phone}@c.us`;
    await chat.addParticipants([participantId]);
}

client.initialize();

module.exports = {
    client,
    getStatus: () => ({ status: whatsappStatus, qr: currentQrDataUrl }),
    getGroups,
    addParticipantToGroup
};