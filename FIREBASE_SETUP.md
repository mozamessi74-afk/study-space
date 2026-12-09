# Step-by-Step Firebase Setup Guide (No Coding Required)

Follow these exact steps to connect **Authentication** and **Cloud Firestore** to your Study Space website.

---

## Step 1: Create a Free Firebase Project
1. Go to [https://console.firebase.google.com/](https://console.firebase.google.com/) and sign in with your Google account.
2. Click **Create a project** (or **Add project**).
3. Enter the name `study-space-biotech` and click **Continue**.
4. Disable Google Analytics (optional, makes setup faster) and click **Create project**.

---

## Step 2: Enable Student Login (Authentication)
1. In the left sidebar, click **Build** → **Authentication** → **Get started**.
2. Click the **Sign-in method** tab.
3. Click **Email/Password**, toggle **Enable** ON, and click **Save**.
4. Click **Add new provider** → **Anonymous**, toggle **Enable** ON, and click **Save** *(this powers the 1-Click Demo Student button)*.

---

## Step 3: Create the Cloud Firestore Database
1. In the left sidebar, click **Build** → **Firestore Database** → **Create database**.
2. Choose a location close to your students (e.g., `eur3 (europe-west)` for Egypt/Middle East) and click **Next**.
3. Select **Start in production mode** and click **Create**.
4. Click the **Rules** tab at the top of Firestore.
5. Open the `firestore.rules` file inside this project folder, copy all of its contents, paste it into the Firebase Rules editor, and click **Publish**.

---

## Step 4: Copy Your Firebase Web App Keys
1. Click the **Gear icon (⚙️)** next to **Project Overview** in the top-left corner → **Project settings**.
2. Scroll down to **Your apps** and click the **Web icon (`</>`)**.
3. Give it a nickname (`Study Space Web`) and click **Register app**.
4. Firebase will display a `firebaseConfig` block containing 6 values:
   - `apiKey`
   - `authDomain`
   - `projectId`
   - `storageBucket`
   - `messagingSenderId`
   - `appId`
5. Keep this tab open—you will paste these 6 values into Vercel (or your `.env` file) in the deployment step.
