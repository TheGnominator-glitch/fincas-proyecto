-- Datos de prueba para fincas_db
-- Ejecutar después de schema.sql

USE fincas_db;
-- Asegura que las tildes y la ñ se guarden bien al importar desde la consola
SET NAMES utf8mb4;

-- Cuentas de prueba, una por rol. Las contraseñas están cifradas con bcrypt:
-- admin / Admin123, moderador / Moder123, usuario / Usuario123
INSERT INTO usuarios (usuario, password, imagen, rol) VALUES
('admin', '$2b$10$bYSr3Gb7I3E1civGNSbyju34LZ.321I8tfrhYH1QNjImFUSGJB7Iu', 'https://i.pravatar.cc/150?img=12', 'admin'),
('moderador', '$2b$10$hIACIBCf9hCFdG05pdtbl.Dd73h5zwlobjY8s95IDj403YL1CmMgG', 'https://i.pravatar.cc/150?img=47', 'moderador'),
('usuario', '$2b$10$jazRPQup7MAmAPsTAddn.OxnQF8NynimKmYxMYCizQ.u15ebEPV5i', NULL, 'usuario');

INSERT INTO abogados (nombre, dni, num_colegiado) VALUES
('Laura Patricia Gómez Salazar', '42118765', 'TP-187245'),
('Juan Camilo Restrepo Arias', '10245678', 'TP-203118'),
('Sandra Milena Ocampo Ruiz', '24876543', 'TP-176590'),
('Felipe Andrés Mejía Torres', '1088245671', 'TP-254873'),
('Catalina Duque Henao', '1093214587', 'TP-261004');

INSERT INTO bancos (nombre, persona_contacto) VALUES
('Bancolombia', 'Mónica Rivera'),
('Banco de Bogotá', 'Hernán Castaño'),
('Davivienda', 'Claudia Patiño'),
('BBVA Colombia', 'Óscar Villegas'),
('Banco de Occidente', 'Adriana Lozano');

INSERT INTO sectores (nombre) VALUES
('Energía'),
('Seguridad'),
('Ascensores'),
('Aseo y limpieza'),
('Agua');

INSERT INTO propietarios (nombre, apellidos, direccion, telefono) VALUES
('Carlos Andrés', 'Ramírez Ospina', 'Cra 7 # 19-28, Pereira', '3104567821'),
('María Fernanda', 'López Giraldo', 'Calle 14 # 9-45, Pereira', '3157894512'),
('Jorge Iván', 'Henao Restrepo', 'Av. 30 de Agosto # 40-12, Pereira', '3006548732'),
('Luisa Marcela', 'Arango Cardona', 'Calle 21 # 6-30, Dosquebradas', '3118892341'),
('Andrés Felipe', 'Gómez Valencia', 'Cra 12 # 15-60, Santa Rosa de Cabal', '3204517896'),
('Paula Andrea', 'Montoya Ríos', 'Calle 50 # 23-11, Manizales', '3165432198'),
('Diego Alejandro', 'Castaño Muñoz', 'Cra 8 # 22-15, Pereira', '3012345678'),
('Natalia', 'Zapata Marín', 'Av. Circunvalar # 5-20, Pereira', '3189076543'),
('Ricardo', 'Salazar Bedoya', 'Calle 17 # 10-05, Dosquebradas', '3123456780'),
('Valentina', 'Osorio Quintero', 'Cra 5 # 30-44, Pereira', '3145678902');

INSERT INTO comunidades (nombre, calle, codigo_postal, poblacion, honorarios_anuales, id_abogado) VALUES
('Conjunto Residencial Los Pinos', 'Calle 98 # 25-40', '660003', 'Pereira', 4800000.00, 1),
('Edificio Torre Central', 'Cra 7 # 18-55', '660001', 'Pereira', 3600000.00, 2),
('Conjunto Altos de Cerritos', 'Km 5 Vía Cerritos', '660004', 'Pereira', 5400000.00, 1),
('Edificio Mirador del Lago', 'Av. Simón Bolívar # 40-18', '661001', 'Dosquebradas', 3000000.00, 3),
('Conjunto Villa Verde', 'Calle 12 # 14-30', '661020', 'Santa Rosa de Cabal', 2700000.00, 4),
('Edificio Plaza Circunvalar', 'Av. Circunvalar # 9-80', '660002', 'Pereira', 3300000.00, 5);

INSERT INTO cuentas_bancarias (id_banco, id_comunidad, sucursal, digito_control, numero_cuenta, saldo) VALUES
(1, 1, '0451', '23', '1029384756', 18450000.00),
(2, 2, '0102', '87', '5647382910', 9320000.00),
(3, 3, '0233', '45', '1122334455', 25780000.50),
(1, 4, '0451', '61', '9988776655', 7640000.00),
(4, 5, '0310', '09', '3344556677', 4150000.00),
(5, 6, '0127', '52', '6655443322', 12300000.00);

INSERT INTO empresas (id_sector, nombre, nif, direccion, telefono, persona_contacto) VALUES
(1, 'Energía del Risaralda S.A.', '900123456-1', 'Cra 10 # 17-35, Pereira', '6063401200', 'Mauricio León'),
(1, 'Electro Andina S.A.S.', '900234567-2', 'Calle 19 # 8-60, Pereira', '6063357788', 'Gloria Henao'),
(2, 'Vigilancia Integral del Eje Ltda.', '800345678-3', 'Av. 30 de Agosto # 35-10, Pereira', '6063294411', 'Hernando Ruiz'),
(2, 'Seguridad Cafetera S.A.S.', '901456789-4', 'Calle 25 # 7-48, Dosquebradas', '6063308822', 'Liliana Mora'),
(3, 'Ascensores Andinos S.A.S.', '900567890-5', 'Cra 13 # 12-20, Pereira', '6063412266', 'Fabio Cardona'),
(4, 'Aseo Total S.A.S.', '901678901-6', 'Calle 40 # 12-15, Pereira', '6063275599', 'Rosa Elena Vargas'),
(4, 'Limpieza Express del Café', '900789012-7', 'Cra 6 # 23-08, Santa Rosa de Cabal', '6063641133', 'Jaime Ocampo'),
(5, 'Aguas y Redes del Risaralda S.A.', '800890123-8', 'Av. Las Américas # 46-30, Pereira', '6063157700', 'Beatriz Franco');

-- Planta 0 = primer piso, donde están los locales
INSERT INTO propiedades (id_comunidad, id_propietario, portal, planta, letra, porcentaje_participacion, cuenta_domiciliacion, tipo, cargo) VALUES
(1, 1, '1', '1', 'A', 25.00, '0451-23-4102938475', 'vivienda', 'presidente'),
(1, 2, '1', '2', 'A', 25.00, '0102-11-7788990011', 'vivienda', 'vocal'),
(1, 3, '1', '2', 'B', 25.00, '0233-08-5566778899', 'oficina', 'ninguno'),
(1, 7, '1', '0', 'L', 25.00, '0451-77-1234509876', 'local', 'ninguno'),
(2, 4, 'A', '1', 'A', 30.00, '0310-42-9081726354', 'oficina', 'presidente'),
(2, 1, 'A', '2', 'B', 35.00, '0451-23-4102938475', 'oficina', 'vocal'),
(2, 8, 'A', '0', 'L', 35.00, '0127-90-3141592653', 'local', 'ninguno'),
(3, 5, '2', '3', 'C', 40.00, '0233-15-2718281828', 'vivienda', 'presidente'),
(3, 6, '2', '4', 'A', 30.00, '0102-63-1617181920', 'vivienda', 'ninguno'),
(3, 9, '2', '0', 'L', 30.00, '0310-29-6070809010', 'local', 'vocal'),
(4, 2, 'B', '5', 'D', 40.00, '0102-11-7788990011', 'vivienda', 'presidente'),
(4, 3, 'B', '1', 'A', 30.00, '0233-08-5566778899', 'oficina', 'vocal'),
(4, 7, 'B', '0', 'L', 30.00, '0451-77-1234509876', 'local', 'ninguno'),
(5, 8, '1', '1', 'A', 50.00, '0127-90-3141592653', 'oficina', 'presidente'),
(5, 9, '1', '0', 'L', 50.00, '0310-29-6070809010', 'local', 'ninguno');

INSERT INTO viviendas (id_propiedad, num_habitaciones) VALUES
(1, 3),
(2, 2),
(8, 4),
(9, 3),
(11, 2);

INSERT INTO locales (id_propiedad, tipo_comercio, horario) VALUES
(4, 'Tienda de barrio', 'Lunes a sábado 7:00 a 20:00'),
(7, 'Farmacia', 'Todos los días 8:00 a 21:00'),
(10, 'Panadería', 'Todos los días 6:00 a 19:00'),
(13, 'Papelería', NULL),
(15, 'Café', 'Lunes a viernes 7:00 a 18:00');

INSERT INTO oficinas (id_propiedad, actividad) VALUES
(3, 'Consultorio odontológico'),
(5, 'Agencia de seguros'),
(6, 'Estudio contable'),
(12, 'Oficina de arquitectura'),
(14, 'Agencia de viajes');

INSERT INTO contratos (id_comunidad, id_empresa) VALUES
(1, 1),
(1, 3),
(1, 5),
(2, 2),
(2, 5),
(3, 1),
(3, 4),
(4, 6),
(5, 8),
(6, 7);

-- Cobrado: 1 = pagado, 0 = pendiente (sirve para la relación de impagados)
INSERT INTO recibos_cuota (id_propiedad, numero_recibo, fecha, importe, cobrado) VALUES
(1, 'RC-2026-001', '2026-09-05', 350000.00, 1),
(2, 'RC-2026-002', '2026-09-05', 350000.00, 1),
(3, 'RC-2026-003', '2026-09-05', 350000.00, 1),
(4, 'RC-2026-004', '2026-09-05', 350000.00, 1),
(5, 'RC-2026-005', '2026-09-05', 420000.00, 1),
(6, 'RC-2026-006', '2026-09-05', 420000.00, 1),
(7, 'RC-2026-007', '2026-09-05', 420000.00, 0),
(8, 'RC-2026-008', '2026-09-05', 480000.00, 1),
(9, 'RC-2026-009', '2026-09-05', 480000.00, 0),
(1, 'RC-2026-010', '2026-10-05', 350000.00, 1),
(2, 'RC-2026-011', '2026-10-05', 350000.00, 1),
(3, 'RC-2026-012', '2026-10-05', 350000.00, 0),
(4, 'RC-2026-013', '2026-10-05', 350000.00, 1),
(5, 'RC-2026-014', '2026-10-05', 420000.00, 1),
(6, 'RC-2026-015', '2026-10-05', 420000.00, 1),
(7, 'RC-2026-016', '2026-10-05', 420000.00, 0),
(8, 'RC-2026-017', '2026-10-05', 480000.00, 1),
(9, 'RC-2026-018', '2026-10-05', 480000.00, 1),
(10, 'RC-2026-019', '2026-10-05', 480000.00, 0),
(11, 'RC-2026-020', '2026-10-05', 300000.00, 1),
(12, 'RC-2026-021', '2026-10-05', 300000.00, 1),
(13, 'RC-2026-022', '2026-10-05', 300000.00, 0),
(14, 'RC-2026-023', '2026-10-05', 260000.00, 1),
(15, 'RC-2026-024', '2026-10-05', 260000.00, 0);

INSERT INTO recibos_gasto (id_comunidad, id_empresa, numero_recibo, fecha, importe) VALUES
(1, 1, 'EN-2026-0930', '2026-09-30', 1250000.00),
(1, 3, 'VI-2026-0930', '2026-09-30', 3400000.00),
(1, 5, 'AS-2026-0915', '2026-09-15', 780000.00),
(2, 2, 'EA-2026-1010', '2026-10-10', 960000.00),
(2, 5, 'AS-2026-1015', '2026-10-15', 820000.00),
(3, 1, 'EN-2026-1031', '2026-10-31', 1480000.00),
(3, 4, 'SC-2026-1031', '2026-10-31', 2950000.00),
(4, 6, 'AT-2026-1105', '2026-11-05', 650000.00),
(5, 8, 'AR-2026-1110', '2026-11-10', 540000.00),
(1, 1, 'EN-2026-1130', '2026-11-30', 1310000.00);