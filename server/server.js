/* ====================================================================
   server.js — THE REST API
   --------------------------------------------------------------------
   An Express server exposing CRUD over enquiries.

   Routes:
     GET    /api/health          — is the server up?
     GET    /api/enquiries       — list every enquiry
     POST   /api/enquiries       — create one
     PATCH  /api/enquiries/:id   — update one
     DELETE /api/enquiries/:id   — delete one

   Run it with:  npm start        (from the server/ folder)
   ==================================================================== */

import express from 'express';
import cors from 'cors';
import * as store from './store.js';

const app = express();
const PORT = process.env.PORT || 4000;

/* --------------------------------------------------------------------
   MIDDLEWARE — functions every request passes through before it
   reaches a route.
   -------------------------------------------------------------------- */

// CORS: the browser blocks requests from one origin to another by
// default. The React dev server runs on port 5173, this API on 4000 —
// different origins — so without this the browser refuses the calls.
app.use(cors());

// Parses an incoming JSON request body into req.body. Without it,
// req.body would be undefined on every POST and PATCH.
app.use(express.json());

// A tiny logger, so you can see requests arriving in the terminal
// while you demo. Genuinely useful for showing the two halves talking.
app.use((req, _res, next) => {
  console.log(`${new Date().toLocaleTimeString('en-IN')}  ${req.method} ${req.url}`);
  next();      // hand control to the next middleware or route
});


/* --------------------------------------------------------------------
   VALIDATION
   Client-side validation is for convenience — it stops honest mistakes.
   Server-side validation is for safety, because anyone can send a
   request directly to the API and skip your form entirely.
   -------------------------------------------------------------------- */
function validateEnquiry(body) {
  const errors = [];

  if (!body.client || !String(body.client).trim())   errors.push('Company name is required.');
  if (!body.contact || !String(body.contact).trim()) errors.push('Contact name is required.');

  if (!body.email || !String(body.email).includes('@')) {
    errors.push('A valid email address is required.');
  }

  const size = Number(body.teamSize);
  if (body.teamSize !== undefined && body.teamSize !== '' && (Number.isNaN(size) || size < 0 || size > 500)) {
    errors.push('Team size must be a number between 0 and 500.');
  }

  return errors;
}


/* --------------------------------------------------------------------
   ROUTES
   -------------------------------------------------------------------- */

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'northwind-api' });
});

/* READ — every enquiry.
   Note the API returns the full list and lets React do the searching,
   filtering and sorting. That's the right call at this scale; with
   100,000 records you'd push those into query parameters instead. */
app.get('/api/enquiries', async (_req, res) => {
  try {
    const list = await store.readAll();
    res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not read enquiries.' });
  }
});

/* CREATE */
app.post('/api/enquiries', async (req, res) => {
  const errors = validateEnquiry(req.body);
  if (errors.length) {
    // 400 = Bad Request: the client sent something invalid
    return res.status(400).json({ errors });
  }

  try {
    const created = await store.create(req.body);
    // 201 = Created, and we return the new record so React can add it
    // to its state without re-fetching the whole list
    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not save the enquiry.' });
  }
});

/* UPDATE — PATCH rather than PUT, because we accept partial changes
   (e.g. just the stage) rather than requiring the whole object. */
app.patch('/api/enquiries/:id', async (req, res) => {
  try {
    const updated = await store.update(req.params.id, req.body);
    if (!updated) {
      // 404 = Not Found: nothing has that id
      return res.status(404).json({ error: 'No enquiry with that id.' });
    }
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not update the enquiry.' });
  }
});

/* DELETE */
app.delete('/api/enquiries/:id', async (req, res) => {
  try {
    const removed = await store.remove(req.params.id);
    if (!removed) {
      return res.status(404).json({ error: 'No enquiry with that id.' });
    }
    // 204 = No Content: it worked, and there's nothing to send back
    res.status(204).end();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not delete the enquiry.' });
  }
});

/* Anything under /api that didn't match a route above */
app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'No such API route.' });
});


app.listen(PORT, () => {
  console.log('');
  console.log('  Northwind API running');
  console.log('  http://localhost:' + PORT + '/api/enquiries');
  console.log('');
});
