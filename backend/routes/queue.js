const db = require('./db');
const whatsapp = require('./whatsapp');
const EventEmitter = require('events');
const cron = require('node-cron');

const queueObserver = new EventEmitter();
let isProcessing = false; // عشان ما يشتغل الطابور مرتين بنفس الوقت

// دالة صغيرة تقرأ أي إعداد من جدول settings
function getSetting(key) {
    const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
    return row ? row.value : null;
}

// دالة تحدث قيمة أي إعداد
function setSetting(key, value) {
    db.prepare('UPDATE settings SET value = ? WHERE key = ?').run(String(value), key);
}

function checkAndResetDailyLimit() {
    const today = new Date().toISOString().split('T')[0]; // تاريخ اليوم مثل: 2026-12-11
    const lastReset = getSetting('last_reset_date');

    if (lastReset !== today) {
        setSetting('added_today', '0');
        setSetting('last_reset_date', today);
        console.log('🌅 يوم جديد! تم تصفير عداد الإضافات اليومي.');
    }
}

async function processQueue() {
    if (isProcessing) return; // لو شغال أصلاً، لا تسوي شيء

    // نتأكد إن الواتساب متصل قبل ما نحاول نضيف
    if (whatsapp.getStatus().status !== 'connected') {
        console.log('⏸️ الطابور متوقف مؤقتاً لأن الواتساب غير متصل.');
        return;
    }

    checkAndResetDailyLimit();

    const dailyLimit = parseInt(getSetting('daily_limit'), 10);
    const addedToday = parseInt(getSetting('added_today'), 10);

    if (addedToday >= dailyLimit) {
        console.log(`🛑 وصلنا للحد اليومي (${addedToday}/${dailyLimit}). الباقي ينتظر لبكرة.`);
        return;
    }

    // نجيب أقدم شخص حالته "pending" مع قروبات دورته
    const nextPerson = db.prepare(`
    SELECT p.*, c.men_group_id, c.women_group_id
    FROM participants p
    JOIN courses c ON p.course_id = c.id
    WHERE p.status = 'pending'
    ORDER BY p.id ASC
    LIMIT 1
  `).get();

    // لو ما فيه أحد في الانتظار، نوقف الطابور
    if (!nextPerson) {
        isProcessing = false;
        return;
    }

    isProcessing = true; // نقفل الإشارة عشان نشتغل على هذا الشخص بس

    // نحدد القروب الصح حسب الجنس
    const groupId = nextPerson.gender === 'female'
        ? nextPerson.women_group_id
        : nextPerson.men_group_id;

    if (!groupId) {
        db.prepare("UPDATE participants SET status = 'failed', error_message = ? WHERE id = ?")
            .run('لم يتم تحديد قروب لهذه الدورة', nextPerson.id);
        isProcessing = false;
        return processQueue(); // ننتقل للشخص اللي بعده فوراً
    }

    try {
        console.log(`⏳ جاري إضافة ${nextPerson.name} (${nextPerson.phone})...`);
        await whatsapp.addParticipantToGroup(groupId, nextPerson.phone);

        // نجحت الإضافة! نحدث حالته ونزيد العداد اليومي 1
        db.prepare("UPDATE participants SET status = 'added', error_message = NULL WHERE id = ?")
            .run(nextPerson.id);
        setSetting('added_today', addedToday + 1);
        console.log(`✅ تمت إضافة ${nextPerson.name} بنجاح!`);
    } catch (error) {
        // فشلت الإضافة (مثلاً بسبب الخصوصية)
        db.prepare("UPDATE participants SET status = 'failed', error_message = ? WHERE id = ?")
            .run(error.message || 'فشل في الإضافة', nextPerson.id);
        console.log(`❌ فشلت إضافة ${nextPerson.name}:`, error.message);
    }

    // حساب وقت الانتظار العشوائي قبل الشخص التالي
    const useRandomDelay = getSetting('random_delay') === 'true';
    const delayMs = useRandomDelay
        ? (Math.floor(Math.random() * (90 - 45 + 1)) + 45) * 1000 // بين 45 و 90 ثانية
        : 5000; // 5 ثواني فقط لو طفيت التأخير العشوائي

    console.log(`⏱️ الانتظار ${Math.round(delayMs / 1000)} ثانية قبل الشخص التالي...`);

    setTimeout(() => {
        isProcessing = false;
        processQueue(); // نعيد تشغيل الدالة للشخص اللي بعده
    }, delayMs);
}
// 1. لما يوصل حدث "شخص جديد" -> صحّي الطابور فوراً
queueObserver.on('new_participant', () => {
    console.log('🔔 وصل شخص جديد! جاري تنبيه الطابور...');
    processQueue();
});

// 2. لما يوصل حدث "يوم جديد" -> صفّر العداد وصحّي الطابور
queueObserver.on('new_day', () => {
    console.log('🌅 دخل يوم جديد! جاري تصفير العداد وتشغيل الطابور...');
    checkAndResetDailyLimit();
    processQueue();
});

// 3. منبّه يرن كل يوم الساعة 12:00 بالليل بالضبط
cron.schedule('0 0 * * *', () => {
    queueObserver.emit('new_day');
});

module.exports = { queueObserver };