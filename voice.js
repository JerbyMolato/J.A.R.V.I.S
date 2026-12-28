
const JarvisVoice = {

    recognition: null,
    supported: false,
    listening: false,
    speaking: false,
    enabled: false,
    restartTimer: null,

    onResult: null,
    onStatus: null,

    // BRITISH MALE VOICE PREFERENCE
    preferredLanguage: "en-GB",
    preferredVoiceNames: [
        "Daniel",
        "George",
        "Ryan",
        "Arthur",
        "Oliver",
        "Male"
    ],

    selectedVoice: null,

    // FIND AVAILABLE BRITISH VOICES
    loadVoice() {

        if (!("speechSynthesis" in window)) {
            console.error("Speech synthesis unavailable.");
            return;
        }

        const voices = window.speechSynthesis.getVoices();

        if (!voices.length) return;

        // Prefer a British English voice.
        const britishVoices = voices.filter(voice =>
            voice.lang.toLowerCase() === "en-gb"
        );

        // Prefer names commonly associated with male voices.
        this.selectedVoice =
            britishVoices.find(voice =>
                this.preferredVoiceNames.some(name =>
                    voice.name.toLowerCase().includes(
                        name.toLowerCase()
                    )
                )
            ) ||
            britishVoices[0] ||
            voices.find(voice =>
                voice.lang.toLowerCase().startsWith("en")
            ) ||
            voices[0];

        console.log(
            "JARVIS voice selected:",
            this.selectedVoice.name,
            this.selectedVoice.lang
        );
    },

    // INITIALIZE VOICE SYSTEM
    initialize(onResult, onStatus) {

        this.onResult = onResult;
        this.onStatus = onStatus;

        const SpeechRecognition =
            window.SpeechRecognition ||
            window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            this.status("VOICE NOT SUPPORTED");
            return;
        }

        this.recognition = new SpeechRecognition();

        this.recognition.lang = "en-GB";
        this.recognition.continuous = true;
        this.recognition.interimResults = false;
        this.recognition.maxAlternatives = 1;

        this.supported = true;

        this.recognition.onstart = () => {
            this.listening = true;
            this.status("JARVIS IS LISTENING...");
        };

        this.recognition.onresult = (event) => {

            const result =
                event.results[event.results.length - 1];

            if (result.isFinal) {
                const transcript =
                    result[0].transcript.trim();

                if (transcript && this.enabled) {
                    this.onResult(transcript);
                }
            }
        };

        this.recognition.onerror = (event) => {

            console.error("Microphone error:", event.error);

            if (
                event.error === "not-allowed" ||
                event.error === "service-not-allowed"
            ) {
                this.enabled = false;
                this.status("MICROPHONE ACCESS DENIED");
            }
        };

        this.recognition.onend = () => {

            this.listening = false;

            if (this.enabled && !this.speaking) {
                this.scheduleRestart();
            }
        };

        // Load available Windows voices.
        this.loadVoice();

        window.speechSynthesis.onvoiceschanged = () => {
            this.loadVoice();
        };

        // Attempt automatic startup.
        this.start();
    },

    status(message) {
        if (this.onStatus) {
            this.onStatus(message);
        }
    },

    // MICROPHONE BUTTON LISTEN FUNCTION
    listen() {

        if (!this.supported || !this.recognition) {
            this.status("VOICE NOT AVAILABLE");
            return;
        }

        this.enabled = true;

        if (this.listening || this.speaking) {
            return;
        }

        clearTimeout(this.restartTimer);

        try {
            this.recognition.start();
        } catch (error) {
            console.warn("Voice recognition:", error.message);
        }
    },


    // START CONTINUOUS LISTENING
    start() {

        if (!this.supported || !this.recognition) {
            this.status("VOICE NOT AVAILABLE");
            return;
        }

        this.enabled = true;

        clearTimeout(this.restartTimer);

        if (this.speaking || this.listening) return;

        try {
            this.recognition.start();
        } catch (error) {
            this.scheduleRestart();
        }
    },

    // AUTOMATICALLY RESTART LISTENING
    scheduleRestart() {

        clearTimeout(this.restartTimer);

        if (!this.enabled || this.speaking) return;

        this.restartTimer = setTimeout(() => {

            if (
                this.enabled &&
                !this.speaking &&
                !this.listening
            ) {
                try {
                    this.recognition.start();
                } catch (error) {
                    this.scheduleRestart();
                }
            }

        }, 1000);
    },

    // SPEAK WITH BRITISH VOICE
    speak(text) {

        if (!("speechSynthesis" in window)) return;

        this.speaking = true;

        clearTimeout(this.restartTimer);

        if (this.recognition && this.listening) {
            this.recognition.stop();
        }

        window.speechSynthesis.cancel();

        const message = new SpeechSynthesisUtterance(text);

        message.lang = "en-GB";
        message.rate = 0.90;
        message.pitch = 0.82;
        message.volume = 1;

        if (this.selectedVoice) {
            message.voice = this.selectedVoice;
        }

        message.onend = () => {

            this.speaking = false;

            if (this.enabled) {
                this.scheduleRestart();
            }
        };

        message.onerror = () => {

            this.speaking = false;

            if (this.enabled) {
                this.scheduleRestart();
            }
        };

        window.speechSynthesis.speak(message);
    },

    // STOP VOICE SYSTEM
    stop() {

        this.enabled = false;
        this.speaking = false;

        clearTimeout(this.restartTimer);

        if (this.recognition) {
            this.recognition.stop();
        }

        window.speechSynthesis.cancel();

        this.status("VOICE MODE OFF");
    }
};
