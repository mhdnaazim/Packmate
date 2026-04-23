import db from './config/db.js';
import fs from 'fs';

const logFile = './db_debug_backend.log';
const log = (msg) => {
    console.log(msg);
    fs.appendFileSync(logFile, msg + '\n');
};

log('Starting DB Check from Backend folder...');
db.query("SHOW TABLES", (err, results) => {
    if (err) {
        log('Connection Error: ' + err.message);
    } else {
        log('Tables found successfully');
        db.query("DESCRIBE payments", (err2, results2) => {
            if (err2) {
                log('Describe Error: ' + err2.message);
            } else {
                log('Payments Schema: ' + JSON.stringify(results2));
            }
            db.end();
        });
    }
});
setTimeout(() => {
    log('Timeout reached. Closing.');
    process.exit(0);
}, 5000);
