# Server

## Run locally

1. Copy `.env.example` to `.env` and set the GitHub OAuth values.
2. Make sure MongoDB is running.
3. Run `npm install` and `npm run dev`.

The GitHub OAuth callback must be registered as:

`http://localhost:5000/api/auth/github/callback`

## DSA sheet catalog

The initial catalog includes:

- Striver A2Z
- Love Babbar 450
- NeetCode 150
- Striver SDE Sheet
- Grind 75 / Blind 75
- LeetCode Top Interview 150

Sheet metadata is defined in `data/dsaSheets.js`. Problem records and per-user completion progress will be added through the DSA data model.