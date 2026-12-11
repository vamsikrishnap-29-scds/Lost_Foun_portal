# Campus Lost and Found Portal

Sai University | School of Computing and Data Science | Web Technology and Internet Programming (2026-27)

A full-stack web app where students report lost/found items, search listings, submit claims and track recovery.

**Stack:** HTML5, CSS3, JavaScript ES6+ modules (Fetch API, async/await) | Node.js + Express | MongoDB (Mongoose) | JWT + bcrypt | Postman | Git/GitHub

## Features
- Home page with recent items, keyword search, filters (category, location, type) and date sorting
- Registration, login, logout, JWT-protected routes, role-based access (user/admin)
- Report lost/found items with optional image upload (JPG/PNG/WEBP, 2 MB)
- Claim management: submit, approve, reject (owner or admin); approving returns the item and auto-rejects other pending claims
- User dashboard (my listings, claims on my listings, claims I made)
- Admin dashboard with statistics, category chart, and listing/claim management
- **Custom feature:** duplicate-item alert (warns while reporting if similar open items exist) + date sorting + dashboard category chart

## Run locally
```bash
npm install
cp .env.example .env      # set MONGO_URI and JWT_SECRET
npm run seed              # 12 sample items + demo users
npm start                 # http://localhost:3000
```
Demo logins: `admin@sai.edu / Admin@123` and `student@sai.edu / Student@123`

## API summary
| Method | Route | Access |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Public |
| GET | /api/auth/me | User |
| GET | /api/items (q, category, location, type, status, sort, page) | Public |
| GET | /api/items/similar, /api/items/:id | Public |
| GET | /api/items/mine | User |
| POST | /api/items | User |
| PUT/DELETE | /api/items/:id | Owner/Admin |
| POST | /api/claims | User (not own item) |
| GET | /api/claims/mine, /api/claims/received | User |
| PATCH | /api/claims/:id | Item owner/Admin |
| GET | /api/admin/stats, /api/admin/claims | Admin |

## Postman testing
Import `postman/LostFound.postman_collection.json`, run `npm run seed`, then run the whole collection (17 requests with test scripts). Screenshot the runner results as evidence.

## Security
bcrypt password hashing, JWT auth, role checks, input validation (client + server), regex-escaped search, Helmet headers, auth rate limiting, upload type/size limits, output escaping in the frontend.

## Deployment (Render + MongoDB Atlas)
1. Create a MongoDB Atlas cluster and database user. Configure Atlas network access so Render can connect, then copy the connection string for the `lostfound` database.
2. Push the repository to GitHub and create a Render **Web Service** from it. Render detects `render.yaml` and configures the Node.js service; do not create a Static Site.
3. In the Render service environment, set `MONGO_URI` to the Atlas connection string. Render generates `JWT_SECRET` automatically. The service listens on Render's `PORT` and exposes `/health` for health checks.
4. To add demo data, run `npm run seed` locally with `MONGO_URI` set to the Atlas connection string. Seeding clears existing users, items, and claims before inserting samples.
5. Render's free filesystem is ephemeral, so uploaded images may disappear after a restart or redeploy. Use persistent/object storage if uploads must be retained.

## AI-use disclosure
Initial code scaffold was generated with Claude (Anthropic) and then reviewed, tested and understood by the author. *Edit this section to describe your own changes.*
