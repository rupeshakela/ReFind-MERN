# ReFind – Frontend

The frontend of **ReFind**, a peer-to-peer second-hand marketplace built using React and Vite.

ReFind allows users to explore product listings, search by category, create their own listings, and manage products through a responsive user interface.

## 🚀 Features

- **User Authentication** – User registration, login, and logout.
- **Product Listings** – Browse available second-hand products.
- **Search & Filtering** – Find products and filter them by category.
- **Product Details** – View product descriptions, prices, images, and seller information.
- **Create Listings** – Add new products with image uploads.
- **Edit Products** – Update existing product information.
- **Delete Products** – Remove your own product listings.
- **Protected Actions** – Authentication and ownership-based access.
- **Responsive Design** – User-friendly interface across different screen sizes.

## 🛠️ Tech Stack

- React
- Vite
- JavaScript (ES6+)
- HTML5
- CSS3
- Bootstrap
- Fetch API

## 📁 Project Structure

```text
frontend/
│
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── pages/
│   ├── config.js
│   ├── App.jsx
│   └── main.jsx
│
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

## ⚙️ Getting Started

### Prerequisites

- Node.js
- npm
- ReFind backend server

### 1. Clone the repository

```bash
git clone https://github.com/rupeshakela/ReFind-MERN.git
```

### 2. Navigate to the frontend directory

```bash
cd ReFind-MERN/frontend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure the backend URL

The frontend uses `http://localhost:8080` as its default backend URL.

To configure a different backend URL, create a `.env` file:

```env
VITE_API_URL=http://localhost:8080
```

### 5. Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

## 🏗️ Production Build

Create an optimized production build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## 🔗 Backend Integration

The frontend communicates with the ReFind backend through HTTP requests.

- Handles user authentication and session-based requests.
- Fetches and displays product information.
- Sends requests for creating, updating, and deleting listings.
- Supports product image uploads.
- Uses credentialed requests for session-based authentication.

## 👨‍💻 Author

**Rupesh Kumar**

- GitHub: [@rupeshakela](https://github.com/rupeshakela)
- Repository: [ReFind-MERN](https://github.com/rupeshakela/ReFind-MERN)

---

If you find this project interesting, consider giving it a ⭐ on GitHub.
