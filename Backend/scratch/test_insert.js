import db from '../config/db.js';

const mockBooking = {
  user_id: 3,
  company_id: 1,
  from_address: 'Test From',
  to_address: 'Test To',
  inventory_images: 'test1.jpg,test2.jpg'
};

const sql = `INSERT INTO bookings (user_id, company_id, from_address, to_address, inventory_images, status) VALUES (?, ?, ?, ?, ?, 'Pending')`;
const values = [mockBooking.user_id, mockBooking.company_id, mockBooking.from_address, mockBooking.to_address, mockBooking.inventory_images];

db.query(sql, values, (err, result) => {
  if (err) {
    console.error("Manual Insert Failed:", err.message);
  } else {
    console.log("Manual Insert Success! ID:", result.insertId);
    db.query("SELECT inventory_images FROM bookings WHERE id = ?", [result.insertId], (err2, rows) => {
      console.log("Verified Data in DB:", rows[0]);
      process.exit();
    });
  }
});
