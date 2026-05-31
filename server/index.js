import express from 'express';
import cors from 'cors';
import { initDb } from './db.js';
import path from 'path';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

let db;

// Memory storage for security OTPs
const otpStore = {};

// Nodemailer professional Gmail SMTP Transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER || 'fixit.campus.app@gmail.com', // pre-configured fallback gmail
    pass: process.env.GMAIL_PASS || 'yvqi skby xkwx jrvn' // pre-configured fallback Google App Password
  }
});


// --- Authentication ---
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, role } = req.body;
  const id = `usr-${Date.now()}`;
  const finalRole = role || 'student';

  try {
    const existing = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (existing) {
      return res.status(400).json({ error: 'Email already registered.' });
    }

    await db.run(
      'INSERT INTO users (id, name, email, password, role, credits) VALUES (?, ?, ?, ?, ?, ?)',
      [id, name, email, password, finalRole, 0]
    );
    const newUser = await db.get('SELECT * FROM users WHERE id = ?', [id]);
    res.status(201).json(newUser);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await db.get('SELECT * FROM users WHERE email = ? AND password = ?', [email, password]);
    if (user) {
      res.json(user);
    } else {
      res.status(401).json({ error: 'Invalid email or password.' });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/forgot-password', async (req, res) => {
  const { email } = req.body;
  try {
    const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(404).json({ error: 'No user registered with this email address.' });
    }

    // Generate 6-digit verification code
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Store in memory (expires in 10 minutes)
    otpStore[email] = {
      otp,
      expiresAt: Date.now() + 10 * 60 * 1000
    };

    // Professional recovery email template
    const mailOptions = {
      from: `"FixIt Security" <${process.env.GMAIL_USER || 'fixit.campus.app@gmail.com'}>`,
      to: email,
      subject: 'FixIt Security - Password Reset OTP Key',
      html: `
        <div style="font-family: Arial, sans-serif; background-color: #0c0a1f; color: #f8fafc; padding: 40px; border-radius: 16px; max-width: 600px; margin: 0 auto; border: 1px solid #8b5cf6;">
          <div style="text-align: center; margin-bottom: 30px;">
            <h1 style="color: #8b5cf6; font-size: 2.5rem; margin: 0;">Fix<span style="color: #06b6d4;">It</span></h1>
            <p style="color: #94a3b8; margin: 5px 0 0 0;">Campus Super-App Security Center</p>
          </div>
          <div style="background-color: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); padding: 30px; border-radius: 12px; margin-bottom: 30px;">
            <h2 style="font-size: 1.25rem; margin-top: 0; color: #fff; text-align: center;">Security Verification Code</h2>
            <p style="color: #94a3b8; font-size: 0.95rem; line-height: 1.6; text-align: center;">A password reset request was initiated for your FixIt account. Use the following One-Time Password (OTP) to complete the security verification:</p>
            <div style="background-color: rgba(139, 92, 246, 0.15); border: 1.5px dashed #8b5cf6; color: #a78bfa; font-size: 2.3rem; font-weight: bold; text-align: center; padding: 15px; border-radius: 10px; letter-spacing: 0.25em; margin: 25px 0; font-family: monospace;">
              ${otp}
            </div>
            <p style="color: #64748b; font-size: 0.82rem; line-height: 1.5; margin-bottom: 0; text-align: center;">This code is valid for <strong>10 minutes</strong>. If you did not initiate this request, please ignore this email or contact support immediately.</p>
          </div>
          <div style="text-align: center; color: #475569; font-size: 0.75rem;">
            © ${new Date().getFullYear()} FixIt Network. Secure Automated Transmission Protocol.
          </div>
        </div>
      `
    };

    try {
      await transporter.sendMail(mailOptions);
      console.log(`[Gmail SMTP Success] OTP sent successfully to ${email}`);
      res.json({ success: true, message: 'Security OTP dispatched to your Gmail.' });
    } catch (mailErr) {
      console.error(`[Gmail SMTP Failed] Error sending SMTP email to ${email}:`, mailErr);
      // Fallback console log during development so devs are not blocked
      console.log(`[DEVELOPMENT BACKUP] Fallback OTP for ${email} is: ${otp}`);
      res.json({ 
        success: true, 
        message: 'Security OTP dispatched (Development console fallback active).',
        developerFallback: true 
      });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/reset-password', async (req, res) => {
  const { email, otp, password } = req.body;
  try {
    const record = otpStore[email];
    if (!record) {
      return res.status(400).json({ error: 'No reset request active for this email address.' });
    }

    if (record.expiresAt < Date.now()) {
      delete otpStore[email];
      return res.status(400).json({ error: 'Security OTP has expired. Please request a new one.' });
    }

    if (record.otp !== otp) {
      return res.status(400).json({ error: 'Invalid security OTP. Reset rejected.' });
    }

    // Verify user exists and update
    const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    if (!user) {
      return res.status(404).json({ error: 'User database record missing.' });
    }

    await db.run('UPDATE users SET password = ? WHERE email = ?', [password, email]);
    
    // Clear verification memory
    delete otpStore[email];

    console.log(`[Security Update] Password successfully updated for user: ${email}`);
    res.json({ success: true, message: 'Authentication credentials successfully restored!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


app.get('/api/users/:id', async (req, res) => {
  try {
    const user = await db.get('SELECT * FROM users WHERE id = ?', [req.params.id]);
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/users/:id', async (req, res) => {
  const { name, branch, avatar } = req.body;
  try {
    await db.run(
      'UPDATE users SET name = COALESCE(?, name), branch = COALESCE(?, branch), avatar = COALESCE(?, avatar) WHERE id = ?',
      [name || null, branch !== undefined ? branch : null, avatar !== undefined ? avatar : null, req.params.id]
    );
    const updatedUser = await db.get('SELECT * FROM users WHERE id = ?', [req.params.id]);
    res.json(updatedUser);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/leaderboard', async (req, res) => {
  try {
    // Only show users with credits > 0, ordered by credits
    const users = await db.all('SELECT * FROM users WHERE role = "student" AND credits > 0 ORDER BY credits DESC');
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Issues / Dispatch ---
app.get('/api/issues', async (req, res) => {
  try {
    const issues = await db.all('SELECT * FROM issues ORDER BY consensus DESC, date DESC');
    res.json(issues);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/issues', async (req, res) => {
  const { category, location, description, photo, priority, reported_by } = req.body;
  const id = `iss-${Date.now()}`;
  const status = 'New';
  const date = new Date().toISOString();

  try {
    await db.run(
      'INSERT INTO issues (id, category, location, description, photo, priority, status, consensus, date, reported_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, category || 'Infrastructure', location, description, photo, priority || 'Medium', status, 0, date, reported_by]
    );
    const newIssue = await db.get('SELECT * FROM issues WHERE id = ?', [id]);
    res.status(201).json(newIssue);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/issues/:id/consensus', async (req, res) => {
  try {
    const { id } = req.params;
    await db.run('UPDATE issues SET consensus = consensus + 1 WHERE id = ?', [id]);
    const issue = await db.get('SELECT * FROM issues WHERE id = ?', [id]);
    if (issue && issue.consensus >= 5 && issue.priority !== 'Critical') {
      await db.run('UPDATE issues SET priority = "Critical" WHERE id = ?', [id]);
    }
    res.json({ success: true, newPriority: issue && issue.consensus >= 5 ? 'Critical' : issue?.priority });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/issues/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    const issue = await db.get('SELECT * FROM issues WHERE id = ?', [id]);
    await db.run('UPDATE issues SET status = ? WHERE id = ?', [status, id]);
    if (status === 'Resolved' && issue.status !== 'Resolved' && issue.reported_by) {
      await db.run('UPDATE users SET credits = credits + 50 WHERE id = ?', [issue.reported_by]);
    }
    res.json({ id, status });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/issues/:id', async (req, res) => {
  try {
    await db.run('DELETE FROM issues WHERE id = ?', [req.params.id]);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- Canteen ---
app.get('/api/canteen', async (req, res) => {
  try {
    const items = await db.all('SELECT * FROM canteen_items');
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/canteen/order', async (req, res) => {
  const { userId, items, total, discount, finalPrice } = req.body;
  const id = `ord-${Date.now()}`;
  const date = new Date().toISOString();

  try {
    // Deduct credits if discount was applied (10:1 ratio)
    if (discount > 0) {
      const creditsToDeduct = discount * 10;
      await db.run('UPDATE users SET credits = credits - ? WHERE id = ?', [creditsToDeduct, userId]);
    }

    await db.run(
      'INSERT INTO canteen_orders (id, userId, items, total, discount, finalPrice, date) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, userId, JSON.stringify(items), total, discount, finalPrice, date]
    );

    const updatedUser = await db.get('SELECT * FROM users WHERE id = ?', [userId]);
    res.status(201).json({ orderId: id, user: updatedUser });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- Library Books & Borrowing ---
app.get('/api/library', async (req, res) => {
  try {
    const books = await db.all('SELECT * FROM library_books ORDER BY votes DESC');
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/library', async (req, res) => {
  const { title, author, subject, available_copies } = req.body;
  const id = `bk-${Date.now()}`;
  try {
    await db.run('INSERT INTO library_books (id, title, author, subject, available_copies) VALUES (?, ?, ?, ?, ?)', [id, title, author, subject || 'General', available_copies || 0]);
    const newBook = await db.get('SELECT * FROM library_books WHERE id = ?', [id]);
    res.status(201).json(newBook);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.patch('/api/library/:id/status', async (req, res) => {
  try {
    await db.run('UPDATE library_books SET status = ? WHERE id = ?', [req.body.status, req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/library/:id/vote', async (req, res) => {
  try {
    await db.run('UPDATE library_books SET votes = votes + 1 WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Borrowing System
app.post('/api/library/borrow', async (req, res) => {
  const { userId, userName, bookTitle, author, semester } = req.body;
  const id = `brw-${Date.now()}`;
  const date = new Date().toISOString();
  try {
    await db.run(
      'INSERT INTO borrow_requests (id, userId, userName, bookTitle, author, semester, date) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, userId, userName, bookTitle, author, semester, date]
    );
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/library/borrow', async (req, res) => {
  try {
    const requests = await db.all('SELECT * FROM borrow_requests ORDER BY date DESC');
    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/library/borrow/user/:userId', async (req, res) => {
  try {
    const requests = await db.all('SELECT * FROM borrow_requests WHERE userId = ? ORDER BY date DESC', [req.params.userId]);
    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.patch('/api/library/borrow/:id/status', async (req, res) => {
  try {
    await db.run('UPDATE borrow_requests SET status = ? WHERE id = ?', [req.body.status, req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- Campus Buzz / Reels ---
app.get('/api/reels', async (req, res) => {
  try {
    const reels = await db.all('SELECT r.*, u.name as authorName FROM reels r JOIN users u ON r.authorId = u.id ORDER BY r.id DESC');
    res.json(reels);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/reels', async (req, res) => {
  const { videoUrl, caption, category, authorId } = req.body;
  const id = `rl-${Date.now()}`;
  try {
    await db.run('INSERT INTO reels (id, videoUrl, caption, category, authorId) VALUES (?, ?, ?, ?, ?)', [id, videoUrl, caption, category || 'Cleanliness Drive', authorId]);
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/reels/:id/like', async (req, res) => {
  try {
    await db.run('UPDATE reels SET likes = likes + 1 WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/reels/:id/comments', async (req, res) => {
  try {
    const comments = await db.all('SELECT * FROM reel_comments WHERE reelId = ? ORDER BY date ASC', [req.params.id]);
    res.json(comments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/reels/:id/comments', async (req, res) => {
  const { userId, userName, content } = req.body;
  const id = `cmt-${Date.now()}`;
  const date = new Date().toISOString();
  try {
    await db.run(
      'INSERT INTO reel_comments (id, reelId, userId, userName, content, date) VALUES (?, ?, ?, ?, ?, ?)',
      [id, req.params.id, userId, userName, content, date]
    );
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- Academics ---
app.get('/api/academics/chats', async (req, res) => {
  const { userId, role } = req.query;
  try {
    let chats;
    if (role === 'admin') {
      chats = await db.all('SELECT * FROM academic_chats ORDER BY date DESC');
    } else {
      chats = await db.all('SELECT * FROM academic_chats WHERE userId = ? ORDER BY date DESC', [userId]);
    }
    res.json(chats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/academics/chats', async (req, res) => {
  const { userId, userName, department, year } = req.body;
  const id = `chat-${Date.now()}`;
  const date = new Date().toISOString();
  try {
    // Check for existing open chat for this user/dept/year
    const existing = await db.get(
      'SELECT * FROM academic_chats WHERE userId = ? AND department = ? AND year = ? AND status = "Open"',
      [userId, department, year]
    );
    if (existing) return res.json(existing);

    await db.run(
      'INSERT INTO academic_chats (id, userId, userName, department, year, date) VALUES (?, ?, ?, ?, ?, ?)',
      [id, userId, userName, department, year, date]
    );
    const newChat = await db.get('SELECT * FROM academic_chats WHERE id = ?', [id]);
    res.status(201).json(newChat);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/academics/chats/:id/messages', async (req, res) => {
  try {
    const messages = await db.all('SELECT * FROM academic_messages WHERE chatId = ? ORDER BY date ASC', [req.params.id]);
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/academics/chats/:id/messages', async (req, res) => {
  const { senderId, senderName, senderRole, content } = req.body;
  const id = `msg-${Date.now()}`;
  const date = new Date().toISOString();
  try {
    await db.run(
      'INSERT INTO academic_messages (id, chatId, senderId, senderName, senderRole, content, date) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [id, req.params.id, senderId, senderName, senderRole, content, date]
    );
    res.status(201).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/academics/messages/:id/pin', async (req, res) => {
  const { isPinned } = req.body;
  try {
    await db.run('UPDATE academic_messages SET isPinned = ? WHERE id = ?', [isPinned ? 1 : 0, req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Academics ECA Section ---
app.get('/api/academics/eca', async (req, res) => {
  const { userId, role } = req.query;
  try {
    let applications;
    if (role === 'admin') {
      applications = await db.all('SELECT * FROM eca_applications ORDER BY date DESC');
    } else {
      applications = await db.all('SELECT * FROM eca_applications WHERE userId = ? ORDER BY date DESC', [userId]);
    }
    res.json(applications);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/academics/eca', async (req, res) => {
  const { userId, userName, reason, startDate, endDate, document, details } = req.body;
  const id = `eca-${Date.now()}`;
  const date = new Date().toISOString();

  try {
    await db.run(
      'INSERT INTO eca_applications (id, userId, userName, reason, startDate, endDate, document, details, status, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, userId, userName, reason, startDate, endDate, document || null, details, 'Pending', date]
    );
    const newApp = await db.get('SELECT * FROM eca_applications WHERE id = ?', [id]);
    res.status(201).json(newApp);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/academics/eca/:id/status', async (req, res) => {
  const { status } = req.body;
  try {
    await db.run('UPDATE eca_applications SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ success: true, id: req.params.id, status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// --- Polls ---
app.get('/api/polls', async (req, res) => {
  try {
    const polls = await db.all('SELECT * FROM polls ORDER BY date DESC');
    const enrichedPolls = await Promise.all(polls.map(async (poll) => {
      const votes = await db.all('SELECT optionIndex, COUNT(*) as count FROM poll_votes WHERE pollId = ? GROUP BY optionIndex', [poll.id]);
      const userVotes = await db.all('SELECT userId, optionIndex FROM poll_votes WHERE pollId = ?', [poll.id]);
      return { ...poll, options: JSON.parse(poll.options), voteCounts: votes, userVotes };
    }));
    res.json(enrichedPolls);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/polls', async (req, res) => {
  const { question, options, authorId, authorName } = req.body;
  const id = `poll-${Date.now()}`;
  const date = new Date().toISOString();
  try {
    await db.run(
      'INSERT INTO polls (id, question, options, authorId, authorName, date) VALUES (?, ?, ?, ?, ?, ?)',
      [id, question, JSON.stringify(options), authorId, authorName, date]
    );
    const newPoll = await db.get('SELECT * FROM polls WHERE id = ?', [id]);
    res.status(201).json(newPoll);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/polls/:id/vote', async (req, res) => {
  const { userId, optionIndex } = req.body;
  const id = `v-${Date.now()}`;
  try {
    await db.run(
      'INSERT INTO poll_votes (id, pollId, userId, optionIndex) VALUES (?, ?, ?, ?)',
      [id, req.params.id, userId, optionIndex]
    );
    res.status(201).json({ success: true });
  } catch (err) {
    if (err.message.includes('UNIQUE')) {
      return res.status(400).json({ error: 'Already voted on this poll.' });
    }
    res.status(500).json({ error: err.message });
  }
});

// --- Hackathon & Tech Event Hub ---
app.get('/api/events', async (req, res) => {
  const { userId, role } = req.query;
  try {
    let events;
    if (role === 'admin') {
      events = await db.all('SELECT * FROM events ORDER BY date ASC, time ASC');
    } else {
      events = await db.all(
        'SELECT * FROM events WHERE status = "Approved" OR submitted_by = ? ORDER BY date ASC, time ASC',
        [userId]
      );
    }
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/events', async (req, res) => {
  const { title, type, date, time, location, description, organizer, submitted_by, submitted_by_name, role } = req.body;
  const id = `evt-${Date.now()}`;
  const status = role === 'admin' ? 'Approved' : 'Pending';
  const created_at = new Date().toISOString();

  try {
    await db.run(
      'INSERT INTO events (id, title, type, date, time, location, description, organizer, status, submitted_by, submitted_by_name, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, title, type, date, time, location, description, organizer, status, submitted_by, submitted_by_name, created_at]
    );
    const newEvent = await db.get('SELECT * FROM events WHERE id = ?', [id]);
    res.status(201).json(newEvent);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/events/:id/status', async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    await db.run('UPDATE events SET status = ? WHERE id = ?', [status, id]);
    res.json({ success: true, id, status });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/events/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await db.run('DELETE FROM events WHERE id = ?', [id]);
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Production Support ---
const staticPath = path.join(__dirname, '../dist');
app.use(express.static(staticPath));
app.use((req, res) => {
  if (req.path.startsWith('/api')) return res.status(404).json({ error: 'API not found' });
  res.sendFile(path.join(staticPath, 'index.html'));
});

const server = app.listen(PORT, () => {
  console.log(`FixIt Super-App Backend running on port ${PORT}`);
}).on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`ERROR: Port ${PORT} is ALREADY in use by another process.`);
    console.error(`Please kill the existing node process and try again.`);
  } else {
    console.error('SERVER ERROR:', err);
  }
  process.exit(1);
});

initDb().then(database => {
  db = database;
}).catch(err => {
  console.error('CRITICAL: Failed to initialize database', err);
  process.exit(1);
});
