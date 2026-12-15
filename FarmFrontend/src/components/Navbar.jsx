function Navbar({ isAuthenticated, username, onLogout }) {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm">
      <div className="container-fluid">
        <a className="navbar-brand fw-semibold" href="#top">
          Farm Manager
        </a>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#farm-navbar"
          aria-controls="farm-navbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="farm-navbar">
          {isAuthenticated && (
            <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-2">

              <li className="nav-item text-white">
                <a className="nav-link" aria-current="page" href="#clients">
                  Clients
                </a>
              </li>

              <li className="nav-item text-white">
                <a className="nav-link" href="#orders">
                  Orders
                </a>
              </li>

              <li className="nav-item text-white">
                <a className="nav-link" href="#payments">
                  Payments
                </a>
              </li>

              <li className="nav-item">
                <span className="navbar-text text-white">
                  <i className="bi bi-person-circle me-1"></i>
                  {username}
                </span>
              </li>

              <li className="nav-item">
                <button
                  type="button"
                  className="btn btn-outline-light ms-lg-2"
                  onClick={onLogout}
                >
                  <i className="bi bi-box-arrow-right me-1"></i>
                  Log out
                </button>
              </li>
            </ul>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;