import { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

export default function Reports() {
  const [activities, setActivities] = useState([]);
  const [summary, setSummary] = useState(null);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reportMode, setReportMode] = useState("range");
  const [isClient, setIsClient] = useState(false); // Para evitar hidratación
  const reportRef = useRef(null);

  // Marcar cuando el componente está montado en el cliente
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Establecer fechas por defecto solo en el cliente
  useEffect(() => {
    if (isClient) {
      const endDate = new Date();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - 30);

      setStart(startDate.toISOString().split("T")[0]);
      setEnd(endDate.toISOString().split("T")[0]);
    }
  }, [isClient]);

  const fetchReports = async () => {
    if (!isClient) return; // Solo ejecutar en cliente

    setLoading(true);
    setError(null);

    try {
      let activitiesRes, summaryRes;

      if (reportMode === "today") {
        activitiesRes = await fetch("http://localhost:5000/reports/today");
        const todayData = await activitiesRes.json();
        setActivities(todayData.activities || []);
        setSummary(todayData.summary || null);
        return;
      }

      const queryParams = new URLSearchParams();

      if (start) queryParams.append("start", start);
      if (end) queryParams.append("end", end);
      if (filterType && filterType !== "all")
        queryParams.append("type", filterType);

      activitiesRes = await fetch(
        `http://localhost:5000/reports/activities?${queryParams}`
      );
      const activitiesData = await activitiesRes.json();
      setActivities(activitiesData);

      const summaryParams = new URLSearchParams();
      if (start) summaryParams.append("start", start);
      if (end) summaryParams.append("end", end);

      summaryRes = await fetch(
        `http://localhost:5000/reports/summary?${summaryParams}`
      );
      const summaryData = await summaryRes.json();
      setSummary(summaryData);
    } catch (error) {
      console.error("Error fetching reports:", error);
      setError("Error al obtener los reportes");
      setActivities([]);
      setSummary(null);
    } finally {
      setLoading(false);
    }
  };

  // Fetch automático cuando cambian los parámetros
  useEffect(() => {
    if (isClient && (start || end || reportMode)) {
      fetchReports();
    }
  }, [start, end, filterType, reportMode, isClient]);

  // Filtrar actividades por búsqueda
  const filteredActivities = useMemo(() => {
    if (!searchTerm) return activities;
    return activities.filter(
      (activity) =>
        activity.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (activity.name &&
          activity.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (activity.email &&
          activity.email.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [activities, searchTerm]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("es-ES", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString("es-ES");
  };

  const formatDateRange = () => {
    if (!isClient) return "Cargando..."; // Evitar hidratación

    if (reportMode === "today") {
      return "Hoy";
    }

    if (start && end) {
      return `${new Date(start).toLocaleDateString("es-ES")} - ${new Date(
        end
      ).toLocaleDateString("es-ES")}`;
    } else if (start && !end) {
      return `${new Date(start).toLocaleDateString("es-ES")} - Hoy`;
    } else if (!start && end) {
      return `Hasta ${new Date(end).toLocaleDateString("es-ES")}`;
    }
    return "Últimos 30 días";
  };

  const getActivityIcon = (type) => {
    switch (type) {
      case "seller":
        return "👥";
      case "product":
        return "📦";
      case "sale":
        return "💰";
      default:
        return "📝";
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case "seller":
        return "bg-blue-900/50 text-blue-300 border-blue-700";
      case "product":
        return "bg-green-900/50 text-green-300 border-green-700";
      case "sale":
        return "bg-purple-900/50 text-purple-300 border-purple-700";
      default:
        return "bg-slate-700 text-slate-300 border-slate-600";
    }
  };

  const handleQuickDate = (mode) => {
    setReportMode(mode);
    const today = new Date();

    switch (mode) {
      case "today":
        setStart(today.toISOString().split("T")[0]);
        setEnd(today.toISOString().split("T")[0]);
        break;
      case "week":
        const weekAgo = new Date(today);
        weekAgo.setDate(weekAgo.getDate() - 7);
        setStart(weekAgo.toISOString().split("T")[0]);
        setEnd(today.toISOString().split("T")[0]);
        break;
      case "month":
        const monthAgo = new Date(today);
        monthAgo.setMonth(monthAgo.getMonth() - 1);
        setStart(monthAgo.toISOString().split("T")[0]);
        setEnd(today.toISOString().split("T")[0]);
        break;
      default:
        setStart("");
        setEnd("");
    }
  };

  // Función para exportar a PDF
  const exportToPDF = async () => {
    if (!reportRef.current) {
      setError("No se puede generar el PDF");
      return;
    }

    try {
      setLoading(true);

      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#0f172a",
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.setFontSize(20);
      pdf.setTextColor(255, 255, 255);
      pdf.text("Reporte de Actividades", 105, 15, null, null, "center");

      pdf.setFontSize(12);
      pdf.setTextColor(200, 200, 200);
      pdf.text(`Período: ${formatDateRange()}`, 105, 25, null, null, "center");
      pdf.text(
        `Fecha de generación: ${new Date().toLocaleDateString("es-ES")}`,
        105,
        32,
        null,
        null,
        "center"
      );

      pdf.addImage(imgData, "PNG", 0, 40, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      const fileName = `reporte_${new Date().toISOString().split("T")[0]}.pdf`;
      pdf.save(fileName);

      setLoading(false);
    } catch (error) {
      console.error("Error exporting to PDF:", error);
      setError("Error al generar el PDF");
      setLoading(false);
    }
  };

  // Función para exportar datos en CSV
  const exportToCSV = () => {
    if (filteredActivities.length === 0) {
      setError("No hay datos para exportar");
      return;
    }

    try {
      const headers = ["Tipo", "Descripción", "Fecha", "Detalles"];
      const csvContent = [
        headers.join(","),
        ...filteredActivities.map((activity) => {
          const details =
            activity.type === "product"
              ? `Precio: ${activity.price}, Vendedor: ${activity.seller}`
              : activity.type === "sale"
              ? `Total: ${activity.total}, Productos: ${activity.itemsCount}`
              : `Email: ${activity.email || "N/A"}`;

          return [
            activity.type,
            `"${activity.description}"`,
            `"${new Date(activity.createdAt).toLocaleString("es-ES")}"`,
            `"${details}"`,
          ].join(",");
        }),
      ].join("\n");

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute(
        "download",
        `reporte_${new Date().toISOString().split("T")[0]}.csv`
      );
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Error exporting to CSV:", error);
      setError("Error al generar el CSV");
    }
  };

  // No renderizar nada hasta que el cliente esté listo
  if (!isClient) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-slate-300">Cargando reportes...</div>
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
              Reportes y Actividades
            </h1>
            <p className="text-slate-400 mt-2">
              Análisis detallado de todas las actividades del sistema
            </p>
          </div>

          <div className="card-body">
            {/* Controles rápidos */}
            <div className="flex flex-wrap gap-2 mb-6">
              <button
                onClick={() => handleQuickDate("today")}
                className={`px-4 py-2 rounded-lg font-medium transition duration-200 ${
                  reportMode === "today"
                    ? "bg-blue-600 text-white"
                    : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                }`}>
                Hoy
              </button>
              <button
                onClick={() => handleQuickDate("week")}
                className={`px-4 py-2 rounded-lg font-medium transition duration-200 ${
                  reportMode === "week"
                    ? "bg-blue-600 text-white"
                    : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                }`}>
                Última semana
              </button>
              <button
                onClick={() => handleQuickDate("month")}
                className={`px-4 py-2 rounded-lg font-medium transition duration-200 ${
                  reportMode === "month"
                    ? "bg-blue-600 text-white"
                    : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                }`}>
                Último mes
              </button>
              <button
                onClick={() => setReportMode("range")}
                className={`px-4 py-2 rounded-lg font-medium transition duration-200 ${
                  reportMode === "range"
                    ? "bg-blue-600 text-white"
                    : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                }`}>
                Personalizado
              </button>
            </div>

            {/* Filtros */}
            <div className="card mb-8">
              <div className="card-header">
                <h2 className="text-xl font-semibold text-white">
                  Filtros de Reporte
                </h2>
                <p className="text-slate-400 text-sm mt-1">
                  Período: {formatDateRange()}
                </p>
              </div>
              <div className="card-body">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                  {reportMode === "range" && (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                          Fecha Inicio
                        </label>
                        <input
                          type="date"
                          value={start}
                          onChange={(e) => setStart(e.target.value)}
                          className="input-field"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                          Fecha Fin
                        </label>
                        <input
                          type="date"
                          value={end}
                          onChange={(e) => setEnd(e.target.value)}
                          className="input-field"
                        />
                      </div>
                    </>
                  )}
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Tipo
                    </label>
                    <select
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value)}
                      className="input-field">
                      <option value="all">Todos</option>
                      <option value="sellers">Vendedores</option>
                      <option value="products">Productos</option>
                      <option value="sales">Ventas</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-2">
                      Buscar
                    </label>
                    <input
                      type="text"
                      placeholder="Buscar actividades..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={fetchReports}
                      disabled={loading}
                      className="btn-purple flex-1">
                      {loading ? "Buscando..." : "Actualizar"}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Botones de exportación */}
            {(filteredActivities.length > 0 || summary) && (
              <div className="flex flex-wrap gap-3 mb-6">
                <button
                  onClick={exportToPDF}
                  disabled={loading}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition duration-300 shadow-lg hover:shadow-xl bg-red-600 hover:bg-red-700 text-white hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                  </svg>
                  Exportar PDF
                </button>
                <button
                  onClick={exportToCSV}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition duration-300 shadow-lg hover:shadow-xl bg-green-600 hover:bg-green-700 text-white hover:-translate-y-0.5">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                  </svg>
                  Exportar CSV
                </button>
              </div>
            )}

            {/* Contenedor del reporte para PDF */}
            <div ref={reportRef} className="print-container">
              {/* Resumen estadístico */}
              {summary && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                  <div className="card text-center hover:scale-105 transition duration-300 bg-slate-800">
                    <div className="card-body">
                      <div className="text-4xl font-bold text-blue-400 mb-2">
                        {summary.sellers || 0}
                      </div>
                      <div className="text-slate-300 font-medium">
                        Vendedores
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        Nuevos registros
                      </div>
                    </div>
                  </div>
                  <div className="card text-center hover:scale-105 transition duration-300 bg-slate-800">
                    <div className="card-body">
                      <div className="text-4xl font-bold text-green-400 mb-2">
                        {summary.products || 0}
                      </div>
                      <div className="text-slate-300 font-medium">
                        Productos
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        Nuevos productos
                      </div>
                    </div>
                  </div>
                  <div className="card text-center hover:scale-105 transition duration-300 bg-slate-800">
                    <div className="card-body">
                      <div className="text-4xl font-bold text-purple-400 mb-2">
                        {summary.sales || 0}
                      </div>
                      <div className="text-slate-300 font-medium">Ventas</div>
                      <div className="text-xs text-slate-500 mt-1">
                        Transacciones
                      </div>
                    </div>
                  </div>
                  <div className="card text-center hover:scale-105 transition duration-300 bg-slate-800">
                    <div className="card-body">
                      <div className="text-4xl font-bold text-yellow-400 mb-2">
                        {formatCurrency(summary.revenue || 0)}
                      </div>
                      <div className="text-slate-300 font-medium">Ingresos</div>
                      <div className="text-xs text-slate-500 mt-1">
                        Total generado
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Lista de actividades */}
              <div className="card">
                <div className="card-header bg-slate-800">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-semibold text-white">
                        Actividades Recientes
                      </h2>
                      <p className="text-slate-400 text-sm">
                        Total: {filteredActivities.length} actividad
                        {filteredActivities.length !== 1 ? "es" : ""}
                        {reportMode === "today" && " (Hoy)"}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Período: {formatDateRange()} | Generado:{" "}
                        {new Date().toLocaleString("es-ES")}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="card-body bg-slate-800">
                  {filteredActivities.length > 0 ? (
                    <div className="space-y-4">
                      {filteredActivities.map((activity) => (
                        <div
                          key={`${activity.type}-${activity.id}`}
                          className="border border-slate-700 rounded-lg p-4 bg-slate-700/50">
                          <div className="flex items-start gap-4">
                            <div
                              className={`text-2xl p-3 rounded-xl border ${getActivityColor(
                                activity.type
                              )}`}>
                              {getActivityIcon(activity.type)}
                            </div>
                            <div className="flex-1">
                              <div className="flex justify-between items-start">
                                <div>
                                  <h3 className="font-semibold text-white text-lg">
                                    {activity.description}
                                  </h3>
                                  {activity.type === "product" && (
                                    <p className="text-sm text-slate-300 mt-1">
                                      Precio:{" "}
                                      <span className="text-green-400 font-medium">
                                        {formatCurrency(activity.price)}
                                      </span>{" "}
                                      | Vendedor:{" "}
                                      <span className="text-blue-400">
                                        {activity.seller}
                                      </span>
                                    </p>
                                  )}
                                  {activity.type === "sale" && (
                                    <p className="text-sm text-slate-300 mt-1">
                                      <span className="text-purple-400">
                                        {activity.itemsCount} productos
                                      </span>{" "}
                                      | Total:{" "}
                                      <span className="text-yellow-400 font-bold">
                                        {formatCurrency(activity.total)}
                                      </span>
                                    </p>
                                  )}
                                </div>
                                <span
                                  className={`px-3 py-1 rounded-full text-xs font-medium ${getActivityColor(
                                    activity.type
                                  )}`}>
                                  {activity.type === "seller" && "Vendedor"}
                                  {activity.type === "product" && "Producto"}
                                  {activity.type === "sale" && "Venta"}
                                </span>
                              </div>
                              <p className="text-xs text-slate-400 mt-3">
                                {formatDate(activity.createdAt)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <div className="text-slate-600 mb-4">
                        <svg
                          className="w-16 h-16 mx-auto"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                        </svg>
                      </div>
                      <h3 className="text-lg font-medium text-slate-300 mb-2">
                        {searchTerm
                          ? "No se encontraron resultados"
                          : `No hay actividades registradas ${
                              reportMode === "today" ? "hoy" : "en este período"
                            }`}
                      </h3>
                      <p className="text-slate-500">
                        {searchTerm
                          ? "Intenta con otros términos de búsqueda"
                          : reportMode === "today"
                          ? "No se han realizado actividades hoy"
                          : "No se encontraron actividades para el período seleccionado"}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .print-container {
          background-color: #0f172a !important;
          color: white !important;
        }

        @media print {
          body {
            background-color: #0f172a !important;
            color: white !important;
          }

          .print-container {
            background-color: #0f172a !important;
            color: white !important;
            box-shadow: none !important;
          }

          .card {
            background-color: #1e293b !important;
            border: 1px solid #334155 !important;
            box-shadow: none !important;
          }

          .btn-back,
          .flex.gap-2,
          .flex.flex-wrap.gap-3 {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
