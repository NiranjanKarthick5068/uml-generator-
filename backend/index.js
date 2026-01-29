const express = require('express');
const bodyParser = require('body-parser');
const umlRoute = require('./routes/uml');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(bodyParser.json({ limit: '1mb' }));
app.use('/api/uml', umlRoute);

// Root handler for status check
app.get('/', (req, res) => {
  res.send('UML Generator Backend is Running 🚀');
});

app.use((err, req, res, next) => {
  console.error(err && err.stack ? err.stack : err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`UML backend listening on http://localhost:${PORT}`);
});
