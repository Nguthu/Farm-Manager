function ClientTable({
  clients,
  onAddClick,
  onEdit,
  onDelete,
  searchTerm,
  onSearchChange,
}) {
  return (
    <div className="card table-card">
      <div className="card-body">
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

        {/* SEARCH INPUT */}
        <div className="row mb-3">
          <div className="col-md-4">
            <input
              type="text"
              className="form-control"
              placeholder="Search client..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
        </div>

        {/* CLIENT TABLE */}
        <div className="table-responsive">
          <table className="table table-hover">
            <thead>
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
                  <tr key={client.id}>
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
                        onClick={() => onDelete(client.id)}
                      >
                        <i className="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center">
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
