# How to Fix Login on Mobile (APK)

The Android app (APK) contains **only the visible part** of your application (Frontend). It does **not** contain the server (Backend).
The server must be running on your computer, and your phone must be able to connect to it.

## The Problem
By default, the app tries to connect to `http://localhost:3000`. 
- On your computer, `localhost` is your computer. It works.
- On your phone, `localhost` is the phone itself. **It fails** because the server isn't running on the phone.

## The Solution

### 1. Find your Computer's IP Address
Run this command in a new terminal to find your local IP:
```bash
ip addr | grep "inet 192" 
# OR
ipconfig (on Windows)
```
Look for something like `192.168.1.15` or similar.

### 2. Configure the App
Create or edit the file named `.env` in your project folder and add this line:

```properties
VITE_API_URL=http://YOUR_IP_ADDRESS:3000/api
```
*Replace `YOUR_IP_ADDRESS` with the real IP you found (e.g., `192.168.1.5`).*

### 3. Rebuild the App
Start the server on your computer:
```bash
npm run server
```

In another terminal, rebuild the mobile app:
```bash
npm run build
npx cap sync
```
Now install the new APK on your device.

**Note:** Your phone and computer must be on the **same Wi-Fi network**.
