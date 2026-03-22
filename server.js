const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory lead store (persists while server is running)
let leads = [];

// Make posts lead data here
app.post('/webhook/leads', (req, res) => {
  const payload = req.body;
  if (!payload || !payload.fromName) {
    return res.status(400).json({ error: 'Invalid payload' });
  }

  const lead = {
    id: 'lead_' + Date.now(),
    fromName: payload.fromName || 'Unknown',
    fromEmail: payload.fromEmail || '',
    subject: payload.subject || 'No subject',
    emailBody: payload.emailBody || '',
    receivedAt: new Date().toLocaleTimeString('en-CA', { hour: '2-digit', minute: '2-digit' }),
    source: 'make',
    leadType: payload.claudeResult?.leadType || 'other',
    urgency: payload.claudeResult?.urgency || 'medium',
    score: payload.claudeResult?.score || 0,
    claudeResult: payload.claudeResult || null,
    seen: false
  };

  leads.unshift(lead);
  // Keep last 100 leads in memory
  if (leads.length > 100) leads = leads.slice(0, 100);

  console.log(`New lead received: ${lead.fromName} — score ${lead.score}`);
  res.json({ success: true, leadId: lead.id });
});

// Dashboard polls this to get latest leads
app.get('/api/leads', (req, res) => {
  res.json(leads);
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', leads: leads.length });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`HomeIQ server running on port ${PORT}`);
});
