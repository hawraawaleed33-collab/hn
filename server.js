// backend/server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Developer = require('./models/Developer');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// ربط MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/stackmate')
  .then(() => console.log('MongoDB Connected ✅'))
  .catch(err => console.error('MongoDB connection error ❌', err));

// ===============================
// Developers APIs
// ===============================

// إضافة مبرمج
app.post('/developers', async (req, res) => {
  const { name, skills, bio } = req.body;
  try {
    const newDev = new Developer({ name, skills, bio });
    const savedDev = await newDev.save();
    res.status(201).json(savedDev);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// جلب جميع المبرمجين
app.get('/developers', async (req, res) => {
  try {
    const devs = await Developer.find();
    res.json(devs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// جلب مبرمج بالـ ID (لصفحة الملف الشخصي)
app.get('/developers/:id', async (req, res) => {
  try {
    const dev = await Developer.findById(req.params.id);
    if (!dev) return res.status(404).json({ message: "Developer not found" });
    res.json(dev);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// البحث عن مبرمج بالاسم أو المهارة
app.get('/developers/search', async (req, res) => {
  const q = req.query.q || '';
  try {
    const devs = await Developer.find({
      $or: [
        { name: { $regex: q, $options: "i" } },
        { skills: { $regex: q, $options: "i" } }
      ]
    });
    res.json(devs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ===============================
// Follow API
// ===============================

// متابعة مبرمج
app.post('/follow', async (req, res) => {
  const { userId, developerId } = req.body;
  try {
    const developer = await Developer.findById(developerId);
    if (!developer) return res.status(404).json({ message: "Developer not found" });

    // إذا المستخدم ما تابع قبل
    if (!developer.followers.includes(userId)) {
      developer.followers.push(userId);
      await developer.save();
    }

    res.json({ 
      message: "Followed successfully", 
      followersCount: developer.followers.length 
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// جلب جميع المتابعات (اختياري)
app.get('/follow', async (req, res) => {
  try {
    const devs = await Developer.find();
    const result = devs.map(d => ({
      id: d._id,
      name: d.name,
      followersCount: d.followers.length
    }));
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// صفحة اختبار السيرفر
app.get('/', (req, res) => {
  res.send('Server is running ✅');
});

// 👇 نستخدم IP الحاسبة بدل localhost ليتعرف عليه الموبايل
const PORT = 8001;
const HOST = '0.0.0.0';
const LOCAL_IP = ' 192.168.0.124'; // ضع IP حاسبتك هنا

app.listen(PORT, HOST, () => {
  console.log(`Server running on http://${LOCAL_IP}:${PORT} 🚀`);
});