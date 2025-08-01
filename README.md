# EcoDonate - Share, Care, Make Impact

EcoDonate is a comprehensive donation platform that connects generous donors with verified NGOs, making it easy to share items and create positive impact in communities worldwide.

## 🌟 Features

### For Donors
- **Easy Item Listing**: Quick and simple process to list donation items
- **Smart Matching**: Get matched with NGOs that need your specific items
- **Request Management**: Review and approve donation requests from NGOs
- **Impact Tracking**: See the real difference your donations make
- **Direct Communication**: Connect directly with NGO representatives

### For NGOs
- **Verified Network**: Join a trusted network of verified organizations
- **Advanced Search**: Find exactly what your community needs
- **Request System**: Send detailed requests explaining your needs
- **Impact Reporting**: Report back on how donations helped your beneficiaries
- **Professional Profiles**: Showcase your organization's mission and work

### Platform Features
- **Role-based Authentication**: Separate experiences for donors and NGOs
- **Real-time Updates**: Track donation status from listing to distribution
- **Mobile Responsive**: Works perfectly on all devices
- **Secure & Private**: Enterprise-grade security for all user data
- **Admin Dashboard**: Complete management system for platform oversight

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn package manager

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your configurations:
   ```
   MONGODB_URI=mongodb://localhost:27017/ecodonate
   JWT_SECRET=your_super_secret_jwt_key
   PORT=5000
   ```

4. **Start MongoDB service**
   ```bash
   # On macOS with Homebrew
   brew services start mongodb-community
   
   # On Ubuntu/Debian
   sudo systemctl start mongod
   
   # On Windows
   net start MongoDB
   ```

5. **Start the backend server**
   ```bash
   npm start
   # or for development with auto-reload
   npm run dev
   ```

   The backend will be available at `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your configurations:
   ```
   REACT_APP_API_URL=http://localhost:5000/api
   ```

4. **Start the development server**
   ```bash
   npm start
   ```

   The frontend will be available at `http://localhost:3000`

## 📋 Default Accounts

The system automatically creates these accounts for testing:

### Admin Account
- **Email**: admin@ecodonate.com
- **Password**: admin123
- **Role**: Administrator

### Sample Donor
- **Email**: donor@test.com
- **Password**: password123
- **Role**: Donor

### Sample NGO
- **Email**: ngo@test.com
- **Password**: password123
- **Role**: NGO (Verified)

## 🛠 Development

### Project Structure
```
ecodonate/
├── backend/                 # Node.js/Express backend
│   ├── config/             # Database configuration
│   ├── middleware/         # Custom middleware
│   ├── models/             # MongoDB models
│   ├── routes/             # API routes
│   ├── uploads/            # File upload directory
│   └── server.js           # Main server file
├── frontend/               # React frontend
│   ├── public/             # Static assets
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── context/        # React context
│   │   ├── utils/          # Utility functions
│   │   └── styles/         # CSS files
│   └── package.json
└── README.md
```

### Available Scripts

#### Backend
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run tests (if configured)

#### Frontend
- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App

### API Endpoints

#### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/verify-ngo/:id` - Verify NGO (admin only)

#### Items
- `GET /api/items` - Get all items (with filters)
- `POST /api/items` - Create new item (donors only)
- `GET /api/items/:id` - Get single item
- `PUT /api/items/:id` - Update item (owner only)
- `DELETE /api/items/:id` - Delete item (owner only)

#### Requests
- `POST /api/requests` - Create request (NGOs only)
- `GET /api/requests/donor/received` - Get donor's received requests
- `GET /api/requests/ngo/made` - Get NGO's made requests
- `PUT /api/requests/:id/status` - Update request status (donors only)
- `PUT /api/requests/:id/complete` - Mark request as completed (NGOs only)

#### Users
- `GET /api/users/profile` - Get user profile
- `PUT /api/users/profile` - Update user profile
- `GET /api/users/ngos` - Get verified NGOs
- `GET /api/users/donors` - Get donors

#### Impact
- `GET /api/impact/stats` - Get platform statistics
- `GET /api/impact/analytics` - Get detailed analytics
- `GET /api/impact/user/:userId` - Get user impact

## 🔧 Configuration

### Environment Variables

#### Backend (.env)
```bash
MONGODB_URI=mongodb://localhost:27017/ecodonate
JWT_SECRET=your_jwt_secret_key
PORT=5000
NODE_ENV=development
```

#### Frontend (.env)
```bash
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_NAME=EcoDonate
```

### Database Configuration
The application uses MongoDB with the following collections:
- `users` - User accounts (donors, NGOs, admins)
- `items` - Donation items
- `requests` - Donation requests
- `impacts` - Impact statistics

## 🚀 Deployment

### Backend Deployment
1. Set up MongoDB Atlas or your preferred MongoDB hosting
2. Update environment variables for production
3. Deploy to your preferred platform (Heroku, Railway, DigitalOcean, etc.)

### Frontend Deployment
1. Build the React app: `npm run build`
2. Deploy to your preferred platform (Netlify, Vercel, AWS S3, etc.)
3. Update API URL environment variable

### Production Considerations
- Use a strong JWT secret
- Enable HTTPS
- Set up proper CORS policies
- Implement rate limiting
- Set up monitoring and logging
- Configure image upload to cloud storage (AWS S3, Cloudinary)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/new-feature`
3. Commit your changes: `git commit -am 'Add new feature'`
4. Push to the branch: `git push origin feature/new-feature`
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the [Issues](https://github.com/yourusername/ecodonate/issues) page
2. Email us at: hello@ecodonate.com
3. Join our community discussions

## 🙏 Acknowledgments

- Built with React.js and Node.js
- UI inspired by modern design principles
- Icons from Font Awesome
- Thanks to all contributors and beta testers

---

**EcoDonate** - Making generosity accessible, transparent, and impactful. 💚