import db from '../Backend/config/db.js';

db.query("SELECT COUNT(*) as count FROM payments", (err, results) => {
    if (err) {
        console.error('Error:', err);
    } else {
        console.log('Count:', results[0].count);
    }
    db.end();
});
