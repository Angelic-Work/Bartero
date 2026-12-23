# /app/blueprints/match.py
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId
from classes.matching import find_matches
from ..db import dummy_profile_collection,dummy_matches_collection,dummy_offer_collection

match_bp = Blueprint('match', __name__)

######################################################### Run match for a single user #########################################################
@match_bp.route('/run_match/<user_name>', methods=['POST'])
# @jwt_required()
def run_match_for_user(user_name):
    try:
        result = find_matches(user_name)
        return jsonify({
            "message": f"Matching completed for user {user_name}",
            "data": result
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

######################################################### Run match for all users #########################################################
@match_bp.route('/run_match_all', methods=['POST'])
# 
def run_match_all_users():
    try:
        for user in dummy_profile_collection.find():
            find_matches(user["username"])
        return jsonify({"message": "Matching completed for all users"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

######################################################### Retrieve matches for a user #########################################################
@match_bp.route('/matches/<user_name>', methods=['GET'])
# @jwt_required()
def get_matches_for_user(user_name):
    try:
        match = dummy_matches_collection.find_one({"username": user_name})
        if not match:
            return jsonify({"error": "No matches found"}), 404
        return jsonify(match)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

######################################################### Hide matches for a user #########################################################
@match_bp.route('/hide_matches', methods=['POST'])
@jwt_required()
def hide_matches():
    data = request.get_json()
    username = get_jwt_identity()
    offer_id = data.get("offer_id")

    if not username or not offer_id:
        return jsonify({"error": "Missing username or offer_id"}), 400

    match_doc = dummy_matches_collection.find_one({"username": username})
    if not match_doc:
        return jsonify({"error": "Match data not found"}), 404

    updated = False

    # Convert offer_id to ObjectId if needed
    try:
        offer_id_obj = ObjectId(offer_id)
    except Exception:
        return jsonify({"error": "Invalid offer_id format"}), 400

    # --- Offer Specific ---
    specific = match_doc["offer_specific_matches"]
    print(specific)
    specific_offers = specific.get("offers", [])
    specific_hide = specific.get("hide", [])
    for i, oid in enumerate(specific_offers):
        if str(oid) == offer_id or oid == ObjectId(offer_id):
            specific_hide[i] = True
            updated = True

    # --- General Preference ---
    general = match_doc["general_preference_matches"]
    general_offers = general["offers"]
    general_hide = general["hide"]

    for i, oid in enumerate(general_offers):
        if str(oid) == offer_id or oid == offer_id_obj:
            general_hide[i] = True
            updated = True


    if not updated:
        return jsonify({"error": "Offer ID not found in matches"}), 404

    dummy_matches_collection.replace_one({"_id": match_doc["_id"]}, match_doc)

    return jsonify({"message": "Match hidden successfully."})
    
######################################################### Refresh all user's #########################################################
@match_bp.route('/refresh_matches/<user_name>', methods=['POST'])
# @jwt_required()
def refresh_matches(user_name):
    data = request.get_json()
    username = data.get("username")

    if not username:
        return jsonify({"error": "Missing username or offer_id"}), 400

    match_doc = dummy_matches_collection.find_one({"username": username})
    if not match_doc:
        return jsonify({"error": "Match data not found"}), 404

    updated = False


    # Offer Specific
    specific = match_doc["offer_specific_matches"]
    specific_offers = specific.get("offers", [])
    specific_hide = specific.get("hide", [])
    for i, oid in enumerate(specific_offers):
            specific_hide[i] = False
            updated = True

    #General Preference 
    general = match_doc["general_preference_matches"]
    general_offers = general["offers"]
    general_hide = general["hide"]

    for i, oid in enumerate(general_offers):
            general_hide[i] = False
            updated = True


    if not updated:
        return jsonify({"error": "not all matches have been refreshed"}), 404

    dummy_matches_collection.replace_one({"_id": match_doc["_id"]}, match_doc)

    return jsonify({"message": "All the matches have been refreshed"})
    

######################################################### changes the preferred radius for matches #########################################################
@match_bp.route('/update_radius', methods=['POST'])
# @jwt_required()
def update_radius():
    data = request.get_json()
    username = data.get("username")
    radius = data.get("radius")

    if not username:
        return jsonify({"error": "Missing username or offer_id"}), 400

    match_doc = dummy_matches_collection.find_one({"username": username})
    if not match_doc:
        return jsonify({"error": "Match data not found"}), 404


    # getting old radius and chaging it to the new radius 

    radius_update = match_doc["radius"]
    radius_update = radius 
    # by assigning radius_update radius, then the match_doc is updated through some pointer like technique

    dummy_matches_collection.replace_one({"_id": match_doc["_id"]}, match_doc)

    return jsonify({"message": "radius updated successfully"})


######################################################### gets the preferred radius for matches #########################################################
@match_bp.route('/get_radius', methods=['POST'])
# @jwt_required()
def get_radius():
    data = request.get_json()
    username = data.get("username")

    if not username:
        return jsonify({"error": "Missing username or offer_id"}), 400

    match_doc = dummy_matches_collection.find_one({"username": username})
    if not match_doc:
        return jsonify({"error": "Match data not found"}), 404


    # getting the radius

    radius = match_doc["radius"]
    
    if radius is None:
        return jsonify({"error": "Radius not set"}), 404

    return jsonify({"radius": radius}), 200



#####just for testing 
@match_bp.route('/debug_test', methods=['GET', 'POST'])
def debug_test():
    return jsonify({"status": "ok"}), 200

