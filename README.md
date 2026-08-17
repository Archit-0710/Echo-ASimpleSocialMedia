# Echo

Echo is a full-stack media-sharing app built with a FastAPI backend and a React/Vite frontend. Users can create accounts, sign in, publish image or video posts with captions, browse the feed, and delete their own posts.

## Tech stack

- **Backend:** FastAPI, FastAPI Users, SQLAlchemy async, SQLite
- **Frontend:** React, Vite, Lucide icons
- **Media storage:** ImageKit
- **Authentication:** JWT bearer tokens

## Project structure

```text
app/                 FastAPI app, database models, authentication, and media endpoints
main.py              Backend entry point
frontend/            React client
frontend/src/api.js  Frontend API client
```

## Prerequisites

- Python 3.11 or later
- Node.js 18 or later
- An ImageKit private key

## Configure the backend

Create a `.env` file in the project root:

```env
IMAGEKIT_PRIVATE_KEY=your_imagekit_private_key
```

Install the Python dependencies:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Start FastAPI:

```powershell
python main.py
```

The API starts at `http://localhost:8000`. The SQLite database (`test.db`) is created automatically when the application starts.

## Run the frontend

In a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the URL printed by Vite, normally `http://localhost:5173`.

During development, Vite proxies frontend API calls to FastAPI on port 8000. This means the current backend can run without any CORS changes.

## Available API features

| Feature | Endpoint |
| --- | --- |
| Register | `POST /auth/register` |
| Sign in | `POST /auth/jwt/login` |
| View feed | `GET /feed` |
| Upload media | `POST /upload` |
| Delete your post | `DELETE /posts/{post_id}` |

Authenticated requests use a JWT in the `Authorization: Bearer <token>` header. The React app handles this automatically after sign-in.

## Build the frontend

Create an optimized static frontend build with:

```powershell
cd frontend
npm run build
```

The output is written to `frontend/dist/`.
