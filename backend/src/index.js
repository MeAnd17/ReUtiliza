require('dotenv').config();
const express  = require('express');
const cors     = require('cors');
const path     = require('path');
const fs       = require('fs');
const YAML     = require('yaml');
const swaggerUi = require('swagger-ui-express');

const app = express();

// ── Swagger UI ───────────────────────────────────────────────────────────────
const swaggerFile = path.join(__dirname, '..', 'swagger.yaml');
console.log('Buscando swagger.yaml en:', swaggerFile, '| existe:', fs.existsSync(swaggerFile));
if (fs.existsSync(swaggerFile)) {
  const swaggerDoc = YAML.parse(fs.readFileSync(swaggerFile, 'utf8'));
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc, {
    customSiteTitle: 'ReUtiliza API Docs',
    customCss: '.topbar { background-color: #2E9E5B; } .topbar-wrapper img { content: none; }',
  }));
  console.log('✅ Swagger UI disponible en /api-docs');
} else {
  console.log('❌ swagger.yaml no encontrado');
}

// ── Middlewares globales ─────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Carpeta de imágenes subidas (la crea si no existe)
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);
app.use('/uploads', express.static(uploadsDir));

// ── Rutas ────────────────────────────────────────────────────────────────────
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/users',     require('./routes/users'));
app.use('/api/products',  require('./routes/products'));
app.use('/api/favorites', require('./routes/favorites'));
app.use('/api/chats',     require('./routes/chats'));
app.use('/api/messages',  require('./routes/messages'));

// ── Health check ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() });
});

// ── 404 ──────────────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: `Ruta ${req.method} ${req.path} no encontrada` });
});

// ── Error handler ─────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Error no manejado:', err);
  res.status(500).json({ error: 'Error interno del servidor' });
});

// ── Arranque ──────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🌱 ReUtiliza API corriendo en http://localhost:${PORT}`);
  console.log(`📋 Health check: http://localhost:${PORT}/api/health`);
  console.log(`📖 Swagger UI:   http://localhost:${PORT}/api-docs`);
});
