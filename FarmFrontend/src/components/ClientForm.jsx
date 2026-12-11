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
    <div className="card shadow-sm mb-4">
      <div className="card-body">
        <h5 className="fw-bold mb-4">
          {initialData ? "Edit Client" : "Register New Client"}
        </h5>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Name</label>
            <input
              type="text"
              name="name"
              className="form-control"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              name="email"
              className="form-control"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Phone Number</label>
            <input
              type="tel"
              name="phone_number"
              className="form-control"
              value={formData.phone_number}
              onChange={handleChange}
              required
            />
          </div>


          <div className="mb-3">
            <label className="form-label">Address</label>
            <textarea
              name="address"
              className="form-control"
              value={formData.address}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary">
            {initialData ? "Update Client" : "Save Client"}
          </button>

          <button
            type="button"
            className="btn btn-secondary ms-2"
            onClick={onCancel}
          >
            Cancel
          </button>
        </form>
      </div>
    </div>
  );
}

export default ClientForm;
