# ReFind Backend Setup

This backend is prepared to work with the React/Vite frontend on `http://localhost:5173`.

## 1. Requirements
- Node.js 20 or newer
- MongoDB running locally, or a MongoDB Atlas connection string
- Cloudinary account (needed for product image uploads)

## 2. Install
Open a terminal in this backend folder:

```bash
npm install
```

## 3. Environment variables
Copy `.env.example` to `.env` and fill in:
- `MONGODB_URI`
- `SESSION_SECRET`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Do not upload `.env` to GitHub or share it publicly.

## 4. Run
Development mode:

```bash
npm run dev
```

Normal start:

```bash
npm start
```

The API runs at `http://localhost:8080`.

## 5. Frontend
In the React frontend `.env` file, set:

```env
VITE_API_URL=http://localhost:8080
```

Then restart Vite after changing `.env`.

## Important
- Product listing, details, create, edit, delete, signup, login, logout, and basic profile API responses use JSON.
- Product image uploads require valid Cloudinary credentials.
- Profile update supports username and email only.
- A payment/checkout system is not included.
- This ZIP intentionally excludes `.env`, `.git`, and `node_modules`.
