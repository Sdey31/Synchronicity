import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';

const DB_PATH = path.resolve(process.cwd(), 'database.sqlite');

export async function initDb() {
  const db = await open({
    filename: DB_PATH,
    driver: sqlite3.Database
  });

  // Check if users table is old (missing 'email')
  const usersTableInfo = await db.all("PRAGMA table_info(users)");
  const hasEmail = usersTableInfo.some(col => col.name === 'email');

  if (usersTableInfo.length > 0 && !hasEmail) {
    await db.exec("DROP TABLE users");
  }

  // Migrate: add branch and avatar columns if missing
  const hasBranch = usersTableInfo.some(col => col.name === 'branch');
  const hasAvatar = usersTableInfo.some(col => col.name === 'avatar');
  if (usersTableInfo.length > 0 && !hasBranch) {
    await db.exec("ALTER TABLE users ADD COLUMN branch TEXT DEFAULT ''");
  }
  if (usersTableInfo.length > 0 && !hasAvatar) {
    await db.exec("ALTER TABLE users ADD COLUMN avatar TEXT DEFAULT ''");
  }

  // Check if reels table is old (missing 'category')
  const reelsTableInfo = await db.all("PRAGMA table_info(reels)");
  const hasCategory = reelsTableInfo.some(col => col.name === 'category');

  if (reelsTableInfo.length > 0 && !hasCategory) {
    await db.exec("ALTER TABLE reels ADD COLUMN category TEXT DEFAULT 'Cleanliness Drive'");
  }

  // Check if library_books table is old (missing 'subject')
  const libTableInfo = await db.all("PRAGMA table_info(library_books)");
  const hasSubject = libTableInfo.some(col => col.name === 'subject');

  if (libTableInfo.length > 0 && !hasSubject) {
    await db.exec("ALTER TABLE library_books ADD COLUMN subject TEXT DEFAULT 'General'");
    await db.exec("ALTER TABLE library_books ADD COLUMN available_copies INTEGER DEFAULT 0");
  }

  // Check if issues table is old (missing 'consensus')
  const issuesTableInfo = await db.all("PRAGMA table_info(issues)");
  const hasConsensus = issuesTableInfo.some(col => col.name === 'consensus');

  if (issuesTableInfo.length > 0 && !hasConsensus) {
    await db.exec("ALTER TABLE issues ADD COLUMN consensus INTEGER DEFAULT 0");
  }

  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL,
      credits INTEGER DEFAULT 0,
      branch TEXT DEFAULT '',
      avatar TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS issues (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      location TEXT NOT NULL,
      description TEXT NOT NULL,
      photo TEXT,
      priority TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'New',
      consensus INTEGER DEFAULT 0,
      date TEXT NOT NULL,
      reported_by TEXT
    );

    CREATE TABLE IF NOT EXISTS library_books (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      subject TEXT NOT NULL,
      available_copies INTEGER DEFAULT 0,
      votes INTEGER DEFAULT 0,
      status TEXT DEFAULT 'Pending'
    );

    CREATE TABLE IF NOT EXISTS borrow_requests (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      userName TEXT NOT NULL,
      bookTitle TEXT NOT NULL,
      author TEXT NOT NULL,
      semester TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending',
      date TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reels (
      id TEXT PRIMARY KEY,
      videoUrl TEXT NOT NULL,
      caption TEXT NOT NULL,
      category TEXT NOT NULL,
      likes INTEGER DEFAULT 0,
      authorId TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reel_comments (
      id TEXT PRIMARY KEY,
      reelId TEXT NOT NULL,
      userId TEXT NOT NULL,
      userName TEXT NOT NULL,
      content TEXT NOT NULL,
      date TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS canteen_items (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      price INTEGER NOT NULL,
      category TEXT NOT NULL,
      image TEXT
    );

    CREATE TABLE IF NOT EXISTS canteen_orders (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      items TEXT NOT NULL,
      total INTEGER NOT NULL,
      discount INTEGER DEFAULT 0,
      finalPrice INTEGER NOT NULL,
      date TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS academic_chats (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      userName TEXT NOT NULL,
      department TEXT NOT NULL,
      year TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Open',
      date TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS academic_messages (
      id TEXT PRIMARY KEY,
      chatId TEXT NOT NULL,
      senderId TEXT NOT NULL,
      senderName TEXT NOT NULL,
      senderRole TEXT NOT NULL,
      content TEXT NOT NULL,
      isPinned INTEGER DEFAULT 0,
      date TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS polls (
      id TEXT PRIMARY KEY,
      question TEXT NOT NULL,
      options TEXT NOT NULL, -- JSON array of strings
      authorId TEXT NOT NULL,
      authorName TEXT NOT NULL,
      date TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS poll_votes (
      id TEXT PRIMARY KEY,
      pollId TEXT NOT NULL,
      userId TEXT NOT NULL,
      optionIndex INTEGER NOT NULL,
      UNIQUE(pollId, userId)
    );

    CREATE TABLE IF NOT EXISTS events (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      type TEXT NOT NULL,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      location TEXT NOT NULL,
      description TEXT NOT NULL,
      organizer TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending',
      submitted_by TEXT,
      submitted_by_name TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS eca_applications (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      userName TEXT NOT NULL,
      reason TEXT NOT NULL,
      startDate TEXT NOT NULL,
      endDate TEXT NOT NULL,
      document TEXT,
      details TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Pending',
      date TEXT NOT NULL
    );
  `);

  // Seed Users
  const { count: userCount } = await db.get('SELECT COUNT(*) as count FROM users');
  if (userCount === 0) {
    await db.exec(`
      INSERT INTO users (id, name, email, password, role, credits) VALUES 
      ('std-1', 'Alice', 'alice@FixIt.edu', 'alice123', 'student', 150),
      ('std-2', 'Bob', 'bob@FixIt.edu', 'bob123', 'student', 20),
      ('adm-1', 'Subham Dey', 'subhamdey123@gmail.com', '123456', 'admin', 0);
    `);
  } else {
    // Ensure the requested admin exists even if db is already seeded
    await db.run(`
      INSERT OR REPLACE INTO users (id, name, email, password, role, credits) 
      VALUES ('adm-1', 'Subham Dey', 'subhamdey123@gmail.com', '123456', 'admin', 0)
    `);
  }

  // Seed Library
  const { count: libCount } = await db.get('SELECT COUNT(*) as count FROM library_books');
  if (libCount === 0) {
    await db.exec(`
      INSERT INTO library_books (id, title, author, subject, available_copies, votes, status) VALUES 
      ('bk-1', 'Advanced Algorithms', 'Cormen', 'Computer Science', 5, 12, 'Approved'),
      ('bk-2', 'Neural Networks Fundamentals', 'Goodfellow', 'AI & ML', 0, 45, 'Approved');
    `);
  }

  // Seed Canteen - Refresh with New Menu
  const { count: canteenCount } = await db.get('SELECT COUNT(*) as count FROM canteen_items');
  const needsRefresh = await db.get('SELECT COUNT(*) as count FROM canteen_items WHERE name = "Masala Samosa (2pcs)"');

  if (canteenCount === 0 || (needsRefresh && needsRefresh.count > 0)) {
    await db.exec("DELETE FROM canteen_items");
    await db.exec(`
      INSERT INTO canteen_items (id, name, price, category, image) VALUES 
      ('st-1', 'Reshmi Kawab (4pcs)', 60, 'Starter', 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=500&q=80'),
      ('st-2', 'Steam Momo (6pcs)', 50, 'Starter', 'https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?w=500&q=80'),
      ('st-3', 'Crispy Fish Fry', 40, 'Starter', 'https://images.unsplash.com/photo-1574484284002-952d92456975?w=500&q=80'),
      ('st-4', 'Chicken Lollipop (4pcs)', 80, 'Starter', 'https://images.unsplash.com/photo-1527477396000-e27163b481c2?w=500&q=80'),
      
      ('dr-1', 'Masala Tea', 10, 'Drinks', 'https://images.unsplash.com/photo-1544787210-2213d2426687?w=500&q=80'),
      ('dr-2', 'Strong Coffee', 20, 'Drinks', 'https://images.unsplash.com/photo-1541167760496-162955ed8a9f?w=500&q=80'),
      ('dr-3', 'Cold Drink (300ml)', 40, 'Drinks', 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=500&q=80'),
      
      ('mc-1', 'Chicken Biryani Special', 120, 'Main Course', 'https://images.unsplash.com/photo-1563379091339-03b21bc4a4f8?w=500&q=80'),
      ('mc-2', 'Rice & Chilli Chicken Combo', 100, 'Main Course', 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=500&q=80'),
      ('mc-3', 'Basanti Polao', 70, 'Main Course', 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=500&q=80'),
      ('mc-4', 'Plain Fine Rice', 30, 'Main Course', 'https://images.unsplash.com/photo-1516684732162-798a0062be99?w=500&q=80');
    `);
  }

  // Seed Events
  const { count: eventCount } = await db.get('SELECT COUNT(*) as count FROM events');
  if (eventCount === 0) {
    await db.exec(`
      INSERT INTO events (id, title, type, date, time, location, description, organizer, status, submitted_by, submitted_by_name, created_at) VALUES 
      ('evt-1', 'FixIt Hack-a-Thon 2026', 'Hackathon', '2026-06-15', '09:00 AM', 'Main Seminar Hall / Hybrid', 'A 36-hour sprint to build next-gen solutions for campus sustainability and smart learning. 50,000 INR prize pool!', 'FixIt Developer Club', 'Approved', 'adm-1', 'Subham Dey', '2026-05-30T10:00:00Z'),
      ('evt-2', 'Cyber Security Conclave', 'Digital Event', '2026-06-20', '02:00 PM', 'Zoom Webinar', 'Industry experts discuss the future of zero-trust networks and quantum cryptography.', 'Dept. of Information Technology', 'Approved', 'adm-1', 'Subham Dey', '2026-05-30T11:00:00Z'),
      ('evt-3', 'ElectroFest 2026', 'Tech Fest', '2026-07-02', '10:00 AM', 'Campus Exhibition Ground', 'Annual tech fest featuring robotics wars, drone racing, and circuit design challenges.', 'ECE Department Association', 'Approved', 'adm-1', 'Subham Dey', '2026-05-30T12:00:00Z');
    `);
  }

  return db;
}
