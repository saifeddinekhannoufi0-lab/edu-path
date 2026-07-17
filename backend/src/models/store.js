// backend/src/models/store.js
const fs   = require('fs');
const path = require('path');

// ── Path to the persistent AI cache file ──
const AI_CACHE_FILE = path.join(__dirname, '../../data/aiCache.json');

// ── Load AI cache from disk (survives server restarts) ──
function loadAiCache() {
    try {
        if (fs.existsSync(AI_CACHE_FILE)) {
            const raw = fs.readFileSync(AI_CACHE_FILE, 'utf8');
            const parsed = JSON.parse(raw);
            console.log(`[STORE] 💾 AI cache chargé depuis le disque (${Object.keys(parsed).length} entrée(s)).`);
            return parsed;
        }
    } catch (err) {
        console.warn('[STORE] ⚠️  Impossible de lire le cache IA — démarrage avec un cache vide.', err.message);
    }
    return {};
}

// ── Persist current AI cache to disk ──
function saveAiCache(aiCache) {
    try {
        const dir = path.dirname(AI_CACHE_FILE);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(AI_CACHE_FILE, JSON.stringify(aiCache, null, 2), 'utf8');
        console.log(`[STORE] ✅ AI cache sauvegardé sur le disque (${Object.keys(aiCache).length} entrée(s)).`);
    } catch (err) {
        console.error('[STORE] ❌ Erreur lors de la sauvegarde du cache IA :', err.message);
    }
}

const db = {
    // 1. Les Utilisateurs
    users: [
        { id: 'admin-1', nom: 'Directeur EMSI', email: 'admin@emsi-edu.ma', motDePasse: '123456', role: 'admin' },
        { id: 'prof-1', nom: 'Professeur Java', email: 'prof@emsi-edu.ma', motDePasse: '123456', role: 'teacher' },
        { id: 'etu-1', nom: 'Étudiant Test', email: 'etudiant@emsi-edu.ma', motDePasse: '123456', role: 'student' }
    ],
    // 2. Les Modules & Sections
    sections: [
        { id: 'sec-info', nom: 'Informatique' }
    ],
    modules: [
        { id: 'mod-java', sectionId: 'sec-info', nom: 'Java Avancé', description: 'Programmation Orientée Objet' },
        { id: 'mod-cpp', sectionId: 'sec-info', nom: 'C++', description: 'Programmation Bas Niveau' }
    ],
    // 3. Les Affectations (Qui étudie/enseigne quoi)
    user_modules: [
        { userId: 'prof-1', moduleId: 'mod-java' },
        { userId: 'etu-1', moduleId: 'mod-java' }
    ],

    // Tables pour les ressources pédagogiques
    resources: [],
    cartes_mentales: [],
    flashcards: [],
    podcasts: [],

    // AI results cache — keyed by resourceId — loaded from disk on startup
    aiCache: loadAiCache(),
};

module.exports = { db, saveAiCache };