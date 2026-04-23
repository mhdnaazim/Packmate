import db from "../config/db.js";

// Common login: try admin → company → user, return first match
export const login = (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }

    // 1. Try admin
    const adminSql = "SELECT id, email, name FROM admin WHERE email = ? AND password = ?";
    db.query(adminSql, [email, password], (err, adminResults) => {
        if (err) {
            console.error('[auth] login admin check error:', err.message);
            return res.status(500).json({ error: 'Error during login' });
        }
        if (adminResults.length > 0) {
            return res.status(200).json({ message: 'Login successful', admin: adminResults[0] });
        }

        // 2. Try company
        const companySql = "SELECT id, email, name, approved FROM companies WHERE email = ? AND password = ?";
        db.query(companySql, [email, password], (err, companyResults) => {
            if (err) {
                console.error('[auth] login company check error:', err.message);
                return res.status(500).json({ error: 'Error during login' });
            }
            if (companyResults.length > 0) {
                return res.status(200).json({ message: 'Login successful', company: companyResults[0] });
            }

            // 3. Try user
            const userSql = "SELECT * FROM users WHERE email = ? AND password = ?";
            db.query(userSql, [email, password], (err, userResults) => {
                if (err) {
                    console.error('[auth] login user check error:', err.message);
                    return res.status(500).json({ error: 'Error during login' });
                }
                if (userResults.length > 0) {
                    return res.status(200).json({ message: 'Login successful', user: userResults[0] });
                }

                res.status(401).json({ error: 'Invalid email or password' });
            });
        });
    });
};

export const userLogin = (req, res) => {
    const { email, password } = req.body;
    const sql = "SELECT * FROM users WHERE email = ? AND password = ?";
    const values = [email, password];

    db.query(sql, values, (err, results) => {
        if (err) {
            console.error('[auth] userLogin DB error:', err.message);
            res.status(500).json({ error: 'Error during login' });
            return;
        }

        if (results.length === 0) {
            res.status(401).json({ error: 'Invalid email or password' });
            return;
        }

        const user = results[0];
        res.status(200).json({ message: 'Login successful', user });
    });
};

// Admin login (plain text - for college project)
export const adminLogin = (req, res) => {
    const { email, password } = req.body;
    const sql = "SELECT id, email, name FROM admin WHERE email = ? AND password = ?";
    db.query(sql, [email, password], (err, results) => {
        if (err) {
            console.error('[auth] adminLogin DB error:', err.message);
            return res.status(500).json({ error: 'Error during login' });
        }
        if (results.length === 0) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        const admin = results[0];
        res.status(200).json({ message: 'Admin login successful', admin });
    });
};

// Company login (plain text - for college project)
export const companyLogin = (req, res) => {
    const { email, password } = req.body;
    const sql = "SELECT id, email, name, approved FROM companies WHERE email = ? AND password = ?";
    db.query(sql, [email, password], (err, results) => {
        if (err) {
            console.error('[auth] companyLogin DB error:', err.message);
            return res.status(500).json({ error: 'Error during login' });
        }
        if (results.length === 0) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        const company = results[0];
        res.status(200).json({ message: 'Company login successful', company });
    });
};
