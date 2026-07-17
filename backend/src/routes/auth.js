// backend/src/routes/auth.js
const express = require('express');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { db } = require('../models/store'); // NOUVEAU : On utilise la fausse BDD !

const router = express.Router();

// ROUTE : INSCRIPTION (REGISTER)
router.post('/register', async (req, res) => {
    try {
        const { nom, email, motDePasse, role } = req.body;

        // 1. Vérifier si l'utilisateur existe déjà dans le store
        const existingUser = db.users.find(u => u.email === email);
        if (existingUser) {
            return res.status(400).json({ message: "Cet email est déjà utilisé." });
        }

        // 2. Créer l'utilisateur
        const newUser = {
            id: uuidv4(),
            nom,
            email,
            motDePasse, // En MVP, on garde le mot de passe en clair dans la mémoire
            role: role || 'student'
        };

        // 3. Sauvegarder dans la mémoire
        db.users.push(newUser);

        res.status(201).json({ message: "Utilisateur créé avec succès" });
    } catch (error) {
        console.error("[AUTH ERROR]:", error);
        res.status(500).json({ message: "Erreur serveur lors de l'inscription." });
    }
});

// ROUTE : CONNEXION (LOGIN)
router.post('/login', async (req, res) => {
    try {
        const { email, motDePasse } = req.body;
        const user = db.users.find(u => u.email === email);
        if (!user || user.motDePasse !== motDePasse) {
            return res.status(401).json({ message: "Email ou mot de passe incorrect." });
        }
        const token = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET || 'secret_de_secours_123',
            { expiresIn: '24h' }
        );
        res.status(200).json({
            message: "Connexion réussie",
            token,
            user: { id: user.id, nom: user.nom, email: user.email, role: user.role }
        });
    } catch (error) {
        console.error("[AUTH ERROR]:", error);
        res.status(500).json({ message: "Erreur serveur lors de la connexion." });
    }
});

// ROUTE : MISE À JOUR DU PROFIL (UPDATE OWN PROFILE/PASSWORD)
const { verifyToken } = require('../middleware/auth');
router.put('/me', verifyToken, (req, res) => {
    try {
        const idx = db.users.findIndex(u => u.id === req.user.id);
        if (idx === -1) return res.status(404).json({ message: "Utilisateur introuvable." });

        const { nom, currentPassword, newPassword } = req.body;

        // Update name
        if (nom && nom.trim()) {
            db.users[idx].nom = nom.trim();
        }

        // Update password
        if (newPassword) {
            if (!currentPassword) {
                return res.status(400).json({ message: "Le mot de passe actuel est requis." });
            }
            if (db.users[idx].motDePasse !== currentPassword) {
                return res.status(401).json({ message: "Mot de passe actuel incorrect." });
            }
            if (newPassword.length < 6) {
                return res.status(400).json({ message: "Le nouveau mot de passe doit faire au moins 6 caractères." });
            }
            db.users[idx].motDePasse = newPassword;
        }

        const u = db.users[idx];
        res.json({ id: u.id, nom: u.nom, email: u.email, role: u.role });
    } catch (error) {
        console.error("[AUTH ME ERROR]:", error);
        res.status(500).json({ message: "Erreur serveur." });
    }
});

module.exports = router;