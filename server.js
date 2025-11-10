import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
  },
});

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

let pollData = {
  question: "Which is your favorite programming language?",
  options: [
    { text: "C", votes: 0 },
    { text: "Java", votes: 0 },
    { text: "Python", votes: 0 },
    { text: "JavaScript", votes: 0 },
  ],
};

io.on("connection", (socket) => {
  console.log("New user connected");

  // Send current poll data to everyone when they connect
  socket.emit("pollData", pollData);

  // When someone votes
  socket.on("vote", (index) => {
    pollData.options[index].votes++;

    // Broadcast updated poll data to ALL connected users (including admin)
    io.emit("pollData", pollData);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
