# 🌸 Bloom & Blossom

A full-stack floral e-commerce application designed to provide a beautiful, intuitive, and responsive online flower shopping experience.

Bloom & Blossom combines a modern storefront, customer authentication, shopping cart functionality, order management, and a dedicated administration dashboard.

> This application was developed as an educational and portfolio project.

---

## ✨ Features

### Customer Storefront

- Responsive and modern user interface
- Flower browsing and category filtering
- Product search and sorting
- Product details
- Shopping cart and wishlist
- Customer registration and login
- Customer account management
- Checkout and order confirmation
- Personal order history
- Contact and inquiry form

### Admin Dashboard

- Dashboard statistics
- Product management
- Add new products
- Update product prices and stock
- Archive and restore products
- Customer order management
- Order status updates
- Low-stock monitoring

---

## 🛠️ Technology Stack

### Frontend

- React
- TypeScript
- Vite
- React Router
- Lucide React
- CSS

### Backend

- Node.js
- Express.js
- TypeScript
- REST API
- Mongoose

### Database

- MongoDB
- MongoDB Atlas

### Security

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Protected API endpoints
- Request validation
- Rate limiting
- Server-side order price validation
- Environment variable management

---

## 🏗️ System Architecture

```mermaid
flowchart LR
    A[Customer / Admin] --> B[React Frontend]
    B --> C[Express REST API]
    C --> D[Mongoose]
    D --> E[(MongoDB Atlas)]
```

---

## 📂 Project Structure

```text
bloom-and-blossom/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── context/
│   ├── data/
│   └── pages/
├── server/
│   └── src/
│       ├── middleware/
│       ├── models/
│       └── routes/
├── package.json
├── vite.config.ts
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js compatible with the project dependencies
- npm
- MongoDB Atlas account
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/akithmamanumi1-ui/bloom-and-blossom.git
cd bloom-and-blossom
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Install Backend Dependencies

```bash
cd server
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the `server` directory.

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
APP_ORIGIN=http://localhost:5173
```

Never commit real environment variables, passwords, or database credentials to GitHub.

### 5. Seed the Database

For a new development database, review the seed script before running:

```bash
npm run seed
```

### 6. Start the Backend

Inside the `server` directory:

```bash
npm run dev
```

### 7. Start the Frontend

Open another terminal in the project root:

```bash
npm run dev
```

Frontend:

http://localhost:5173

Backend:

http://127.0.0.1:5000

---

## 📦 Build

Frontend:

```bash
npm run build
```

Backend:

```bash
cd server
npm run build
```

---

## 🌐 Deployment

Live demo: Coming soon.

---

## 📝 Project Notes

- Cash on Delivery is implemented for demonstration purposes.
- No real online payment is collected.
- Contact messages are stored in the database.
- Automated email delivery is not currently implemented.
- The application is intended for educational and portfolio use.

---

## 👩‍💻 Developer

Developed by **Akithma K M**

GitHub: [akithmamanumi1-ui](https://github.com/akithmamanumi1-ui)

---

<p align="center">
  🌸 Bloom & Blossom — Let every moment bloom.
</p>
