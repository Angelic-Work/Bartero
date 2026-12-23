// services/socketService.js
import io from "socket.io-client";

class SocketService {
  socket = null;

  initialize(username) {
    if (!this.socket && username) {
      this.socket = io("https://www.project-bartero.com/", {
        transports: ["websocket"],
        query: { username },
      });
    }
  }

  joinRoom(room) {
    if (this.socket && room) {
      this.socket.emit("join", { username: this.socket?.io.opts.query.username, room });
    }
  }

  leaveRoom(room) {
    if (this.socket && room) {
      this.socket.emit("leave", { username: this.socket?.io.opts.query.username, room });
    }
  }

  on(event, callback) {
    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  emit(event, data) {
    if (this.socket) {
      this.socket.emit(event, data);
    }
  }

  off(eventName, callback) {
    if (!this.socket) return;
    if (callback) {
      // Remove this specific callback
      this.socket.off(eventName, callback);
    } else {
      // Remove all listeners for this event
      this.socket.off(eventName);
    }
  }
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }
}

const socketService = new SocketService();
export default socketService;
