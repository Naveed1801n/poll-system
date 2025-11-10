# Poll System (Realtime) - Ready to Deploy

This package contains a real-time WhatsApp-style poll system with an admin dashboard.
It uses Node.js + Express + Socket.IO and serves a React-based frontend.

## Structure
```
/public
  - index.html      # user poll page
  - admin.html      # admin dashboard
  - poll.js         # poll client logic
  - admin.js        # admin client logic
server.js
data.json
package.json
```

## Run locally
1. Install dependencies:
   ```
   npm install
   ```
2. Start server:
   ```
   npm start
   ```
3. Open:
   - User poll: http://localhost:3000/
   - Admin dashboard: http://localhost:3000/admin.html

## Deploy
Push to GitHub and use Render, Railway, or any Node.js hosting that supports WebSockets.
Set start command: `npm start`.
