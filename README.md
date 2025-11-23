# Flight Booking Web App

![Demo Screenshot](https://raw.githubusercontent.com/your-repo/flight_booking_clg/main/docs/demo.png)

A **production‑ready** flight booking application built with **Flask**, **MySQL**, **HTML**, **CSS**, and **vanilla JavaScript**. It showcases a premium *liquid‑glass* UI with smooth micro‑interactions, a powerful search experience, and a complete booking flow.

---

## ✨ Highlights

### Core Functionality
- **End‑to‑end flight booking** – search, select seats, enter passenger details, mock payment, and receive a booking confirmation.
- **Enhanced search UI** – autocomplete highlights matching text, custom cabin‑class dropdown, and robust passenger validation (max 9 passengers, infant‑on‑lap logic).
- **User authentication** – secure login/sign‑up with password hashing.
- **Dashboard** – view and manage bookings, profile, and booking history.
- **Admin panel** – manage flights, airports, and bookings.

### UI/UX Excellence
- **Liquid‑glass theme** – glassmorphism effects across pages (home, results, dashboard, flight detail) with animated buttons.
- **Micro‑interactions** – hover effects, button animations, and smooth page transitions.
- **Responsive design** – works flawlessly on desktop, tablet, and mobile.
- **Accessibility** – high contrast, keyboard navigation, ARIA labels.

### Technical Stack
- **Backend**: Python 3.11+, Flask, SQLAlchemy, Flask‑Migrate, Flask‑Login, Flask‑WTF, PyMySQL.
- **Frontend**: HTML5, CSS3 (custom design system with CSS variables), vanilla ES6+ JavaScript, Font Awesome 6.
- **Database**: MySQL 8+ with ORM migrations.
- **Testing**: Pytest with unit, integration, and end‑to‑end tests.

---

## 📦 Installation & Setup

### Prerequisites
- Python 3.11+ 
- MySQL 8+ 
- Git

### Steps
```bash
# 1. Clone the repository
git clone <repository‑url>
cd flight_booking_clg/flight_booking_system

# 2. Create a virtual environment
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Configure environment variables
cp env.example .env
# Edit .env with your credentials (FLASK_APP=app, SECRET_KEY, DATABASE_URL, etc.)

# 5. Set up the database
mysql -u root -p -e "CREATE DATABASE flight_booking;"
flask db init
flask db migrate -m "Initial migration"
flask db upgrade

# 6. Load sample data
python seeds/load_sample_data.py

# 7. Run the app
flask run
```
The app will be available at **http://localhost:5000**.

---

## 🗂 Project Structure
```
flight_booking_clg/
├─ app/
│  ├─ __init__.py          # Flask app factory
│  ├─ models/              # SQLAlchemy models
│  ├─ blueprints/          # Flask blueprints (main, auth, api, admin)
│  ├─ templates/           # Jinja2 templates
│  └─ static/              # CSS, JS, images
├─ seeds/                  # Sample data script
├─ migrations/             # DB migrations
├─ tests/                  # Test suite
├─ requirements.txt
├─ env.example
└─ README.md               # This file
```

---

## 🚀 Running Tests
```bash
# Run all tests
pytest

# With coverage report
pytest --cov=app
```

---

## 📦 Deployment (Production)
1. Set `FLASK_ENV=production`.
2. Use **Gunicorn** as the WSGI server.
3. Configure **Nginx** as a reverse proxy with SSL.
4. Set up a production‑grade MySQL instance.
5. Enable monitoring and logging.

---

## 🤝 Contributing
1. Fork the repository.
2. Create a feature branch.
3. Implement your changes and add tests.
4. Ensure all tests pass.
5. Open a pull request.

---

## 📜 License
MIT License – see the `LICENSE` file for details.

---

## 📞 Support
- Issues: Open a GitHub issue.
- Email: support@flightbook.com
- Docs: https://docs.flightbook.com

---

## 🗺️ Roadmap
- Real‑time flight updates
- Mobile app (React Native)
- Advanced search filters
- Loyalty program integration
- Multi‑language support
- Analytics dashboard
- Redis caching & CDN integration
- Database query optimization
- Progressive Web App features

  **CREATED BY- "SUBHHADWIP GHOSH"
  

---

*All major features (search enhancements, liquid‑glass theme, lint fixes, documentation) are now **complete**.*
