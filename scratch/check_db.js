import db from '../Backend/config/db.js';

db.query("DESCRIBE payments", (err, results) => {
    if (err) {
        console.error('Error describing table:', err);
    } else {
        console.table(results);
    }
    db.end();
});
