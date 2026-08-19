import { Routes, Route, Link, useLocation } from 'react-router-dom';
import PublicSite from './pages/PublicSite.jsx';
import Dashboard from './pages/Dashboard.jsx';

/* ====================================================================
   App — the shell.
   Holds the navbar (shared by both pages) and decides which page to
   render based on the current URL.
   ==================================================================== */
export default function App() {
  // useLocation tells us the current path, so we can mark the active
  // nav link and hide the marketing links while on the dashboard.
  const { pathname } = useLocation();
  const onDashboard = pathname.startsWith('/dashboard');

  return (
    <>
      <nav className="navbar navbar-expand-lg nw-nav sticky-top">
        <div className="container">
          <Link className="navbar-brand nw-brand" to="/">
            <span className="nw-mark" aria-hidden="true"></span>
            Northwind<span>Systems</span>
          </Link>

          <button className="navbar-toggler" type="button"
                  data-bs-toggle="collapse" data-bs-target="#mainNav"
                  aria-controls="mainNav" aria-expanded="false"
                  aria-label="Toggle navigation">
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="mainNav">
            <ul className="navbar-nav ms-auto align-items-lg-center">
              {!onDashboard && (
                <>
                  <li className="nav-item"><a className="nav-link" href="#services">Services</a></li>
                  <li className="nav-item"><a className="nav-link" href="#work">Work</a></li>
                  <li className="nav-item"><a className="nav-link" href="#engage">Engagements</a></li>
                </>
              )}
              <li className="nav-item">
                <Link className="nav-link" to={onDashboard ? '/' : '/dashboard'}>
                  {onDashboard ? 'Public site' : 'Staff login'}
                </Link>
              </li>
              <li className="nav-item ms-lg-3 mt-3 mt-lg-0">
                {onDashboard
                  ? <Link className="btn nw-btn nw-btn-primary w-100" to="/">← Back to site</Link>
                  : <a className="btn nw-btn nw-btn-primary w-100" href="#contact">Book a call</a>}
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* Routes picks the FIRST matching path and renders its element */}
      <Routes>
        <Route path="/" element={<PublicSite />} />
        <Route path="/dashboard" element={<Dashboard />} />
        {/* "*" catches anything else — a typo'd URL falls back home */}
        <Route path="*" element={<PublicSite />} />
      </Routes>

      <footer className="nw-footer">
        <div className="container">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
            <Link className="nw-brand" to="/">
              <span className="nw-mark" aria-hidden="true"></span>
              Northwind<span>Systems</span>
            </Link>
            <p className="nw-footer-note mb-0">Built by Bipul · DB1008 internship</p>
          </div>
        </div>
      </footer>
    </>
  );
}
