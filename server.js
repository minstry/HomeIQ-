const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();

app.use(cors());
app.use(express.json({ strict: false }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

let leads = [];

app.post('/webhook/leads', (req, res) => {
  console.log('Webhook received:', JSON.stringify(req.body));
  const body = req.body || {};
  const lead = {
    id: 'lead_' + Date.now(),
    fromName: body.fromName || body.fullName || 'Unknown',
    fromEmail: body.fromEmail || '',
    subject: body.subject || 'No subject',
    emailBody: body.emailBody || body.snippet || '',
    receivedAt: new Date().toLocaleTimeString('en-CA', { hour: '2-digit', minute: '2-digit' }),
    source: 'make',
    leadType: body.claudeResult?.leadType || body.leadType || 'other',
    urgency: body.claudeResult?.urgency || body.urgency || 'medium',
    score: parseInt(body.claudeResult?.score || body.score || 0),
    claudeResult: body.claudeResult || {
      leadType: body.leadType || 'other',
      fullName: body.fromName || 'Unknown',
      urgency: body.urgency || 'medium',
      score: parseInt(body.score || 0),
      budget: body.budget || 'Not stated',
      timeline: body.timeline || 'Not stated',
      keyNeed: body.keyNeed || '',
      flags: body.flags ? (Array.isArray(body.flags) ? body.flags : [body.flags]) : [],
      replyEmail: body.replyEmail || ''
    },
    seen: false
  };
  leads.unshift(lead);
  if (leads.length > 100) leads = leads.slice(0, 100);
  console.log('Lead saved:', lead.fromName, '— score:', lead.score);
  res.status(200).json({ success: true, leadId: lead.id });
});

app.get('/api/leads', (req, res) => {
  res.json(leads);
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', leads: leads.length, time: new Date().toISOString() });
});

app.get('/test', (req, res) => {
  const testLead = {
    id: 'lead_test_' + Date.now(),
    fromName: 'James Morrison',
    fromEmail: 'james.morrison@gmail.com',
    subject: 'Interested in Maple Drive listing',
    emailBody: 'Hi, I saw your listing and my wife and I are very interested. We are pre-approved up to $950,000 and ready to move quickly. Could we book a showing this weekend?',
    receivedAt: new Date().toLocaleTimeString('en-CA', { hour: '2-digit', minute: '2-digit' }),
    source: 'make',
    leadType: 'buyer',
    urgency: 'high',
    score: 91,
    claudeResult: {
      leadType: 'buyer',
      fullName: 'James Morrison',
      urgency: 'high',
      score: 91,
      budget: '$950,000',
      timeline: 'This weekend',
      keyNeed: 'Looking to book a showing, pre-approved and ready to move quickly',
      flags: ['Pre-approved', 'Ready to move', 'Weekend showing', 'Motivated buyer'],
      replyEmail: 'Hi James,\n\nThank you for reaching out — Maple Drive sounds like a great fit!\n\nI have Saturday afternoon and Sunday morning available for a showing. Let me know which works best and I will confirm.\n\nLooking forward to meeting you both.\n\nWarm regards,\nThe HomeIQ Team'
    },
    seen: false
  };
  leads.unshift(testLead);
  res.json({ success: true, message: 'Test lead added — check your dashboard!' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log('HomeIQ server running on port ' + PORT);
});
