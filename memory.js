
const JarvisMemory = {
    key: "jarvis_conversations",

    get() {
        try {
            return JSON.parse(
                localStorage.getItem(this.key)
            ) || [];
        } catch (error) {
            console.error(error);
            return [];
        }
    },

    save(role, content) {
        const history = this.get();

        history.push({
            role,
            content,
            time: new Date().toISOString()
        });

        localStorage.setItem(
            this.key,
            JSON.stringify(history)
        );
    },

    clear() {
        localStorage.removeItem(this.key);
    }
};
