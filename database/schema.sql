-- Script de creación 

DROP DATABASE IF EXISTS fincas_db;
CREATE DATABASE fincas_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE fincas_db;

-- Usuarios del sistema 
CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  usuario VARCHAR(50) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  imagen VARCHAR(255) DEFAULT NULL,
  rol ENUM('admin','usuario','moderador') NOT NULL DEFAULT 'usuario',
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Abogados de la firma que administran las comunidades
CREATE TABLE abogados (
  id_abogado INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  dni VARCHAR(15) NOT NULL UNIQUE,
  num_colegiado VARCHAR(20) NOT NULL UNIQUE
) ENGINE=InnoDB;

-- Bancos donde las comunidades tienen su cuenta
CREATE TABLE bancos (
  id_banco INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  persona_contacto VARCHAR(100) NOT NULL
) ENGINE=InnoDB;

-- Sectores para agrupar las empresas 
CREATE TABLE sectores (
  id_sector INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB;

-- Propietarios de las propiedades
CREATE TABLE propietarios (
  id_propietario INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(60) NOT NULL,
  apellidos VARCHAR(80) NOT NULL,
  direccion VARCHAR(150) NOT NULL,
  telefono VARCHAR(20) NOT NULL
) ENGINE=InnoDB;

-- Comunidades de vecinos administradas por la firma
CREATE TABLE comunidades (
  id_comunidad INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  calle VARCHAR(150) NOT NULL,
  codigo_postal VARCHAR(10) NOT NULL,
  poblacion VARCHAR(80) NOT NULL,
  honorarios_anuales DECIMAL(10,2) NOT NULL,
  id_abogado INT NOT NULL,
  -- No se puede borrar un abogado que administra comunidades
  FOREIGN KEY (id_abogado) REFERENCES abogados(id_abogado) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Cuenta bancaria de cada comunidad 
CREATE TABLE cuentas_bancarias (
  id_cuenta INT AUTO_INCREMENT PRIMARY KEY,
  id_banco INT NOT NULL,
  id_comunidad INT NOT NULL UNIQUE,
  sucursal CHAR(4) NOT NULL,
  digito_control CHAR(2) NOT NULL,
  numero_cuenta CHAR(10) NOT NULL,
  saldo DECIMAL(12,2) NOT NULL DEFAULT 0,
-- Una cuenta se identifica por el código del banco más el código de cuenta
  UNIQUE (id_banco, sucursal, digito_control, numero_cuenta),
  FOREIGN KEY (id_banco) REFERENCES bancos(id_banco) ON DELETE RESTRICT,
-- Si se borra la comunidad, se borra también su cuenta
  FOREIGN KEY (id_comunidad) REFERENCES comunidades(id_comunidad) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Empresas que prestan servicios a las comunidades
CREATE TABLE empresas (
  id_empresa INT AUTO_INCREMENT PRIMARY KEY,
  id_sector INT NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  nif VARCHAR(15) NOT NULL UNIQUE,
  direccion VARCHAR(150) NOT NULL,
  telefono VARCHAR(20) NOT NULL,
  persona_contacto VARCHAR(100) NOT NULL,
  FOREIGN KEY (id_sector) REFERENCES sectores(id_sector) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Propiedades de cada comunidad
CREATE TABLE propiedades (
  id_propiedad INT AUTO_INCREMENT PRIMARY KEY,
  id_comunidad INT NOT NULL,
  id_propietario INT NOT NULL,
  portal VARCHAR(5) NOT NULL,
  planta VARCHAR(5) NOT NULL,
  letra VARCHAR(2) NOT NULL,
  porcentaje_participacion DECIMAL(5,2) NOT NULL,
  cuenta_domiciliacion VARCHAR(30) NOT NULL,
  tipo ENUM('vivienda','local','oficina') NOT NULL,
-- Presidente y vocales se eligen entre los propietarios
  cargo ENUM('ninguno','presidente','vocal') NOT NULL DEFAULT 'ninguno',
-- No puede haber dos propiedades con el mismo portal, planta y letra en una comunidad
  UNIQUE (id_comunidad, portal, planta, letra),
  FOREIGN KEY (id_comunidad) REFERENCES comunidades(id_comunidad) ON DELETE RESTRICT,
  FOREIGN KEY (id_propietario) REFERENCES propietarios(id_propietario) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Datos propios de cada tipo de propiedad. Se borran junto con la propiedad.
CREATE TABLE viviendas (
  id_propiedad INT PRIMARY KEY,
  num_habitaciones INT NOT NULL,
  FOREIGN KEY (id_propiedad) REFERENCES propiedades(id_propiedad) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE locales (
  id_propiedad INT PRIMARY KEY,
  tipo_comercio VARCHAR(80) NOT NULL,
-- NULL cuando el local no está en uso
  horario VARCHAR(50) DEFAULT NULL,
  FOREIGN KEY (id_propiedad) REFERENCES propiedades(id_propiedad) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE oficinas (
  id_propiedad INT PRIMARY KEY,
  actividad VARCHAR(100) NOT NULL,
  FOREIGN KEY (id_propiedad) REFERENCES propiedades(id_propiedad) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Empresas contratadas por cada comunidad (relación N:M)
CREATE TABLE contratos (
  id_comunidad INT NOT NULL,
  id_empresa INT NOT NULL,
  PRIMARY KEY (id_comunidad, id_empresa),
  FOREIGN KEY (id_comunidad) REFERENCES comunidades(id_comunidad) ON DELETE CASCADE,
  FOREIGN KEY (id_empresa) REFERENCES empresas(id_empresa) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Ingresos: recibos de las cuotas que pagan los propietarios
CREATE TABLE recibos_cuota (
  id_recibo INT AUTO_INCREMENT PRIMARY KEY,
  id_propiedad INT NOT NULL,
  numero_recibo VARCHAR(20) NOT NULL,
  fecha DATE NOT NULL,
  importe DECIMAL(10,2) NOT NULL,
  cobrado BOOLEAN NOT NULL DEFAULT FALSE,
  FOREIGN KEY (id_propiedad) REFERENCES propiedades(id_propiedad) ON DELETE RESTRICT
) ENGINE=InnoDB;

-- Gastos: recibos que las empresas cargan en la cuenta de la comunidad
CREATE TABLE recibos_gasto (
  id_recibo INT AUTO_INCREMENT PRIMARY KEY,
  id_comunidad INT NOT NULL,
  id_empresa INT NOT NULL,
  numero_recibo VARCHAR(20) NOT NULL,
  fecha DATE NOT NULL,
  importe DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (id_comunidad) REFERENCES comunidades(id_comunidad) ON DELETE RESTRICT,
  FOREIGN KEY (id_empresa) REFERENCES empresas(id_empresa) ON DELETE RESTRICT
) ENGINE=InnoDB;