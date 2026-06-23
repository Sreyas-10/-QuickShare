# ⚡ QuickShare

A WebRTC-based peer-to-peer (P2P) file sharing and messaging application built with Node.js, Express.js, Socket.IO, HTML, CSS and JavaScript.

---

## 🚀 Features

* Create private sharing sessions
* Join sessions using a unique code
* Real-time messaging
* Peer-to-peer file transfer
* WebRTC DataChannel communication
* Modern glassmorphism UI
* Fast and lightweight
* No cloud storage required
* Direct device-to-device transfer

---

## 🛠 Technologies Used

* HTML5
* CSS3
* JavaScript
* Node.js
* Express.js
* Socket.IO
* WebRTC

---

## 📂 Project Structure

```text
QuickShare/
│
├── client/
│   ├── index.html
│   ├── style.css
│   └── app.js
│
├── server/
│   ├── node_modules/
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
│
└── README.md

---

## ⚙️ Installation

### 1. Clone Repository

```bash
git clone https://github.com/yourusername/QuickShare.git
```

### 2. Open Project

```bash
cd QuickShare
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start Server

```bash
node server/server.js
```

### 5. Open Browser

```text
http://localhost:3000
```

---

## 🔄 How It Works

1. User creates a session.
2. A unique session code is generated.
3. Another device joins using the code.
4. Socket.IO exchanges signaling information.
5. WebRTC establishes a direct peer-to-peer connection.
6. Messages and files are transferred directly between devices.

---

## 🏗 Architecture

```text
Device A
    │
    │ WebRTC DataChannel
    │
    ▼
Device B

       ▲
       │
       │ Signaling
       ▼

Node.js + Express.js + Socket.IO
```


## 🔮 Future Improvements

* Drag and drop file sharing
* QR code session joining
* Multiple peer support
* File transfer pause/resume
* Transfer history
* Mobile app version

---

## 👨‍💻 Author

Designed by

### Sreyas A

---

## 📄 License

This project is open-source and available under the MIT License.
