function Orders({ orders, clients, onPay, onAddClick }) {
  const clientNames = Object.fromEntries(
    clients.map((client) => [
      client.client_id,
      client.name,
    ]),
  );
  const clientPhones = Object.fromEntries(
    clients.map((client) => [
      client.client_id,
      client.phone_number,
    ]),
  );

  const formatDate = (value) => {
    const date = new Date(value);
    return Number.isNaN(date.getTime())
      ? value
      : date.toLocaleString();
  };

  return (
    <section className="card border-0 shadow-sm mt-4" id="orders">
      <div className="card-body p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center mb-4">
          <div>
            <h5 className="fw-bold">Orders</h5>
            <small className="text-muted">
              View livestock orders and their payment totals
            </small>
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onAddClick}
          >
            <i className="bi bi-plus-circle me-1"></i>
            Add Order
          </button>
        </div>

        <div className="table-responsive">
          <table className="table table-striped table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Order ID</th>
                <th>Client</th>
                <th>Livestock</th>
                <th>Total</th>
                <th>Status</th>
                <th>Order Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.length > 0 ? (
                orders.map((order) => (
                  <tr key={order.order_id}>
                    <td>{order.order_id}</td>
                    <td>
                      {clientNames[order.client_name] ??
                        `Client ${order.client_name}`}
                    </td>
                    <td>
                      {order.livestock.length > 0
                        ? order.livestock
                            .map((item) =>
                              `${item.name} (${Number(item.weight).toFixed(2)} kg)`
                            )
                            .join(', ')
                        : 'No livestock'}
                    </td>
                    <td>Ksh. {Number(order.total_amount).toFixed(2)}</td>
                    <td>
                      <span
                        className={`badge ${
                          order.status === 'completed'
                            ? 'bg-success'
                            : order.status === 'canceled'
                              ? 'bg-danger'
                              : 'bg-warning text-dark'
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td>{formatDate(order.order_date)}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm btn-success"
                        onClick={() => onPay(order)}
                        disabled={
                          order.status !== 'pending' ||
                          !clientPhones[order.client_name]
                        }
                        title={
                          clientPhones[order.client_name]
                            ? 'Initiate M-Pesa payment for this order'
                            : 'Client has no phone number'
                        }
                        aria-label={`Pay order ${order.order_id}`}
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
                    No orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default Orders;
