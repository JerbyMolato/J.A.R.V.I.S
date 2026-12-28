
const JarvisCommands = {

    async process(text) {

        const command = text.toLowerCase().trim();

        // GREETINGS
        if (/^(hello|hi|hey|good morning|good afternoon|good evening)$/.test(command)) {
            return "Greetings, Sir. All systems are operational. How may I assist you?";
        }

        // TIME
        if (command.includes("time")) {
            return "The current time is " +
                new Date().toLocaleTimeString("en-GB");
        }

        // DATE
        if (command.includes("date") || command.includes("today")) {
            return "Today is " +
                new Date().toLocaleDateString("en-GB", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                });
        }

        // DAY
        if (command.includes("what day") || command === "day") {
            return "Today is " +
                new Date().toLocaleDateString("en-GB", {
                    weekday: "long"
                });
        }

        // YEAR
        if (command.includes("what year")) {
            return "The current year is " +
                new Date().getFullYear();
        }

        // REMEMBER USER'S NAME
        const nameMatch = command.match(
            /(?:my name is|call me) ([a-z ]+)/
        );

        if (nameMatch) {
            const name = nameMatch[1].trim();

            localStorage.setItem("jarvis_user_name", name);

            return "Understood. I shall call you " +
                name + ", Sir.";
        }

        // RECALL USER'S NAME
        if (
            command.includes("what is my name") ||
            command.includes("who am i")
        ) {
            const name = localStorage.getItem("jarvis_user_name");

            return name
                ? "Your name is " + name + ", Sir."
                : "I don't know your name yet. You can tell me by saying, my name is followed by your name.";
        }

        // MATHEMATICAL CALCULATOR
        const mathMatch = command.match(
            /(?:calculate|what is|how much is)?\s*(-?\d+(?:\.\d+)?)\s*(plus|add|minus|subtract|times|multiplied by|divided by|divide by|over|\+|\-|\*|\/|x)\s*(-?\d+(?:\.\d+)?)/
        );

        if (mathMatch) {

            const a = Number(mathMatch[1]);
            const b = Number(mathMatch[3]);
            const operator = mathMatch[2];

            let result;

            if (["plus", "add", "+"].includes(operator)) {
                result = a + b;
            } else if (["minus", "subtract", "-"].includes(operator)) {
                result = a - b;
            } else if (
                ["times", "multiplied by", "*", "x"].includes(operator)
            ) {
                result = a * b;
            } else {
                if (b === 0) {
                    return "Division by zero is undefined, Sir.";
                }
                result = a / b;
            }

            return "The answer is " +
                Number(result.toFixed(8)) + ", Sir.";
        }

        // PERCENTAGE
        const percentMatch = command.match(
            /(\d+(?:\.\d+)?)\s*percent\s*of\s*(\d+(?:\.\d+)?)/
        );

        if (percentMatch) {
            const result =
                Number(percentMatch[1]) *
                Number(percentMatch[2]) / 100;

            return "The result is " + result + ", Sir.";
        }

        // OPEN WEBSITES
        const websites = {
            google: "https://www.google.com",
            youtube: "https://www.youtube.com",
            github: "https://github.com",
            chatgpt: "https://chatgpt.com",
            facebook: "https://www.facebook.com",
            instagram: "https://www.instagram.com",
            wikipedia: "https://www.wikipedia.org",
            reddit: "https://www.reddit.com",
            gmail: "https://mail.google.com",
            spotify: "https://open.spotify.com"
        };

        for (const [site, url] of Object.entries(websites)) {
            if (
                command.includes("open " + site) ||
                command === site
            ) {
                const tab = window.open(url, "_blank");

                return tab
                    ? "Opening " + site + ", Sir."
                    : "Please allow pop-ups for JARVIS to open " + site + ".";
            }
        }

        // GOOGLE SEARCH
        if (
            command.startsWith("search for ") ||
            command.startsWith("google ")
        ) {
            const query = command
                .replace(/^search for |^google /, "")
                .trim();

            window.open(
                "https://www.google.com/search?q=" +
                encodeURIComponent(query),
                "_blank"
            );

            return "Searching Google for " + query + ", Sir.";
        }

       
// JARVIS MUSIC PLAYER - YOUTUBE

if (
    command.startsWith("play ") ||
    command.startsWith("search youtube for ")
) {

    let song = command
        .replace(/^play\s+/, "")
        .replace(/^search youtube for\s+/, "")
        .trim();

    if (!song) {
        return "Which song would you like me to play, Sir?";
    }

    // Remove unnecessary command words
    song = song.replace(/\s+on youtube$/i, "").trim();

    const youtubeURL =
        "https://www.youtube.com/results?search_query=" +
        encodeURIComponent(song);

    const musicTab = window.open(
        youtubeURL,
        "_blank"
    );

    if (musicTab) {
        return "Certainly, Sir. Searching YouTube for " +
            song + ". Enjoy your music.";
    }

    return "Sir, please allow pop-ups so I can open YouTube.";
}

        // WEATHER SEARCH
        if (command.includes("weather")) {

            window.open(
                "https://www.google.com/search?q=" +
                encodeURIComponent(command),
                "_blank"
            );

            return "I've opened the latest weather search for you, Sir.";
        }

        // WIKIPEDIA SEARCH
        if (command.startsWith("who is ") ||
            command.startsWith("what is ")) {

            const query = command
                .replace(/^who is |^what is /, "")
                .trim();

            window.open(
                "https://en.wikipedia.org/w/index.php?search=" +
                encodeURIComponent(query),
                "_blank"
            );

            return "I've opened a reference search for " +
                query + ", Sir.";
        }

        // RANDOM NUMBER
        if (command.includes("random number")) {

            const numbers = command.match(/\d+/g);

            const min = numbers?.length > 1
                ? Number(numbers[0]) : 1;

            const max = numbers?.length > 1
                ? Number(numbers[1]) : 100;

            if (max < min || max - min > 1000000) {
                return "Please provide a valid number range, Sir.";
            }

            const result = Math.floor(
                Math.random() * (max - min + 1)
            ) + min;

            return "Your random number is " + result + ", Sir.";
        }

        // COIN FLIP
        if (command.includes("flip a coin") ||
            command.includes("toss a coin")) {

            return Math.random() < 0.5
                ? "The result is heads, Sir."
                : "The result is tails, Sir.";
        }

        // DICE ROLL
        if (command.includes("roll a dice") ||
            command.includes("roll the dice")) {

            const result =
                Math.floor(Math.random() * 6) + 1;

            return "The dice landed on " + result + ", Sir.";
        }

        // JOKES
        if (command.includes("joke") ||
            command.includes("make me laugh")) {

            const jokes = [
                "Why do programmers prefer dark mode? Because light attracts bugs.",
                "Why did the computer go to the doctor? It had a virus.",
                "There are 10 types of people: those who understand binary and those who don't.",
                "Why was the computer cold? It left its Windows open.",
                "I told my computer I needed a break. Now it won't stop sending me vacation advertisements."
            ];

            return jokes[
                Math.floor(Math.random() * jokes.length)
            ];
        }

        // BATTERY STATUS
        if (command.includes("battery")) {

            if (!navigator.getBattery) {
                return "Battery information is not supported by this browser, Sir.";
            }

            try {
                const battery = await navigator.getBattery();

                const percentage =
                    Math.round(battery.level * 100);

                return "Your laptop battery is at " +
                    percentage + " percent. " +
                    (battery.charging
                        ? "It is currently charging."
                        : "It is currently running on battery.");
            } catch (error) {
                return "I could not access battery information, Sir.";
            }
        }

        // BROWSER INFORMATION
        if (command.includes("browser information") ||
            command.includes("what browser")) {

            return "You are currently using " +
                navigator.userAgent;
        }

        // SYSTEM STATUS
        if (command.includes("system status") ||
            command.includes("system report")) {

            return `J.A.R.V.I.S. SYSTEM REPORT

Assistant: ONLINE
Command Engine: ACTIVE
Browser: ${navigator.onLine ? "ONLINE" : "OFFLINE"}
Memory: ACTIVE
Voice: ${typeof JarvisVoice !== "undefined" ? "AVAILABLE" : "UNAVAILABLE"}
AI Engine: LOCAL COMMAND MODE
Version: 1.1.0

All available local systems have been checked, Sir.`;
        }

        // CLEAR MEMORY
        if (command.includes("clear memory")) {

            const confirmed = window.confirm(
                "Sir, do you want to delete saved conversations?"
            );

            if (confirmed) {
                JarvisMemory.clear();
                return "Conversation memory cleared, Sir.";
            }

            return "Memory deletion cancelled, Sir.";
        }

        // THANK YOU
        if (command.includes("thank you")) {
            return "You're most welcome, Sir. Always at your service.";
        }

        // GOODBYE
        if (command.includes("goodbye") ||
            command === "bye") {
            return "Until next time, Sir. JARVIS standing by.";
        }

        return null;
    }
};
