// backend/src/routes/admin.js
const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { verifyToken, verifyRole } = require('../middleware/auth');
const { db } = require('../models/store');

const router = express.Router();
const adminOnly = [verifyToken, verifyRole(['admin'])];

/* ─── USERS ─── */

// GET all users
router.get('/users', ...adminOnly, (req, res) => {
    const safeUsers = db.users.map(u => ({
        id: u.id, nom: u.nom, email: u.email, role: u.role
    }));
    res.json(safeUsers);
});

// POST create user
router.post('/users', ...adminOnly, (req, res) => {
    const { nom, email, motDePasse, role } = req.body;
    if (!nom || !email || !motDePasse || !role)
        return res.status(400).json({ message: 'Tous les champs sont requis.' });
    if (db.users.find(u => u.email === email))
        return res.status(400).json({ message: 'Cet email est déjà utilisé.' });

    const user = { id: uuidv4(), nom, email, motDePasse, role };
    db.users.push(user);
    res.status(201).json({ id: user.id, nom, email, role });
});

// PUT update user
router.put('/users/:id', ...adminOnly, (req, res) => {
    const idx = db.users.findIndex(u => u.id === req.params.id);
    if (idx === -1) return res.status(404).json({ message: 'Utilisateur introuvable.' });
    const { nom, email, role } = req.body;
    if (nom) db.users[idx].nom = nom;
    if (email) db.users[idx].email = email;
    if (role) db.users[idx].role = role;
    const u = db.users[idx];
    res.json({ id: u.id, nom: u.nom, email: u.email, role: u.role });
});

// DELETE user
router.delete('/users/:id', ...adminOnly, (req, res) => {
    const idx = db.users.findIndex(u => u.id === req.params.id);
    if (idx === -1) return res.status(404).json({ message: 'Utilisateur introuvable.' });
    db.users.splice(idx, 1);
    // Remove all their module assignments
    db.user_modules = db.user_modules.filter(um => um.userId !== req.params.id);
    res.json({ message: 'Utilisateur supprimé.' });
});

/* ─── MODULES ─── */

// GET all modules
router.get('/modules', ...adminOnly, (req, res) => {
    res.json(db.modules);
});

// POST create module
router.post('/modules', ...adminOnly, (req, res) => {
    const { nom, description } = req.body;
    if (!nom) return res.status(400).json({ message: 'Le nom du module est requis.' });
    const mod = {
        id: uuidv4(),
        sectionId: 'sec-info',
        nom,
        description: description || ''
    };
    db.modules.push(mod);
    res.status(201).json(mod);
});

// PUT update module
router.put('/modules/:id', ...adminOnly, (req, res) => {
    const idx = db.modules.findIndex(m => m.id === req.params.id);
    if (idx === -1) return res.status(404).json({ message: 'Module introuvable.' });
    const { nom, description } = req.body;
    if (nom) db.modules[idx].nom = nom;
    if (description !== undefined) db.modules[idx].description = description;
    res.json(db.modules[idx]);
});

// DELETE module
router.delete('/modules/:id', ...adminOnly, (req, res) => {
    const idx = db.modules.findIndex(m => m.id === req.params.id);
    if (idx === -1) return res.status(404).json({ message: 'Module introuvable.' });
    db.modules.splice(idx, 1);
    db.user_modules = db.user_modules.filter(um => um.moduleId !== req.params.id);
    res.json({ message: 'Module supprimé.' });
});

/* ─── ASSIGNMENTS (who teaches/studies which module) ─── */

// POST assign user to module
router.post('/assign', ...adminOnly, (req, res) => {
    const { userId, moduleId } = req.body;
    if (!userId || !moduleId)
        return res.status(400).json({ message: 'userId et moduleId sont requis.' });
    if (!db.users.find(u => u.id === userId))
        return res.status(404).json({ message: 'Utilisateur introuvable.' });
    if (!db.modules.find(m => m.id === moduleId))
        return res.status(404).json({ message: 'Module introuvable.' });
    if (db.user_modules.find(um => um.userId === userId && um.moduleId === moduleId))
        return res.status(400).json({ message: 'Déjà assigné.' });

    db.user_modules.push({ userId, moduleId });
    res.status(201).json({ message: 'Assignation réussie.' });
});

// DELETE unassign
router.delete('/assign', ...adminOnly, (req, res) => {
    const { userId, moduleId } = req.body;
    db.user_modules = db.user_modules.filter(
        um => !(um.userId === userId && um.moduleId === moduleId)
    );
    res.json({ message: 'Désassignation réussie.' });
});

// GET assignments for a user
router.get('/users/:id/modules', ...adminOnly, (req, res) => {
    const moduleIds = db.user_modules
        .filter(um => um.userId === req.params.id)
        .map(um => um.moduleId);
    const mods = db.modules.filter(m => moduleIds.includes(m.id));
    res.json(mods);
});

module.exports = router;
