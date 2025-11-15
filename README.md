# my_repo
# Flight Booking Web App

A production-ready Flight Booking Web Application built with Python Flask, MySQL, HTML, CSS, and vanilla JavaScript. Features smooth animations, comprehensive booking flow, and modern UI/UX design.

## Features

### Core Functionality
- **End-to-end flight booking**: Search flights, view results, select seats, enter passenger details, mock payment, and booking confirmation
- **User authentication**: Secure login/signup with password hashing
- **User dashboard**: View bookings, manage profile, booking history
- **Admin panel**: Manage flights, airports, and bookings
- **Responsive design**: Works seamlessly on desktop, tablet, and mobile

### UI/UX Features
- **Smooth animations**: Page transitions, micro-interactions, and loading states
- **Dark/Light theme**: Toggle between themes with system preference detection
- **Modern design system**: Consistent colors, typography, and spacing
- **Accessibility**: High contrast ratios, keyboard navigation, ARIA labels
- **Interactive seat selection**: Visual seat map with real-time availability

### Technical Features
- **REST API**: JSON endpoints for async operations
- **Server-side rendering**: Jinja2 templates with Flask
- **Database**: MySQL with SQLAlchemy ORM and migrations
- **Security**: CSRF protection, input validation, secure sessions
- **Testing**: Unit and integration tests with pytest

## Tech Stack

### Backend
- **Python 3.11+**
- **Flask** - Web framework
- **SQLAlchemy** - ORM
- **Flask-Migrate** - Database migrations
- **Flask-Login** - User authentication
- **Flask-WTF** - Form handling and CSRF protection
- **PyMySQL** - MySQL database connector
- **python-dotenv** - Environment variables

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Custom design system with CSS variables
- **Vanilla JavaScript** - ES6+ modules
- **Font Awesome 6** - Icons
- **Responsive design** - Mobile-first approach

### Database
- **MySQL** - Primary database
- **SQLAlchemy** - ORM and migrations

## Installation & Setup

### Prerequisites
- Python 3.11 or higher
- MySQL 8.0 or higher
- Git

### 1. Clone the Repository
```bash
git clone <repository-url>
cd flight_booking
```

### 2. Create Virtual Environment
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

### 3. Install Dependencies
```bash
pip install -r requirements.txt
```

### 4. Environment Configuration
```bash
cp env.example .env
```

Edit `.env` file with your configuration:
```env
FLASK_APP=app
FLASK_ENV=development
SECRET_KEY=your-secret-key-change-in-production
DATABASE_URL=mysql+pymysql://root:password@localhost/flight_booking
MAIL_SERVER=smtp.gmail.com
MAIL_PORT=587
MAIL_USE_TLS=True
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password
```

### 5. Database Setup
```bash
# Create MySQL database
mysql -u root -p
CREATE DATABASE flight_booking;
exit

# Initialize and run migrations
flask db init
flask db migrate -m "Initial migration"
flask db upgrade
```

### 6. Load Sample Data
```bash
python seeds/load_sample_data.py
```

### 7. Run the Application
```bash
flask run
```

The application will be available at `http://localhost:5000`

## Project Structure

```
flight_booking/
├── app/
│   ├── __init__.py              # Flask app factory
│   ├── models/                  # SQLAlchemy models
│   │   ├── __init__.py
│   │   ├── users.py
│   │   ├── airports.py
│   │   ├── flights.py
│   │   ├── seats.py
│   │   ├── bookings.py
│   │   └── payments.py
│   ├── blueprints/              # Flask blueprints
│   │   ├── main/
│   │   │   └── routes.py
│   │   ├── auth/
│   │   │   └── routes.py
│   │   ├── api/
│   │   │   └── routes.py
│   │   └── admin/
│   │       └── routes.py
│   ├── templates/               # Jinja2 templates
│   │   ├── base.html
│   │   ├── pages/
│   │   ├── auth/
│   │   └── admin/
│   └── static/                 # Static assets
│       ├── css/
│       │   ├── variables.css
│       │   ├── base.css
│       │   ├── components.css
│       │   ├── animations.css
│       │   └── pages.css
│       └── js/
│           ├── main.js
│           ├── api.js
│           └── transitions.js
├── seeds/
│   └── load_sample_data.py     # Sample data script
├── tests/                      # Test files
├── migrations/                 # Database migrations
├── requirements.txt            # Python dependencies
├── env.example                # Environment variables template
└── README.md                  # This file
```

## Database Schema

### Core Tables
- **users**: User accounts and authentication
- **airports**: Airport information with IATA codes
- **flights**: Flight schedules and pricing
- **seats**: Seat configuration and pricing modifiers
- **bookings**: Booking records with PNR
- **booking_flights**: Flight bookings junction table
- **passengers**: Passenger information
- **payments**: Payment records and status

### Key Relationships
- Users have many bookings
- Flights have many seats and booking_flights
- Bookings have many passengers and payments
- Airports are origins/destinations for flights

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/signup` - User registration

### Flights
- `GET /api/flights/search` - Search flights
- `GET /api/flights/:id` - Get flight details
- `GET /api/flights/:id/seats` - Get flight seats

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings/:pnr` - Get booking by PNR

### Payments
- `POST /api/payments` - Process payment

### Airports
- `GET /api/airports` - Search airports

## Design System

### Colors
- **Primary**: #6366F1 (Indigo 500)
- **Accent**: #22D3EE (Cyan 400)
- **Secondary**: #F97316 (Orange 500)
- **Success**: #22C55E
- **Warning**: #F59E0B
- **Danger**: #EF4444

### Typography
- **Font Family**: Inter, system fonts
- **Base Size**: 16px
- **Scale**: Fluid typography for headings

### Spacing
- **Base Unit**: 0.25rem (4px)
- **Scale**: 1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24

### Animations
- **Page Transitions**: 300ms cubic-bezier(0.22, 1, 0.36, 1)
- **Micro-interactions**: 150ms ease-out
- **Reduced Motion**: Respects `prefers-reduced-motion`

## Testing

### Run Tests
```bash
# Run all tests
pytest

# Run with coverage
pytest --cov=app

# Run specific test file
pytest tests/test_models.py
```

### Test Structure
- **Unit Tests**: Model validation, utility functions
- **Integration Tests**: API endpoints, authentication flow
- **End-to-End Tests**: Complete booking flow

## Deployment

### Production Setup
1. Set `FLASK_ENV=production`
2. Use a production WSGI server (Gunicorn)
3. Configure reverse proxy (Nginx)
4. Set up SSL certificates
5. Configure production database
6. Set up monitoring and logging

### Environment Variables
```env
FLASK_ENV=production
SECRET_KEY=your-production-secret-key
DATABASE_URL=mysql+pymysql://user:password@host:port/database
MAIL_SERVER=your-smtp-server
MAIL_USERNAME=your-email
MAIL_PASSWORD=your-password
```

## Sample Data

The application includes sample data:
- **10 Airports**: Major international airports
- **150+ Flights**: Flights for the next 30 days
- **Test Users**: 
  - john@example.com / password123
  - jane@example.com / password123
  - admin@example.com / password123 (admin)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the repository
- Contact: support@flightbook.com
- Documentation: [docs.flightbook.com](https://docs.flightbook.com)

## Roadmap

### Upcoming Features
- [ ] Real-time flight updates
- [ ] Mobile app (React Native)
- [ ] Advanced search filters
- [ ] Loyalty program integration
- [ ] Multi-language support
- [ ] Advanced analytics dashboard

### Performance Improvements
- [ ] Redis caching
- [ ] CDN integration
- [ ] Database query optimization
- [ ] Image optimization
- [ ] Progressive Web App features
