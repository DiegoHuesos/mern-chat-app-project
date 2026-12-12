# ChatApp

A React chat frontend with an Express API, MongoDB message storage, and Socket.IO live delivery.

## Run locally

Install Node.js, npm, and MongoDB. Start a local MongoDB instance, then install dependencies from the repository root.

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
| React frontend | `npm start --prefix client` | 3000 |

Open `http://localhost:3000`. The bundled ActiveMQ examples run separately from the chat application.

## Try a conversation

1. Create two test accounts. Sign in with each account in a separate browser profile so the sessions have separate local storage.
2. Create a conversation by posting both account IDs to `http://localhost:8800/api/conversations` as JSON with `senderId` and `receiverId`. Refresh both sessions and open the conversation.
3. Send a message from one session. The API saves it to MongoDB before the sender emits the live Socket.IO event. Reload the recipient’s session and reopen the conversation to check the saved history.
