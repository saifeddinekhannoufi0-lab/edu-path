// backend/src/middleware/upload.js
const multer = require('multer');

// Utilisation de la mémoire (RAM) plutôt que le disque pour un traitement rapide
// Using memory (RAM) instead of disk for fast processing
const storage = multer.memoryStorage();

// Filtre pour n'accepter que les fichiers PDF | Filter to accept only PDF files
const fileFilter = (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
        cb(null, true);
    } else {
        cb(new Error("Format de fichier non supporté. Veuillez uploader un PDF. | Unsupported file format. Please upload a PDF."), false);
    }
};

// Configuration finale de Multer | Final Multer configuration
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024, // Limite de 10 MB | 10 MB limit
    },
    fileFilter: fileFilter
});

module.exports = upload;