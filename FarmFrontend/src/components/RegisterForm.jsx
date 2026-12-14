import { useState } from "react";

function RegisterForm({ onRegister, onShowLogin }) {
  const [registration, setRegistration] = useState({
    username: "",
    password1: "",
    password2: "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setRegistration((previousRegistration) => ({
      ...previousRegistration,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await onRegister(registration);
    } catch (registrationError) {
      setError(registrationError.message || "Unable to register.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="container-fluid py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-4">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-primary text-white py-3">
              <h5 className="mb-0 fw-semibold">Create a Farm Manager account</h5>
            </div>
            <div className="card-body p-4">
              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="register-username" className="form-label fw-medium">
                    Username
                  </label>
                  <input
                    id="register-username"
                    type="text"
                    name="username"
                    className="form-control"
                    value={registration.username}
                    onChange={handleChange}
                    autoComplete="username"
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="password1" className="form-label fw-medium">
                    Password
                  </label>
                  <input
                    id="password1"
                    type="password"
                    name="password1"
                    className="form-control"
                    value={registration.password1}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                  />
                </div>

                <div className="mb-4">
                  <label htmlFor="password2" className="form-label fw-medium">
                    Confirm password
                  </label>
                  <input
                    id="password2"
                    type="password"
                    name="password2"
                    className="form-control"
                    value={registration.password2}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Creating account..." : "Create account"}
                </button>
              </form>

              <p className="text-center mt-3 mb-0">
                Already have an account?{" "}
                <button
                  type="button"
                  className="btn btn-link p-0 align-baseline"
                  onClick={onShowLogin}
                >
                  Log in
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default RegisterForm;
