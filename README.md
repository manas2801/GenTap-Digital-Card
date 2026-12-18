
# GenTap – Digital Business Card Platform

**Your Digital Identity. Connected.**

GenTap is a modern digital business card platform designed to make professional identity sharing simple and convenient.

It allows professionals to create and share a digital profile containing their contact information, professional details, social media links, services, and portfolio projects through a single shareable link or QR code.

Built using React and Vite, GenTap combines a modern interface, profile management dashboard, contact-sharing functionality, and QR-code-based profile access.

---

## Features

### 1. Digital Business Profile
- Personalized profile with name, photograph, designation, and company.
- Professional introduction and biography.
- Contact information and website links.
- Social media profile links.
- Services and expertise section.
- Featured projects and portfolio showcase.

### 2. Contact Sharing
- Download contact information as a `.vcf` file.
- Direct phone calling.
- WhatsApp connection.
- Email and website access.
- Copy and share profile link.

### 3. QR Code Integration
- Generate a QR code for the digital profile.
- Display and hide the QR code.
- Download the QR code as an SVG file.
- Allow visitors to scan and access the profile.

### 4. User Dashboard
- Profile overview.
- Edit personal information.
- Update contact details.
- Manage social links.
- Customize profile appearance.
- Preview the digital business card.

### 5. Modern UI/UX
- Forest green, cream, and golden color palette.
- Responsive interface.
- Modern typography.
- Interactive profile elements.
- Dedicated public profile and dashboard layouts.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Development server and build tool |
| JavaScript | Application functionality |
| HTML5 | Application structure |
| CSS3 | Styling and responsive UI |
| QRCode.react | QR code generation |
| Browser LocalStorage | Local profile data storage |
| Vercel | Deployment and hosting |
| Git & GitHub | Version control |

---

## Project Structure

```text
NEXORA-Digital-Card/
│
├── public/
│   ├── favicon.svg
│   ├── icons.svg
│   └── gentap-logo.webp
│
├── src/
│   ├── assets/
│   │   ├── manas-profile.jpeg
│   │   ├── project-branding.png
│   │   ├── project-website.png
│   │   └── project-strategy.png
│   │
│   ├── App.jsx
│   ├── App.css
│   ├── Dashboard.jsx
│   ├── Dashboard.css
│   ├── index.css
│   └── main.jsx
│
├── index.html
├── package.json
└── README.md
```

---

## Installation & Setup

Make sure Node.js and npm are installed.

### 1. Clone the repository

```bash
git clone https://github.com/manas2801/NEXORA-Digital-Card.git
```

### 2. Navigate to the project directory

```bash
cd NEXORA-Digital-Card
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

### 5. Create a production build

```bash
npm run build
```

---

## Project Status

**Current Stage:** Frontend prototype and deployment.

GenTap currently provides a digital profile, contact-sharing features, QR code generation, and a profile management dashboard.

Profile information is stored locally in the browser using LocalStorage.

Backend services, user authentication, cloud database storage, and physical NFC card programming are not yet implemented.

---

## Future Enhancements

- Backend integration using Django and REST APIs.
- PostgreSQL database integration.
- Secure user registration and authentication.
- Multiple user accounts and individual profile URLs.
- Cloud-based profile storage.
- Admin dashboard for managing users.
- Profile analytics and scan tracking.
- Custom themes and branding options.
- NFC-enabled physical business cards.

---

## Live Demo

**Live Website:** https://nexora-digital-card.vercel.app

**GitHub Repository:**  
https://github.com/manas2801/NEXORA-Digital-Card

---

## Developer

**Manas Mayank**  
Marketing Executive | Web Development & Digital Technology

- **Portfolio:** https://manas-portfolio-wheat.vercel.app/
- **LinkedIn:** https://www.linkedin.com/in/mayankmanas28/
- **Instagram:** https://www.instagram.com/manas__82/
- **Email:** mayank.manas.2801@gmail.com

---

**GenTap – Your Digital Identity, One Tap Away.**

© 2026 GenTap. All Rights Reserved.
