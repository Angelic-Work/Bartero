from dotenv import load_dotenv
load_dotenv()

from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
import os
import sys

from flask_socketio import SocketIO, join_room, leave_room, send

from server.endpoints.user import user_bp
from server.endpoints.health import health_bp
from server.endpoints.offer import offer_bp
from server.endpoints.match import match_bp
from server.endpoints.chat import chat_bp
from server.endpoints.transaction import transaction_bp
from datetime import timedelta

# Create app factory
def create_app():
    sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')))
    app = Flask(__name__)
    app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(hours=1)
    app.config['SECRET_KEY'] = 'Barter0secretkey'
    jwt = JWTManager(app)
    
    # Configure CORS with specific settings
    CORS(app, resources={
        r"/*": {
            "origins": [
                "http://localhost:8081", 
                "http://localhost:8080", 
                "http://localhost:3000", 
                "https://www.project-bartero.com/"
            ],
            "methods": ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
            "allow_headers": ["Content-Type", "Authorization"]
        }
    })

    app.register_blueprint(user_bp, url_prefix="/users")
    app.register_blueprint(offer_bp, url_prefix="/offers")
    app.register_blueprint(match_bp, url_prefix="/match")
    app.register_blueprint(chat_bp, url_prefix="/chat")
    app.register_blueprint(transaction_bp, url_prefix="/transaction")
    app.register_blueprint(health_bp)

    return app

app = create_app()

socketio = SocketIO(app, cors_allowed_origins="*")

@socketio.on('join')
def on_join(data):
    username = data.get('username')
    room = data.get('room')
    if room:
        join_room(room)

@socketio.on('leave')
def on_leave(data):
    username = data.get('username')
    room = data.get('room')
    if room:
        leave_room(room)

@socketio.on('message')
def handle_message(data):
    room = data.get('room')
    message = data.get('message')
    sender = data.get('sender')
        
    if room:
        send({'sender': sender, 'message': message}, room=room)

if __name__ == "__main__":
    # Use socketio.run instead of app.run to enable WebSocket support
    socketio.run(app, host='0.0.0.0', port=8080, debug=True)
