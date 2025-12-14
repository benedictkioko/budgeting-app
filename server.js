const express = require('express');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const db = new sqlite3.Database('budget.db');

app.use(express.urlencoded({ extended: true }));

// db init
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS income (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        amount NOT NULL
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS envelopes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        balance NOT NULL
    )`);

    // ensure single income row
    db.get(`SELECT COUNT(*) AS count FROM income`, (err, row) => {
        if (row.count === 0) {
            db.run(`INSERT INTO income (amount) VALUES (0)`);
        }
    });

    // seed some envelopes
    db.get(`SELECT COUNT(*) AS count FROM envelopes`, (err, row) => {
        if (row.count === 0) {
            const stmt = db.prepare(`INSERT INTO envelopes (name, balance) VALUES (?, ?)`);
            stmt.run('Groceries', 0);
            stmt.run('Rent', 0);
            stmt.run('Entertainment', 0);
            stmt.finalize();
        }
    });

    console.log('Database initialized');

});

// routes
app.get('/', (req, res) => {
    db.all(`SELECT * FROM envelopes`, (err, envelopes) => {
        db.get(`SELECT amount FROM income LIMIT 1`, (err, incomeRow) => {
            const income = incomeRow ? incomeRow.amount : 0;
            res.send(
                `<h1>Budget App</h1>
                <h2>Available Income: $${income}</h2>
                <form method="POST" action="/set-income">
                    <input type="number" name="amount" placeholder="Set Income" required />
                    <button type="submit">Set Income</button>
                </form>
                <br/>
                <h2>Envelopes</h2>
                <ul>
                    ${envelopes.map(env => `<li>${env.name}: $${env.balance}

                        <form method="POST" action="/add-funds" style="display:inline;">
                            <input type="hidden" name="id" value="${env.id}" />
                            <input type="number" name="amount" placeholder="Allocate" step="0.01" required />
                            <button type="submit">Allocate from Income</button>
                        </form>

                        <form method="POST" action="/deduct-funds" style="display:inline;">
                            <input type="hidden" name="id" value="${env.id}" />
                            <input type="number" name="amount" placeholder="Spend" step="0.01" required />
                            <button type="submit">Spend</button>
                        </form>
                    </li>`).join('')}
                </ul>
                `
            );
        }
        );
    });
});

app.post('/set-income', (req, res) => {
    const amount = parseFloat(req.body.amount);
    db.run(`UPDATE income SET amount = ?`, [amount], function (err) {
        res.redirect('/');
    });
});

app.post('/add-funds', (req, res) => {
    const id = parseInt(req.body.id);
    const amount = parseFloat(req.body.amount);
    
    // Check if enough income available
    db.get(`SELECT amount FROM income LIMIT 1`, (err, incomeRow) => {
        if (err || !incomeRow) {
            return res.send('Error: Could not retrieve income');
        }
        
        const availableIncome = incomeRow.amount;
        
        if (amount > availableIncome) {
            return res.send(`Error: Not enough income. Available: $${availableIncome}, Requested: $${amount}. <a href="/">Go back</a>`);
        }
        
        // Move funds from income to envelope
        db.serialize(() => {
            db.run(`UPDATE income SET amount = amount - ?`, [amount]);
            db.run(`UPDATE envelopes SET balance = balance + ? WHERE id = ?`, [amount, id], function (err) {
                if (err) {
                    return res.send('Error updating envelope');
                }
                res.redirect('/');
            });
        });
    });
});

app.post('/deduct-funds', (req, res) => {
    const id = parseInt(req.body.id);
    const amount = parseFloat(req.body.amount);
    db.run(`UPDATE envelopes SET balance = balance - ? WHERE id = ?`, [amount, id], function (err) {
        res.redirect('/');
    });
});

// start server
const PORT = 3000;  
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

