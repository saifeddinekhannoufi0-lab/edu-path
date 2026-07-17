// backend/src/routes/flashcards.js
const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../models/db');
const { verifyToken, verifyRole } = require('../middleware/auth');
const { calculateNextReview } = require('../services/smTwoAlgorithm');

const router = express.Router();

// Route : Soumettre un score de révision (0-5) | Route: Submit a review score (0-5)
// Méthode : POST /api/flashcards/:flashcardId/review
router.post('/:flashcardId/review', verifyToken, verifyRole(['student', 'teacher']), async (req, res) => {
    try {
        const { flashcardId } = req.params;
        const { score } = req.body; // Le score (0 à 5)
        const userId = req.user.id;

        // Validation basique | Basic validation
        if (score === undefined || score < 0 || score > 5) {
            return res.status(400).json({ message: "Le score doit être entre 0 et 5 | Score must be between 0 and 5" });
        }

        // 1. Chercher si l'étudiant a déjà des stats pour cette carte
        // 1. Check if the student already has stats for this card
        const [existingStats] = await db.execute(
            'SELECT * FROM stats_apprentissage WHERE user_id = ? AND flashcard_id = ?',
            [userId, flashcardId]
        );

        let result;

        if (existingStats.length > 0) {
            // MISE À JOUR (L'étudiant a déjà révisé cette carte avant)
            // UPDATE (The student has reviewed this card before)
            const stat = existingStats[0];
            const nextReviewData = calculateNextReview(score, stat.repetitions, stat.intervalle, stat.scoreFacilite);
            
            await db.execute(
                `UPDATE stats_apprentissage 
                 SET repetitions = ?, intervalle = ?, scoreFacilite = ?, prochaineRevision = ? 
                 WHERE id = ?`,
                [nextReviewData.repetitions, nextReviewData.intervalle, nextReviewData.scoreFacilite, nextReviewData.prochaineRevision, stat.id]
            );
            result = nextReviewData;
        } else {
            // PREMIÈRE FOIS (L'étudiant voit cette carte pour la première fois)
            // FIRST TIME (The student is seeing this card for the first time)
            // Valeurs par défaut : repetitions=0, interval=0, EF=2.5
            const nextReviewData = calculateNextReview(score, 0, 0, 2.5);
            const statId = uuidv4();
            
            await db.execute(
                `INSERT INTO stats_apprentissage (id, user_id, flashcard_id, repetitions, intervalle, scoreFacilite, prochaineRevision) 
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [statId, userId, flashcardId, nextReviewData.repetitions, nextReviewData.intervalle, nextReviewData.scoreFacilite, nextReviewData.prochaineRevision]
            );
            result = nextReviewData;
        }

        res.status(200).json({
            message: "Révision enregistrée avec succès | Review saved successfully",
            prochaineRevision: result.prochaineRevision
        });

    } catch (error) {
        console.error("[SM-2 ERROR] Erreur lors de la révision | Error during review:", error);
        res.status(500).json({ message: "Erreur interne du serveur | Internal server error" });
    }
});

module.exports = router;