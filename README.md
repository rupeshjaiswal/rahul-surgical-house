# Rahul Surgical House

A modern, responsive surgical and medical equipment website designed to make quality medical products accessible to hospitals, clinics, laboratories, healthcare professionals, and individuals.

## 🌐 Live Website

**Live Demo:** [Rahul Surgical House](https://rahul-surgical-house-rjdo506ak-rupeshjaiswals-projects.vercel.app/)

## 📌 About the Project

Rahul Surgical House is a web-based platform developed to showcase and manage surgical instruments, medical equipment, healthcare supplies, and related products.

The platform provides a user-friendly interface for browsing products and categories, along with a dedicated admin dashboard for managing website content and inventory.

## ✨ Features

- Modern and responsive user interface
- Homepage with featured content
- Product listing and browsing
- Product categories management
- Admin dashboard
- Admin authentication and protected routes
- Add, edit, and manage products
- Create and manage product categories
- Firebase integration
- About and Contact pages
- Responsive layout for desktop, tablet, and mobile devices
- Live deployment using Vercel

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Development and build tool |
| JavaScript | Application logic |
| CSS3 | Styling and responsive design |
| Firebase | Backend services and integration |
| Firebase Authentication | Admin authentication |
| Cloud Firestore | Database management |
| Firebase Storage | File and image storage |
| ESLint | Code quality and linting |
| Git & GitHub | Version control |
| Vercel | Hosting and deployment |

## 📂 Project Structure

```text
rahul-surgical-house/
│
├── public/
│   └── images and icons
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

## 🚀 Getting Started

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

Create a `.env` file in the root directory and add your Firebase configuration:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

Make sure your `src/firebase.js` uses these environment variables.

**Security Note:** Never upload private service account keys, passwords, or sensitive credentials to GitHub. Configure environment variables in Vercel for production deployment.

### 5. Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal to view the website.

## 📜 Available Scripts

```bash
npm run dev       # Start development server
npm run build     # Build for production
npm run preview   # Preview production build
npm run lint      # Run ESLint
```

## ☁️ Deployment

The project is deployed using **Vercel**.

To deploy updates:

1. Push your latest changes to GitHub.
2. Make sure your GitHub repository is connected to Vercel.
3. Vercel will automatically build and deploy the latest changes.

**Production Website:** https://rahul-surgical-house-rjdo506ak-rupeshjaiswals-projects.vercel.app/

## 🔮 Future Improvements

- Shopping cart functionality
- Online ordering system
- Payment gateway integration
- Advanced product search and filtering
- Customer account management
- Order tracking
- Improved inventory management
- Customer reviews and ratings

## 📦 Repository

**GitHub:** [rahul-surgical-house](https://github.com/rupeshjaiswal/rahul-surgical-house)

## 👨‍💻 Developer

**Rupesh Jaiswal**

GitHub: [@rupeshjaiswal](https://github.com/rupeshjaiswal)

---

© 2026 Rahul Surgical House. All Rights Reserved.
