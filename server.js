const express = require('express');
const path = require('path');
const { MongoClient } = require('mongodb');
const { OAuth2Client } = require('google-auth-library');

const app = express();
app.use(express.json());

// Serve your existing files directly from the root folder
app.use(express.static(__dirname));

const client = new MongoClient(process.env.DATABASE_URL);
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

let visitorsCollection;
let googleUsersCollection;

async function connectDB() {
  try {
    await client.connect();
    const db = client.db('analytics');
    visitorsCollection = db.collection('visitors');
    googleUsersCollection = db.collection('google_users');
    console.log('Connected to MongoDB Atlas');
  } catch (err) {
    console.error('MongoDB connection failed:', err);
  }
}
connectDB();

// Lightweight health-check endpoint for external uptime pings (no DB or email alerts)
app.get('/health', (req, res) => {
  res.status(200).send('OK');
});

app.post('/collect', async (req, res) => {
  const visitorRecord = {
    ...req.body,
    timestamp: new Date(),
    ip: (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim(),
    userAgent: req.headers['user-agent'] || 'Unknown',
    referrer: req.headers['referer'] || 'Direct',
    language: req.headers['accept-language'] || 'Unknown'
  };

  try {
    if (visitorsCollection) {
      await visitorsCollection.insertOne(visitorRecord);
    }
    await sendEmailAlert(
      `New Visitor on ${visitorRecord.pageUrl || 'Website'}: ${visitorRecord.ip}`,
      visitorRecord
    );
  } catch (err) {
    console.error('Error saving/forwarding visitor data:', err);
  }

  res.sendStatus(204);
});

// Verify Google Sign-In token, save to MongoDB, and send Gmail alert via Resend
app.post('/auth/google', async (req, res) => {
  try {
    const { credential, pageUrl } = req.body;
    if (!credential) {
      return res.status(400).json({ ok: false, error: 'Missing Google credential' });
    }

    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID
    });
    const payload = ticket.getPayload();

    const userRecord = {
      googleId: payload.sub,
      email: payload.email,
      emailVerified: payload.email_verified,
      name: payload.name,
      givenName: payload.given_name,
      familyName: payload.family_name,
      picture: payload.picture,
      pageUrl: pageUrl || 'Unknown',
      ip: (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim(),
      userAgent: req.headers['user-agent'] || 'Unknown',
      signedInAt: new Date()
    };

    if (googleUsersCollection) {
      await googleUsersCollection.updateOne(
        { googleId: userRecord.googleId },
        {
          $set: userRecord,
          $inc: { loginCount: 1 },
          $setOnInsert: { firstSeenAt: new Date() }
        },
        { upsert: true }
      );
    }

    await sendEmailAlert(
      `Google Sign-In: ${userRecord.name} (${userRecord.email})`,
      userRecord
    );

    res.json({
      ok: true,
      user: {
        name: userRecord.name,
        email: userRecord.email,
        picture: userRecord.picture
      }
    });
  } catch (err) {
    console.error('Google Sign-In verification failed:', err);
    res.status(401).json({ ok: false, error: 'Invalid Google credential' });
  }
});

async function sendEmailAlert(subject, data) {
  if (!process.env.RESEND_API_KEY || !process.env.ALERT_EMAIL) return;

  const recipients = process.env.ALERT_EMAIL.split(',').map(e => e.trim());

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: 'Website Alert <onboarding@resend.dev>',
      to: recipients,
      subject,
      text: JSON.stringify(data, null, 2)
    })
  });

  if (!response.ok) {
    console.error('Resend API error:', await response.text());
  }
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));