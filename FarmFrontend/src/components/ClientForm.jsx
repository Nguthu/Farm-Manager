import { useState } from "react";

function ClientForm({ onSaveClient, onCancel, initialData }) {
  const [formData, setFormData] = useState(() => ({
    name: initialData?.name || "",
    email: initialData?.email || "",
    phone_number: initialData?.phone_number || "",
    address: initialData?.address || "",
  }));

  // Capture input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previousData) => ({
      ...previousData,
      [name]: value,
    }));
  };

  // Submit the form
  const handleSubmit = (e) => {
    e.preventDefault();

    onSaveClient(formData);
  };

  return (
    <div
      id="client-form"
      className="card border-0 shadow-sm mb-4"
      tabIndex="-1"
    >
      <div className="card-header bg-primary text-white py-3">
        <h5 className="mb-0 fw-semibold">
          {initialData ? "Edit Client" : "Register New Client"}
        </h5>
      </div>

      <div className="card-body p-4">
        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-6">
              <label htmlFor="client-name" className="form-label fw-medium">
                Name
              </label>
              <input
                id="client-name"
                type="text"
                name="name"
                className="form-control"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-6">
              <label htmlFor="client-email" className="form-label fw-medium">
                Email Address
              </label>
              <input
                id="client-email"
                type="email"
                name="email"
                className="form-control"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-md-6">
              <label htmlFor="client-phone" className="form-label fw-medium">
                Phone Number
              </label>
              <input
                id="client-phone"
                type="tel"
                name="phone_number"
                className="form-control"
                value={formData.phone_number}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-12">
              <label htmlFor="client-address" className="form-label fw-medium">
                Address
              </label>
              <textarea
                id="client-address"
                name="address"
                className="form-control"
                rows="3"
                value={formData.address}
                onChange={handleChange}
                required
              />
            </div>

            <div className="col-12 d-flex justify-content-end gap-2 mt-4">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={onCancel}
              >
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {initialData ? "Update Client" : "Save Client"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ClientForm;
