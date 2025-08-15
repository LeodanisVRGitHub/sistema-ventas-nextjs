import { useEffect, useState, useMemo } from "react";
import Link from "next/link";

export default function Sellers() {
  const [sellers, setSellers] = useState([]);
  const [formData, setFormData] = useState({ name: "", email: "" });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchSellers();
  }, []);

  const fetchSellers = async () => {
    try {
      setError(null);
      const res = await fetch("http://localhost:5000/sellers");

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();

      if (Array.isArray(data)) {
        setSellers(data);
      } else {
        setSellers([]);
      }

      setLoading(false);
    } catch (error) {
      console.error("Error fetching sellers:", error);
      setError("Error al cargar los vendedores");
      setSellers([]);
      setLoading(false);
    }
  };

  // Filtrar vendedores por búsqueda
  const filteredSellers = useMemo(() => {
    if (!searchTerm) return sellers;
    return sellers.filter(
      (seller) =>
        seller.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        seller.email.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [sellers, searchTerm]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError(null);
      const url = editingId
        ? `http://localhost:5000/sellers/${editingId}`
        : "http://localhost:5000/sellers";

      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setFormData({ name: "", email: "" });
        setEditingId(null);
        fetchSellers();
      } else {
        const errorData = await res.json();
        throw new Error(errorData.error || "Error en la operación");
      }
    } catch (error) {
      console.error("Error saving seller:", error);
      setError(error.message || "Error al guardar el vendedor");
    }
  };

  const handleEdit = (seller) => {
    setFormData({ name: seller.name, email: seller.email });
    setEditingId(seller.id);
  };

  const handleDelete = async (id) => {
    if (!confirm("¿Estás seguro de que quieres eliminar este vendedor?")) {
      return;
    }

    try {
      const res = await fetch(`http://localhost:5000/sellers/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        fetchSellers();
      } else {
        const errorData = await res.json();
        setError(errorData.error || "Error al eliminar el vendedor");
      }
    } catch (error) {
      setError("Error al eliminar el vendedor");
    }
  };

  const cancelEdit = () => {
    setFormData({ name: "", email: "" });
    setEditingId(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="text-2xl text-slate-300">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 py-8">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <Link
            href="/"
            className="text-blue-400 hover:text-blue-300 flex items-center transition duration-200">
            ← Volver al inicio
          </Link>
        </div>

        <div className="card fade-in">
          <div className="card-header">
            <h1 className="text-3xl font-bold text-white">
              Gestión de Vendedores
            </h1>
            <p className="text-slate-400 mt-2">
              Administra todos los vendedores del sistema
            </p>
          </div>

          <div className="card-body">
            {error && (
              <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg mb-6">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Formulario */}
              <div className="card">
                <div className="card-header">
                  <h2 className="text-xl font-semibold text-white">
                    {editingId ? "Editar Vendedor" : "Agregar Nuevo Vendedor"}
                  </h2>
                </div>
                <div className="card-body">
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Nombre
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        className="input-field"
                        placeholder="Nombre del vendedor"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Email
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        className="input-field"
                        placeholder="email@ejemplo.com"
                        required
                      />
                    </div>
                    <div className="flex gap-3">
                      <button type="submit" className="btn-primary flex-1">
                        {editingId ? "Actualizar" : "Agregar"}
                      </button>
                      {editingId && (
                        <button
                          type="button"
                          onClick={cancelEdit}
                          className="btn-secondary">
                          Cancelar
                        </button>
                      )}
                    </div>
                  </form>
                </div>
              </div>

              {/* Lista de vendedores con buscador */}
              <div className="card">
                <div className="card-header">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-semibold text-white">
                        Vendedores Registrados
                      </h2>
                      <p className="text-slate-400 text-sm">
                        Total: {filteredSellers.length} vendedor
                        {filteredSellers.length !== 1 ? "es" : ""}
                      </p>
                    </div>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Buscar vendedores..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="input-field text-center pl-10 w-64"
                      />
                      <svg
                        className="absolute left-3 top-3.5 h-5 w-5 text-slate-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                      </svg>
                    </div>
                  </div>
                </div>
                <div className="card-body">
                  {filteredSellers.length === 0 ? (
                    <div className="text-center py-12">
                      <svg
                        className="w-16 h-16 mx-auto text-slate-600 mb-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
                      </svg>
                      <h3 className="text-lg font-medium text-slate-300 mb-2">
                        {searchTerm
                          ? "No se encontraron resultados"
                          : "No hay vendedores registrados"}
                      </h3>
                      <p className="text-slate-500">
                        {searchTerm
                          ? "Intenta con otros términos de búsqueda"
                          : "Agrega tu primer vendedor"}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {filteredSellers.map((seller) => (
                        <div
                          key={seller.id}
                          className="border border-slate-700 rounded-lg p-4 hover:bg-slate-700 transition duration-200">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h3 className="font-semibold text-white">
                                {seller.name}
                              </h3>
                              <p className="text-slate-400 text-sm">
                                {seller.email}
                              </p>
                              <div className="flex items-center gap-2 mt-2">
                                <span className="badge badge-primary">
                                  {seller.products?.length || 0} productos
                                </span>
                                <span className="text-xs text-slate-500">
                                  Creado:{" "}
                                  {new Date(
                                    seller.createdAt
                                  ).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                            <div className="flex gap-2 ml-4">
                              <button
                                onClick={() => handleEdit(seller)}
                                className="text-blue-400 hover:text-blue-300 p-2 rounded hover:bg-slate-600 transition duration-200"
                                title="Editar">
                                <svg
                                  className="w-5 h-5"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24">
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                                </svg>
                              </button>
                              <button
                                onClick={() => handleDelete(seller.id)}
                                className="text-red-400 hover:text-red-300 p-2 rounded hover:bg-slate-600 transition duration-200"
                                title="Eliminar">
                                <svg
                                  className="w-5 h-5"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24">
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                                </svg>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
