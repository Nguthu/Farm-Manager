function ClientTable({
  clients,
  onAddClick,
  onEdit,
  onDelete,
  onPay,
  searchTerm,
  onSearchChange,
}) {
  return (
    <div id="clients" className="card border-0 shadow-sm table-card">
      <div className="card-body p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
          <div>
            <h5 className="fw-bold">Client Records</h5>

            <small className="text-muted">Manage client information</small>
          </div>

          <button className="btn btn-primary" onClick={onAddClick}>
            <i className="bi bi-plus-circle me-1"></i>
            Add Client
          </button>
        </div>

        {/* SEARCH FORM */}
        <form
          className="row mb-3"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            onSearchChange(searchTerm.trim());
          }}
        >
          <div className="col-md-6">
            <label htmlFor="client-search" className="visually-hidden">
              Search clients
            </label>
            <div className="input-group">
              <input
                id="client-search"
                type="search"
                className="form-control"
                placeholder="Search by name, email, phone, or client ID..."
                value={searchTerm}
                onChange={(event) => onSearchChange(event.target.value)}
              />
              <button type="submit" className="btn btn-primary">
                <i className="bi bi-search me-1"></i>
                Search
              </button>
            </div>
          </div>
        </form>

        {/* CLIENT TABLE */}
        <div className="table-responsive">
          <table className="table table-striped table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Client ID</th>
                <th>Full Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Address</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {clients.length > 0 ? (
                clients.map((client) => (
                  <tr key={client.client_id}>
                    <td>{client.client_id}</td>

                    <td>{client.name}</td>

                    <td>{client.email}</td>

                    <td>{client.phone_number}</td>

                    <td>{client.address}</td>

                    <td>
                      <span className="badge bg-success">Active</span>
                    </td>

                    <td>
                      <button
                        className="btn btn-sm btn-outline-primary me-1"
                        onClick={() => onEdit(client)}
                      >
                        <i className="bi bi-pencil"></i>
                      </button>

                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => onDelete(client.client_id)}
                      >
                        <i className="bi bi-trash"></i>
                      </button>

                      <button
                        className="btn btn-sm btn-success ms-1"
                        onClick={() => onPay(client)}
                        title={
                          client.phone_number
                            ? "Initiate M-Pesa payment"
                            : "Client has no phone number"
                        }
                        aria-label={`Pay ${client.name}`}
                        disabled={!client.phone_number}
                      >
                        <i className="bi bi-phone me-1"></i>
                        Pay
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center py-4 text-muted">
                    No clients found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default ClientTable;
