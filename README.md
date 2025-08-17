# AI Career & Skills Advisor / مشاور هوشمند شغل و مهارت

[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-4.18+-blue.svg)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7.5+-green.svg)](https://www.mongodb.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 🌟 Overview / خلاصه

A comprehensive full-stack web application that helps users explore career paths, learn required skills, and find job opportunities using AI-powered recommendations. The application features advanced authentication, security measures, performance optimization, and comprehensive testing.

یک برنامه وب جامع و کامل که به کاربران کمک می‌کند مسیرهای شغلی را کاوش کنند، مهارت‌های مورد نیاز را یاد بگیرند و فرصت‌های شغلی را با استفاده از توصیه‌های مبتنی بر هوش مصنوعی پیدا کنند. این برنامه دارای احراز هویت پیشرفته، اقدامات امنیتی، بهینه‌سازی عملکرد و تست جامع است.

---

## ✨ Features / ویژگی‌ها

### Core Features / ویژگی‌های اصلی
- **Career Search**: Input any career name to get comprehensive information
- **Job Market Data**: Salary ranges, hiring locations, and demand trends
- **Skill Recommendations**: Visual skill level indicators with progress bars
- **Course Suggestions**: Curated online courses from top platforms
- **AI Career Roadmap**: Personalized step-by-step career development plan
- **Save & Track**: Save roadmaps and track your career journey

### Advanced Features / ویژگی‌های پیشرفته
- **User Authentication**: Secure JWT-based authentication system
- **Role-Based Access Control**: User, Premium, and Admin roles
- **Email Verification**: Secure account verification process
- **Password Reset**: Secure password recovery system
- **Account Security**: Brute-force protection and account locking
- **API Rate Limiting**: Protection against abuse and DDoS
- **Redis Caching**: High-performance data caching
- **Comprehensive Logging**: Winston-based logging system
- **Error Handling**: Centralized error management
- **Security Headers**: Helmet.js security protection
- **Input Sanitization**: XSS and injection protection
- **Request Validation**: Comprehensive input validation
- **Performance Monitoring**: Request timeout and compression
- **Testing Suite**: Jest-based testing framework

---

## 🛠️ Tech Stack / فناوری‌های استفاده شده

### Backend / سمت سرور
- **Runtime**: Node.js 18+
- **Framework**: Express.js 4.18+
- **Database**: MongoDB 7.5+ with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: Helmet.js, bcryptjs, express-rate-limit
- **Caching**: Redis with memory fallback
- **Logging**: Winston with file and console transports
- **Validation**: express-validator
- **Testing**: Jest, supertest, mongodb-memory-server

### Frontend / سمت کاربر
- **Markup**: HTML5 with semantic elements
- **Styling**: CSS3 with Bootstrap 5 and custom animations
- **Scripting**: Vanilla JavaScript (ES6+)
- **Bundling**: Webpack 5 with optimization
- **Processing**: PostCSS, Autoprefixer, CSSNano
- **Transpilation**: Babel for ES6+ compatibility

### External APIs / API های خارجی
- **Job Data**: Arbeitnow (free public API)
- **AI Roadmaps**: Hugging Face Inference API
- **Course Data**: Udemy API
- **Email Service**: SMTP (Gmail, Outlook, etc.)

### Development Tools / ابزارهای توسعه
- **Code Quality**: ESLint with comprehensive rules
- **Package Management**: npm with lockfile
- **Version Control**: Git with .gitignore
- **Process Management**: nodemon for development
- **Build Tools**: Webpack for asset optimization

---

## 🚀 Setup Instructions / دستورالعمل‌های راه‌اندازی

### Prerequisites / پیش‌نیازها
- Node.js (v18 or higher)
- MongoDB (local or Atlas)
- Redis (optional, for enhanced caching)
- API keys for external services

### Installation / نصب

1. **Clone the repository / کلون کردن مخزن**
```bash
git clone <repository-url>
cd ai-career-skills-advisor
```

2. **Install dependencies / نصب وابستگی‌ها**
```bash
npm install
```

3. **Set up environment variables / تنظیم متغیرهای محیطی**
```bash
cp env.example .env
# Edit .env with your actual API keys and configuration
```

4. **Start the development server / راه‌اندازی سرور توسعه**
```bash
npm run dev
```

5. **Open your browser and navigate to `http://localhost:3000`**

### Environment Variables / متغیرهای محیطی

```ini
# MongoDB Connection String
MONGODB_URI=mongodb://localhost:27017/ai-career-advisor

# Redis Configuration (optional)
REDIS_URL=redis://localhost:6379

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=7d

# Server Configuration
PORT=3000
NODE_ENV=development

# Security Configuration
REQUIRE_API_KEY=false
API_KEY=your_api_key_here_if_required

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# External APIs
HUGGINGFACE_API_KEY=your_huggingface_api_key
UDEMY_CLIENT_ID=your_udemy_client_id
UDEMY_CLIENT_SECRET=your_udemy_client_secret

# Email Service
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
```

---

## 🧪 Testing / تست

### Running Tests / اجرای تست‌ها

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run specific test file
npm test -- tests/auth.test.js
```

### Test Features / ویژگی‌های تست
- **Unit Tests**: Individual component testing
- **Integration Tests**: API endpoint testing
- **Database Testing**: In-memory MongoDB for isolation
- **Authentication Testing**: JWT token validation
- **Error Handling**: Comprehensive error scenario testing
- **Security Testing**: Rate limiting and validation testing

---

## 🔧 Available Scripts / اسکریپت‌های موجود

```json
{
  "start": "node server.js",
  "dev": "nodemon server.js",
  "test": "jest --detectOpenHandles",
  "test:watch": "jest --watch",
  "test:coverage": "jest --coverage",
  "demo": "node server.js",
  "health": "curl http://localhost:3000/health"
}
```

---

## 📁 Project Structure / ساختار پروژه

```
AI Career & Skills Advisor/
├── public/                 # Static files (HTML, CSS, JS)
│   ├── index.html         # Main application page
│   ├── script.js          # Frontend JavaScript
│   ├── styles.css         # Custom CSS styles
│   └── test.html          # API testing interface
├── models/                 # MongoDB models
│   ├── User.js            # User authentication model
│   └── Roadmap.js         # Career roadmap model
├── routes/                 # API routes
│   ├── auth.js            # Authentication endpoints
│   ├── jobs.js            # Job search endpoints
│   ├── courses.js         # Course data endpoints
│   └── roadmaps.js        # Roadmap endpoints
├── middleware/             # Custom middleware
│   ├── auth.js            # Authentication middleware
│   ├── errorHandler.js    # Error handling middleware
│   ├── security.js        # Security middleware
│   └── cache.js           # Caching middleware
├── tests/                  # Test files
│   ├── setup.js           # Test environment setup
│   ├── auth.test.js       # Authentication tests
│   └── utils/             # Test utilities
├── logs/                   # Application logs
├── server.js               # Main server file
├── package.json            # Dependencies and scripts
├── jest.config.js          # Jest configuration
├── webpack.config.js       # Webpack configuration
├── .eslintrc.js            # ESLint configuration
├── env.example             # Environment variables template
└── README.md               # This file
```

---

## 🔐 Security Features / ویژگی‌های امنیتی

### Authentication & Authorization / احراز هویت و مجوزدهی
- **JWT Tokens**: Secure, stateless authentication
- **Password Hashing**: bcrypt with salt rounds
- **Role-Based Access**: User, Premium, Admin roles
- **Account Lockout**: Brute-force protection
- **Session Management**: Secure token handling

### Security Headers / هدرهای امنیتی
- **Content Security Policy (CSP)**: XSS protection
- **HTTP Strict Transport Security (HSTS)**: HTTPS enforcement
- **X-Frame-Options**: Clickjacking protection
- **X-Content-Type-Options**: MIME type sniffing prevention
- **Referrer-Policy**: Referrer information control
- **Permissions-Policy**: Feature policy enforcement

### Rate Limiting / محدودیت نرخ
- **General Limiting**: Global request rate control
- **Authentication Limiting**: Stricter limits for auth endpoints
- **API Limiting**: API-specific rate controls
- **Job Search Limiting**: Special limits for job queries

### Input Validation & Sanitization / اعتبارسنجی و پاک‌سازی ورودی
- **XSS Protection**: HTML/script injection prevention
- **Input Sanitization**: Malicious content removal
- **Request Size Limits**: Payload size restrictions
- **API Key Validation**: Optional API key enforcement

---

## ⚡ Performance Features / ویژگی‌های عملکرد

### Caching Strategy / استراتژی کش
- **Redis Caching**: High-performance external caching
- **Memory Fallback**: Local caching when Redis unavailable
- **Cache Warming**: Pre-loading common data
- **TTL Management**: Automatic cache expiration
- **Pattern-Based Invalidation**: Smart cache clearing

### Compression & Optimization / فشرده‌سازی و بهینه‌سازی
- **Gzip Compression**: Response size reduction
- **Static File Caching**: Browser caching optimization
- **Asset Optimization**: Webpack bundling and minification
- **Request Timeout**: Server resource protection

---

## 📊 API Endpoints / نقاط پایانی API

### Authentication / احراز هویت
```
POST   /api/auth/register     # User registration
POST   /api/auth/login        # User login
POST   /api/auth/logout       # User logout
GET    /api/auth/profile      # Get user profile
POST   /api/auth/verify       # Email verification
POST   /api/auth/reset        # Password reset
```

### Job Search / جستجوی شغل
```
GET    /api/jobs/search       # Search jobs by keyword
GET    /api/jobs/location     # Search jobs by location
GET    /api/jobs/trending     # Get trending job data
GET    /api/jobs/salary       # Get salary information
```

### Courses / دوره‌ها
```
GET    /api/courses/search    # Search courses by keyword
GET    /api/courses/skills    # Get courses by skill
GET    /api/courses/popular   # Get popular courses
GET    /api/courses/details   # Get course details
```

### Roadmaps / نقشه‌های مسیر
```
GET    /api/roadmaps/generate # Generate AI roadmap
POST   /api/roadmaps/save     # Save roadmap
GET    /api/roadmaps/user     # Get user roadmaps
PUT    /api/roadmaps/update   # Update roadmap
DELETE /api/roadmaps/delete   # Delete roadmap
```

### System / سیستم
```
GET    /health                # Server health check
GET    /cache/status          # Cache status information
GET    /test                  # API testing interface
```

---

## 🚨 Error Handling / مدیریت خطا

### Error Types / انواع خطا
- **Validation Errors**: Input validation failures
- **Authentication Errors**: JWT and auth failures
- **Database Errors**: MongoDB connection and query errors
- **API Errors**: External service failures
- **Rate Limit Errors**: Request limit exceeded
- **Network Errors**: Connection and timeout issues

### Error Response Format / فرمت پاسخ خطا
```json
{
  "success": false,
  "error": {
    "type": "ValidationError",
    "message": "Invalid input data",
    "details": ["Email is required", "Password must be 8+ characters"],
    "statusCode": 400,
    "timestamp": "2024-01-15T10:30:00Z"
  }
}
```

---

## 📝 Logging / ثبت‌رویداد

### Log Levels / سطوح ثبت
- **Error**: Application errors and failures
- **Warn**: Warning conditions
- **Info**: General information
- **Debug**: Detailed debugging information

### Log Outputs / خروجی‌های ثبت
- **File Logs**: Persistent log storage in `logs/` directory
- **Console Logs**: Real-time log display
- **Structured Format**: JSON-formatted log entries
- **Request Logging**: HTTP request/response logging

---

## 🧪 Testing Strategy / استراتژی تست

### Test Types / انواع تست
- **Unit Tests**: Individual function testing
- **Integration Tests**: API endpoint testing
- **Model Tests**: Database model validation
- **Middleware Tests**: Custom middleware testing
- **Security Tests**: Authentication and authorization testing

### Test Environment / محیط تست
- **In-Memory Database**: MongoDB memory server
- **Mock Services**: External API mocking
- **Test Utilities**: Helper functions for test setup
- **Coverage Reporting**: Code coverage analysis

---

## 🚀 Deployment / استقرار

### Production Considerations / ملاحظات تولید
- **Environment Variables**: Secure configuration management
- **Process Management**: PM2 or similar process manager
- **Reverse Proxy**: Nginx or Apache configuration
- **SSL/TLS**: HTTPS certificate setup
- **Monitoring**: Application performance monitoring
- **Backup Strategy**: Database and file backup procedures

### Containerization / کانتینرسازی
- **Docker**: Container image creation
- **Docker Compose**: Multi-service orchestration
- **Environment Isolation**: Production vs development separation

---

## 🔮 Future Enhancements / بهبودهای آینده

### Planned Features / ویژگی‌های برنامه‌ریزی شده
- **Advanced Analytics**: User behavior and performance metrics
- **Machine Learning**: Improved AI recommendations
- **Real-time Notifications**: WebSocket-based updates
- **Mobile Application**: React Native or Flutter app
- **Advanced Caching**: Redis Cluster and CDN integration
- **Microservices**: Service-oriented architecture
- **Kubernetes**: Container orchestration
- **CI/CD Pipeline**: Automated deployment pipeline

---

## 🤝 Contributing / مشارکت

### How to Contribute / چگونه مشارکت کنیم
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines / دستورالعمل‌های توسعه
- Follow ESLint configuration
- Write comprehensive tests
- Update documentation
- Follow security best practices
- Test thoroughly before submitting

---

## 📄 License / مجوز

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

این پروژه تحت مجوز MIT مجوزدهی شده است - برای جزئیات فایل [LICENSE](LICENSE) را ببینید.

---

## 📞 Support / پشتیبانی

### Getting Help / دریافت کمک
- **Issues**: Report bugs and request features on GitHub
- **Documentation**: Check this README and code comments
- **Testing**: Use the built-in test interfaces
- **Health Check**: Monitor `/health` endpoint

### Troubleshooting / عیب‌یابی

#### Common Issues / مشکلات رایج
1. **Port already in use**: Change port in `.env` or kill process using port 3000
2. **MongoDB connection failed**: App will run in demo mode without database
3. **API errors**: Use "Demo Mode" button to test with sample data
4. **CORS issues**: App includes CORS middleware for cross-origin requests
5. **Redis connection failed**: App will use memory-based caching fallback

#### Debug Mode / حالت عیب‌یابی
- Check browser console for detailed error messages
- Use "Test API" button to verify endpoints
- Visit `/health` to check server status
- Check `/cache/status` for caching information
- Review application logs in `logs/` directory

---

## 🙏 Acknowledgments / تشکر و قدردانی

- **Arbeitnow**: Free job board API
- **Hugging Face**: AI model inference API
- **Udemy**: Course data API
- **Open Source Community**: All the amazing packages and tools

---

*Built with ❤️ for the global developer community*

*ساخته شده با ❤️ برای جامعه جهانی توسعه‌دهندگان* 