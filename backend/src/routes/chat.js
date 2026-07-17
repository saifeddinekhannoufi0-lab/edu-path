// backend/src/routes/chat.js
const express = require('express');
const { verifyToken } = require('../middleware/auth');
const { askChatbot } = require('../services/geminiService');

const router = express.Router();

// Route : Poser une question au Chatbot | Route: Ask the Chatbot a question
// Méthode : POST /api/chat/ask
router.post('/ask', verifyToken, async (req, res) => {
    try {
        const { message, context } = req.body;

        if (!message) {
            return res.status(400).json({ message: "Le message est requis | Message is required" });
        }

        // Appel à l'IA | Call AI
        const aiResponse = await askChatbot(context, message);

        res.status(200).json({ reply: aiResponse });

    } catch (error) {
        console.error("[CHAT ERROR]:", error);
        res.status(500).json({ message: "Erreur lors de la communication avec l'IA | Error communicating with AI" });
    }
});

module.exports = router;