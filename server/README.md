# Server

## Run locally

1. Copy `.env.example` to `.env` and set the GitHub OAuth values.
2. Make sure MongoDB is running.
3. Run `npm install` and `npm run dev`.

The GitHub OAuth callback must be registered as:

`http://localhost:5000/api/auth/github/callback`