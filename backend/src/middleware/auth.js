// backend/src/middleware/auth.js
const jwt = require('jsonwebtoken');
require('dotenv').config();

// 1. Middleware pour vérifier si l'utilisateur est connecté | Check if user is logged in
const verifyToken = (req, res, next) => {
    // Récupérer le token dans l'en-tête "Authorization: Bearer <token>"
    // Get token from header "Authorization: Bearer <token>"
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: "Accès refusé. Aucun token fourni. | Access denied. No token provided." });
    }

    try {
        // Vérification de la signature cryptographique | Verifying cryptographic signature
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // On attache les infos de l'utilisateur à la requête | Attach user info to the request
        req.user = decoded; 
        
        // On passe à la suite (la route demandée) | Proceed to the next function (the requested route)
        next(); 
    } catch (error) {
        return res.status(403).json({ message: "Token invalide ou expiré. | Invalid or expired token." });
    }
};

// 2. Middleware pour vérifier le rôle de l'utilisateur | Check user role
// Utilisation : verifyRole(['admin', 'teacher'])
const verifyRole = (roles) => {
    return (req, res, next) => {
        // On s'assure que verifyToken a bien été exécuté avant
        // Ensure verifyToken was executed before this
        if (!req.user) {
            return res.status(401).json({ message: "Utilisateur non authentifié. | User not authenticated." });
        }

        // Si le rôle de l'utilisateur n'est pas dans le tableau autorisé | If user's role is not in the allowed array
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ 
                message: "Accès interdit : privilèges insuffisants. | Forbidden: insufficient privileges." 
            });
        }

        next(); // Le rôle est bon, on continue | Role is good, proceed
    };
};

module.exports = { verifyToken, verifyRole };