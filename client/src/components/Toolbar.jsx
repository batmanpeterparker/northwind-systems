import { STAGES, SERVICES } from '../constants.js';

/* ====================================================================
   Toolbar — the SEARCH, FILTER and SORT controls.
   This component holds no data of its own. It receives the current
   values and the functions to change them, from Dashboard.

   That pattern is called "lifting state up": the parent owns the
   state, children display it and report changes upward. Dashboard
   needs `search` in order to filter the list, so Dashboard owns it.
   ==================================================================== */
export default function Toolbar({
  search, setSearch,
  stageFilter, setStageFilter,
  serviceFilter, setServiceFilter,
  sortBy, setSortBy
}) {
  return (
    <div className="row g-3 mb-3">

      {/* SEARCH */}
      <div className="col-12 col-lg-4">
        <label className="nw-label" htmlFor="search">Search</label>
        <input className="form-control nw-input" id="search" type="search"
               value={search}
               onChange={e => setSearch(e.target.value)}
               placeholder="Company, contact or ID…" />
      </div>

      {/* FILTER 1 — stage */}
      <div className="col-6 col-lg-2">
        <label className="nw-label" htmlFor="stageFilter">Stage</label>
        <select className="form-select nw-input" id="stageFilter"
                value={stageFilter}
                onChange={e => setStageFilter(e.target.value)}>
          <option value="All">All stages</option>
          {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* FILTER 2 — service. Two independent filters that combine
          shows the concept properly rather than ticking a box. */}
      <div className="col-6 col-lg-3">
        <label className="nw-label" htmlFor="serviceFilter">Service</label>
        <select className="form-select nw-input" id="serviceFilter"
                value={serviceFilter}
                onChange={e => setServiceFilter(e.target.value)}>
          <option value="All">All services</option>
          {SERVICES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* SORT */}
      <div className="col-12 col-lg-3">
        <label className="nw-label" htmlFor="sortBy">Sort by</label>
        <select className="form-select nw-input" id="sortBy"
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}>
          <option value="valueHigh">Value, highest first</option>
          <option value="valueLow">Value, lowest first</option>
          <option value="newest">Received, newest first</option>
          <option value="oldest">Received, oldest first</option>
          <option value="client">Company, A–Z</option>
        </select>
      </div>

    </div>
  );
}
