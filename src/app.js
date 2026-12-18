const express = require('express');
const cors = require('cors');
const usageRoutes = require('./routes/usageRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors({ origin: process.env.FRONTEND_ORIGIN || '*' }));
app.use(express.json());
app.use('/api', usageRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
