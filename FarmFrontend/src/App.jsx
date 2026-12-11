import { useState, useEffect } from 'react'
import api from './services/api'
import ClientForm from './components/ClientForm'
import ClientTable from './components/ClientTable'

function App() {

  const [clients, setClients] = useState([])
  
  useEffect(() => {
    api.get('clients/')
      .then(response => {
        setClients(response.data)
      })
      .catch(error => {
        console.error('Error fetching clients:', error)
      });
  }, [])

  const [showForm, setShowForm] = useState(false);

  const [editingClient, setEditingClient] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');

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



  const handleSaveClient = async (clientData) => {
    try {
      if (editingClient) {
        // UPDATE EXISTING CLIENT
        const response = await api.put(
          `clients/${editingClient.id}/`,
          clientData,
        );

        // Update React state
        setClients((previousClients) =>
          previousClients.map((client) =>
            client.id === editingClient.id ? response.data : client,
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
          previousClients.filter((client) => client.id !== clientId),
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
    const search = searchTerm.toLowerCase();

    return (
      client.name.toLowerCase().includes(search) ||
      client.email.toLowerCase().includes(search) ||
      client.contact_number.toLowerCase().includes(search) ||
      client.client_id.toLowerCase().includes(search)
    );
  });

  return (
    <>

      {showForm && (
        <ClientForm
          key={editingClient ?.id || 'new-client'}initialData={editingClient}
          onSave={handleSaveClient}
          onClose={handleCloseForm}
        />
      )}
      <ClientTable
        clients={filteredClients}
        onAddClick={handleShowForm}
        onEdit={handleEditClient}
        onDelete={handleDeleteClient}
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
      />
    </>
  );
}

export default App
