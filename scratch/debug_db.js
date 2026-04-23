import db from '../Backend/config/db.js';
import fs from 'fs';

const logFile = './db_debug.log';
const log = (msg) => {
    console.log(msg);
    fs.appendFileSync(logFile, msg + '\n');
};

log('Starting DB Check...');
db.query("SHOW TABLES", (err, results) => {
    if (err) {
        log('Connection Error: ' + err.message);
        log('Error Code: ' + err.code);
    } else {
        log('Tables found: ' + JSON.stringify(results));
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
