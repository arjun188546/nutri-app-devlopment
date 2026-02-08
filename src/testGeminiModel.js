require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testGemini() {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
        console.error("Error: GEMINI_API_KEY not found in environment variables.");
        process.exit(1);
    }

    console.log("Initializing Gemini Client with API Key...");
    const genAI = new GoogleGenerativeAI(apiKey);

    // User requested "gemini-2.5-flash". 
    // Note: If this model does not exist, the API will throw an error.
    const modelName = 'gemini-2.5-flash';

    console.log(`Testing model: ${modelName}`);

    try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const prompt = "Hello! Are you working? Please reply with your model version.";

        console.log(`Sending prompt: "${prompt}"`);
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        console.log("\n--- SUCCESS ---");
        console.log("Model Response:", text);
        console.log("----------------");
    } catch (error) {
        console.error("\n--- ERROR ---");
        console.error(`Failed to generate content with model '${modelName}'.`);
        console.error("Error details:", error.message);

        if (error.message.includes('404') || error.message.includes('not found')) {
            console.log("\nTroubleshooting: The model 'gemini-2.5-flash' might not exist or is not available to your API key.");
            console.log("Try 'gemini-1.5-flash' or 'gemini-2.0-flash-exp' instead.");
        }
    }
}

testGemini();
