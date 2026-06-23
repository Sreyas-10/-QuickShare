const socket = io();

let currentRoom = "";
let peerConnection = null;
let dataChannel = null;

let incomingFileInfo = null;
let incomingChunks = [];

const CHUNK_SIZE = 16000;

const configuration = {
    iceServers: [
        {
            urls: "stun:stun.l.google.com:19302"
        }
    ]
};

const createBtn = document.getElementById("createSession");
const copyBtn = document.getElementById("copyCode");
const joinBtn = document.getElementById("joinBtn");
const sendBtn = document.getElementById("sendMessage");
const messageInput = document.getElementById("messageInput");
const messages = document.getElementById("messages");
const fileInput = document.getElementById("fileInput");
const sendFileBtn = document.getElementById("sendFile");
const fileStatus = document.getElementById("fileStatus");
const generatedCode = document.getElementById("generatedCode");
const sessionContainer = document.getElementById("sessionContainer");
const statusDiv = document.getElementById("status");

function addMessage(text) {
    const div = document.createElement("div");
    div.innerText = text;
    messages.appendChild(div);
}

function generateRoomCode() {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "";

    for (let i = 0; i < 6; i++) {
        code += chars.charAt(
            Math.floor(Math.random() * chars.length)
        );
    }

    return code;
}

function setupDataChannel(channel) {
    dataChannel = channel;

    dataChannel.binaryType = "arraybuffer";

    dataChannel.onopen = () => {
        console.log("DataChannel Open");
        statusDiv.innerText = "🟢 Connected";
    };

    dataChannel.onclose = () => {
        statusDiv.innerText = "🔴 Disconnected";
    };

    dataChannel.onmessage = (event) => {

        if (typeof event.data === "string") {

            try {

                const data =
                    JSON.parse(event.data);

                if (data.type === "file-info") {

                    incomingFileInfo = data;
                    incomingChunks = [];

                    addMessage(
                        `📥 Receiving ${data.name}`
                    );

                    return;
                }

                if (data.type === "file-complete") {

                    const blob =
                        new Blob(incomingChunks);

                    const url =
                        URL.createObjectURL(blob);

                    const link =
                        document.createElement("a");

                    link.href = url;
                    link.download =
                        incomingFileInfo.name;

                    link.innerText =
                        "⬇ Download " +
                        incomingFileInfo.name;

                    messages.appendChild(link);
                    messages.appendChild(
                        document.createElement("br")
                    );

                    addMessage(
                        "✅ File Received"
                    );

                    incomingChunks = [];

                    return;
                }

            } catch {

                addMessage(
                    "📥 " + event.data
                );
            }

        } else {

            incomingChunks.push(
                event.data
            );
        }
    };
}

async function createPeer() {

    peerConnection =
        new RTCPeerConnection(
            configuration
        );

    peerConnection.onicecandidate =
        (event) => {

            if (event.candidate) {

                socket.emit(
                    "ice-candidate",
                    {
                        room: currentRoom,
                        candidate:
                            event.candidate
                    }
                );
            }
        };

    peerConnection.onconnectionstatechange =
        () => {

            console.log(
                peerConnection.connectionState
            );

            if (
                peerConnection.connectionState ===
                "connected"
            ) {

                statusDiv.innerText =
                    "🟢 WebRTC Connected";
            }
        };

    peerConnection.ondatachannel =
        (event) => {

            setupDataChannel(
                event.channel
            );
        };
}

createBtn.addEventListener(
    "click",
    () => {

        const code =
            generateRoomCode();

        currentRoom = code;

        socket.emit(
            "create-session",
            code
        );
    }
);

copyBtn.addEventListener(
    "click",
    () => {

        navigator.clipboard.writeText(
            generatedCode.innerText
        );

        statusDiv.innerText =
            "📋 Copied";
    }
);

joinBtn.addEventListener(
    "click",
    () => {

        const code =
            document
                .getElementById(
                    "joinCode"
                )
                .value
                .trim();

        if (!code) {

            alert(
                "Enter Session Code"
            );

            return;
        }

        currentRoom = code;

        socket.emit(
            "join-session",
            code
        );
    }
);

sendBtn.addEventListener(
    "click",
    () => {

        if (
            !dataChannel ||
            dataChannel.readyState !==
            "open"
        ) {

            alert(
                "Connection not ready"
            );

            return;
        }

        const text =
            messageInput.value;

        if (!text) return;

        dataChannel.send(text);

        addMessage(
            "📤 " + text
        );

        messageInput.value = "";
    }
);

socket.on(
    "session-created",
    async (code) => {

        generatedCode.innerText =
            code;

        sessionContainer.style.display =
            "block";

        await createPeer();

        const channel =
            peerConnection.createDataChannel(
                "chat"
            );

        setupDataChannel(channel);

        statusDiv.innerText =
            "✅ Session Created";
    }
);

socket.on(
    "peer-connected",
    async () => {

        if (!peerConnection) {
            return;
        }

        const offer =
            await peerConnection.createOffer();

        await peerConnection.setLocalDescription(
            offer
        );

        socket.emit(
            "offer",
            {
                room: currentRoom,
                offer
            }
        );
    }
);

socket.on(
    "offer",
    async (data) => {

        if (!peerConnection) {
            await createPeer();
        }

        await peerConnection.setRemoteDescription(
            new RTCSessionDescription(
                data.offer
            )
        );

        const answer =
            await peerConnection.createAnswer();

        await peerConnection.setLocalDescription(
            answer
        );

        socket.emit(
            "answer",
            {
                room: currentRoom,
                answer
            }
        );
    }
);

socket.on(
    "answer",
    async (data) => {

        await peerConnection.setRemoteDescription(
            new RTCSessionDescription(
                data.answer
            )
        );
    }
);

socket.on(
    "ice-candidate",
    async (data) => {

        try {

            if (peerConnection) {

                await peerConnection.addIceCandidate(
                    new RTCIceCandidate(
                        data.candidate
                    )
                );
            }

        } catch (err) {

            console.error(err);
        }
    }
);

socket.on(
    "invalid-session",
    () => {

        statusDiv.innerText =
            "❌ Invalid Session";
    }
);

socket.on(
    "device-count",
    (count) => {

        statusDiv.innerText =
            `👥 Connected Devices: ${count}`;
    }
);

sendFileBtn.addEventListener(
    "click",
    () => {

        const file =
            fileInput.files[0];

        if (!file) {
            alert("Select file");
            return;
        }

        if (
            !dataChannel ||
            dataChannel.readyState !==
            "open"
        ) {
            alert(
                "Connection not ready"
            );
            return;
        }

        dataChannel.send(
            JSON.stringify({
                type: "file-info",
                name: file.name,
                size: file.size
            })
        );

        let offset = 0;

        const reader =
            new FileReader();

        reader.onload =
            (e) => {

                dataChannel.send(
                    e.target.result
                );

                offset +=
                    e.target.result.byteLength;

                fileStatus.innerText =
                    `Sending ${Math.floor(
                        (offset / file.size) *
                        100
                    )}%`;

                if (
                    offset < file.size
                ) {

                    readSlice(offset);

                } else {

                    dataChannel.send(
                        JSON.stringify({
                            type:
                                "file-complete"
                        })
                    );

                    fileStatus.innerText =
                        "✅ File Sent";
                }
            };

        function readSlice(offset) {

            const slice =
                file.slice(
                    offset,
                    offset + CHUNK_SIZE
                );

            reader.readAsArrayBuffer(
                slice
            );
        }

        readSlice(0);
    }
);