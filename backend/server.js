// Punto de entrada del servidor Express
require("dotenv").config({ quiet: true });

const express = require("express");
const cors = require("cors");
const { probarConexion } = require("./config/db");

const authRoutes = require("./routes/auth.routes");
const estadisticasRoutes = require("./routes/estadisticas.routes");
const catalogosRoutes = require("./routes/catalogos.routes");
const comunidadesRoutes = require("./routes/comunidades.routes");
const propietariosRoutes = require("./routes/propietarios.routes");
const propiedadesRoutes = require("./routes/propiedades.routes");
const recibosRoutes = require("./routes/recibos.routes");
const usuariosRoutes = require("./routes/usuarios.routes");

const app = express();
const PORT = process.env.PORT || 3001;

// Sin JWT_SECRET no se pueden firmar tokens, así que el login fallaría
if (!process.env.JWT_SECRET) {
  console.error("Falta JWT_SECRET en el archivo .env");
}

// Permite peticiones desde el frontend y lee el cuerpo de las peticiones en JSON
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json());

// Ruta de prueba para comprobar que la API responde
app.get("/api/health", (req, res) => {
  res
    .status(200)
    .json({ success: true, data: null, message: "API funcionando" });
});

// Rutas de la API
app.use("/api/auth", authRoutes);
app.use("/api/estadisticas", estadisticasRoutes);
app.use("/api/catalogos", catalogosRoutes);
app.use("/api/comunidades", comunidadesRoutes);
app.use("/api/propietarios", propietariosRoutes);
app.use("/api/propiedades", propiedadesRoutes);
app.use("/api/recibos", recibosRoutes);
app.use("/api/usuarios", usuariosRoutes);

// Cualquier ruta que no exista responde 404
app.use((req, res) => {
  res
    .status(404)
    .json({ success: false, data: null, message: "Ruta no encontrada" });
});

// Manejador final de errores
app.use((error, req, res, next) => {
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      data: null,
      message: "El cuerpo de la petición no es un JSON válido",
    });
  }
  console.error(error);
  res
    .status(500)
    .json({ success: false, data: null, message: "Error del servidor" });
});

app.listen(PORT, async () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
  await probarConexion();
});
