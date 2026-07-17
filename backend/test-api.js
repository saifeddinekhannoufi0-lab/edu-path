// backend/test-api.js
require('dotenv').config();

async function test() {
    const key = process.env.GEMINI_API_KEY;
    console.log("Vérification de la clé API Google...");
    
    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${key}`);
        const data = await response.json();
        
        if (data.error) {
            console.error("❌ Erreur de la clé :", data.error.message);
            return;
        }
        
        console.log("✅ Clé valide ! Voici les modèles auxquels vous avez accès :");
        const geminiModels = data.models.filter(m => m.name.includes('gemini'));
        geminiModels.forEach(m => console.log(`- ${m.name.replace('models/', '')}`));
        
        const has15 = geminiModels.some(m => m.name.includes('1.5'));
        if (!has15) {
            console.log("\n⚠️ ATTENTION : Votre clé N'A PAS accès aux modèles Gemini 1.5 !");
            console.log("C'est pour cela que l'application plante. Vous devez générer une nouvelle clé.");
        } else {
            console.log("\n🚀 Tout est bon, vous avez accès à Gemini 1.5 !");
        }
    } catch (e) {
        console.log("Erreur réseau :", e);
    }
}
test();