# ChatApp

A React chat frontend with an Express API, MongoDB message storage, and Socket.IO live delivery.

## Screenshots

### Registration

![ChatApp registration screen with username, email, and password fields](docs/screenshots/registration.png)

### Sign in

![Sign-in screen with email and password fields](docs/screenshots/login.png)

### Chat before selecting a conversation

![ChatApp prompts the user to open a conversation](docs/screenshots/chat-empty-state.png)

### Friend search

![ChatApp shows a matching user after searching for Bob](docs/screenshots/friend-search.png)

## Run locally

### Requirements

- Node.js 22.12+ and npm. The local chat flow was tested with Node.js 24.14 and npm 11.11.
- MongoDB Community Server, which is free to download and run locally for this project. The browser test used MongoDB 7.0.24. A MongoDB Atlas account is unnecessary for local development.
- Two browser profiles if you want to test live delivery between separate accounts.

### Install MongoDB on Windows

1. Download the Windows MSI from the [MongoDB Community Server download page](https://www.mongodb.com/try/download/community).
2. Run the installer and select **Install MongoD as a Service**. Keep the default service name, **MongoDB**, and choose a persistent data directory. See the [Windows installation guide](https://www.mongodb.com/docs/manual/administration/install-community-windows/?win-method=wizard).
3. In PowerShell, check the service and the local port. If the service is stopped, run `Start-Service MongoDB` from an elevated PowerShell window.

   ```powershell
   Get-Service MongoDB
   Test-NetConnection 127.0.0.1 -Port 27017
   ```

MongoDB Shell (`mongosh`) is an optional, separate install for inspecting the database. [Install MongoDB Shell](https://www.mongodb.com/docs/mongodb-shell/install/)

### Configure and start ChatApp

With MongoDB running, install the project dependencies from the repository root.

```sh
npm ci --prefix api
npm ci --prefix socket
npm ci --prefix client
```

Copy `api/.env.example` to `api/.env` and set `MONGO_URI` to your local database URI. The example uses `mongodb://127.0.0.1:27017/chatapp`. The API also accepts `MONGO_URI` from the process environment.

Run these commands in three separate terminals from the repository root.

| Component | Command | Port |
| --- | --- | --- |
| Express API | `npm start --prefix api` | 8800 |
| Socket.IO | `npm start --prefix socket` | 8900 |
| React frontend (Vite) | `npm start --prefix client` | 3000 |

Open `http://localhost:3000`. Vite uses port 3000 for local development and preview, matching the API and Socket.IO settings. Run `npm run build --prefix client` to create the production bundle in `client/dist`. The client reads `VITE_PUBLIC_FOLDER` from `client/.env` for profile image URLs. The bundled ActiveMQ examples run separately from the chat application.

## How local MongoDB works

`mongod` is the database server. In `mongodb://127.0.0.1:27017/chatapp`, the address points to your computer, the port is MongoDB's default, and `chatapp` is the database name. MongoDB creates the database and its collections as the app first stores data.

When you send a message, the React client calls the Express API. The API uses Mongoose to save the message, including the sender and conversation, in the `messages` collection. After the API confirms the save, the sender emits a Socket.IO event for live delivery. When you reopen the conversation, the API reads the saved history from MongoDB.

A local MongoDB service stores data in its configured directory. Messages survive app and database restarts when you keep that directory. The original browser test used a temporary MongoDB instance and verified both live delivery and history after a browser reload.

In a separate persistence test, MongoDB Community Server 8.0.40 ran as a Windows service. ChatApp saved a message through its API, then retrieved the same message with its ID and text intact after both the MongoDB service and the ChatApp API restarted.

## Try a conversation

1. Create two test accounts. Sign in with each account in a separate browser profile so the sessions have separate local storage.
2. Type the other account's username in **Search for friends** and select the result. ChatApp opens the existing conversation or creates one.
3. Send a message from one session. The API saves it to MongoDB before the sender emits the live Socket.IO event. The conversation appears in the recipient’s chat list when the message arrives. Open it to read the message, or reload and reopen it to check the saved history.
