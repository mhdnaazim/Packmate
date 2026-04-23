import db from '../Backend/config/db.js';

const sql = "ALTER TABLE payments ADD COLUMN transaction_id VARCHAR(100) AFTER payment_method";

db.query(sql, (err, result) => {
    if (err) {
        if (err.code === 'ER_DUP_FIELDNAME') {
            console.log('Column transaction_id already exists.');
        } else {
            console.error('Error adding column:', err);
        }
    } else {
        console.log('Column transaction_id added successfully.');
    }
    db.end();
});
