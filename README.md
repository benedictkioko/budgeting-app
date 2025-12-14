# Envelope Budget App

A simple personal budgeting application using the envelope budgeting method. Track your income and allocate funds to different spending categories (envelopes).

## Features

- Set and track total income
- Create budget envelopes (categories like Groceries, Rent, Entertainment)
- Add funds to envelopes from your income
- Deduct funds when you spend from an envelope
- Persistent SQLite database storage
- Simple web interface with HTML forms

## Technologies

- **Node.js** with Express.js
- **SQLite3** for database
- HTML forms for user interaction

## Prerequisites

- Node.js (v14 or higher recommended)
- npm

## Installation

1. Clone or navigate to the project directory:
```bash
cd /path/to/envelope-app
```

2. Install dependencies:
```bash
npm install express sqlite3
```

## Usage

1. Start the server:
```bash
node server.js
```

2. Open your browser and navigate to:
```
http://localhost:3000
```

3. Use the web interface to:
   - Set your total income
   - Add funds to envelopes (allocate budget)
   - Deduct funds from envelopes (track spending)

## Database Schema

### `income` table
| Column | Type    | Description                    |
|--------|---------|--------------------------------|
| id     | INTEGER | Primary key (autoincrement)    |
| amount | REAL    | Total income amount            |

*Note: Single row table - only one income record is maintained*

### `envelopes` table
| Column  | Type    | Description                    |
|---------|---------|--------------------------------|
| id      | INTEGER | Primary key (autoincrement)    |
| name    | TEXT    | Envelope name (e.g., Groceries)|
| balance | REAL    | Current balance in envelope    |

## Routes

| Method | Path            | Description                          |
|--------|-----------------|--------------------------------------|
| GET    | /               | Display dashboard with envelopes     |
| POST   | /set-income     | Update total income amount           |
| POST   | /add-funds      | Add funds to specific envelope       |
| POST   | /deduct-funds   | Deduct funds from specific envelope  |

## Example Usage

### Set Income
```bash
curl -X POST http://localhost:3000/set-income \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "amount=5000"
```

### Add Funds to Envelope
```bash
curl -X POST http://localhost:3000/add-funds \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "id=1&amount=500"
```

### Deduct Funds from Envelope
```bash
curl -X POST http://localhost:3000/deduct-funds \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "id=1&amount=50"
```

## Project Structure

```
envelope-app/
├── server.js       # Main application file
├── budget.db       # SQLite database (created on first run)
├── package.json    # Project dependencies
└── README.md       # This file
```

## Notes

- The database file `budget.db` is created automatically on first run
- Default envelopes (Groceries, Rent, Entertainment) are seeded if the database is empty
- All monetary values are stored as numbers (REAL type in SQLite)
- The app uses `express.urlencoded()` middleware to parse HTML form submissions

## Future Enhancements

- Add envelope creation/deletion functionality
- Implement transfer between envelopes
- Add transaction history
- Include date tracking for transactions
- Add input validation and error handling
- Create a REST API with JSON responses
- Add authentication and multiple user support

## License

MIT
