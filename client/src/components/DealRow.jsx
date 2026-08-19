import StagePill from './StagePill.jsx';
import { rupees, formatDate } from '../constants.js';

/* ====================================================================
   DealRow — one enquiry in the list.
   Written once, used for every record. Change the row layout here and
   every row updates — that's the point of splitting it out.
   ==================================================================== */
export default function DealRow({ deal, onEdit, onDelete, isEditing, busy }) {
  return (
    <div className={'nw-deal' + (isEditing ? ' is-editing' : '')}>
      <div className="row g-2 align-items-center">

        <div className="col-12 col-md-4">
          <p className="nw-deal-id mb-1">{deal.id}</p>
          <p className="nw-deal-client mb-0">{deal.client}</p>
          <p className="nw-deal-meta mb-0">{deal.contact} · {deal.service}</p>
        </div>

        <div className="col-6 col-md-2">
          <StagePill stage={deal.stage} />
          {/* isStale is derived, not stored — see constants.js */}
          {deal.isStale && <p className="nw-stale mb-0 mt-1">{deal.age}d no contact</p>}
        </div>

        <div className="col-6 col-md-3">
          <span className="nw-deal-value">{rupees(deal.value)}</span>
          <span className="nw-deal-meta d-block">
            {deal.owner} · {formatDate(deal.received)}
          </span>
        </div>

        <div className="col-12 col-md-3 d-flex gap-2 justify-content-md-end">
          {/* The arrow function matters: onClick={onEdit(deal)} would
              call it during render instead of on click. */}
          <button className="btn nw-btn nw-btn-sm nw-btn-ghost"
                  onClick={() => onEdit(deal)} disabled={busy}>Edit</button>
          <button className="btn nw-btn nw-btn-sm nw-btn-danger"
                  onClick={() => onDelete(deal.id)} disabled={busy}>Delete</button>
        </div>

      </div>
    </div>
  );
}
