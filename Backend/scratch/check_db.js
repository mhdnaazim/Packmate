import db from '../config/db.js';

db.query("DESCRIBE bookings", (err, rows) => {
  if (err) {
    console.error("Error describing bookings:", err.message);
  } else {
    console.log("Bookings Table Structure:");
    console.table(rows.map(r => ({ Field: r.Field, Type: r.Type })));
  }
  process.exit();
});
