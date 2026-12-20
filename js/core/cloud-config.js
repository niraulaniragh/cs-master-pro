/**
 * cloud-config.js - Settings for online classrooms (Firebase, free Spark plan)
 *
 * Paste the "apiKey" and "projectId" from your Firebase project here
 * (Firebase console → Project settings → Your apps → Web app).
 * While they are empty, classrooms are kept on this device only.
 *
 * These two values are not secret: every Firebase website shows them.
 * The database is protected by the rules in firestore.rules.
 */
const CLOUD_CONFIG = {
    apiKey: '',
    projectId: ''
};
