import { useState, useEffect, useMemo, useCallback } from 'react';
import DealForm from '../components/DealForm.jsx';
import Toolbar from '../components/Toolbar.jsx';
import DealRow from '../components/DealRow.jsx';
import { listEnquiries, createEnquiry, updateEnquiry, deleteEnquiry } from '../api.js';
import { STAGE_WEIGHT, rupees, enrich } from '../constants.js';

const BLANK = {
  client: '', contact: '', email: '',
  service: 'Technical audit', budget: '₹5–15 lakh',
  teamSize: '', brief: '', stage: 'New', owner: 'Unassigned'
};

/* How often to re-check the server for new enquiries, in milliseconds.
   Without this, an enquiry submitted on the public site wouldn't appear
   here until you refreshed. Polling is the simplest solution that
   works; WebSockets would be the production answer. */
const POLL_MS = 8000;

/* ====================================================================
   Dashboard — the internal pipeline tool.
   Owns ALL the state. Children display it and report changes upward.
   ==================================================================== */
export default function Dashboard() {

  /* --- STATE --------------------------------------------------------
     useState returns a pair: the current value, and a function to
     change it. Calling the setter is what triggers a re-render.     */
  const [deals, setDeals]                 = useState([]);
  const [loading, setLoading]              = useState(true);
  const [error, setError]                   = useState('');
  const [busy, setBusy]                      = useState(false);
  const [form, setForm]                       = useState(BLANK);
  const [editingId, setEditingId]              = useState(null);
  const [search, setSearch]                     = useState('');
  const [stageFilter, setStageFilter]            = useState('All');
  const [serviceFilter, setServiceFilter]         = useState('All');
  const [sortBy, setSortBy]                        = useState('valueHigh');

  /* --- LOAD FROM THE SERVER ------------------------------------------
     useCallback keeps this function identity stable between renders,
     so the useEffect below doesn't re-subscribe on every render.   */
  const load = useCallback(async (showSpinner = false) => {
    if (showSpinner) setLoading(true);
    try {
      const list = await listEnquiries();
      setDeals(list);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  /* Runs once when the component first appears on screen.
     The empty [] dependency array is what means "once, on mount". */
  useEffect(() => {
    load(true);
  }, [load]);

  /* Polling. The returned function is a cleanup — React runs it when
     the component is removed, which stops the timer. Without that
     cleanup the interval would keep firing after you navigate away. */
  useEffect(() => {
    const timer = setInterval(() => load(false), POLL_MS);
    return () => clearInterval(timer);
  }, [load]);


  /* --- DERIVED STATE -------------------------------------------------
     `value`, `age` and `isStale` are calculated from what's stored,
     every render — never saved on the record. If value were stored,
     editing a budget could leave the two disagreeing.              */
  const enriched = useMemo(() => enrich(deals), [deals]);


  /* --- CREATE --------------------------------------------------------- */
  async function addDeal() {
    if (!form.client.trim() || !form.contact.trim() || !form.email.includes('@')) {
      setError('A deal needs a company, a contact and a valid email.');
      return;
    }
    setBusy(true);
    try {
      const created = await createEnquiry(form);
      // Add the server's version to state rather than re-fetching the
      // whole list — the server assigns the id and timestamp, so we
      // use what it returns, not what we sent.
      setDeals([created, ...deals]);
      setForm(BLANK);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  /* --- UPDATE — two steps: fill the form, then save ---------------- */
  function startEdit(deal) {
    setEditingId(deal.id);
    setForm({
      client: deal.client, contact: deal.contact, email: deal.email,
      service: deal.service, budget: deal.budget,
      teamSize: String(deal.teamSize ?? ''), brief: deal.brief,
      stage: deal.stage, owner: deal.owner
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function saveEdit() {
    setBusy(true);
    try {
      const updated = await updateEnquiry(editingId, form);
      // .map visits every record: matching id gets the updated version,
      // everything else is returned unchanged. New array either way —
      // React compares by reference, so mutating wouldn't re-render.
      setDeals(deals.map(d => (d.id === editingId ? updated : d)));
      cancelEdit();
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(BLANK);
  }

  /* --- DELETE ---------------------------------------------------------- */
  async function removeDeal(id) {
    if (!window.confirm('Delete ' + id + "? This can't be undone.")) return;
    setBusy(true);
    try {
      await deleteEnquiry(id);
      // .filter keeps everything EXCEPT the matching id
      setDeals(deals.filter(d => d.id !== id));
      // Don't leave the form editing a record that no longer exists
      if (editingId === id) cancelEdit();
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }


  /* --- READ: search + filter + sort, as one derived value -------------
     There is no separate `filteredDeals` in state. The visible list is
     derived from `enriched` plus the four controls, every render. One
     source of truth, so the two can never drift apart.

     useMemo caches the result, recalculating only when something in
     the dependency array actually changes.                          */
  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();

    const filtered = enriched
      // 1. SEARCH — across three fields at once
      .filter(d => {
        if (!term) return true;
        return (
          d.client.toLowerCase().includes(term) ||
          d.contact.toLowerCase().includes(term) ||
          d.id.toLowerCase().includes(term)
        );
      })
      // 2. FILTER — stage
      .filter(d => stageFilter === 'All' || d.stage === stageFilter)
      // 3. FILTER — service
      .filter(d => serviceFilter === 'All' || d.service === serviceFilter);

    // 4. SORT — copy first. .sort() changes the array in place, and
    //    mutating state during a render causes hard-to-find bugs.
    return [...filtered].sort((a, b) => {
      if (sortBy === 'valueLow') return a.value - b.value;
      if (sortBy === 'client')   return a.client.localeCompare(b.client);
      if (sortBy === 'newest')   return b.received.localeCompare(a.received);
      if (sortBy === 'oldest')   return a.received.localeCompare(b.received);
      return b.value - a.value;                 // valueHigh, the default
    });
  }, [enriched, search, stageFilter, serviceFilter, sortBy]);


  /* --- Headline numbers, also derived --------------------------------- */
  const open       = enriched.filter(d => d.stage !== 'Won' && d.stage !== 'Lost');
  const pipeline    = open.reduce((sum, d) => sum + d.value, 0);
  const weighted     = open.reduce((sum, d) => sum + d.value * STAGE_WEIGHT[d.stage], 0);
  const wonValue      = enriched.filter(d => d.stage === 'Won').reduce((sum, d) => sum + d.value, 0);
  const staleCount     = enriched.filter(d => d.isStale).length;


  return (
    <main className="container nw-app">

      <header className="mb-4">
        <p className="nw-eyebrow mb-2">Internal · Sales</p>
        <h1 className="nw-h2 mb-1">Enquiry pipeline</h1>
        <p className="nw-deal-meta mb-0">
          Live from the API. Enquiries submitted on the public site appear
          here within {POLL_MS / 1000} seconds.
        </p>
      </header>

      {error && (
        <div className="nw-alert mb-4">
          {error}
          <button className="nw-alert-x" onClick={() => setError('')} aria-label="Dismiss">×</button>
        </div>
      )}

      {loading ? (
        <div className="nw-empty"><p className="mb-0">Loading enquiries…</p></div>
      ) : (
        <>
          {/* KPI strip */}
          <div className="row g-3 mb-4">
            <div className="col-6 col-lg-3">
              <div className="nw-kpi">
                <span className="nw-kpi-num">{open.length}</span>
                <span className="nw-kpi-label">Open deals</span>
              </div>
            </div>
            <div className="col-6 col-lg-3">
              <div className="nw-kpi">
                <span className="nw-kpi-num">{rupees(pipeline)}</span>
                <span className="nw-kpi-label">Pipeline value</span>
              </div>
            </div>
            <div className="col-6 col-lg-3">
              <div className="nw-kpi">
                <span className="nw-kpi-num">{rupees(weighted)}</span>
                <span className="nw-kpi-label">Weighted forecast</span>
              </div>
            </div>
            <div className="col-6 col-lg-3">
              <div className="nw-kpi">
                <span className="nw-kpi-num">{rupees(wonValue)}</span>
                <span className="nw-kpi-label">Won this period</span>
              </div>
            </div>
          </div>

          <div className="row g-4">

            <div className="col-12 col-lg-4">
              <DealForm
                form={form}
                setForm={setForm}
                editingId={editingId}
                busy={busy}
                onSubmit={editingId ? saveEdit : addDeal}
                onCancel={cancelEdit}
              />
            </div>

            <div className="col-12 col-lg-8">
              <Toolbar
                search={search} setSearch={setSearch}
                stageFilter={stageFilter} setStageFilter={setStageFilter}
                serviceFilter={serviceFilter} setServiceFilter={setServiceFilter}
                sortBy={sortBy} setSortBy={setSortBy}
              />

              <p className="nw-count mb-3">
                SHOWING {visible.length} OF {deals.length} ENQUIRIES
                {staleCount > 0 && ' · ' + staleCount + ' NEED FOLLOW-UP'}
              </p>

              {/* Empty state — a blank screen should say what to do next */}
              {visible.length === 0 ? (
                <div className="nw-empty">
                  <p className="mb-1" style={{ fontWeight: 600, color: 'var(--nw-ink)' }}>
                    No enquiries match those filters.
                  </p>
                  <p className="nw-deal-meta mb-0">
                    Clear the search box, or set both filters back to "All".
                  </p>
                </div>
              ) : (
                visible.map(deal => (
                  <DealRow
                    key={deal.id}            /* stable identity for React */
                    deal={deal}
                    isEditing={editingId === deal.id}
                    busy={busy}
                    onEdit={startEdit}
                    onDelete={removeDeal}
                  />
                ))
              )}
            </div>

          </div>
        </>
      )}
    </main>
  );
}
