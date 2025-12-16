const express = require('express');
const mysql = require('mysql2/promise');
const bodyParser = require('body-parser'); // <-- এই লাইনটি সঠিক কিনা দেখুন
const bcrypt = require('bcrypt');
const cors = require('cors');
const app = express();
const PORT = 3000;

// --- ১. মিডলওয়্যার ---
// CORS ব্যবহার করা হচ্ছে যাতে ফ্রন্টএন্ড (যেমন 127.0.0.1:5500) সার্ভারের (localhost:3000) সাথে কথা বলতে পারে
app.use(cors()); 
// JSON ডেটা পার্স করার জন্য 
app.use(bodyParser.json());// urlencoded ডেটা পার্স করার জন্য
app.use(bodyParser.urlencoded({ extended: true })); 

// --- ২. MySQL সংযোগ ---
const pool = mysql.createPool({
    host: 'localhost',      
    user: 'root',           // আপনার MySQL ইউজারনেম
    password: '',           // আপনার MySQL পাসওয়ার্ড
    database: 'user_auth_db',
    waitForConnections: true,
    connectionLimit: 10,
});

// সংযোগ পরীক্ষা
pool.getConnection()
    .then(connection => {
        console.log('✅ Successfully connected to MySQL Database!');
        connection.release();
    })
    .catch(err => {
        console.error('❌ MySQL Connection Error:', err.message);
    });

// --- ৩. API এন্ডপয়েন্ট (সাইন-আপ লজিক) ---
app.post('/api/signup', async (req, res) => {
    // ফ্রন্টএন্ড থেকে ডেটা গ্রহণ
    const { username, email, password, confirmPassword } = req.body;

    if (password !== confirmPassword) {
        return res.status(400).json({ message: "Passwords do not match." });
    }

    try {
        // পাসওয়ার্ড হ্যাশ করা
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // ডেটাবেসে ইনসার্ট কোয়েরি
        const sql = `INSERT INTO users (username, email, hashed_password) VALUES (?, ?, ?)`;
        const values = [username, email, hashedPassword];
        
        await pool.query(sql, values);

        res.status(201).json({ message: 'User registered successfully!' });

    } catch (error) {
        // ডুপ্লিকেট এন্ট্রি এরর (যদি ইউজারনেম বা ইমেইল ইতিমধ্যেই থাকে)
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'Username or Email already exists.' });
        }
        console.error('Database Insertion Error:', error);
        res.status(500).json({ message: 'Server error during sign up.' });
    }
});

// --- ৪. সার্ভার শুরু ---
app.listen(PORT, () => {
    // এই console.log লাইনটি সার্ভার সফলভাবে চালু হলে বার্তা দেবে।
    console.log(`Server running on http://localhost:${PORT}`);
});

// এবং আপনার MySQL সংযোগ সফল হলে এই বার্তাটি দেখাচ্ছে কিনা নিশ্চিত করুন:
pool.getConnection()
    .then(connection => {
        console.log('✅ Successfully connected to MySQL Database!');
        connection.release();
    })
    // সংযোগ ব্যর্থ হলে এই বার্তাটি দেখাবে।
    .catch(err => {
        console.error('❌ MySQL Connection Error:', err.message);
    }); 
   