# Campus Lost & Found — Frontend

This folder is a complete vanilla HTML/CSS/JavaScript frontend for the existing Campus Lost and Found backend.

## Backend expected

The frontend calls:

`http://localhost:5000/api`

It expects the existing backend routes:

- POST `/api/auth/register`
- POST `/api/auth/login`
- GET `/api/items`
- GET `/api/items/:id`
- POST `/api/items`
- GET `/api/items/my/reported`
- POST `/api/claims`
- GET `/api/claims/my`
- GET `/api/claims` (admin)
- PUT `/api/claims/:id/approve` (admin)
- PUT `/api/claims/:id/reject` (admin)
- GET `/api/dashboard`
- GET `/api/admin/dashboard` (admin)
- GET `/api/admin/users` (admin)
- PATCH `/api/admin/items/:id/status` (admin)

## Setup

1. Extract the ZIP.
2. Open the extracted `frontend` folder.
3. Copy/replace the contents into your existing project's empty `frontend/` folder.
4. Do not modify the existing `backend/`, `.env`, `package.json`, or `package-lock.json`.

Your project should look like:

```text
Campus-Lost-and-Found/
├── backend/
├── bckendbackup/
├── frontend/
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── browse.html
│   ├── report.html
│   ├── item.html
│   ├── dashboard.html
│   ├── admin.html
│   ├── README.md
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── api.js
│       ├── common.js
│       └── app.js
├── node_modules/
├── screenshots/
├── .env
├── package.json
└── package-lock.json
```

## Run backend

From the project root:

```bash
cd backend
node server.js
```

Keep this terminal running. The API should be available at `http://localhost:5000`.

## Run frontend

Do not open the HTML files with `file://` if you can avoid it. Serve the frontend with a small local HTTP server.

### Option A — Python

From the `frontend` folder:

```bash
python -m http.server 5500
```

Then open:

`http://localhost:5500/index.html`

### Option B — VS Code Live Server

Open the `frontend` folder in VS Code and use the Live Server extension on `index.html`.

The frontend and backend can run at the same time because the backend already enables CORS.

## Authentication

After login, the frontend stores:

- JWT token in `localStorage` under `clf_token`
- Logged-in user object under `clf_user`

Protected API requests automatically send:

`Authorization: Bearer <JWT>`

Logout clears both values.

## Admin access

The public registration endpoint creates student accounts. To make a registered account an admin, use the existing backend `makeAdmin.js` script described in the backend setup instructions. Then log out and log back in so the frontend receives the admin role in the new JWT/user session.

## Notes

- No backend files were changed by this frontend package.
- No `.env`, `package.json`, or `package-lock.json` is included or changed.
- Image support uses an optional image URL because the current backend accepts an `image` string rather than a multipart file upload.
