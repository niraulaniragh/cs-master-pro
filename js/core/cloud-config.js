/**
 * cloud-config.js - Which Firebase project the website uses (free Spark plan)
 *
 * Online accounts, saved progress and classes live there. If these values are
 * empty, everything is kept in the browser instead.
 *
 * They are not secret: every website that uses Firebase shows them. What people
 * may read or change is decided by the rules in firestore.rules.
 */
const CLOUD_CONFIG = {
    apiKey: 'AIzaSyBOswQhfCVGkNy8tZtM-X9txyOs4gU0YlI',
    projectId: 'cs-master-pro',
    // Lobbies, to play with friends (js/arena/ArenaOnline.js). The rules are in database.rules.json
    databaseURL: 'https://cs-master-pro-default-rtdb.europe-west1.firebasedatabase.app'
};
