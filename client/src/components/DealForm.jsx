import { SERVICES, BUDGETS, STAGES, OWNERS } from '../constants.js';

/* ====================================================================
   DealForm — handles BOTH creating and editing.
   The only difference between the two is whether `editingId` is set.
   Writing two near-identical forms would be a mistake — reusing one
   is standard practice.

   NOTE ON CONTROLLED INPUTS:
   Every input has value={...} AND onChange={...}. React state is the
   single source of truth; the input only displays it. Miss the
   onChange and the field appears frozen — the classic beginner bug.
   ==================================================================== */
export default function DealForm({ form, setForm, onSubmit, onCancel, editingId, busy }) {

  // One handler for every field. e.target.name says which one changed,
  // so we don't need eight separate functions.
  function handleChange(e) {
    const { name, value } = e.target;
    // Spread the old object, then overwrite one key. Never mutate:
    // form.client = value would not trigger a re-render.
    setForm({ ...form, [name]: value });
  }

  return (
    <div className="nw-panel nw-form-panel">
      <p className="nw-eyebrow mb-2">{editingId ? 'Editing ' + editingId : 'New enquiry'}</p>
      <h2 className="h5 mb-3">{editingId ? 'Update this deal' : 'Log a phone enquiry'}</h2>

      <div className="row g-3">

        <div className="col-12">
          <label className="nw-label" htmlFor="f-client">Company</label>
          <input className="form-control nw-input" id="f-client" name="client"
                 value={form.client} onChange={handleChange} placeholder="Acme Logistics" />
        </div>

        <div className="col-12">
          <label className="nw-label" htmlFor="f-contact">Contact</label>
          <input className="form-control nw-input" id="f-contact" name="contact"
                 value={form.contact} onChange={handleChange} placeholder="Jane Cooper" />
        </div>

        <div className="col-12">
          <label className="nw-label" htmlFor="f-email">Email</label>
          <input className="form-control nw-input" id="f-email" name="email" type="email"
                 value={form.email} onChange={handleChange} placeholder="jane@acme.com" />
        </div>

        <div className="col-12">
          <label className="nw-label" htmlFor="f-service">Service</label>
          <select className="form-select nw-input" id="f-service" name="service"
                  value={form.service} onChange={handleChange}>
            {/* .map turns an array of data into an array of elements */}
            {SERVICES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="col-12">
          <label className="nw-label" htmlFor="f-budget">Budget range</label>
          <select className="form-select nw-input" id="f-budget" name="budget"
                  value={form.budget} onChange={handleChange}>
            {BUDGETS.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>

        <div className="col-6">
          <label className="nw-label" htmlFor="f-stage">Stage</label>
          <select className="form-select nw-input" id="f-stage" name="stage"
                  value={form.stage} onChange={handleChange}>
            {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="col-6">
          <label className="nw-label" htmlFor="f-owner">Owner</label>
          <select className="form-select nw-input" id="f-owner" name="owner"
                  value={form.owner} onChange={handleChange}>
            {OWNERS.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>

        <div className="col-12">
          <label className="nw-label" htmlFor="f-team">Team size</label>
          <input className="form-control nw-input" id="f-team" name="teamSize" type="number"
                 min="0" max="500" value={form.teamSize} onChange={handleChange} placeholder="12" />
        </div>

        <div className="col-12">
          <label className="nw-label" htmlFor="f-brief">Brief</label>
          <textarea className="form-control nw-input" id="f-brief" name="brief" rows="3"
                    value={form.brief} onChange={handleChange} placeholder="What's the problem?" />
        </div>

        <div className="col-12 d-flex gap-2">
          <button className="btn nw-btn nw-btn-primary flex-grow-1" onClick={onSubmit} disabled={busy}>
            {busy ? 'Saving…' : editingId ? 'Save changes' : 'Add enquiry'}
          </button>
          {/* && means: only render this when editingId is set */}
          {editingId && (
            <button className="btn nw-btn nw-btn-ghost" onClick={onCancel} disabled={busy}>Cancel</button>
          )}
        </div>

      </div>
    </div>
  );
}
