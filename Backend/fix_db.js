import db from './config/db.js';

const sql = "ALTER TABLE payments ADD COLUMN transaction_id VARCHAR(100) AFTER payment_method";

db.query(sql, (err, result) => {
    if (err) {
        console.error('Error:', err.message);
    } else {
        console.log('Column added successfully');
    }
    db.end();
});
setTimeout(() => process.exit(0), 5000);
