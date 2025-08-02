DROP TABLE IF EXISTS productos;

CREATE TABLE productos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    precio REAL NOT NULL,
    categoria TEXT NOT NULL,
    subcategoria TEXT,
    talla TEXT,  -- <-- ¡LA LÍNEA CLAVE QUE FALTABA!
    imagen TEXT NOT NULL
);