// backend/src/services/smTwoAlgorithm.js

/**
 * Calcule la prochaine révision d'une flashcard selon l'algorithme SM-2
 * Calculates the next review for a flashcard using the SM-2 algorithm
 * * @param {number} quality - Score de 0 à 5 (0: oublié, 5: parfait) | Score 0 to 5
 * @param {number} repetitions - Nombre de succès consécutifs | Number of consecutive successes
 * @param {number} previousInterval - Intervalle précédent en jours | Previous interval in days
 * @param {number} previousEF - Facteur de facilité précédent (défaut 2.5) | Previous Easiness Factor (default 2.5)
 */
const calculateNextReview = (quality, repetitions, previousInterval, previousEF) => {
    // 1. Calcul du nouveau Facteur de Facilité (Easiness Factor)
    // 1. Calculate the new Easiness Factor
    let newEF = previousEF + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
    
    // Contrainte stricte : l'EF ne peut jamais descendre sous 1.3
    // Strict constraint: EF can never drop below 1.3
    if (newEF < 1.3) newEF = 1.3;

    let newInterval = 0;
    let newRepetitions = repetitions;

    // 2. Calcul de l'intervalle selon le score | Calculate interval based on score
    if (quality >= 3) {
        // Le cerveau s'est souvenu correctement | The brain remembered correctly
        if (repetitions === 0) {
            newInterval = 1; // Demain | Tomorrow
        } else if (repetitions === 1) {
            newInterval = 6; // Dans 6 jours | In 6 days
        } else {
            // Jours = ancien intervalle multiplié par la facilité
            // Days = old interval multiplied by easiness
            newInterval = Math.round(previousInterval * newEF); 
        }
        newRepetitions++;
    } else {
        // Le cerveau a oublié, on recommence à zéro | The brain forgot, start from scratch
        newRepetitions = 0;
        newInterval = 1; 
    }

    // 3. Calculer la date exacte | Calculate the exact date
    const nextReviewDate = new Date();
    nextReviewDate.setDate(nextReviewDate.getDate() + newInterval);

    // Formatage de la date pour MySQL (YYYY-MM-DD) | Formatting date for MySQL (YYYY-MM-DD)
    const formattedDate = nextReviewDate.toISOString().split('T')[0];

    return {
        intervalle: newInterval,
        repetitions: newRepetitions,
        scoreFacilite: newEF,
        prochaineRevision: formattedDate
    };
};

module.exports = { calculateNextReview };