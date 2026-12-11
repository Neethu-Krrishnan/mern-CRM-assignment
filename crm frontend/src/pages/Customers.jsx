
import { useState, useEffect } from "react";
import API from "../services/api";

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [address, setAddress] = useState("");

  // Fetch Customers
  const fetchCustomers = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await API.get("/customers", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setCustomers(response.data);
      setError("");
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Failed to load customers."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // Reset Form
  const resetForm = () => {
    setName("");
    setEmail("");
    setPhone("");
    setCompany("");
    setAddress("");
    setEditId(null);
    setShowForm(false);
    setError("");
  };

  // Add Customer
  const handleAddCustomer = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const token = localStorage.getItem("token");

      await API.post(
        "/customers",
        {
          name,
          email,
          phone,
          company,
          address,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      resetForm();
      fetchCustomers();
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Failed to add customer."
      );
    }
  };

  // Update Customer
  const handleUpdateCustomer = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const token = localStorage.getItem("token");

      await API.put(
        `/customers/${editId}`,
        {
          name,
          email,
          phone,
          company,
          address,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      resetForm();
      fetchCustomers();
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Failed to update customer."
      );
    }
  };

  const handleDeleteCustomer = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this customer?"
    );

    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("token");

      await API.delete(`/customers/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      fetchCustomers();
    } catch (error) {
      setError(
        error.response?.data?.message ||
        "Failed to delete customer."
      );
    }
  };


  // Open Edit Form
  const handleEdit = (customer) => {
    setEditId(customer._id);
    setName(customer.name);
    setEmail(customer.email);
    setPhone(customer.phone);
    setCompany(customer.company || "");
    setAddress(customer.address || "");
    setError("");
    setShowForm(true);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              Customer Management
            </h1>
            <p className="text-gray-500 mt-2">
              Manage your CRM customers
            </p>
          </div>

          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
          >
            + Add Customer
          </button>
          <button
            onClick={() => {
              localStorage.removeItem("token");
              localStorage.removeItem("user");
              window.location.href = "/login";
            }}
            className="bg-red-600 text-white px-5 py-2 rounded-lg hover:bg-red-700 ml-2"
          >
            Logout
          </button>
        </div>

        {/* Add / Edit Form */}
        {showForm && (
          <div className="bg-white p-6 rounded-xl shadow-md mb-6">
            <h2 className="text-xl font-bold mb-4">
              {editId ? "Edit Customer" : "Add New Customer"}
            </h2>

            <form
              onSubmit={
                editId
                  ? handleUpdateCustomer
                  : handleAddCustomer
              }
            >
              <input
                type="text"
                placeholder="Customer Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="border p-2 rounded w-full mb-3"
              />

              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="border p-2 rounded w-full mb-3"
              />


              <input
                type="tel"
                placeholder="Phone (10 digits)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                pattern="[0-9]{10}"
                maxLength={10}
                required
                title="Please enter a valid 10-digit phone number"
                className="border p-2 rounded w-full mb-3"
              />


              <input
                type="text"
                placeholder="Company"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="border p-2 rounded w-full mb-3"
              />

              <input
                type="text"
                placeholder="Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="border p-2 rounded w-full mb-3"
              />

              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded mr-2 hover:bg-blue-700"
              >
                {editId ? "Update Customer" : "Save Customer"}
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-500 text-white px-4 py-2 rounded"
              >
                Cancel
              </button>
            </form>
          </div>
        )}

        {/* Customer Table */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50">
              <tr>
                <th className="p-4">Name</th>
                <th className="p-4">Email</th>
                <th className="p-4">Phone</th>
                <th className="p-4">Company</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="p-6 text-center">
                    Loading customers...
                  </td>
                </tr>
              ) : error && customers.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="p-6 text-center text-red-500"
                  >
                    {error}
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="p-6 text-center text-gray-500"
                  >
                    No customers found.
                  </td>
                </tr>
              ) : (
                customers.map((customer) => (
                  <tr key={customer._id} className="border-t">
                    <td className="p-4">{customer.name}</td>
                    <td className="p-4">{customer.email}</td>
                    <td className="p-4">{customer.phone}</td>
                    <td className="p-4">
                      {customer.company || "-"}
                    </td>
                    <td className="p-4">{customer.status}</td>

                    <td className="p-4">

                      <td className="p-4">
                        <button
                          onClick={() => handleEdit(customer)}
                          className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600 mr-2"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDeleteCustomer(customer._id)}
                          className="bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
                        >
                          Delete
                        </button>
                      </td>

                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}

export default Customers;
