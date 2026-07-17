// backend/server.js

// Importation des modules | Importing modules
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

// Initialisation de l'application | Initializing the app
const app = express();

// --- MIDDLEWARES ---

// Protection des en-têtes HTTP (Sécurité) | HTTP header protection (Security)
app.use(helmet());

// Autoriser le frontend à contacter l'API | Allow frontend to contact the API
app.use(cors({
    origin: '*', // À restreindre en production | To be restricted in production
    methods: ['GET', 'POST', 'PUT', 'DELETE']
}));

// Parser le corps des requêtes en JSON | Parse JSON request bodies
app.use(express.json({ limit: '10mb' })); 

// --- ROUTES ---

// Route de vérification (Health check) | Health check route
app.get('/api/health', (req, res) => {
    res.status(200).json({ 
        status: 'success', 
        message: 'EduPath API is running smoothly! 🎓' 
    });
});

// Route d'authentification | Authentication routes
const authRoutes = require('./src/routes/auth');
app.use('/api/auth', authRoutes);
// ... dans server.js, juste en dessous de app.use('/api/auth', authRoutes); ...
// ... in server.js, right below app.use('/api/auth', authRoutes); ...

const resourcesRoutes = require('./src/routes/resources');
app.use('/api/resources', resourcesRoutes);
const modulesRoutes = require('./src/routes/modules');
app.use('/api/modules', modulesRoutes);

const flashcardsRoutes = require('./src/routes/flashcards');
app.use('/api/flashcards', flashcardsRoutes);
// ... dans server.js ...
const chatRoutes = require('./src/routes/chat');
app.use('/api/chat', chatRoutes);

const adminRoutes = require('./src/routes/admin');
app.use('/api/admin', adminRoutes);
// --- DÉMARRAGE DU SERVEUR | SERVER STARTUP ---

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`[SERVER] 🚀 Serveur démarré sur le port ${PORT} | Server running on port ${PORT}`);
});

