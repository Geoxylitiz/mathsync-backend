/**
 * restoreClassroom.js
 * -------------------
 * Restores the deleted GRADE 1 classroom document from the backup file:
 *   C:\Users\awse\Downloads\testing.classrooms.json
 *
 * Run from the Backend directory:
 *   node src/scripts/restoreClassroom.js
 */

import mongoose from 'mongoose';
import { readFileSync } from 'fs';
import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

// ── Load env ────────────────────────────────────────────────────────────────
const __dirname = path.dirname(fileURLToPath(import.meta.url));
config({ path: path.resolve(__dirname, '../../.env.development.local') });

const DB_URI = process.env.DB_URI;
if (!DB_URI) {
  console.error('❌  DB_URI is not set. Check your .env.development.local file.');
  process.exit(1);
}

// ── The _id of the classroom we want to restore ─────────────────────────────
const TARGET_ID = '69d35e87d4917097e571d3f0'; // GRADE 1

// ── Convert MongoDB Extended JSON → proper JS types ──────────────────────────
function convertExtendedJSON(obj) {
  if (Array.isArray(obj)) return obj.map(convertExtendedJSON);
  if (obj !== null && typeof obj === 'object') {
    if ('$oid' in obj) return new mongoose.Types.ObjectId(obj.$oid);
    if ('$date' in obj) return new Date(obj.$date);
    const result = {};
    for (const key of Object.keys(obj)) {
      result[key] = convertExtendedJSON(obj[key]);
    }
    return result;
  }
  return obj;
}

// ── Main ─────────────────────────────────────────────────────────────────────
async function main() {
  console.log('🔌  Connecting to MongoDB…');
  await mongoose.connect(DB_URI);
  console.log('✅  Connected.\n');

  const db = mongoose.connection.db;
  const classrooms = db.collection('classrooms');

  // 1. Check if it already exists (safety guard)
  const existing = await classrooms.findOne({
    _id: new mongoose.Types.ObjectId(TARGET_ID),
  });

  if (existing) {
    console.log('⚠️   GRADE 1 classroom already exists in the database. Nothing to restore.');
    await mongoose.disconnect();
    return;
  }

  // 2. Read backup file
  const backupPath = 'C:\\Users\\awse\\Downloads\\testing.classrooms.json';
  console.log(`📂  Reading backup from:\n    ${backupPath}\n`);
  const raw = JSON.parse(readFileSync(backupPath, 'utf-8'));

  // 3. Find the GRADE 1 entry
  const grade1Raw = raw.find(c => c._id?.$oid === TARGET_ID);
  if (!grade1Raw) {
    console.error('❌  Could not find GRADE 1 (id: ' + TARGET_ID + ') in the backup file.');
    await mongoose.disconnect();
    process.exit(1);
  }

  // 4. Convert extended JSON → plain JS objects with proper ObjectId / Date types
  const grade1Doc = convertExtendedJSON(grade1Raw);

  // 5. Insert the document
  console.log(`📝  Restoring classroom: "${grade1Doc.name}" …`);
  await classrooms.insertOne(grade1Doc);

  console.log('\n✅  GRADE 1 classroom restored successfully!');
  console.log('─────────────────────────────────────────────');
  console.log(`  Name       : ${grade1Doc.name}`);
  console.log(`  _id        : ${grade1Doc._id}`);
  console.log(`  ThemeColor : ${grade1Doc.themeColor}`);
  console.log(`  Quarters   : ${grade1Doc.quarters.length}`);
  grade1Doc.quarters.forEach(q => {
    console.log(`    Q${q.quarter}: ${q.learningOutcomes.length} learning outcomes, ${q.lessons.length} lesson refs`);
  });
  console.log('─────────────────────────────────────────────');
  console.log('\n⚠️   NOTE: The sections (classCode, students, etc.) were NOT in the backup.');
  console.log('    You will need to re-create them manually in the app.\n');

  await mongoose.disconnect();
  console.log('🔌  Disconnected. Done.');
}

main().catch(err => {
  console.error('❌  Unexpected error:', err);
  mongoose.disconnect();
  process.exit(1);
});
