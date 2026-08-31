# MongoDB Setup Guide

## 1. Install MongoDB

### Windows:
1. Download MongoDB Community Server from: https://www.mongodb.com/try/download/community
2. Run the installer and follow the setup wizard
3. Choose "Complete" installation
4. Install MongoDB as a Windows Service (recommended)

### macOS:
```bash
# Using Homebrew
brew tap mongodb/brew
brew install mongodb-community
```

### Linux (Ubuntu/Debian):
```bash
# Import MongoDB public GPG key
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -

# Add MongoDB repository
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Update and install
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB service
sudo systemctl start mongod
sudo systemctl enable mongod
```

---

## 2. Start MongoDB Service

### Windows:
- MongoDB should start automatically as a Windows Service
- Or manually start from Services (services.msc) → MongoDB

### macOS:
```bash
brew services start mongodb-community
```

### Linux:
```bash
sudo systemctl start mongod
# Check status
sudo systemctl status mongod
```

---

## 3. Connect to MongoDB Shell

### Open MongoDB Shell (mongosh):

**Windows:**
```bash
# Open Command Prompt or PowerShell
mongosh
```

**macOS/Linux:**
```bash
mongosh
```

### Connect to specific database:
```bash
mongosh mongodb://127.0.0.1:27017/last_mile_delivery
```

---

## 4. Common MongoDB Shell Commands

### Show all databases:
```javascript
show dbs
```

### Use/switch to database:
```javascript
use last_mile_delivery
```

### Show collections (tables):
```javascript
show collections
```

### View all documents in a collection:
```javascript
db.users.find().pretty()
db.stores.find().pretty()
db.orders.find().pretty()
```

### Count documents:
```javascript
db.users.countDocuments()
db.stores.countDocuments()
db.orders.countDocuments()
```

### Find specific document:
```javascript
db.users.findOne({ email: "admin@example.com" })
```

### Delete all documents from a collection:
```javascript
db.users.deleteMany({})
db.stores.deleteMany({})
db.orders.deleteMany({})
```

### Exit MongoDB shell:
```javascript
exit
```

---

## 5. Setup .env File for Your Project

### Create `.env` file in `backend` folder:

**Windows (PowerShell):**
```powershell
cd backend
@"
MONGO_URI=mongodb://127.0.0.1:27017/last_mile_delivery
PORT=5000
JWT_SECRET=supersecretjwtkey
"@ | Out-File -FilePath .env -Encoding utf8
```

**Windows (Command Prompt):**
```cmd
cd backend
echo MONGO_URI=mongodb://127.0.0.1:27017/last_mile_delivery > .env
echo PORT=5000 >> .env
echo JWT_SECRET=supersecretjwtkey >> .env
```

**macOS/Linux:**
```bash
cd backend
cat > .env << EOF
MONGO_URI=mongodb://127.0.0.1:27017/last_mile_delivery
PORT=5000
JWT_SECRET=supersecretjwtkey
EOF
```

---

## 6. Verify Connection

### Test MongoDB connection:
```bash
# In MongoDB shell
mongosh mongodb://127.0.0.1:27017/last_mile_delivery

# Then run:
show dbs
use last_mile_delivery
show collections
```

### Test from your Node.js application:
```bash
cd backend
npm run seed
```

If successful, you should see:
```
MongoDB connected for seeding
Seed complete
```

---

## 7. Troubleshooting

### MongoDB not starting:
- **Windows**: Check Services → MongoDB → Start
- **macOS**: `brew services restart mongodb-community`
- **Linux**: `sudo systemctl restart mongod`

### Connection refused error:
- Make sure MongoDB is running
- Check if port 27017 is available
- Verify firewall settings

### Authentication error:
- If MongoDB has authentication enabled, update MONGO_URI:
  ```
  MONGO_URI=mongodb://username:password@127.0.0.1:27017/last_mile_delivery
  ```

### Check MongoDB logs:
- **Windows**: `C:\Program Files\MongoDB\Server\<version>\log\mongod.log`
- **macOS**: `/usr/local/var/log/mongodb/mongo.log`
- **Linux**: `/var/log/mongodb/mongod.log`

---

## 8. Using MongoDB Atlas (Cloud)

If you want to use MongoDB Atlas instead of local MongoDB:

1. Sign up at: https://www.mongodb.com/cloud/atlas
2. Create a free cluster
3. Get connection string
4. Update `.env`:
   ```
   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/last_mile_delivery?retryWrites=true&w=majority
   ```

---

## Quick Start Commands

```bash
# 1. Start MongoDB (if not running as service)
# Windows: Check Services
# macOS: brew services start mongodb-community
# Linux: sudo systemctl start mongod

# 2. Connect to MongoDB shell
mongosh mongodb://127.0.0.1:27017/last_mile_delivery

# 3. In MongoDB shell, check database
show dbs
use last_mile_delivery
show collections

# 4. Exit shell
exit

# 5. Seed database from project
cd backend
npm run seed

# 6. Start backend server
npm run dev
```

