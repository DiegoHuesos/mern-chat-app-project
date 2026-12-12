# ChatApp

A React chat frontend with an Express API, MongoDB message storage, and Socket.IO live delivery.

## Screenshots

### Registration

![ChatApp registration screen with username, email, and password fields](docs/screenshots/registration-spaced-layout.png)

### Sign in

![Sign-in screen with email and password fields](docs/screenshots/login-spaced-layout.png)

### Chat before selecting a conversation

![ChatApp prompts the user to open a conversation](docs/screenshots/chat-empty-state.png)

### Friend search

![ChatApp finds Diego after searching for Di](docs/screenshots/friend-search.png)

### Messaging between two sessions

Juan sends the first message. The conversation appears in Diego's list before he opens it.

![Juan's first message and the conversation entry in Diego's session](docs/screenshots/chat-first-message.png)

Diego opens the conversation and replies. The reply appears in both sessions.

![Juan and Diego see the same conversation in two browser sessions](docs/screenshots/chat-reply.png)

## Technologies

| Technology | Role in ChatApp |
| --- | --- |
| MongoDB | The document database. It stores users, conversations, and message history. |
| Express | The Node.js framework that defines the HTTP routes for registration, login, user search, conversations, and messages. |
| React | The browser UI for signing in, finding users, and chatting. |
| Node.js | The JavaScript runtime that runs the Express API and the Socket.IO server as separate processes. |
| Mongoose | The library the Express API uses to query MongoDB and define document schemas. |
| Socket.IO | The event-based connection between browsers and the real-time server. It tracks connected users and forwards new messages to the intended recipient. |
| Vite | The frontend development server and build tool. It serves React during development and builds the production files in `client/dist`. |

**MERN** stands for **MongoDB, Express, React, and Node.js**. In this repository, **the API** means the Express HTTP server at `http://localhost:8800/api`. The React interface runs on port `3000` during development, and live events use the separate Socket.IO server on port `8900`.

### Socket.IO and WebSocket

WebSocket is a protocol that keeps a two-way connection open between the browser and server. Socket.IO can use WebSocket as its transport and adds named events and automatic reconnection. It also supports HTTP long-polling when WebSocket is unavailable.

ChatApp's sender emits a `sendMessage` event, and the Socket.IO server forwards a `getMessage` event to the recipient. A raw WebSocket client would need to implement the Socket.IO protocol to exchange those events.

## Software architecture

```mermaid
flowchart LR
    subgraph Clients["Client side · React in the browser"]
        Sender["Sender browser"]
        Recipient["Recipient browser"]
    end

    subgraph Servers["Server side · Local development services"]
        Vite["Vite dev server · 3000"]
        API["Express API · 8800"]
        Socket["Socket.IO server · 8900"]
        Mongo["MongoDB · 27017"]
    end

    Vite -->|Serves React| Sender
    Vite -->|Serves React| Recipient
    Sender <-->|"HTTP · search, conversations, save message"| API
    Recipient <-->|"HTTP · conversations and message history"| API
    API <-->|"Mongoose reads and writes"| Mongo
    Sender -->|"sendMessage after the API confirms the save"| Socket
    Socket -->|"getMessage to the connected recipient"| Recipient

    style Clients stroke:#6b7280,stroke-width:2px,stroke-dasharray:6 4
    style Servers stroke:#6b7280,stroke-width:2px,stroke-dasharray:6 4
```

Both browsers use the same React app. When a user sends a message, the sender first submits it to the API. After MongoDB stores it and the API confirms the save, the sender emits a Socket.IO event for live delivery. The recipient can also load the saved message through the API when opening the conversation later.

## Project structure

| Path | Purpose |
| --- | --- |
| `client/` | React application. `src/pages/messenger/` contains the chat screen and user search, and `vite.config.mjs` sets the frontend server options. |
| `api/` | Express server. `index.js` starts the server, `routes/` handles HTTP requests, `models/` defines MongoDB documents, and `config/db.js` connects using `MONGO_URI`. |
| `socket/` | Socket.IO server. `index.js` tracks connected users and forwards chat events. |
| `activemq_client/`, `apache-activemq-5.16.4/`, and `startActiveMQ.bat` | Separate STOMP examples, bundled ActiveMQ files, and their Windows launcher. The chat uses Socket.IO for live delivery. |
| `docs/screenshots/` | Screenshots used in this README. |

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

Open `http://localhost:3000`. Vite uses port 3000 for local development and preview, matching the API and Socket.IO settings. Run `npm run build --prefix client` to create the production bundle in `client/dist`. The client reads `VITE_PUBLIC_FOLDER` from `client/.env` for profile image URLs.

## How local MongoDB works

`mongod` is the database server. In `mongodb://127.0.0.1:27017/chatapp`, the address points to your computer, the port is MongoDB's default, and `chatapp` is the database name. MongoDB creates the database and its collections as the app first stores data.

The `messages` collection stores each message with its sender and conversation ID.

A local MongoDB service stores data in its configured directory. Messages survive app and database restarts when you keep that directory. The original browser test used a temporary MongoDB instance and verified both live delivery and history after a browser reload.

In a separate persistence test, MongoDB Community Server 8.0.40 ran as a Windows service. ChatApp saved a message through its API, then retrieved the same message with its ID and text intact after both the MongoDB service and the ChatApp API restarted.

## Try a conversation

1. Create two test accounts. Sign in with each account in a separate browser profile so the sessions have separate local storage.
2. Type the other account's username in **Search for friends** and select the result. ChatApp opens the existing conversation or creates one.
3. Send a message from one session. The API saves it to MongoDB before the sender emits the live Socket.IO event. The conversation appears in the recipient’s chat list when the message arrives. Open it to read the message, or reload and reopen it to check the saved history.
