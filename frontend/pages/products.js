import { useEffect, useState, useMemo } from "react";
import Link from "next/link";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    sellerId: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchProducts();
    fetchSellers();
  }, []);

  const fetchProducts = async () => {
    try {
      setError(null);
      const res = await fetch("http://localhost:5000/products");

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();

      if (Array.isArray(data)) {
        setProducts(data);
      } else {
        setProducts([]);
      }

      setLoading(false);
    } catch (error) {
      console.error("Error fetching products:", error);
      setError("Error al cargar los productos");
      setProducts([]);
      setLoading(false);
    }
  };

  const fetchSellers = async () => {
    try {
      const res = await fetch("http://localhost:5000/sellers");
      const data = await res.json();
      if (Array.isArray(data)) {
        setSellers(data);
      }
    } catch (error) {
      console.error("Error fetching sellers:", error);
    }
  };

  // Filtrar productos por búsqueda
  const filteredProducts = useMemo(() => {
    if (!searchTerm) return products;
    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.seller.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [products, searchTerm]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError(null);
      const url = editingId
        ? `http://localhost:5000/products/${editingId}`
        : "http://localhost:5000/products";

      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          price: parseFloat(formData.price),
          sellerId: parseInt(formData.sellerId),
        }),
      });

      if (res.ok) {
        setFormData({ name: "", price: "", sellerId: "" });
        setEditingId(null);
        fetchProducts();
      } else {
        const errorData = await res.json();
        throw new Error(errorData.error || "Error en la operación");
      }
    } catch (error) {
      console.error("Error saving product:", error);
      setError(error.message || "Error al guardar el producto");
    }
  };

  const handleEdit = (product) => {
    setFormData({
      name: product.name,
      price: product.price.toString(),
      sellerId: product.sellerId.toString(),
    });
    setEditingId(product.id);
  };

  const handleDelete = async (id) => {
    if (!confirm("¿Estás seguro de que quieres eliminar este producto?")) {
      return;
    }

    try {
      const res = await fetch(`http://localhost:5000/products/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        fetchProducts();
      } else {
        const errorData = await res.json();
        setError(errorData.error || "Error al eliminar el producto");
      }
    } catch (error) {
      setError("Error al eliminar el producto");
    }
  };

  const cancelEdit = () => {
    setFormData({ name: "", price: "", sellerId: "" });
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
              Gestión de Productos
            </h1>
            <p className="text-slate-400 mt-2">
              Administra todos los productos del sistema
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
                    {editingId ? "Editar Producto" : "Agregar Nuevo Producto"}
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
                        placeholder="Nombre del producto"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Precio
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.price}
                        onChange={(e) =>
                          setFormData({ ...formData, price: e.target.value })
                        }
                        className="input-field"
                        placeholder="0.00"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">
                        Vendedor
                      </label>
                      <select
                        value={formData.sellerId}
                        onChange={(e) =>
                          setFormData({ ...formData, sellerId: e.target.value })
                        }
                        className="input-field"
                        required>
                        <option value="">Seleccionar vendedor</option>
                        {sellers.map((seller) => (
                          <option key={seller.id} value={seller.id}>
                            {seller.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex gap-3">
                      <button type="submit" className="btn-success flex-1">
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

              {/* Lista de productos con buscador */}
              <div className="card">
                <div className="card-header">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-semibold text-white">
                        Productos Registrados
                      </h2>
                      <p className="text-slate-400 text-sm">
                        Total: {filteredProducts.length} producto
                        {filteredProducts.length !== 1 ? "s" : ""}
                      </p>
                    </div>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Buscar productos..."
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
                  {filteredProducts.length === 0 ? (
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
                          d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"></path>
                      </svg>
                      <h3 className="text-lg font-medium text-slate-300 mb-2">
                        {searchTerm
                          ? "No se encontraron resultados"
                          : "No hay productos registrados"}
                      </h3>
                      <p className="text-slate-500">
                        {searchTerm
                          ? "Intenta con otros términos de búsqueda"
                          : "Agrega tu primer producto"}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {filteredProducts.map((product) => (
                        <div
                          key={product.id}
                          className="border border-slate-700 rounded-lg p-4 hover:bg-slate-700 transition duration-200">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h3 className="font-semibold text-white">
                                {product.name}
                              </h3>
                              <div className="flex items-center gap-3 mt-2">
                                <span className="text-green-400 font-bold text-lg">
                                  ${product.price}
                                </span>
                                <span className="badge badge-primary">
                                  {product.seller.name}
                                </span>
                              </div>
                              <p className="text-xs text-slate-500 mt-2">
                                Creado:{" "}
                                {new Date(
                                  product.createdAt
                                ).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="flex gap-2 ml-4">
                              <button
                                onClick={() => handleEdit(product)}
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
                                onClick={() => handleDelete(product.id)}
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
