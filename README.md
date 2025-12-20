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
   - User poll:  https://poll-system-ih0g.onrender.com
   - Admin dashboard: https://poll-system-ih0g.onrender.com/admin.html
## Deploy
Push to GitHub and use Render, Railway, or any Node.js hosting that supports WebSockets.
Set start command: `npm start`.
