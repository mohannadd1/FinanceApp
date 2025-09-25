# Quick Setup Guide

## 🚀 **Step-by-Step Setup**

### **1. Prerequisites**
- ✅ PostgreSQL running on `localhost:5433`
- ✅ Database `fapp` exists
- ✅ User `postgres` with password `password`
- ✅ Java 17+ installed
- ✅ Maven installed

### **2. Create Database (if not exists)**
```sql
-- In pgAdmin Query Tool
CREATE DATABASE fapp;
```

### **3. Run Setup Script**
```powershell
.\simple-setup.ps1
```

### **4. Test Backend**
```powershell
.\test-backend.ps1
```

### **5. Start Frontend**
```bash
cd FinancialApp
npm start
```

---

## 🔧 **Manual Setup (if scripts fail)**

### **Step 1: Build Backend**
```bash
cd financial-backend
mvn clean package -DskipTests
```

### **Step 2: Start Backend**
```bash
java -jar target/financial-backend-0.0.1-SNAPSHOT.jar
```

### **Step 3: Verify Backend**
- Open browser: `http://localhost:8080/api/auth/test`
- Should show: `"Backend is running!"`

### **Step 4: Start Frontend**
```bash
cd FinancialApp
npm start
```

---

## 🎯 **Expected Results**

### **Backend Startup:**
```
Started FinancialBackendApplication in X.XXX seconds
Demo data initialization completed!
Users created:
1. Ahmed Hassan (ahmed@example.com) - Password: password123
2. Mohannad Kotb (mohannd@gmail.com) - Password: password123
```

### **Frontend Login:**
- ✅ Click "Login as Ahmed Hassan" → Success
- ✅ Click "Login as Mohannad Kotb" → Success
- ✅ Real user data loaded from database

---

## 🐛 **Troubleshooting**

### **"Signing in..." timeout:**
1. Check backend: `http://localhost:8080/api/auth/test`
2. Check database connection
3. Check frontend console for errors

### **"Invalid email or password":**
1. Check if demo users were created
2. Check database connection
3. Check backend logs

### **"Network request timed out":**
1. Check if backend is running
2. Check if API URL is correct (`localhost:8080`)
3. Check if database is accessible

---

## 📋 **Quick Checklist**

- ✅ **PostgreSQL running** on localhost:5433
- ✅ **Database `fapp` exists**
- ✅ **Backend builds successfully** (no Maven errors)
- ✅ **Backend starts** without errors
- ✅ **Backend test endpoint** returns "Backend is running!"
- ✅ **Frontend connects** to localhost:8080
- ✅ **Login works** with demo users

---

## 🎉 **Success Indicators**

### **Backend:**
- ✅ No Maven build errors
- ✅ Backend starts without exceptions
- ✅ Demo users created automatically
- ✅ Test endpoint responds

### **Frontend:**
- ✅ No "Signing in..." timeout
- ✅ Login succeeds with demo users
- ✅ User data loads from database
- ✅ Account balances display correctly

