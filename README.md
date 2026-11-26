# Rahul Surgical House

A modern, responsive surgical and medical equipment website built to make medical products accessible to hospitals, clinics, laboratories, and healthcare professionals.

## About the Project

Rahul Surgical House is a web-based platform designed for browsing and managing surgical instruments, medical equipment, healthcare supplies, and related products.

The application provides a user-friendly shopping experience along with an admin dashboard for managing products and categories.

## Features

- Modern and responsive user interface
- Home page with featured content
- Product listing and browsing
- Product categories management
- Admin dashboard
- Admin login and protected routes
- Add, edit, and manage products
- Add and manage product categories
- Firebase integration
- About and Contact pages
- Responsive design for desktop and mobile devices

## Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Development and build tool |
| JavaScript | Application logic |
| CSS3 | Styling and responsive design |
| Firebase | Backend services and integration |
| ESLint | Code quality and linting |
| Git & GitHub | Version control |

## Project Structure

```text
rahul-surgical-house/
│
├── public/
│   ├── images and icons
│
├── src/
│   ├── admin/
│   │   ├── AdminLayout.jsx
│   │   ├── AdminLogin.jsx
│   │   ├── Dashboard.jsx
│   │   ├── ManageCategories.jsx
│   │   └── ManageProducts.jsx
│   │
│   ├── assets/
│   │
│   ├── components/
│   │   ├── Header.jsx
│   │   └── Footer.jsx
│   │
│   ├── pages/
│   │   ├── About.jsx
│   │   ├── Brands.jsx
│   │   ├── Categories.jsx
│   │   ├── Contact.jsx
│   │   ├── Home.jsx
│   │   └── Products.jsx
│   │
│   ├── utils/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   ├── firebase.js
│   └── main.jsx
│
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Getting Started

Follow these instructions to run the project locally.

### 1. Clone the repository

```bash
git clone https://github.com/rupeshjaiswal/rahul-surgical-house.git
```

### 2. Navigate to the project folder

```bash
cd rahul-surgical-house
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure Firebase

Configure your Firebase project settings in `src/firebase.js` according to your Firebase project configuration.

Never upload private service account keys, passwords, or other sensitive credentials to GitHub.

### 5. Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal to view the website.

## Available Scripts

```bash
npm run dev       # Start development server
npm run build     # Build for production
npm run preview   # Preview production build
npm run lint      # Run ESLint
```

## Future Improvements

- Shopping cart functionality
- Online ordering system
- Payment gateway integration
- Advanced product search and filtering
- Customer accounts
- Order tracking
- Improved inventory management

## Repository

GitHub: https://github.com/rupeshjaiswal/rahul-surgical-house

## Developer

**Rupesh Jaiswal**

GitHub: [@rupeshjaiswal](https://github.com/rupeshjaiswal)

---

© 2026 Rahul Surgical House. All Rights Reserved.
