import Link from "next/link";

export default function Home() {
  const features = [
    {
      title: "Gestión de Vendedores",
      description: "Administra todos los vendedores del sistema con facilidad",
      icon: "👥",
      link: "/sellers",
      color: "bg-blue-600 hover:bg-blue-700",
    },
    {
      title: "Gestión de Productos",
      description: "Controla tu inventario y productos disponibles",
      icon: "📦",
      link: "/products",
      color: "bg-green-600 hover:bg-green-700",
    },
    {
      title: "Reportes Detallados",
      description: "Genera reportes automáticos de todas las actividades",
      icon: "📊",
      link: "/reports",
      color: "bg-purple-600 hover:bg-purple-700",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16 fade-in">
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
            Sistema de{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
              Gestión
            </span>
          </h1>
          <p className="text-xl text-slate-300 mb-12 max-w-3xl mx-auto leading-relaxed">
            Una solución completa para gestionar vendedores, productos y generar
            reportes automáticos de todas las actividades del sistema
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {features.map((feature, index) => (
              <div
                key={index}
                className="card transform hover:scale-105 transition duration-300">
                <div className="card-body text-center">
                  <div className="text-5xl mb-4">{feature.icon}</div>
                  <h3 className="text-2xl font-bold text-white mb-3">
                    {feature.title}
                  </h3>
                  <p className="text-slate-400 mb-6">{feature.description}</p>
                  <Link
                    href={feature.link}
                    className={`${feature.color} text-white font-semibold py-3 px-6 rounded-lg transition duration-300 shadow-lg hover:shadow-xl inline-block`}>
                    Acceder
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-slate-700 max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-white mb-4">
              Características Principales
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
              <div className="flex items-start gap-3">
                <div className="text-green-400 text-xl">✓</div>
                <div>
                  <h4 className="font-semibold text-white">CRUD Completo</h4>
                  <p className="text-slate-400 text-sm">
                    Crear, leer, actualizar y eliminar registros
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="text-green-400 text-xl">✓</div>
                <div>
                  <h4 className="font-semibold text-white">
                    Búsqueda Inteligente
                  </h4>
                  <p className="text-slate-400 text-sm">
                    Buscadores avanzados en tiempo real
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="text-green-400 text-xl">✓</div>
                <div>
                  <h4 className="font-semibold text-white">
                    Reportes Automáticos
                  </h4>
                  <p className="text-slate-400 text-sm">
                    Generación de reportes por fechas y actividades
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="text-green-400 text-xl">✓</div>
                <div>
                  <h4 className="font-semibold text-white">Tema Oscuro</h4>
                  <p className="text-slate-400 text-sm">
                    Interfaz moderna y cómoda para largas sesiones
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
