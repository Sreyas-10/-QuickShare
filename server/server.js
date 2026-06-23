const express = require("express");
const http = require("http");
const cors = require("cors");
const path = require("path");
const { Server } = require("socket.io");

const app = express();

app.use(cors());

app.use(
    express.static(
        path.join(__dirname, "../client")
    )
);

app.get("/", (req, res) => {

    res.sendFile(
        path.join(
            __dirname,
            "../client/index.html"
        )
    );

});

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*"
    }
});

const rooms = {};

io.on("connection", (socket) => {

    console.log(
        "Connected:",
        socket.id
    );

    socket.on(
        "create-session",
        (roomCode) => {

            rooms[roomCode] = {
                users: [socket.id]
            };

            socket.join(
                roomCode
            );

            socket.emit(
                "session-created",
                roomCode
            );

            console.log(
                "Session Created:",
                roomCode
            );

        }
    );

    socket.on(
        "join-session",
        (roomCode) => {

            if (
                !rooms[roomCode]
            ) {

                socket.emit(
                    "invalid-session"
                );

                return;
            }

            rooms[roomCode]
                .users
                .push(
                    socket.id
                );

            socket.join(
                roomCode
            );

            io.to(roomCode)
                .emit(
                    "device-count",
                    rooms[roomCode]
                        .users
                        .length
                );

            io.to(roomCode).emit(
    "peer-connected",
    roomCode
);

            console.log(
                "Joined:",
                roomCode
            );

        }
    );

    socket.on(
        "offer",
        (data) => {

            socket.to(
                data.room
            ).emit(
                "offer",
                data
            );

        }
    );

    socket.on(
        "answer",
        (data) => {

            socket.to(
                data.room
            ).emit(
                "answer",
                data
            );

        }
    );

    socket.on(
        "ice-candidate",
        (data) => {

            socket.to(
                data.room
            ).emit(
                "ice-candidate",
                data
            );

        }
    );

    socket.on(
        "disconnect",
        () => {

            for (
                const room
                in rooms
            ) {

                rooms[room]
                    .users =
                    rooms[room]
                        .users
                        .filter(
                            id =>
                                id !==
                                socket.id
                        );

                io.to(room)
                    .emit(
                        "device-count",
                        rooms[room]
                            .users
                            .length
                    );

                if (
                    rooms[room]
                        .users
                        .length === 0
                ) {

                    delete rooms[
                        room
                    ];

                }

            }

            console.log(
                "Disconnected:",
                socket.id
            );

        }
    );

});

server.listen(
    3000,
    () => {

        console.log(
            "🚀 QuickShare Running on Port 3000"
        );

    }
);