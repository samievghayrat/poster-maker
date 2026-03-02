const express = require('express');
const path = require('path');
const apiRoutes = require('./src/routes/api');
const { closeBrowser } = require('./src/scraper');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api', apiRoutes);

app.listen(PORT, () => {
  console.log(`GHAYRAT-KOREA Poster Maker running at http://localhost:${PORT}`);
});

// Cleanup on exit
process.on('SIGINT', async () => {
  await closeBrowser();
  process.exit(0);
});
process.on('SIGTERM', async () => {
  await closeBrowser();
  process.exit(0);
});
