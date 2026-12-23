from flask import Blueprint

health_bp = Blueprint('health', __name__)

@health_bp.route('/health', methods=['GET'])
def health_check():
    return "Healthy", 200  # Return HTTP 200 status

@health_bp.route('/', methods=['GET'])
def welcome():
    return "Welcome to Bartero API", 200