// backend/src/routes/modules.js
const express = require('express');
const { verifyToken } = require('../middleware/auth');
const { db } = require('../models/store'); // NOUVEAU : On utilise la fausse BDD !
const router = express.Router();

// Route : Récupérer les modules de l'utilisateur connecté
router.get('/mes-modules', verifyToken, async (req, res) => {
    try {
        const userId = req.user.id;
        const role = req.user.role;

        // Si c'est l'administrateur, il voit tout
        if (role === 'admin') {
            return res.status(200).json(db.modules); 
        }

        // Sinon, trouver les modules auxquels l'étudiant/professeur est assigné
        const userModulesRefs = db.user_modules.filter(um => um.userId === userId);
        const moduleIds = userModulesRefs.map(um => um.moduleId);

        // Récupérer les détails de ces modules spécifiques
        const myModules = db.modules.filter(m => moduleIds.includes(m.id));

        res.status(200).json(myModules);
    } catch (error) {
        console.error("[MODULES ERROR]:", error);
        res.status(500).json({ message: "Erreur lors de la récupération des modules." });
    }
});

module.exports = router;