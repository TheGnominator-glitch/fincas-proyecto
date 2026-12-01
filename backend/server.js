// Punto de entrada del servidor Express
require("dotenv").config({ quiet: true });

const express = require("express");
const cors = require("cors");
const { probarConexion } = require("./config/db");

const app = express();
const PORT = process.env.PORT || 3001;

// Permite peticiones desde el frontend y lee el cuerpo de las peticiones en JSON
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json());

// Ruta de prueba para comprobar que la API responde
app.get("/api/health", (req, res) => {
  res
    .status(200)
    .json({ success: true, data: null, message: "API funcionando" });
});

app.listen(PORT, async () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
  await probarConexion();
});
