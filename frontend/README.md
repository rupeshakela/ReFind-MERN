# ReFind Frontend

React + Vite frontend for the ReFind marketplace.

## Run locally

1. Start the ReFind Express backend on `http://localhost:8080`.
2. In this folder, install frontend dependencies:

   ```bash
   npm install
   ```

3. Start Vite:

   ```bash
   npm run dev
   ```

4. Open the URL printed by Vite (normally `http://localhost:5173`).

## Backend URL

The frontend uses `http://localhost:8080` by default. To change it, create a `.env` file in this folder:

```env
VITE_API_URL=http://localhost:8080
```

The backend must allow credentialed requests from the frontend origin and must use the same session cookie settings described in its own setup instructions.

## Current backend integration notes

- Product listing, product details, create, edit, delete, login, signup and logout are connected to the existing backend routes.
- The current backend `/profile` route returns an EJS page rather than JSON, so the React Profile page is an explanatory placeholder until a JSON profile endpoint is added.
- The current backend `/buy` route renders a missing EJS template and has no checkout API. The React Buy page therefore explains that checkout is not implemented yet.
- Edit and delete use normal browser form submissions with the backend's existing `method-override` behavior.
