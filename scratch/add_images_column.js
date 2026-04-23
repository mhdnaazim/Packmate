import db from '../Backend/config/db.js';

const sql = `ALTER TABLE bookings ADD COLUMN inventory_images TEXT AFTER estimated_cost`;

db.query(sql, (err, results) => {
    if (err) {
        if (err.code === 'ER_DUP_COLUMN_NAME') {
            console.log('Column already exists.');
        } else {
            console.error('Error adding column:', err);
        }
    } else {
        console.log('Column inventory_images added successfully.');
    }
    process.exit(0);
});
