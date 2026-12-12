const io = require("socket.io")(8900, {
  cors: {
    origin: "http://localhost:3000",
  },
});

const usersBySocket = new Map();

function publishUsers() {
  const users = Array.from(usersBySocket, ([socketId, userId]) => ({ userId, socketId }));
  io.emit("getUsers", users);
}

io.on("connection", (socket) => {
  socket.on("addUser", (userId) => {
    usersBySocket.set(socket.id, userId);
    publishUsers();
  });

  socket.on("sendMessage", ({ senderId, receiverId, text }) => {
    const recipients = Array.from(usersBySocket)
      .filter(([, userId]) => userId === receiverId)
      .map(([socketId]) => socketId);
    if (recipients.length) {
      io.to(recipients).emit("getMessage", { senderId, text });
    }
  });

  socket.on("disconnect", () => {
    if (usersBySocket.delete(socket.id)) publishUsers();
  });
});
