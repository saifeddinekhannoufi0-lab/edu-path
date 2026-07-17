// backend/src/routes/resources.js
const express = require('express');
const { v4: uuidv4 } = require('uuid');
const upload = require('../middleware/upload');
const { verifyToken, verifyRole } = require('../middleware/auth');
const { db, saveAiCache } = require('../models/store');
const { generateAllContent, generateResume } = require('../services/geminiService');

const router = express.Router();

/* ─── Helper: validate YouTube URL ─── */
function extractYoutubeId(url) {
    try {
        const u = new URL(url);
        if (u.hostname === 'youtu.be') return u.pathname.slice(1);
        if (u.hostname.includes('youtube.com')) {
            return u.searchParams.get('v') || u.pathname.split('/').pop();
        }
        return null;
    } catch { return null; }
}

// ── 1. TEACHER: Upload PDF ──
router.post('/upload', verifyToken, verifyRole(['teacher', 'admin']), upload.single('courseFile'), (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: "Aucun fichier fourni." });
        const resourceId = uuidv4();
        db.resources.push({
            id: resourceId,
            module_id: req.body.moduleId,
            user_id: req.user.id,
            title: req.body.title || req.file.originalname,
            fileType: 'application/pdf',
            sourceType: 'pdf',
            createdAt: new Date().toISOString(),
            fileBuffer: req.file.buffer,
        });
        res.status(201).json({ message: "Document uploadé avec succès !", resourceId });
    } catch (error) {
        res.status(500).json({ message: `Erreur interne: ${error.message}` });
    }
});

// ── 2. TEACHER: Add YouTube link ──
router.post('/add-youtube', verifyToken, verifyRole(['teacher', 'admin']), (req, res) => {
    try {
        const { youtubeUrl, title, moduleId } = req.body;
        if (!youtubeUrl || !moduleId)
            return res.status(400).json({ message: "URL YouTube et moduleId requis." });

        const videoId = extractYoutubeId(youtubeUrl);
        if (!videoId)
            return res.status(400).json({ message: "URL YouTube invalide. Formats acceptés : youtube.com/watch?v=ID ou youtu.be/ID" });

        const normalizedUrl = `https://www.youtube.com/watch?v=${videoId}`;
        const resourceId = uuidv4();
        db.resources.push({
            id: resourceId,
            module_id: moduleId,
            user_id: req.user.id,
            title: title || `Vidéo YouTube — ${videoId}`,
            fileType: 'youtube',
            sourceType: 'youtube',
            youtubeUrl: normalizedUrl,
            youtubeId: videoId,
            createdAt: new Date().toISOString(),
        });
        console.log(`[RESOURCES] ✅ YouTube ajouté : ${normalizedUrl}`);
        res.status(201).json({ message: "Vidéo YouTube ajoutée avec succès !", resourceId });
    } catch (error) {
        res.status(500).json({ message: `Erreur interne: ${error.message}` });
    }
});

// ── 3. STUDENT: List module resources (includes cache status) ──
router.get('/module/:moduleId', verifyToken, (req, res) => {
    try {
        const moduleResources = db.resources.filter(r => r.module_id === req.params.moduleId);
        const safeResources = moduleResources.map(r => ({
            id: r.id,
            title: r.title,
            createdAt: r.createdAt,
            sourceType: r.sourceType || 'pdf',
            youtubeId: r.youtubeId || null,
            hasAiData: !!db.aiCache[r.id],          // ← tell frontend if AI is already done
            aiGeneratedAt: db.aiCache[r.id]?.generatedAt || null,
        }));
        res.status(200).json(safeResources);
    } catch (error) {
        res.status(500).json({ message: "Erreur de récupération." });
    }
});

// ── 4. STUDENT: Get cached AI data (no regeneration) ──
router.get('/:resourceId/ai-data', verifyToken, (req, res) => {
    const cached = db.aiCache[req.params.resourceId];
    if (!cached) return res.status(404).json({ message: "Pas de données IA en cache pour ce document." });
    res.status(200).json(cached);
});

// ── 5. STUDENT: Trigger AI generation (with cache) ──
router.post('/:resourceId/generate-ai', verifyToken, async (req, res) => {
    try {
        const resourceId = req.params.resourceId;
        const resource = db.resources.find(r => r.id === resourceId);
        if (!resource) return res.status(404).json({ message: "Document introuvable." });

        // ── Return cached result immediately if available ──
        if (db.aiCache[resourceId]) {
            console.log(`[IA PIPELINE] ⚡ Cache hit pour "${resource.title}" — résultat servi instantanément.`);
            return res.status(200).json(db.aiCache[resourceId]);
        }

        if (resource.sourceType === 'pdf' && !resource.fileBuffer)
            return res.status(500).json({ message: "Le fichier n'est plus en mémoire." });
        if (resource.sourceType === 'youtube' && !resource.youtubeUrl)
            return res.status(500).json({ message: "URL YouTube introuvable." });

        const sourceLabel = resource.sourceType === 'youtube'
            ? `YouTube "${resource.youtubeUrl}"`
            : `PDF "${resource.title}"`;
        console.log(`[IA PIPELINE] 🚀 Analyse de ${sourceLabel} — appel unique (mindMap + flashcards + podcast)…`);

        // ── Single combined call — 1 quota slot for all 3 outputs ──
        const aiContent = await generateAllContent(resource);

        // ── Save to cache ──
        const result = {
            mindMap:    aiContent.mindMap,
            flashcards: aiContent.flashcards,
            podcast:    aiContent.podcast,
            generatedAt: new Date().toISOString(),
        };
        db.aiCache[resourceId] = result;
        console.log(`[IA PIPELINE] 💾 Résultats mis en cache pour "${resource.title}"`);
        saveAiCache(db.aiCache);  // ← persist to disk so cache survives restarts

        res.status(200).json(result);
    } catch (error) {
        const ts = new Date().toISOString();
        console.error(`[${ts}] IA CRASH — ${error.errorCode || 'UNKNOWN'}: ${error.message}`);
        res.status(500).json({
            message: error.message || "Erreur interne lors de l'analyse IA.",
            errorCode: error.errorCode || 'UNKNOWN',
        });
    }
});

// ── 6. STUDENT: Generate / fetch course résumé (with cache) ──
router.post('/:resourceId/resume', verifyToken, async (req, res) => {
    try {
        const resourceId = req.params.resourceId;
        const resource = db.resources.find(r => r.id === resourceId);
        if (!resource) return res.status(404).json({ message: 'Document introuvable.' });

        // Serve cached resume immediately if it exists
        if (db.aiCache[resourceId]?.resume) {
            console.log(`[RESUME] ⚡ Cache hit pour "${resource.title}"`);
            return res.status(200).json(db.aiCache[resourceId].resume);
        }

        if (resource.sourceType === 'pdf' && !resource.fileBuffer)
            return res.status(500).json({ message: "Le fichier n'est plus en mémoire." });
        if (resource.sourceType === 'youtube' && !resource.youtubeUrl)
            return res.status(500).json({ message: 'URL YouTube introuvable.' });

        console.log(`[RESUME] 🚀 Génération du résumé pour "${resource.title}"…`);
        const resume = await generateResume(resource);

        // Persist into the existing aiCache entry
        if (!db.aiCache[resourceId]) db.aiCache[resourceId] = {};
        db.aiCache[resourceId].resume = resume;
        db.aiCache[resourceId].resumeGeneratedAt = new Date().toISOString();
        saveAiCache(db.aiCache);
        console.log(`[RESUME] 💾 Résumé mis en cache pour "${resource.title}"`);

        res.status(200).json(resume);
    } catch (error) {
        const ts = new Date().toISOString();
        console.error(`[${ts}] RESUME CRASH — ${error.errorCode || 'UNKNOWN'}: ${error.message}`);
        res.status(500).json({
            message: error.message || "Erreur interne lors de la génération du résumé.",
            errorCode: error.errorCode || 'UNKNOWN',
        });
    }
});

module.exports = router;