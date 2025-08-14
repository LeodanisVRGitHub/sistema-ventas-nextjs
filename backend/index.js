const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/sellers', require('./routes/sellers'));
app.use('/products', require('./routes/products'));
app.use('/sales', require('./routes/sales'));
app.use('/reports', require('./routes/reports')); // Nueva ruta

app.listen(PORT, () => {
  console.log(`Backend corriendo en http://localhost:${PORT}`);
});

module.exports = app;