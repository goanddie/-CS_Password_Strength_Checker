# CyberGuard: Password Strength Analyzer & Security Generator

A modern, web-based Cyber Security tool designed to evaluate password strength, estimate brute-force cracking resistance, calculate cryptographic entropy, generate SHA-256 hashes, and generate cryptographically secure passwords.

---

## 📌 Project Overview
- **Area**: Cyber Security Awareness & Password Management
- **Problem Statement**: Many users create weak, predictable passwords, exposing their accounts to credential stuffing, dictionary attacks, and brute-force hacking.
- **Solution**: An interactive web application that provides real-time security assessment, actionable recommendations, and customizable strong password generation using Web Crypto API.

---

## ✨ Features
1. **Real-Time Password Strength Assessment**: Visual meter with color-coded grading (Very Weak to Very Strong).
2. **Entropy & Crack Time Computation**: Calculates mathematical entropy (bits) and estimates offline GPU brute-force crack duration.
3. **Common Pattern & Breach Detection**: Flags common passwords (`123456`, `password`), keyboard patterns (`qwerty`), and repeating character sets.
4. **Cryptographic SHA-256 Hash Preview**: Real-time hash generation using native Web Crypto API (`crypto.subtle`).
5. **Customizable Password Generator**: Uses `crypto.getRandomValues()` to generate strong, unbiased random passwords with length controls (8-64 chars) and character exclusion filters.
6. **Actionable Security Guidance**: Dynamic checklist and security tips guiding users to construct robust credentials.

---

## 🛠️ Technology Stack
- **Frontend**: HTML5, CSS3 (CSS Variables, Flexbox/Grid Layout)
- **Scripting**: JavaScript (ES6+, DOM Manipulation, Event Listeners)
- **Security Engine**: Web Crypto API (`crypto.getRandomValues`, `crypto.subtle.digest`)
- **Icons**: FontAwesome 6.4

---

## 🚀 How to Run Locally
1. Clone or download this repository.
2. Open `index.html` directly in any standard browser (Chrome, Firefox, Edge, Safari).
3. Alternatively, serve via Python simple server:
   ```bash
   python -m http.server 8000
   ```
4. Access at `http://localhost:8000`.

---

## 📜 License
This project is created for educational purposes as part of the Cyber Security Final Project.
