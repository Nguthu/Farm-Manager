import { useState, useEffect } from 'react'
import api from './services/api'
import ClientForm from './components/ClientForm'
import ClientTable from './components/ClientTable'
import Navbar from './components/Navbar'
import LoginForm from './components/LoginForm'
import RegisterForm from './components/RegisterForm'
import Hero from './components/Hero'
import Footer from './components/Footer'
import PaymentForm from './components/Payments'

function App() {

  const [clients, setClients] = useState([])
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUsername, setCurrentUsername] = useState('');
  const [authChecked, setAuthChecked] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  
  useEffect(() => {
    let ignore = false;

    api.get('auth/session/')
      .then(response => {
        if (!ignore) {
          setIsAuthenticated(response.data.authenticated);
          setCurrentUsername(
            response.data.authenticated ? response.data.username : '',
          );
          setAuthChecked(true);
        }
      })
      .catch(error => {
        console.error('Error checking login session:', error);
        if (!ignore) {
          setAuthChecked(true);
        }
      });

    return () => {
      ignore = true;
    };
  }, [])

  useEffect(() => {
    if (!isAuthenticated) return;

    api.get('clients/')
      .then(response => {
        setClients(response.data)
      })
      .catch(error => {
        console.error('Error fetching clients:', error)
      });
  }, [isAuthenticated])

  const [showForm, setShowForm] = useState(false);

  const [editingClient, setEditingClient] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!showForm) return;

    const formElement = document.getElementById('client-form');

    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      formElement.focus({ preventScroll: true });
    }
  }, [showForm, editingClient]);

  const handleShowForm = () => {
    setEditingClient(null);
    setShowForm(true);
  };


  const handleCloseForm = () => {
    setShowForm(false);
    setEditingClient(null);
  };


  const handleEditClient = (client) => {
    setEditingClient(client);
    setShowForm(true);
  };

  const handleLogin = async (credentials) => {
    try {
      await api.get('auth/csrf/');
      const response = await api.post('auth/login/', credentials);
      setIsAuthenticated(true);
      setCurrentUsername(response.data.username);
    } catch (error) {
      const message = error.response?.data?.error;
      throw new Error(message || 'Unable to log in. Please try again.', {
        cause: error,
      });
    }
  };

  const handleRegister = async (registration) => {
    try {
      await api.get('auth/csrf/');
      const response = await api.post('auth/register/', registration);
      setIsAuthenticated(true);
      setCurrentUsername(response.data.username);
    } catch (error) {
      const message = error.response?.data?.error;
      throw new Error(message || 'Unable to register. Please try again.', {
        cause: error,
      });
    }
  };

  const handleLogout = async () => {
    try {
      await api.post('auth/logout/');
      setIsAuthenticated(false);
      setCurrentUsername('');
      setClients([]);
      setShowForm(false);
      setEditingClient(null);
    } catch (error) {
      console.error('Error logging out:', error);
      alert('Unable to log out. Please try again.');
    }
  };

  const handlePayClient = async (client) => {
    const amountInput = window.prompt(
      `Enter payment amount for ${client.name}:`,
    );

    if (amountInput === null) return;

    const amount = Number(amountInput);

    if (!Number.isFinite(amount) || amount <= 0) {
      alert("Please enter a valid payment amount.");
      return;
    }

    try {
      const response = await api.post('make_payment/', {
        client_id: client.client_id,
        amount,
      });

      alert(response.data.detail);
    } catch (error) {
      const message = error.response?.data?.error;
      console.error("Error initiating payment:", error);
      alert(message || "Unable to initiate payment.");
    }
  };



  const handleSaveClient = async (clientData) => {
    try {
      if (editingClient) {
        const response = await api.put(
          `clients/${editingClient.client_id}/`,
          clientData,
        );
        setClients((previousClients) =>
          previousClients.map((client) =>
            client.client_id === editingClient.client_id ? response.data : client,
          ),
        );

        alert("Client updated successfully!");
      } else {
        // CREATE NEW CLIENT
        const response = await api.post("clients/", clientData);

        // Update React state
        setClients((previousClients) => [...previousClients, response.data]);

        alert("Client registered successfully!");
      }

      // Close form
      setShowForm(false);
      setEditingClient(null);
    } catch (error) {
      console.error("Error saving client:", error);

      console.error("Server response:", error.response?.data);

      alert("Unable to save client. Please check the details.");
    }
  };

  // Delete a client

  const handleDeleteClient = async (clientId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this client?",
    );

    if (confirmDelete) {
      try {
        // Send DELETE request to Django
        await api.delete(`clients/${clientId}/`);

        // Update React state after successful deletion
        setClients((previousClients) =>
          previousClients.filter((client) => client.client_id !== clientId),
        );

        alert("Client deleted successfully!");
      } catch (error) {
        console.error("Error deleting client:", error);

        console.error("Server response:", error.response?.data);

        alert("Failed to delete client.");
      }
    }
  };

  // Search and filter clients
  const filteredClients = clients.filter((client) => {
    const search = searchTerm.trim().toLowerCase();

    return (
      client.name.toLowerCase().includes(search) ||
      client.email.toLowerCase().includes(search) ||
      (client.phone_number ?? "").toLowerCase().includes(search) ||
      String(client.client_id ?? "").toLowerCase().includes(search)
    );
  });

  if (!authChecked) {
    return (
      <main className="container-fluid py-5 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Checking login...</span>
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <>
        <div id="top">
          <Navbar isAuthenticated={false} />
        </div>
        {authMode === 'login' ? (
          <LoginForm
            onLogin={handleLogin}
            onShowRegister={() => setAuthMode('register')}
          />
        ) : (
          <RegisterForm
            onRegister={handleRegister}
            onShowLogin={() => setAuthMode('login')}
          />
        )}
      </>
    );
  }

  return (
    <>
      <div id="top">
        <Navbar
          isAuthenticated={isAuthenticated}
          username={currentUsername}
          onLogout={handleLogout}
        />
      </div>
      <main className="container-fluid py-4 text-start">
        <Hero />
        {showForm && (
          <ClientForm
            key={editingClient ?.client_id || 'new-client'}initialData={editingClient}
            onSaveClient={handleSaveClient}
            onCancel={handleCloseForm}
          />
        )}
        <ClientTable
          clients={filteredClients}
          onAddClick={handleShowForm}
          onEdit={handleEditClient}
          onDelete={handleDeleteClient}
          onPay={handlePayClient}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
        />
        <PaymentForm />
      </main>
      <Footer />
    </>
  );
}

export default App
