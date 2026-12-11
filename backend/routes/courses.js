const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const db = require('../db');

router.get('/', (req, res) => {
    const courses = db.prepare('SELECT * FROM courses ORDER BY id DESC').all();
    res.json(courses);
});

router.post('/', (req, res) => {
    const { name, men_group_id, women_group_id } = req.body;
    if (!name) {
        return res.status(400).json({ error: 'اسم الدورة مطلوب' });
    }
    const webhook_token = crypto.randomBytes(8).toString('hex');
    const result = db.prepare(`
    INSERT INTO courses (name, men_group_id, women_group_id, webhook_token)
    VALUES (?, ?, ?, ?)
  `).run(name, men_group_id || null, women_group_id || null, webhook_token);

    res.status(201).json({
        id: result.lastInsertRowid,
        name,
        men_group_id,
        women_group_id,
        webhook_token
    });
});

router.put('/:id', (req, res) => {
    const { id } = req.params;
    const { men_group_id, women_group_id } = req.body;
    db.prepare(`
    UPDATE courses
    SET men_group_id = ?, women_group_id = ?
    WHERE id = ?
  `).run(men_group_id || null, women_group_id || null, id);

    res.json({ success: true, message: 'تم تحديث القروبات بنجاح' });
});

router.get('/:id/participants', (req, res) => {
    const { id } = req.params;
    const participants = db
        .prepare('SELECT * FROM participants WHERE course_id = ? ORDER BY id DESC')
        .all(id);
    res.json(participants);
});

module.exports = router;