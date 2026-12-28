# ReFind – Backend

The backend of **ReFind**, a peer-to-peer second-hand marketplace built using Node.js, Express.js, and MongoDB.

It provides RESTful APIs to manage users, product listings, authentication, authorization, and image uploads. It also handles database operations and session management for the React frontend.

## 🚀 Features

- **User Authentication** – User registration and login using Passport.js Local Strategy.
- **Password Hashing** – Secure password hashing and verification using bcrypt.
- **Session Management** – Persistent user sessions using Express Session and MongoDB.
- **Product Management** – Create, retrieve, update, and delete product listings.
- **Authorization** – Restricts protected operations to authenticated users and product owners.
- **Image Uploads** – Handles product image uploads using Multer and Cloudinary.
- **Input Validation** – Validates incoming data using Joi.
- **Database Integration** – Stores user and product data using MongoDB and Mongoose.
- **RESTful APIs** – Provides endpoints for frontend communication.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| MongoDB | NoSQL database |
| Mongoose | Database modeling |
| Passport.js | Authentication |
| bcrypt | Password hashing |
| Express Session | Session management |
| connect-mongo | Session storage |
| Multer | File upload handling |
| Cloudinary | Cloud image storage |
| Joi | Input validation |
| dotenv | Environment configuration |
| CORS | Cross-origin resource sharing |
| method-override | HTTP method override |

## 📁 Project Structure

```text
backend/
│
├── config/              # Application configurations
├── models/              # Mongoose database models
├── routes/              # Route modules (if present)
├── middleware/          # Custom middleware (if present)
├── app.js               # Express application entry point
├── passport-config.js   # Passport authentication setup
├── schema.js            # Joi validation schemas
├── package.json
└── package-lock.json
```

## ⚙️ Getting Started

### Prerequisites

- Node.js
- npm
- MongoDB database
- Cloudinary account

### 1. Clone the repository

```bash
git clone https://github.com/rupeshakela/ReFind-MERN.git
```

### 2. Navigate to the backend directory

```bash
cd ReFind-MERN/backend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the backend directory and configure the required environment variables.

Keep your database connection string, session secret, and Cloudinary credentials private. Never commit your `.env` file to GitHub.

### 5. Start the development server

```bash
npm run dev
```

The backend server runs at:

```text
http://localhost:8080
```

## 🔌 API Endpoints

The following endpoints represent the main backend operations.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/signin` | Register a new user |
| POST | `/login` | Authenticate a user |
| GET | `/logout` | Log out the current user |
| GET | `/auth/me` | Get the logged-in user |
| GET | `/prds` | Retrieve all products |
| GET | `/prds/:id` | Retrieve a specific product |
| POST | `/prds/new` | Create a product listing |
| PATCH | `/prds/:id/edit` | Update a product |
| DELETE | `/prds/:id` | Delete a product |

## 🔐 Authentication & Authorization

ReFind uses Passport.js with Local Strategy for user authentication.

- User passwords are hashed using bcrypt.
- Passport.js verifies user credentials.
- Express Session maintains authenticated sessions.
- MongoDB stores session information through connect-mongo.
- Protected routes require an authenticated user.
- Product ownership is verified before allowing update or delete operations.

## ☁️ Image Upload Workflow

Product images are uploaded and stored using Multer and Cloudinary.

1. The frontend sends product information and an image.
2. Multer processes the uploaded image.
3. The backend uploads the image to Cloudinary.
4. Cloudinary returns a secure image URL.
5. The image URL is saved in MongoDB with the product information.

## 🗄️ Database Models

The application uses Mongoose to interact with MongoDB.

**User Model**
- Username
- Email
- Hashed password

**Product Model**
- Description
- Price
- Category
- Image URL
- Seller information
- User reference

## 🔗 Frontend Integration

The backend communicates with the React frontend through HTTP requests.

- Backend URL: `http://localhost:8080`
- Frontend URL: `http://localhost:5173`
- CORS allows requests from the configured frontend origin.
- Session-based requests support credentialed cookies.

## 🔒 Security

- Passwords are stored as hashes.
- Sensitive configuration is managed through environment variables.
- Joi validates incoming request data.
- Authentication and authorization protect restricted operations.
- Product ownership checks prevent unauthorized modifications.

## 👨‍💻 Author

**Rupesh Kumar**

- GitHub: [@rupeshakela](https://github.com/rupeshakela)
- Repository: [ReFind-MERN](https://github.com/rupeshakela/ReFind-MERN)

---

If you find this project interesting, consider giving it a ⭐ on GitHub.
