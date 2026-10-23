# SkinLova

A full-stack skincare e-commerce store (MERN stack) with AI-powered skin analysis.

## Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS, Framer Motion
- **Backend:** Node.js, Express 5, MongoDB (Mongoose 9)
- **Features:** Auth (JWT), Products, Cart, Wishlist, Orders, Reviews, Razorpay payments, Cloudinary images, Skin Analysis (Gemini AI)

## Getting Started

### Backend

```bash
cd server
npm install
npm run dev   # runs on http://localhost:8080
```

### Frontend

```bash
cd client
npm install
npm run dev   # runs on http://localhost:5173
```

> Frontend proxies `/api` → `http://localhost:8080` in development.

## Environment Variables

Copy `server/.env` accordingly with your values for:

- `MONGO_URI` – MongoDB connection string
- `JWT_SECRET` – secret for signing tokens
- `GEMINI_API_KEY` – Google Gemini API key (skin analysis)
- `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET`
- `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET`
- `EMAIL_USER` / `EMAIL_PASS` – SMTP credentials