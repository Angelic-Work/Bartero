# /app/blueprints/user.py
from flask import Blueprint, request, jsonify
from flask_jwt_extended import JWTManager, create_access_token, create_refresh_token, jwt_required, get_jwt_identity, get_jwt
from classes.user_class import User
import datetime as dt
import os
import re
import json
from pymongo import MongoClient
from bson import ObjectId
from ..db import *
from classes.upload import upload_image
from datetime import timedelta

user_bp = Blueprint('users', __name__)

######################################################### create user #########################################################
@user_bp.route("/create_profile", methods=["POST"])
def create_profile():

    data = request.form

    username = data.get("username")
    password = data.get("password")
    email = data.get("email")
    first_name = data.get("first_name")
    last_name = data.get("last_name")
    area_type = data.get("area_type")
    age = data.get("age")
    street = data.get("street")
    city = data.get("city")
    state = data.get("state")
    zip_code = data.get("zip_code")
    lat = data.get("latitude")
    long = data.get("longitude")
    preferences = data.getlist("preferences")
    offers = data.getlist("offers")
    desc = data.get("desc")
    resume = request.files.get("resume")
    profile_pic = request.files.get("profile_pic")

    try:
        user = User( username, password, email, first_name, last_name, age, area_type, street, city, state, zip_code, lat, long,  preferences, offers, profile_pic, desc, resume)
        return jsonify({"message": "Profile created successfully", "profile": user.profile}), 200
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 400

######################################################### delete user #########################################################
@user_bp.route('/delete', methods=['DELETE'])
@jwt_required()
def delete():
    username = get_jwt_identity()  

    if not request.data: 
        result = profile_collection.delete_one({"username": username})
        if result.deleted_count == 0:
            return jsonify({"error": "User not found"}), 404
        return jsonify({"message": "User profile deleted successfully"})

    data = request.json

    removed_preference = data.get("preference") 
    removed_offer = data.get("offer")

    if removed_preference:
        result = profile_collection.update_one(
            {"username": username},
            {"$pull": {"preferences": removed_preference}}
        )
        if result.modified_count == 0:
            return jsonify({"error": "User not found or preference not in list"}), 404
        return jsonify({"message": f"Preference '{removed_preference}' removed successfully"})
    
    elif removed_offer:
        result = profile_collection.update_one(
            {"username": username},
            {"$pull": {"offers": removed_offer}}
        )
        if result.modified_count == 0:
            return jsonify({"error": "User not found or offer not in list"}), 404
        return jsonify({"message": f"Offer '{removed_offer}' removed successfully"})

######################################################### update user #########################################################
@user_bp.route("/edit_profile", methods=["PATCH"])
@jwt_required()
def update_profile():
    username = get_jwt_identity() 

    try:
  
        data = request.get_json()

        result = profile_collection.update_one(
            {"username": username},
            {"$set": data} 
        )

        if result.matched_count == 0:
            return jsonify({"error": "Profile not found"}), 404

        return jsonify({"message": "Profile updated successfully"}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 400

######################################################### get users by field #########################################################
@user_bp.route('/get', methods=['GET'])
@jwt_required(refresh=False) 
def get_users():
    
    filters = {}
    
    for key, value in request.args.items():
        if key == "_id":  
            try:
                filters["_id"] = ObjectId(value)
            except Exception:
                return jsonify({"error": "Invalid ObjectId"}), 400
        else: 
            filters[key] = value

    users = list(profile_collection.find(filters, {"_id": 0}))  
    return jsonify(users)

######################################################### get username #########################################################
@user_bp.route('/get_username', methods=['GET'])
@jwt_required(refresh=False)
def get_username():
    username = get_jwt_identity()
    return jsonify({"username": username})

######################################################### Login to the application #########################################################
@user_bp.route('/login', methods=['POST'])
def user_login():

    # request username and password
    data = request.json
    username = data.get("username")
    password = data.get("password")

    if username == None or password == None:
        return jsonify({"error": "Please fill username and password"}), 400

    # check for valid username
    user = profile_collection.find_one({"username": username})
    if not user:
        return jsonify({"error": "Invalid username"}), 400
    
    # check for valid password
    valid_pass = profile_collection.find_one({"username": username, "password": password})
    if not valid_pass:
        return jsonify({"error": "Invalid password"}), 400

    

     # generate both tokens
    access_token = create_access_token(identity=username, expires_delta=timedelta(hours=1))
    refresh_token = create_refresh_token(identity=username)

    # send tokens to frontend

    return jsonify({"access_token": access_token, "refresh_token": refresh_token}), 200
    
######################################################### Refresh a user's token #########################################################
@user_bp.route('/refresh', methods=['POST'])
@jwt_required(refresh=True)
def user_refresh():
    
    refresh_token_id = get_jwt()["jti"]

    is_blocked = blocklist.find_one({"token_id": refresh_token_id, "type": "refresh"})
    if is_blocked:
        return jsonify({"msg": "Refresh token revoked. Please log in again."}), 400

    username = get_jwt_identity()
    new_access_token = create_access_token(identity=username)

    return jsonify({"access_token": new_access_token}), 200


######################################################### Logout of the application #########################################################
@user_bp.route('/logout', methods=['POST'])
@jwt_required() 
def logout_access():
    return logout_common(token_type_expected="access")

# REFRESH TOKEN logout
@user_bp.route('/logout_refresh', methods=['POST'])
@jwt_required(refresh=True)  
def logout_refresh():
    return logout_common(token_type_expected="refresh")

def logout_common(token_type_expected):
    jwt_data = get_jwt()
    username = get_jwt_identity()
    token_id = jwt_data.get("jti")
    token_type = jwt_data.get("type", token_type_expected)
    exp_timestamp = jwt_data.get("exp")

    expires_at = dt.datetime.fromtimestamp(exp_timestamp, tz=dt.timezone.utc) if exp_timestamp else None

    if token_id:
        print(f"Adding {token_type} token to blocklist")
        blocklist.insert_one({
            "token_id": token_id,
            "username": username,
            "type": token_type,
            "time": expires_at,
        })

    return jsonify({"msg": f"{token_type.capitalize()} token successfully logged out"}), 200

    
@user_bp.route("/validate_username", methods=["GET"])
def validate_username():
    username = request.args.get("username", "").strip()
    min_length = 1
    max_length = 20

    if not username or len(username) < min_length or len(username) > max_length:
        return jsonify({
            "valid": False,
            "error": f"Username must be between {min_length} and {max_length} characters"
        }), 400

    existing_user = profile_collection.find_one({"username": username})
    if existing_user:
        return jsonify({
            "valid": False,
            "error": "Username already taken"
        }), 400

    return jsonify({
        "valid": True,
        "username": username
    })


@user_bp.route("/validate_email", methods=["GET"])
def validate_email():
    email = request.args.get("email", "").strip()
    pattern = r"^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$"

    if not email or not re.fullmatch(pattern, email):
        return jsonify({
            "valid": False,
            "error": "Invalid email format"
        }), 400

    existing_user = profile_collection.find_one({"email": email})
    if existing_user:
        return jsonify({
            "valid": False,
            "error": "Email already registered"
        }), 400

    return jsonify({
        "valid": True,
        "email": email
    })

@user_bp.route("/validate_password", methods=["POST"])
def validate_password():
    password = request.args.get("password", "").strip()

    pattern = r'^(?=.*[A-Z])(?=.*[\W_])(?=.*\d).{8,20}$'

    if password and re.fullmatch(pattern, password):
        return jsonify({
            "valid": True,
            "password": password
        })
    else:
        return jsonify({
            "valid": False,
            "error": "Invalid password"
        }), 400

@user_bp.route("/validate_zipcode", methods=["POST"])
def validate_zipcode():
    data = request.get_json()
    zip_code = data.get("zip_code")

    try:
        if not zip_code or not re.fullmatch(r"\d{5}", str(zip_code)):
            raise ValueError("Zip code must be a 5-digit number")
        return jsonify({"valid": True, "zip_code": zip_code}), 200
    except ValueError as e:
        return jsonify({"valid": False, "error": str(e)}), 400

@user_bp.route("/validate_age", methods=["POST"])
def validate_age():
    data = request.get_json()
    age = data.get("age")

    try:
        if not age:
            raise ValueError("Age is required")
        age = int(age)

        if age < 18:
            raise ValueError(f"{age} is less than the required age of 18")

        return jsonify({"valid": True, "age": age}), 200
    except (ValueError, TypeError) as e:
        return jsonify({"valid": False, "error": str(e)}), 400

@user_bp.route('/check_password', methods=['POST'])
@jwt_required()
def check_password():

    username = get_jwt_identity()
    password = request.args.get("password", "").strip()

    # check for valid username
    user = profile_collection.find_one({"username": username})
    
    # check for valid password
    valid_pass = profile_collection.find_one({"username": username, "password": password})
    if not valid_pass:
        return jsonify({"valid": False}), 400
        
    return jsonify({"valid": True}), 200

@user_bp.route('/update_profile_pic', methods=['PATCH'])
@jwt_required()
def update_profile_pic():
    username = get_jwt_identity()

    if 'file' not in request.files:
        return jsonify({"error": "No file part"}), 400
    
    file = request.files['file']
    
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400

    try:
        image_url = upload_image(file)
        data = {
            "profile_pic": image_url 
        }
        result = profile_collection.update_one(
            {"username": username},  
            {"$set": data} 
        )
        return jsonify({"image_url": image_url}), 200
    except ValueError as e:
        return jsonify({"error": str(e)}), 500


@user_bp.route('/update_resume', methods=['PATCH'])
@jwt_required()
def update_resume():
    username = get_jwt_identity()

    if 'file' not in request.files:
        return jsonify({"error": "No file part"}), 400
    
    file = request.files['file']
    
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400

    try:
        image_url = upload_image(file)
        # Update the nested field 'bio.res_url'
        result = profile_collection.update_one(
            {"username": username},
            {"$set": {"bio.res_url": image_url}}
        )
        return jsonify({"image_url": image_url}), 200
    except ValueError as e:
        return jsonify({"error": str(e)}), 500


@user_bp.route('/review/<username>', methods=['PATCH'])
@jwt_required()
def update_user_rating(username):
    data = request.get_json()
    
    if not data or 'new_rating' not in data:
        return jsonify({"error": "Missing new_rating in request body"}), 400

    try:
        new_rating = float(data['new_rating'])

        if new_rating < 0 or new_rating > 5:
            return jsonify({"error": "Rating must be between 0 and 5"}), 400

        user = profile_collection.find_one({"username": username})
        if not user:
            return jsonify({"error": "User not found"}), 404

        current_rating = user.get('rating', 0) or 0
        review_count = user.get('num_reviews', 0)

        # Calculate new average rating
        updated_review_count = review_count + 1
        updated_rating = (current_rating * review_count + new_rating) / updated_review_count

        # Update in database
        profile_collection.update_one(
            {"username": username},
            {"$set": {"rating": updated_rating, "num_reviews": updated_review_count}}
        )

        return jsonify({
            "message": "Rating updated successfully",
            "new_rating": updated_rating,
            "num_reviews": updated_review_count
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500
