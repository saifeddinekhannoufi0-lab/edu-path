// backend/src/services/geminiService.js
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

/* ══════════════════════════════════════════════════════════════════
   QUOTA SLOT TABLE
   Each (apiKey × model) pair is its own independent quota pool.
   We try them in order, moving to the next on any quota error.

   Free-tier quotas (approx per key):
   ┌───────────────────────┬───────┬──────────┐
   │ Model                 │  RPM  │   RPD    │
   ├───────────────────────┼───────┼──────────┤
   │ gemini-2.5-flash      │  10   │   250    │
   │ gemini-1.5-flash      │  15   │  1 500   │
   │ gemini-1.5-flash-8b   │  15   │  1 500   │
   └───────────────────────┴───────┴──────────┘
   With 2 keys that's ~6 500 requests/day total.
══════════════════════════════════════════════════════════════════ */

const API_KEYS = [
    process.env.GEMINI_API_KEY,
    process.env.GEMINI_API_KEY_2,
    process.env.GEMINI_API_KEY_3,
    process.env.GEMINI_API_KEY_4,
]
.filter(Boolean)
.filter(k => {
    const valid = k.startsWith('AIzaSy');
    if (!valid) console.warn(`[GEMINI] ⚠️  Skipping invalid key format (must start with AIzaSy): ${k.slice(0, 12)}…`);
    return valid;
});

const MODELS = [
    'gemini-2.5-flash',
    'gemini-1.5-flash',
    'gemini-1.5-flash-8b',
];

// Build the full slot list: key1/model1, key1/model2, …, key2/model1, …
const QUOTA_SLOTS = [];
for (const key of API_KEYS) {
    for (const model of MODELS) {
        QUOTA_SLOTS.push({ key, model, client: new GoogleGenerativeAI(key) });
    }
}

if (QUOTA_SLOTS.length === 0) {
    console.warn('[GEMINI] ⚠️  No valid API keys found — running in mock mode.');
}

console.log(`[GEMINI] 🔑 ${API_KEYS.length} valid API key(s) → ${QUOTA_SLOTS.length} quota slot(s) available.`);


/* ─── Helpers ─── */

function fileToGenerativePart(buffer, mimeType) {
    return { inlineData: { data: buffer.toString('base64'), mimeType } };
}

function youtubeToGenerativePart(youtubeUrl) {
    return { fileData: { mimeType: 'video/mp4', fileUri: youtubeUrl } };
}

function parseGeminiJSON(text) {
    try {
        const cleaned = text.replace(/```json/gi, '').replace(/```/g, '').trim();
        return JSON.parse(cleaned);
    } catch (e) {
        console.error('[GEMINI] Parsing JSON failed. Raw text:', text.slice(0, 500));
        const err = new Error("L'IA a mal formaté sa réponse JSON.");
        err.errorCode = 'JSON_PARSE_ERROR';
        throw err;
    }
}

function classifyError(error) {
    const msg = error?.message || '';
    if (msg.includes('Request payload') || msg.includes('too large') || msg.includes('FILE_TOO_LARGE')) {
        const e = new Error('Le fichier PDF est trop volumineux pour être traité (limite 20 Mo).');
        e.errorCode = 'FILE_TOO_LARGE'; return e;
    }
    if (msg.toLowerCase().includes('no text') || msg.toLowerCase().includes('extraire le texte')) {
        const e = new Error("Impossible d'extraire le texte du PDF. Le fichier est peut-être scanné.");
        e.errorCode = 'PDF_NO_TEXT'; return e;
    }
    if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('quota') || msg.includes('429')) {
        const e = new Error('Quota API Gemini épuisé. Attendez quelques secondes avant de réessayer.');
        e.errorCode = 'API_QUOTA'; return e;
    }
    if (msg.includes('DEADLINE_EXCEEDED') || msg.includes('timeout') || msg.includes('504')) {
        const e = new Error('La requête a dépassé le délai imparti. Réessayez avec un fichier plus court.');
        e.errorCode = 'TIMEOUT'; return e;
    }
    if (msg.includes('API_KEY') || msg.includes('401') || msg.includes('403')) {
        const e = new Error("Clé API Gemini invalide ou manquante. Vérifiez le fichier .env du backend.");
        e.errorCode = 'AUTH_ERROR'; return e;
    }
    if (error.errorCode === 'JSON_PARSE_ERROR') return error;
    const e = new Error(`Erreur Google API : ${msg}`);
    e.errorCode = 'UNKNOWN'; return e;
}

function logError(context, error) {
    const ts = new Date().toISOString();
    console.error(`[${ts}] [GEMINI ERROR] [${context}] Code: ${error.errorCode || 'RAW'}`);
    console.error(`[${ts}] [GEMINI ERROR] Message: ${error.message}`);
}

/* ─── Small delay helper ─── */
const delay = (ms) => new Promise(r => setTimeout(r, ms));

/* ─── Build content part (PDF or YouTube) ─── */
function buildContentPart(resource) {
    if (resource.fileType === 'youtube') return youtubeToGenerativePart(resource.youtubeUrl);
    return fileToGenerativePart(resource.fileBuffer, 'application/pdf');
}

/* ══════════════════════════════════════════════════════════════════
   withQuotaFallback
   Tries every (key × model) slot in order.
   On quota error → moves to the next slot immediately (3s pause).
   On non-quota error → throws right away.
   If all slots are exhausted → throws API_QUOTA.
══════════════════════════════════════════════════════════════════ */
async function withQuotaFallback(buildRequestFn, context) {
    for (let i = 0; i < QUOTA_SLOTS.length; i++) {
        const slot   = QUOTA_SLOTS[i];
        const isLast = i === QUOTA_SLOTS.length - 1;
        const keyIdx = API_KEYS.indexOf(slot.key) + 1;
        const label  = `key${keyIdx}/${slot.model}`;

        try {
            console.log(`[GEMINI] [${context}] Trying slot ${i + 1}/${QUOTA_SLOTS.length}: ${label}…`);
            const model  = slot.client.getGenerativeModel({ model: slot.model });
            const result = await buildRequestFn(model);
            console.log(`[GEMINI] [${context}] ✅ Success with ${label}`);
            return result;
        } catch (error) {
            const classified = classifyError(error);
            const isSkippable = classified.errorCode === 'API_QUOTA' || classified.errorCode === 'AUTH_ERROR';

            if (isSkippable && !isLast) {
                const next = QUOTA_SLOTS[i + 1];
                const nextLabel = `key${API_KEYS.indexOf(next.key) + 1}/${next.model}`;
                console.warn(`[GEMINI] [${context}] ⚠️  ${label} failed (${classified.errorCode}) → trying ${nextLabel} in 2s…`);
                await delay(2000);
                continue;
            }

            // All slots exhausted or non-skippable error
            logError(context, classified);
            throw classified;
        }
    }
}


/* ══════════════════════════════════════════════════════════════════
   COMBINED AI GENERATION (1 API call → mindMap + flashcards + podcast)
══════════════════════════════════════════════════════════════════ */
const generateAllContent = async (resource) => {
    if (QUOTA_SLOTS.length === 0) {
        return {
            mindMap:    { titre: 'Mock MindMap', noeuds: [] },
            flashcards: [],
            podcast:    [],
        };
    }

    const type = resource.fileType === 'youtube' ? 'vidéo YouTube' : 'document PDF';
    const contentPart = buildContentPart(resource);

    const combinedPrompt = `
Tu es un expert en pédagogie. Analyse le contenu fourni (${type}) et génère LES TROIS éléments suivants en UNE SEULE réponse JSON.

Retourne UNIQUEMENT un objet JSON valide avec exactement ces trois clés : "mindMap", "flashcards", "podcast".

Format JSON STRICT :
{
  "mindMap": {
    "titre": "Titre central du cours",
    "noeuds": [
      { "id": "1", "label": "Concept principal", "parent": "0" },
      { "id": "2", "label": "Sous-concept", "parent": "1" }
    ]
  },
  "flashcards": [
    { "question": "Question pédagogique ?", "reponse": "Réponse claire.", "niveauBloom": "Mémorisation" }
  ],
  "podcast": [
    { "speaker": "Sophie", "text": "Phrase de l'experte..." },
    { "speaker": "Marc",   "text": "Question du curieux..." }
  ]
}

Règles :
- mindMap : carte hiérarchique logique du cours (noeuds avec parent="0" = racines directes)
- flashcards : exactement 10 cartes variées, niveauBloom parmi : "Mémorisation", "Compréhension", "Application", "Analyse", "Évaluation"
- podcast : 6 à 8 répliques alternées entre Sophie (experte) et Marc (curieux), ton dynamique et pédagogique
- AUCUN texte en dehors du JSON
`;

    const parsed = await withQuotaFallback(async (model) => {
        const result = await model.generateContent([combinedPrompt, contentPart]);
        return parseGeminiJSON(result.response.text());
    }, 'CombinedGeneration');

    // Validate shape
    if (!parsed.mindMap || !Array.isArray(parsed.flashcards) || !Array.isArray(parsed.podcast)) {
        const e = new Error("La réponse IA ne contient pas les trois sections attendues (mindMap, flashcards, podcast).");
        e.errorCode = 'JSON_PARSE_ERROR';
        throw e;
    }

    return {
        mindMap:    parsed.mindMap,
        flashcards: parsed.flashcards,
        podcast:    parsed.podcast,
    };
};

/* ─── Individual wrappers — kept for backward compatibility ─── */
const generateMindMap       = async (resource) => (await generateAllContent(resource)).mindMap;
const generateFlashcards    = async (resource) => (await generateAllContent(resource)).flashcards;
const generatePodcastScript = async (resource) => (await generateAllContent(resource)).podcast;

/* ─── Chatbot — uses the same quota fallback chain ─── */
const askChatbot = async (contextData, userMessage) => {
    if (QUOTA_SLOTS.length === 0) return 'Mock réponse du chatbot.';

    const prompt = `Tu es le tuteur personnel IA de la plateforme "EduPath". Un étudiant te pose une question. Utilise UNIQUEMENT les données de contexte ci-dessous pour répondre de façon claire et pédagogique.\n\nDONNÉES DE CONTEXTE :\n${JSON.stringify(contextData)}\n\nQUESTION : ${userMessage}`;

    return withQuotaFallback(async (model) => {
        const result = await model.generateContent(prompt);
        return result.response.text();
    }, 'Chatbot');
};

/* ══════════════════════════════════════════════════════════════════
   GENERATE RESUME (structured summary + slide deck)
   Returns:
   {
     title,
     introduction,
     sections: [{ heading, content, keyPoints[] }],
     conclusion,
     slides: [{ title, bullets[], speakerNote }]
   }
══════════════════════════════════════════════════════════════════ */
const generateResume = async (resource) => {
    if (QUOTA_SLOTS.length === 0) {
        return {
            title: 'Résumé du cours (mode démo)',
            introduction: 'Ceci est un résumé de démonstration généré sans clé API.',
            sections: [
                {
                    heading: 'Section principale',
                    content: 'Contenu de la section principale du cours.',
                    keyPoints: ['Point clé 1', 'Point clé 2', 'Point clé 3'],
                },
            ],
            conclusion: 'Ce cours couvre les notions essentielles du sujet.',
            slides: [
                { title: 'Introduction', bullets: ['Point A', 'Point B'], speakerNote: 'Introduire le sujet.' },
                { title: 'Conclusion', bullets: ['Résumé', 'Questions ?'], speakerNote: 'Conclure la présentation.' },
            ],
        };
    }

    const type = resource.fileType === 'youtube' ? 'vidéo YouTube' : 'document PDF';
    const contentPart = buildContentPart(resource);

    const resumePrompt = `
Tu es un expert en pédagogie. Analyse le contenu fourni (${type}) et génère un résumé structuré complet.

Retourne UNIQUEMENT un objet JSON valide avec exactement ces clés :
{
  "title": "Titre complet du cours",
  "introduction": "Paragraphe d'introduction de 2 à 3 phrases présentant le sujet et ses objectifs.",
  "sections": [
    {
      "heading": "Titre de la section",
      "content": "Explication claire et détaillée de cette section en 3 à 5 phrases.",
      "keyPoints": ["Point clé 1", "Point clé 2", "Point clé 3"]
    }
  ],
  "conclusion": "Paragraphe de conclusion synthétisant les points essentiels et les retombées pratiques.",
  "slides": [
    {
      "title": "Titre de la diapositive",
      "bullets": ["Point 1", "Point 2", "Point 3"],
      "speakerNote": "Note pour le présentateur (1-2 phrases)."
    }
  ]
}

Règles :
- sections : entre 3 et 6 sections thématiques couvrant tout le cours
- keyPoints : exactement 3 points clés par section, formulés de façon concise
- slides : entre 6 et 10 diapositives (slide de titre, une par section, slide de conclusion)
- La première slide doit être le titre du cours avec une description courte en bullets
- La dernière slide doit être "Conclusion & Questions" avec les points essentiels
- Toutes les réponses doivent être en français
- AUCUN texte en dehors du JSON
`;

    const parsed = await withQuotaFallback(async (model) => {
        const result = await model.generateContent([resumePrompt, contentPart]);
        return parseGeminiJSON(result.response.text());
    }, 'ResumeGeneration');

    // Validate shape
    if (!parsed.title || !parsed.introduction || !Array.isArray(parsed.sections) || !Array.isArray(parsed.slides)) {
        const e = new Error('La réponse IA pour le résumé est incomplète ou mal formatée.');
        e.errorCode = 'JSON_PARSE_ERROR';
        throw e;
    }

    return {
        title:        parsed.title,
        introduction: parsed.introduction,
        sections:     parsed.sections,
        conclusion:   parsed.conclusion || '',
        slides:       parsed.slides,
    };
};

module.exports = { generateMindMap, generateFlashcards, generatePodcastScript, generateAllContent, askChatbot, generateResume, delay };