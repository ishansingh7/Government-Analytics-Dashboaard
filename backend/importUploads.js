// Run locally against the database that already contains the complaints.
const path = require('node:path');
const fs = require('node:fs/promises');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Complaint = require('./models/Complaint');
const Attachment = require('./models/Attachment');

async function run() {
  await connectDB();
  const types = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp' };
  let imported = 0;
  let missing = 0;
  for await (const complaint of Complaint.find({ 'attachments.0': { $exists: true } }).select('attachments userId')) {
    for (const key of complaint.attachments) {
      const match = /^https?:\/\/(?:localhost|127\.0\.0\.1)(?::\d+)?\/uploads\/(file-\d+-\d+\.(png|jpe?g|webp|gif))$/i.exec(key);
      if (!match || await Attachment.exists({ key })) continue;
      const data = await fs.readFile(path.join(__dirname, 'uploads', match[1])).catch(error => {
        if (error.code !== 'ENOENT') throw error;
        return null;
      });
      if (!data) { missing++; continue; }
      await Attachment.create({ key, owner: complaint.userId, data, mime: types[match[2].toLowerCase()] });
      imported++;
    }
  }
  console.log(`Imported ${imported} previously linked photos. Missing files: ${missing}.`);
}

run().catch(error => {
  console.error('Import failed', error.name);
  process.exitCode = 1;
}).finally(() => mongoose.disconnect());
