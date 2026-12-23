/**
 * Reminders.js - "today's goal isn't finished" (Settings > Notifications)
 *
 * A website can't send anything while it is closed, so this shows one message a
 * day while it is open, after the chosen time.
 */
const Reminders = (() => {
    const SHOWN_KEY = 'csmaster_reminded'; // the last day a reminder was shown
    const CHECK_MS = 60 * 1000;

    /** Never interrupt a quiz, an exam paper, a game or an open window */
    const busy = () => document.hidden || PracticeView.isActive ||
        !!document.querySelector('.modal-overlay.show, .pp-exam, .game-modal, .ask-overlay, [id$="-modal"]');

    /** What to say now, or '' for nothing */
    const message = () => {
        const s = SettingsView.getSettings();
        if (!s.notifications || !Auth.isLoggedIn()) return '';
        const now = new Date();
        const [hour, minute] = String(s.reminderTime || '18:00').split(':').map(Number);
        if (now.getHours() * 60 + now.getMinutes() < hour * 60 + minute) return '';

        const { currentStreak, todayProgress, dailyGoals } = StreakSystem.getData();
        const today = todayProgress.date === now.toDateString() ? todayProgress : {};
        if (today.completed) return '';
        if (s.streakReminders && currentStreak > 0) {
            return `🔥 Keep your ${currentStreak}-day streak: finish today's goal before midnight.`;
        }
        if (s.dailyGoalReminder) {
            return `🎯 Today's goal: ${today.questionsAnswered || 0} of ${dailyGoals.questionsToAnswer} questions done.`;
        }
        return '';
    };

    const check = () => {
        try {
            const today = new Date().toDateString();
            if (localStorage.getItem(SHOWN_KEY) === today || busy()) return;
            const text = message();
            if (!text) return;
            localStorage.setItem(SHOWN_KEY, today);
            Toast.show(text, 'info', 8000);
        } catch (e) {
            console.warn('Reminders:', e);
        }
    };

    const init = () => {
        setTimeout(check, 5000);
        setInterval(check, CHECK_MS);
    };

    return { init, check };
})();
