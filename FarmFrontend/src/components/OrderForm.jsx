import { useState } from "react";

function OrderForm({ clients, livestock, onSave, onCancel }) {
  const [clientId, setClientId] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const selectedLivestock = livestock.filter((item) =>
    selectedIds.includes(item.livestock_id),
  );
  const total = selectedLivestock.reduce(
    (sum, item) => sum + Number(item.price),
    0,
  );

  const toggleLivestock = (livestockId) => {
    setSelectedIds((previousIds) =>
      previousIds.includes(livestockId)
        ? previousIds.filter((id) => id !== livestockId)
        : [...previousIds, livestockId],
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);

    try {
      await onSave({
        client_name: Number(clientId),
        livestock_ids: selectedIds,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="card border-0 shadow-sm mb-4" id="order-form">
      <div className="card-body p-4">
        <h5 className="fw-bold mb-3">Add New Order</h5>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="order-client" className="form-label">
              Client
            </label>
            <select
              id="order-client"
              className="form-select"
              value={clientId}
              onChange={(event) => setClientId(event.target.value)}
              required
            >
              <option value="">Select a client</option>
              {clients.map((client) => (
                <option key={client.client_id} value={client.client_id}>
                  {client.name}
                </option>
              ))}
            </select>
          </div>

          <div className="table-responsive mb-3">
            <table className="table table-striped align-middle">
              <thead className="table-light">
                <tr>
                  <th>Select</th>
                  <th>Livestock</th>
                  <th>Price</th>
                  <th>Weight</th>
                </tr>
              </thead>
              <tbody>
                {livestock.map((item) => (
                  <tr key={item.livestock_id}>
                    <td>
                      <input
                        type="checkbox"
                        className="form-check-input"
                        checked={selectedIds.includes(item.livestock_id)}
                        onChange={() => toggleLivestock(item.livestock_id)}
                        aria-label={`Select ${item.name}`}
                      />
                    </td>
                    <td>{item.name}</td>
                    <td>Ksh. {Number(item.price).toFixed(2)}</td>
                    <td>{Number(item.weight).toFixed(2)} kg</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
            <strong>Total: Ksh. {total.toFixed(2)}</strong>
            <div>
              <button
                type="button"
                className="btn btn-outline-secondary me-2"
                onClick={onCancel}
                disabled={submitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={submitting || selectedIds.length === 0}
              >
                {submitting ? "Adding..." : "Add Order"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default OrderForm;
