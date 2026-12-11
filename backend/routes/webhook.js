const express = require('express');
const router = express.Router();
const db = require('../db');
const { queueObserver } = require('../queue');

// دالة تنظّف رقم الجوال وتجهزه للواتساب
function cleanPhoneNumber(rawPhone) {
    // 1. نمسح أي مسافات أو شرطات أو علامة + ونخلي الأرقام فقط
    let phone = String(rawPhone).replace(/\D/g, '');

    // 2. لو يبدأ بـ 05 (رقم سعودي)، نحذف الصفر ونحط 966
    if (phone.startsWith('05')) {
        phone = '966' + phone.slice(1);
    }
    // 3. لو يبدأ بـ 5 مباشرة (نسى الصفر)، نحط 966
    else if (phone.startsWith('5') && phone.length === 9) {
        phone = '966' + phone;
    }

    return phone;
}

router.post('/:token', (req, res) => {
    const { token } = req.params;
    const { name, phone, gender } = req.body;

    // 1. نتأكد إن الدورة موجودة باستخدام الرمز السري (token)
    const course = db.prepare('SELECT * FROM courses WHERE webhook_token = ?').get(token);
    if (!course) {
        return res.status(404).json({ error: 'رابط الدورة غير صحيح' });
    }

    // 2. نتأكد إن الاسم والرقم وصلوا
    if (!name || !phone) {
        return res.status(400).json({ error: 'الاسم ورقم الجوال مطلوبان' });
    }

    // 3. ننظّف الرقم ونضبط الجنس (لو كتب "أنثى" أو "نساء" أو "female")
    const cleanedPhone = cleanPhoneNumber(phone);
    const normalizedGender = ['female', 'أنثى', 'انثى', 'نساء'].includes(String(gender).trim().toLowerCase())
        ? 'female'
        : 'male';

    // 4. نحفظ الشخص في قاعدة البيانات بحالة "pending" (في الانتظار)
    const result = db.prepare(`
    INSERT INTO participants (course_id, name, phone, gender, status)
    VALUES (?, ?, ?, ?, 'pending')
  `).run(course.id, name.trim(), cleanedPhone, normalizedGender);

    // 5. نرن الجرس للمراقب (Observer) عشان يصحّي الطابور فوراً! 🔔
    queueObserver.emit('new_participant');

    res.status(201).json({
        success: true,
        message: 'تم استلام التسجيل وإضافته للطابور',
        participant_id: result.lastInsertRowid
    });
});

module.exports = router;