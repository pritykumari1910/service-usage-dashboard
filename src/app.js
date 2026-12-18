const express = require('express');
const usageRoutes = require('./routes/usageRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(express.json());
app.use('/api', usageRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
