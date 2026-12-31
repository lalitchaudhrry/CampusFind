# CampusFind

A lost and found for a college campus. Students report what they lost or found, CampusFind matches the two, and a secret question checks who the real owner is.

- **Backend** (this folder): Java 21, Spring Boot, Spring Security with JWT, JPA, MySQL
- **Frontend** (`frontend/`): React, GSAP, Three.js

## What it does

- **Reports:** post, edit and delete lost and found items, with a photo. Search by word and type.
- **Matching:** `MatchScorer` compares the type, the shared words, the place and the date, and gives a score with reasons.
- **Claims:** the finder asks a question that only the owner can answer. Contact details appear, to these two people only, once the finder accepts the answer. Both reports then close.
- **Security:** passwords are hashed with BCrypt, only the owner can change a report, and emails and phone numbers are never on public pages.

## Run it

You need Java 21, Node 22 and MySQL.

```bash
export DB_PASSWORD=your-mysql-password
export JWT_SECRET=any-text-with-at-least-32-characters
export DEMO_MODE=true     # optional: made-up items. Wipes the database every night at 3 AM
./mvnw spring-boot:run    # http://localhost:8081

cd frontend && npm install && npm run dev    # http://localhost:5173
```

On Windows PowerShell, use `$env:DB_PASSWORD="..."` instead of `export`.

With `DEMO_MODE`, log in as `demo@campusfind.test` with the password `campusfind-demo`.

Tests: `./mvnw test`. They use an in-memory database, so MySQL is not needed.

## API

| Request | What it does | Login |
| --- | --- | --- |
| `POST /api/auth/register`, `/login` | Returns a token | |
| `GET /api/lost`, `/api/found` | Open reports. Filters: `keyword`, `category`, `page` | |
| `GET /api/lost/{id}`, `/{id}/matches` | One report, and what it matches (same for `found`) | |
| `POST`, `PUT /{id}`, `DELETE /{id}` | Post, edit or delete your report | Yes |
| `GET /api/lost/my-items` | Your reports (same for `found`) | Yes |
| `POST /api/lost/{id}/returned` | Close your lost report | Yes |
| `POST /api/found/{id}/claims` | Claim an item with an answer | Yes |
| `GET /api/claims/received`, `/made` | Claims on your finds, and your own | Yes |
| `POST /api/claims/{id}/accept`, `/reject` | The finder decides | Yes |
| `POST /api/photos` | Upload a photo under 1 MB | Yes |
| `GET /api/stats` | Counts for the home page | |

## Deploy

`deploy/` holds the files for AWS: the API runs as a small container on a shared server behind API Gateway, and the website is on Amplify.

- Website: https://main.d2qtxgbkdh5sqo.amplifyapp.com
- API: https://u6gisvub6e.execute-api.ap-southeast-2.amazonaws.com/api/stats

Build the website with `VITE_API_URL` set to the API address, then upload the contents of `dist` as a zip. To update the API, follow the notes at the top of `deploy/docker-compose.yml`. Build the jar on your own computer, because the server has little memory.
