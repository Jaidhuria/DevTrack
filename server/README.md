# Server

## Run locally

1. Copy `.env.example` to `.env` and set the GitHub OAuth values.
2. Make sure MongoDB is running.
3. Run `npm install` and `npm run dev`.

The GitHub OAuth callback must be registered as:

`http://localhost:5000/api/auth/github/callback`

## Coding profiles

Authenticated requests can manage the coding profiles shown on the home dashboard:

- `PUT /api/dashboard/profiles` with `{ "profiles": [{ "platform": "codeforces", "handle": "tourist" }] }`
- `GET /api/dashboard` to retrieve profile links, live stats, and `profileSummary`

Supported platforms are `codeforces`, `leetcode`, `atcoder`, `codechef`, `hackerrank`, `geeksforgeeks`, `github`, `codingninjas`, `interviewbit`, and `kaggle`. Live public stats are currently fetched for Codeforces, LeetCode, and AtCoder; the remaining platforms return their public profile links until a stable public stats API is available.

## DSA sheet catalog

The initial catalog includes:

- Striver A2Z
- Love Babbar 450
- NeetCode 150
- Striver SDE Sheet
- Grind 75 / Blind 75
- LeetCode Top Interview 150

Sheet metadata is defined in `data/dsaSheets.js`. Problem records and per-user completion progress will be added through the DSA data model.