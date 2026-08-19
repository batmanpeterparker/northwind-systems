/* ====================================================================
   store.js — THE DATA LAYER
   --------------------------------------------------------------------
   Every read and write to storage happens in this one file. server.js
   never touches the filesystem directly — it only calls the functions
   exported here.

   Why that matters: swapping this JSON file for PostgreSQL, MongoDB or
   SQLite later means rewriting ONLY this file. The routes, the React
   app, and everything else stay exactly as they are. That separation
   is called the repository pattern, and it's worth naming in a demo.

   We use a plain JSON file rather than a real database on purpose:
   no database server to install, no native modules to compile, and it
   runs on any machine with Node. The trade-off is that it doesn't
   handle many simultaneous writers — fine here, wrong for production.
   ==================================================================== */

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// In ES modules there is no __dirname, so we rebuild it from import.meta.url
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const DATA_DIR  = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'enquiries.json');

/* --------------------------------------------------------------------
   Seed data — written to disk the first time the server starts, so the
   dashboard has something to show before any real enquiry arrives.
   -------------------------------------------------------------------- */
const SEED = [
  { id: "NW-40021", client: "Meridian Freight",  contact: "Jane Cooper",  email: "jane@meridian.in",    service: "Legacy migration",  budget: "Over ₹40 lakh",  teamSize: 24, brief: "2011 monolith handling 40,000 consignments a day.",        stage: "Proposal",    owner: "Ravi",       received: "2026-08-04T10:22:00.000Z" },
  { id: "NW-40022", client: "Kaveri Health",     contact: "Dr S. Menon",  email: "smenon@kaveri.in",    service: "Integration work",  budget: "₹15–40 lakh",    teamSize:  8, brief: "34 clinics each running their own booking spreadsheet.",   stage: "Qualified",   owner: "Priya",      received: "2026-08-07T09:10:00.000Z" },
  { id: "NW-40023", client: "Orbit Retail",      contact: "A. Bhat",      email: "abhat@orbit.co",      service: "Technical audit",   budget: "₹5–15 lakh",     teamSize: 15, brief: "Warehouse and storefront disagree on stock twice a day.",   stage: "Won",         owner: "Ravi",       received: "2026-07-28T14:40:00.000Z" },
  { id: "NW-40024", client: "Delta Finance",     contact: "R. Sharma",    email: "rsharma@deltafin.in", service: "Team embedding",    budget: "Over ₹40 lakh",  teamSize: 40, brief: "Scaling faster than we can hire senior engineers.",         stage: "New",         owner: "Unassigned", received: "2026-08-12T16:05:00.000Z" },
  { id: "NW-40025", client: "Sungrove Agri",     contact: "M. Pillai",    email: "mp@sungrove.in",      service: "Not sure yet",      budget: "Need guidance",  teamSize:  3, brief: "Not sure what we need, but the current system is painful.", stage: "Lost",        owner: "Tom",        received: "2026-07-19T11:30:00.000Z" },
  { id: "NW-40026", client: "Harbour Logistics", contact: "K. Das",       email: "kdas@harbour.in",     service: "Integration work",  budget: "₹15–40 lakh",    teamSize: 11, brief: "Need our ERP talking to three logistics providers.",        stage: "Qualified",   owner: "Priya",      received: "2026-08-01T08:15:00.000Z" }
];

/* --------------------------------------------------------------------
   Read every enquiry off disk.
   If the file doesn't exist yet, create it with the seed data first.
   -------------------------------------------------------------------- */
export async function readAll() {
  if (!existsSync(DATA_FILE)) {
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(DATA_FILE, JSON.stringify(SEED, null, 2), 'utf8');
    return [...SEED];
  }

  try {
    const raw = await readFile(DATA_FILE, 'utf8');
    const list = JSON.parse(raw);
    // Guard against a corrupted or hand-edited file
    return Array.isArray(list) ? list : [];
  } catch (err) {
    console.error('[store] Could not read data file:', err.message);
    return [];
  }
}

/* Write the whole list back to disk. */
async function writeAll(list) {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(DATA_FILE, JSON.stringify(list, null, 2), 'utf8');
}

/* --------------------------------------------------------------------
   CREATE
   -------------------------------------------------------------------- */
export async function create(enquiry) {
  const list = await readAll();

  const record = {
    id: 'NW-' + Date.now().toString().slice(-5),
    client:   enquiry.client   || '',
    contact:  enquiry.contact  || '',
    email:    enquiry.email    || '',
    service:  enquiry.service  || 'Not sure yet',
    budget:   enquiry.budget   || 'Need guidance',
    teamSize: Number(enquiry.teamSize) || 0,
    brief:    enquiry.brief    || '',
    stage:    enquiry.stage    || 'New',
    owner:    enquiry.owner    || 'Unassigned',
    received: new Date().toISOString()
  };

  list.unshift(record);        // newest first
  await writeAll(list);
  return record;
}

/* --------------------------------------------------------------------
   UPDATE — merges the given fields into the matching record.
   Returns null if no record has that id, so the route can send a 404.
   -------------------------------------------------------------------- */
export async function update(id, changes) {
  const list = await readAll();
  const index = list.findIndex(item => item.id === id);
  if (index === -1) return null;

  // id and received are set by the server and must not be overwritten
  // by whatever the client happens to send.
  const { id: _ignoredId, received: _ignoredDate, ...safeChanges } = changes;

  list[index] = {
    ...list[index],
    ...safeChanges,
    teamSize: Number(safeChanges.teamSize ?? list[index].teamSize) || 0
  };

  await writeAll(list);
  return list[index];
}

/* --------------------------------------------------------------------
   DELETE — returns true if something was actually removed.
   -------------------------------------------------------------------- */
export async function remove(id) {
  const list = await readAll();
  const next = list.filter(item => item.id !== id);
  if (next.length === list.length) return false;   // nothing matched

  await writeAll(next);
  return true;
}
