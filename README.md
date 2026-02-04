# Vehicle Service Management System

A full-stack web application for managing vehicle service centers. This system allows service centers to track customers, vehicles, services, and billing information efficiently.

## Features

- **Customer Management**: Add, view, and manage customer information
- **Vehicle Tracking**: Register and track vehicles associated with customers
- **Service Management**: Record and update service requests with status tracking
- **Billing System**: Generate and manage bills for completed services
- **Dashboard**: Overview of key metrics and recent activities
- **Responsive UI**: Modern, mobile-friendly interface built with React and Tailwind CSS

## Tech Stack

### Backend
- **Node.js** with Express.js
- **MySQL** database
- **CORS** for cross-origin requests
- **dotenv** for environment configuration

### Frontend
- **React** with Vite
- **Tailwind CSS** for styling
- **React Router** for navigation
- **Axios** for API calls
- **Chart.js** for data visualization
- **Lucide React** for icons

## Prerequisites

Before running this application, make sure you have the following installed:

- Node.js (v14 or higher)
- MySQL Server
- npm or yarn package manager

## Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd vehicle-service-management
   ```

2. **Backend Setup:**
   ```bash
   cd backend
   npm install
   ```

3. **Frontend Setup:**
   ```bash
   cd ../frontend
   npm install
   ```

## Database Setup

1. **Create MySQL Database:**
   - Open MySQL command line or a MySQL client
   - Run the SQL script located in `backend/database/schema.sql` to create the database and tables

2. **Environment Configuration:**
   - Create a `.env` file in the `backend` directory
   - Add your database configuration:
     ```
     DB_HOST=localhost
     DB_USER=your_username
     DB_PASSWORD=your_password
     DB_NAME=vehicle_service_db
     PORT=5000
     ```

## Running the Application

1. **Start the Backend Server:**
   ```bash
   cd backend
   npm run dev
   ```
   The backend will run on `http://localhost:5000`

2. **Start the Frontend:**
   ```bash
   cd frontend
   npm run dev
   ```
   The frontend will run on `http://localhost:5173` (default Vite port)

3. **Access the Application:**
   Open your browser and navigate to `http://localhost:5173`

## API Endpoints

The backend provides the following API endpoints:

- `GET /api/health` - Health check
- `GET/POST/PUT/DELETE /api/customers` - Customer management
- `GET/POST/PUT/DELETE /api/vehicles` - Vehicle management
- `GET/POST/PUT/DELETE /api/services` - Service management
- `GET/POST/PUT/DELETE /api/bills` - Billing management
- `GET /api/dashboard` - Dashboard data

## Project Structure

```
vehicle-service-management/
├── backend/
│   ├── database/
│   │   ├── connection.js
│   │   └── schema.sql
│   ├── routes/
│   │   ├── bills.js
│   │   ├── customers.js
│   │   ├── dashboard.js
│   │   ├── services.js
│   │   └── vehicles.js
│   ├── package.json
│   └── server.js
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── api.js
    │   ├── components/
    │   │   └── Layout.jsx
    │   ├── pages/
    │   │   ├── Billing.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── Services.jsx
    │   │   └── Vehicles.jsx
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    └── index.html
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the ISC License.