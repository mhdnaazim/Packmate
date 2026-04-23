import db from '../config/db.js';

db.query("SELECT id, user_id, company_id, inventory_images FROM bookings ORDER BY id DESC LIMIT 5", (err, rows) => {
  if (err) {
    console.error("Error fetching data:", err.message);
  } else {
    console.log("Recent Bookings Data:");
    console.table(rows);
  }
  process.exit();
});
