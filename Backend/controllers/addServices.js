import db from '../config/db.js';

export const addUser = (req, res) => {
  const { name, email, mobile, password } = req.body;
  const sql = "INSERT INTO users (name, email, mobile, password) VALUES ( ?, ?, ?, ? )";
  const values = [name, email, mobile, password];

  db.query(sql, values, (err, result) => {
    if (err) {
      console.log(err);
      res.status(500).json("SERVER ERROR");
    } else {
      res.status(200).json("REGISTRATION SUCCESS");
    }
  });
};
