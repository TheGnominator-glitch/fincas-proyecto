// Conexión a MySQL con un pool de conexiones de mysql2
const mysql = require("mysql2/promise");

const db = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "fincas_db",
  waitForConnections: true,
  connectionLimit: 10,
  // Devuelve las fechas como texto 'AAAA-MM-DD' para evitar cambios por zona horaria
  dateStrings: true,
  // Devuelve los DECIMAL como números en lugar de texto
  decimalNumbers: true,
});

// Prueba la conexión al iniciar el servidor y muestra el resultado en consola
async function probarConexion() {
  try {
    const conexion = await db.getConnection();
    console.log(
      `Conectado a MySQL (base de datos: ${process.env.DB_NAME || "fincas_db"})`,
    );
    conexion.release();
  } catch (error) {
    console.error("No se pudo conectar a MySQL:", error.message);
  }
}

module.exports = { db, probarConexion };
