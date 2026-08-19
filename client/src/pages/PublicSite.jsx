import { useState } from 'react';
import { createEnquiry } from '../api.js';
import { SERVICES, BUDGETS } from '../constants.js';

/* The form's own starting values, kept as a constant so we can reset
   back to it after a successful submission. */
const BLANK = {
  contact: '', client: '', email: '',
  service: '', budget: '', teamSize: '', brief: ''
};

/* ====================================================================
   PublicSite — the marketing page.
   The only interactive part is the enquiry form at the bottom, which
   POSTs to the API. Everything above it is static presentation.
   ==================================================================== */
export default function PublicSite() {
  const [form, setForm]       = useState(BLANK);
  const [status, setStatus]    = useState('idle');   // idle | sending | sent | error
  const [errorMsg, setErrorMsg] = useState('');
  const [touched, setTouched]    = useState(false);  // drives the red invalid styling

  function handleChange(e) {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  }

  /* Client-side checks, mirroring what the server also enforces.
     The server's copy is the one that matters for safety — this copy
     just saves a round trip on obvious mistakes. */
  function isValid() {
    return (
      form.contact.trim() &&
      form.client.trim() &&
      form.email.includes('@') &&
      form.service &&
      form.budget &&
      form.brief.trim()
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();      // stop the browser reloading the page
    setTouched(true);

    if (!isValid()) return;

    setStatus('sending');
    setErrorMsg('');

    try {
      await createEnquiry(form);
      setStatus('sent');
      setForm(BLANK);
      setTouched(false);
    } catch (err) {
      // The API is genuinely reachable-or-not, so this can really fire —
      // most often when the backend isn't running.
      setStatus('error');
      setErrorMsg(err.message);
    }
  }

  // Bootstrap paints fields red only once the form has been submitted
  const formClass = touched ? 'was-validated-manual' : '';

  return (
    <main id="main">

      {/* ============================ HERO ========================== */}
      <section className="nw-hero">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-12 col-lg-7">
              <span className="nw-badge"><span className="nw-dot"></span> Taking projects from October</span>
              <h1 className="nw-h1 mt-4 mb-3">We fix the software slowing your business down.</h1>
              <p className="nw-lead mb-4">
                Northwind is a nine-person consultancy working with mid-sized companies
                on systems that have outgrown themselves. Legacy migrations, integration
                work, and teams that need a second opinion before they commit to a rebuild.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <a href="#contact" className="btn nw-btn nw-btn-primary">Book a call</a>
                <a href="#work" className="btn nw-btn nw-btn-secondary">See our work</a>
              </div>
            </div>

            <div className="col-12 col-lg-5">
              <div className="nw-panel nw-audit">
                <p className="nw-audit-label">Sample audit output</p>
                <div className="nw-audit-row"><span>Build time</span><span className="nw-audit-val">14m 20s <em>→ 2m 05s</em></span></div>
                <div className="nw-audit-row"><span>p95 API latency</span><span className="nw-audit-val">1,840ms <em>→ 210ms</em></span></div>
                <div className="nw-audit-row"><span>Test coverage</span><span className="nw-audit-val">18% <em>→ 74%</em></span></div>
                <div className="nw-audit-row"><span>Deploys per week</span><span className="nw-audit-val">0.5 <em>→ 11</em></span></div>
                <p className="nw-audit-foot mb-0">Logistics client, six-month engagement</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========================== CLIENT STRIP ===================== */}
      <section className="nw-strip">
        <div className="container">
          <p className="nw-strip-label">Worked with teams at</p>
          <div className="nw-strip-logos">
            <span>MERIDIAN FREIGHT</span>
            <span>KAVERI HEALTH</span>
            <span>ORBIT RETAIL</span>
            <span>DELTA FINANCE</span>
            <span>SUNGROVE AGRI</span>
          </div>
        </div>
      </section>

      {/* ============================ SERVICES ======================= */}
      <section id="services" className="nw-section">
        <div className="container">
          <div className="nw-head">
            <p className="nw-eyebrow mb-2">Services</p>
            <h2 className="nw-h2 mb-2">Four things we do well</h2>
            <p className="nw-lead mb-0">
              We turn down work outside these. A consultancy that claims to do
              everything usually does none of it properly.
            </p>
          </div>

          <div className="row g-4 mt-2">
            {[
              { n: '01', title: 'Technical audit',  copy: 'Two weeks inside your codebase and your delivery process. You get a written report ranking every problem by cost to fix against cost of leaving it.', meta: 'From ₹2,40,000 · 2 weeks' },
              { n: '02', title: 'Legacy migration', copy: 'Moving systems off aging stacks without a big-bang rewrite. We run the old and new side by side until the old one can be switched off safely.', meta: 'From ₹12,00,000 · 3–9 months' },
              { n: '03', title: 'Integration work', copy: 'Getting your systems talking to each other, and to third parties. Payment gateways, ERPs, logistics providers, government portals.', meta: 'From ₹4,50,000 · 6–12 weeks' },
              { n: '04', title: 'Team embedding',   copy: 'Two of our engineers inside your team for a fixed term, raising the standard by working alongside your people rather than lecturing them.', meta: '₹3,20,000 per month' }
            ].map(s => (
              /* key lets React tell list items apart across re-renders */
              <div className="col-12 col-md-6 col-lg-3" key={s.n}>
                <article className="nw-card">
                  <span className="nw-card-num">{s.n}</span>
                  <h3 className="nw-card-title">{s.title}</h3>
                  <p className="nw-card-copy">{s.copy}</p>
                  <p className="nw-card-meta">{s.meta}</p>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================== WORK ========================= */}
      <section id="work" className="nw-section nw-section-alt">
        <div className="container">
          <div className="nw-head">
            <p className="nw-eyebrow mb-2">Selected work</p>
            <h2 className="nw-h2 mb-0">What we've shipped</h2>
          </div>

          <div className="row g-4 mt-2">
            {[
              { sector: 'Logistics',  title: 'Freight tracking rebuilt in place', copy: 'A 2011 monolith handling 40,000 consignments a day. We carved out the tracking service first, ran both versions in parallel for eleven weeks, then cut over with no downtime.', a: '88%',  al: 'Faster lookups', b: '0',    bl: 'Hours downtime' },
              { sector: 'Healthcare', title: 'Appointments across 34 clinics',     copy: 'Each clinic ran its own booking spreadsheet. We built one scheduling service, migrated eight years of records, and kept every clinic running through the switch.',        a: '34',   al: 'Clinics unified', b: '6 mo', bl: 'Start to rollout' },
              { sector: 'Retail',     title: 'Stock sync that stopped lying',       copy: 'Warehouse and storefront disagreed on stock levels roughly twice a day. We replaced nightly batch jobs with an event pipeline and added reconciliation staff could read.',   a: '99.4%', al: 'Stock accuracy',  b: '11k',  bl: 'Events per minute' }
            ].map(c => (
              <div className="col-12 col-lg-4" key={c.sector}>
                <article className="nw-case">
                  <p className="nw-case-sector">{c.sector}</p>
                  <h3 className="nw-case-title">{c.title}</h3>
                  <p className="nw-case-copy">{c.copy}</p>
                  <div className="nw-case-stats">
                    <div><strong>{c.a}</strong><span>{c.al}</span></div>
                    <div><strong>{c.b}</strong><span>{c.bl}</span></div>
                  </div>
                </article>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================== ENGAGEMENTS ===================== */}
      <section id="engage" className="nw-section">
        <div className="container">
          <div className="nw-head text-center">
            <p className="nw-eyebrow mb-2">Engagements</p>
            <h2 className="nw-h2 mb-2">Three ways to work with us</h2>
            <p className="nw-lead mx-auto mb-0">All rates exclude GST. Fixed-scope work is quoted, not billed hourly.</p>
          </div>

          <div className="row g-4 mt-2 justify-content-center">
            {[
              { name: 'Advisory', price: '₹80,000', per: '/month', note: 'For teams who need a second opinion', feat: ['Weekly ninety-minute session', 'Architecture and hiring review', 'Async questions answered same day', "Cancel with thirty days' notice"], featured: false },
              { name: 'Project',  price: 'Quoted',  per: '/scope',  note: 'For defined pieces of work',          feat: ['Fixed written scope and price', 'Dedicated squad of two to four', 'Fortnightly demo and invoice', 'Ninety days support included'], featured: true },
              { name: 'Embedded', price: '₹3,20,000', per: '/month', note: 'For teams scaling faster than they can hire', feat: ['Two senior engineers full time', 'Working inside your process', 'Three-month minimum term', 'Knowledge transfer throughout'], featured: false }
            ].map(p => (
              <div className="col-12 col-md-6 col-lg-4" key={p.name}>
                <div className={'nw-plan' + (p.featured ? ' nw-plan-featured' : '')}>
                  {p.featured && <span className="nw-plan-flag">Most chosen</span>}
                  <p className="nw-plan-name">{p.name}</p>
                  <p className="nw-plan-price">{p.price}<span>{p.per}</span></p>
                  <p className="nw-plan-note">{p.note}</p>
                  <ul className="nw-plan-list">
                    {p.feat.map(f => <li key={f}>{f}</li>)}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================= CONTACT ======================= */}
      <section id="contact" className="nw-section nw-section-alt">
        <div className="container">
          <div className="row g-4">

            <div className="col-12 col-lg-7">
              <div className="nw-head mb-4">
                <p className="nw-eyebrow mb-2">Get in touch</p>
                <h2 className="nw-h2 mb-2">Tell us what's broken</h2>
                <p className="nw-lead mb-0">We reply to every enquiry within one working day.</p>
              </div>

              <div className="nw-panel">
                <form onSubmit={handleSubmit} className={formClass} noValidate>
                  <div className="row g-3">

                    <div className="col-12 col-md-6">
                      <label className="nw-label" htmlFor="contact">Your name</label>
                      <input className="form-control nw-input" id="contact" name="contact" type="text"
                             value={form.contact} onChange={handleChange} placeholder="Jane Cooper" />
                      {touched && !form.contact.trim() && <p className="nw-err">Please enter your name.</p>}
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="nw-label" htmlFor="client">Company</label>
                      <input className="form-control nw-input" id="client" name="client" type="text"
                             value={form.client} onChange={handleChange} placeholder="Acme Logistics" />
                      {touched && !form.client.trim() && <p className="nw-err">Please enter your company.</p>}
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="nw-label" htmlFor="email">Work email</label>
                      <input className="form-control nw-input" id="email" name="email" type="email"
                             value={form.email} onChange={handleChange} placeholder="jane@acme.com" />
                      {touched && !form.email.includes('@') && <p className="nw-err">Enter a valid work email.</p>}
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="nw-label" htmlFor="service">What do you need?</label>
                      <select className="form-select nw-input" id="service" name="service"
                              value={form.service} onChange={handleChange}>
                        <option value="">Select a service…</option>
                        {SERVICES.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                      {touched && !form.service && <p className="nw-err">Pick one, or choose "not sure yet".</p>}
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="nw-label" htmlFor="budget">Budget range</label>
                      <select className="form-select nw-input" id="budget" name="budget"
                              value={form.budget} onChange={handleChange}>
                        <option value="">Select a range…</option>
                        {BUDGETS.map(b => <option key={b} value={b}>{b}</option>)}
                      </select>
                      {touched && !form.budget && <p className="nw-err">An approximate range is fine.</p>}
                    </div>

                    <div className="col-12 col-md-6">
                      <label className="nw-label" htmlFor="teamSize">Engineering team size</label>
                      <input className="form-control nw-input" id="teamSize" name="teamSize" type="number"
                             min="1" max="500" value={form.teamSize} onChange={handleChange} placeholder="12" />
                    </div>

                    <div className="col-12">
                      <label className="nw-label" htmlFor="brief">What's the problem?</label>
                      <textarea className="form-control nw-input" id="brief" name="brief" rows="4"
                                value={form.brief} onChange={handleChange}
                                placeholder="e.g. our nightly batch job takes six hours and fails twice a week" />
                      {touched && !form.brief.trim() && <p className="nw-err">A sentence or two is enough to start.</p>}
                    </div>

                    <div className="col-12 d-flex flex-wrap gap-3 align-items-center mt-2">
                      <button className="btn nw-btn nw-btn-primary" type="submit" disabled={status === 'sending'}>
                        {status === 'sending' ? 'Sending…' : 'Send enquiry'}
                      </button>

                      {status === 'sent' && (
                        <p className="mb-0 nw-success">Enquiry received. We'll reply within one working day.</p>
                      )}
                      {status === 'error' && (
                        <p className="mb-0 nw-err">
                          Couldn't send: {errorMsg}. Is the API server running?
                        </p>
                      )}
                    </div>

                  </div>
                </form>
              </div>
            </div>

            <div className="col-12 col-lg-5">
              <div className="nw-panel nw-panel-quiet mt-lg-5">
                <h3 className="nw-side-title">Straight answers</h3>

                <div className="nw-qa">
                  <p className="nw-q">What's your minimum engagement?</p>
                  <p className="nw-a">Two weeks for an audit. We won't take on anything smaller — there isn't enough time to be useful.</p>
                </div>
                <div className="nw-qa">
                  <p className="nw-q">Do you work remotely?</p>
                  <p className="nw-a">Yes, with one week on site at the start of any project longer than two months.</p>
                </div>
                <div className="nw-qa">
                  <p className="nw-q">Who owns the code?</p>
                  <p className="nw-a">You do, from the first commit. It lives in your repository, not ours.</p>
                </div>

                <div className="nw-contact-block">
                  <div className="nw-line"><span>Email</span><span>hello@northwind.dev</span></div>
                  <div className="nw-line"><span>Phone</span><span>98765 43210</span></div>
                  <div className="nw-line"><span>Office</span><span>Mon–Fri, 9:30 am — 6:30 pm</span></div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

    </main>
  );
}
