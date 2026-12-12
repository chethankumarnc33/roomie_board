const express = require('express');
const cors = require('cors');
const healthRoutes = require('./routes/healthRoutes');
const taskRoutes = require('./routes/taskRoutes');
const groceryRoutes = require('./routes/groceryRoutes');
const fridgeRoutes = require('./routes/fridgeRoutes');
const { ensureDatabaseConnected } = require('./utils/apiHelpers');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());

app.use('/api/health', healthRoutes);
app.use('/api/tasks', ensureDatabaseConnected, taskRoutes);
app.use('/api/groceries', ensureDatabaseConnected, groceryRoutes);
app.use('/api/fridge', ensureDatabaseConnected, fridgeRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
