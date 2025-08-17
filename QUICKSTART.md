# 🚀 Quick Start Guide

## Prerequisites
- Node.js (v14 or higher)
- npm or yarn

## Installation & Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start the application**
   ```bash
   npm start
   ```
   
   Or use the provided scripts:
   - Windows: `start.bat`
   - Unix/Mac: `./start.sh`

3. **Open your browser**
   Navigate to `http://localhost:3000`

## Testing the Application

### Option 1: Use the Test Page
Visit `http://localhost:3000/test` for a comprehensive API testing interface.

### Option 2: Use the Built-in Test Buttons
- Click "Test API" to verify all endpoints
- Click "Demo Mode" to test with sample data

### Option 3: Manual API Testing
- Health check: `GET /health`
- Jobs API test: `GET /api/jobs/test`
- Demo data: `GET /api/jobs/demo/data-scientist`
- Career search: `GET /api/jobs/data-scientist`

## Demo Mode

The application includes comprehensive fallback data, so you can test all features immediately:

- **Job Market Data**: Sample job listings and statistics
- **Skills**: Pre-defined skill sets for common careers
- **Courses**: Curated course recommendations
- **AI Roadmaps**: Generated career development plans

## Troubleshooting

### Port Already in Use
Change the port in `.env` file:
```
PORT=3001
```

### MongoDB Connection Failed
The app will run in demo mode without database. All features will work with sample data.

### API Errors
Use the "Demo Mode" button to test with fallback data.

## Next Steps

1. **Explore careers** using the search functionality
2. **Save roadmaps** to track your progress
3. **Customize the application** by adding your own API keys
4. **Deploy to production** when ready

## Support

- Check the browser console for detailed error messages
- Use the test page at `/test` for debugging
- Review the main README.md for detailed documentation 