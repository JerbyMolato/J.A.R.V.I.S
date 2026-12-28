
(() => {
    const GEMINI_API_KEY = "AQ.Ab8RN6KLoXlI0sKj6V_WP25-ePtcyUC92CNpawDpKlo2KaGTCA";
    const GEMINI_MODEL = "gemini-3.5-flash-lite";

    let conversationHistory = [];

    async function think(message) {
        if (typeof message !== "string" || !message.trim()) {
            throw new Error("Please enter a message.");
        }

        if (
            !GEMINI_API_KEY ||
            GEMINI_API_KEY.includes("YOUR_NEW")
        ) {
            throw new Error("Gemini API key is missing.");
        }

        try {
            const response = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "x-goog-api-key": GEMINI_API_KEY
                    },
                    body: JSON.stringify({
                        systemInstruction: {
                            parts: [{
                                text: `You are JARVIS, an advanced personal AI assistant.

You are intelligent, professional, calm and helpful.
Speak naturally and conversationally.
Address the user respectfully.
Help with programming, IT, technology, science,
general knowledge and everyday tasks.

Give accurate, clear and useful answers.
Your name is JARVIS.`
                            }]
                        },
                        contents: [
                            ...conversationHistory,
                            {
                                role: "user",
                                parts: [{ text: message.trim() }]
                            }
                        ]
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error?.message ||
                    `Gemini request failed: ${response.status}`
                );
            }

            const answer = data.candidates?.[0]?.content?.parts
                ?.map(part => part.text || "")
                .join("")
                .trim();

            if (!answer) {
                throw new Error("Gemini returned an empty response.");
            }

            conversationHistory.push(
                {
                    role: "user",
                    parts: [{ text: message.trim() }]
                },
                {
                    role: "model",
                    parts: [{ text: answer }]
                }
            );

            // Keep recent conversation context manageable
            if (conversationHistory.length > 20) {
                conversationHistory =
                    conversationHistory.slice(-20);
            }

            return answer;

        } catch (error) {
            console.error("JARVIS AI Error:", error);
            throw error;
        }
    }

    // Reset Gemini conversation
    function clearHistory() {
        conversationHistory = [];
    }

    // Expose functions to the entire application
    window.askGemini = think;

    window.JarvisAI = {
        think: think,
        sendMessage: think,
        ask: think,
        chat: think,
        clearHistory: clearHistory
    };

    console.log("JARVIS Gemini AI initialized successfully.");

})();
