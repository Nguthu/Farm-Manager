function Payments() {
  return (
    <div>
        <div className="bg-primary text-white p-4 rounded" id="payments">
            <h2>Payments</h2>
            <p>Manage your payment transactions here.</p>
        </div>
        <div className="payment-table mt-4">
            <table className="table table-striped">
                <thead className="table-dark">
                    <tr>
                        <th>Payment ID</th>
                        <th>Client</th>
                        <th>Amount</th>
                        <th>Date</th>
                    </tr>
                </thead>
                <tbody className="table-light">
                    <tr>
                        <td>1</td>
                        <td>John Yegon</td>
                        <td>Ksh.100.00</td>
                        <td>2026-11-01</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
  );
}

export default Payments;