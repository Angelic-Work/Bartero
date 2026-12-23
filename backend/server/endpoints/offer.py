# /app/blueprints/offer.py
from flask import Blueprint, request, jsonify
from flask_jwt_extended import JWTManager, create_access_token, create_refresh_token, jwt_required, get_jwt_identity, get_jwt
from classes.offer import Offer
import datetime as dt
import os
import json
from pymongo import MongoClient
from bson import ObjectId
from ..db import *
from classes.upload import upload_image

offer_bp = Blueprint('offers', __name__)

######################################################### create offer #########################################################
@offer_bp.route("/create_offer", methods=["POST"])
@jwt_required() 
def create_offers():

    data = request.form
    username = data.get("username")
    offer_type = data.get("offer_type")
    category = data.get("category")
    title = data.get("title")
    images = request.files.getlist("images") #check getting multiple images
    offer_desc = data.get("offer_desc")
    quantity = data.get("quantity")
    preferences = data.getlist("preferences")
    experience = data.get("experience")
    quality = data.get("quality")
    proficiency = data.get("proficiency")
    is_donation = data.get("is_donation")

    try:
        offer = Offer(username, offer_type, category, title, images, offer_desc, quantity, preferences, experience, quality, proficiency, is_donation)
        return jsonify({"message": "Offer created successfully", "offer": offer.offer}), 200
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    
# ######################################################### get all offers #########################################################
# @offer_bp.route("/get_all", methods=["GET"])
# #@jwt_required()
# def get_offers():

#     # works but doesn't loop through offers list for any queries
#     filters = {}
    
#     for key, value in request.args.items():
#         if key == "_id":  
#             try:
#                 filters["_id"] = ObjectId(value)
#             except Exception:
#                 return jsonify({"error": "Invalid ObjectId"}), 400
#         else: 
#             filters[key] = value

#     offers = list(offer_collection.find(filters, {"_id": 0}))  
#     return jsonify(offers)

#Potentially for search bar

######################################################### get status offer with username #########################################################
@offer_bp.route("/get_by_user/<username>/<status>", methods=["GET"])
def get_by_user(username, status):
    try:
        # Check if user exists and has an offers array
        user_data = offer_collection.find_one({"username": username}, {"offers": 1, "_id": 0})
        if not user_data or "offers" not in user_data:
            return jsonify(None), 200  # Return null if user has no offers
        print("Valid user found:", username)
    except Exception as e:
        return jsonify({"error": f"Failed to fetch user data: {str(e)}"}), 500

    try:
        # Filter user's offers by status
        pipeline = [
            {"$match": {"username": username}},
            {"$project": {
                "_id": 0,
                "found_offers": {
                    "$filter": {
                        "input": "$offers",
                        "as": "o",
                        "cond": {"$eq": ["$$o.status", status]}
                    }
                }
            }}
        ]

        result = list(offer_collection.aggregate(pipeline))
        if not result or not result[0]["found_offers"]:
            return jsonify(None), 200  # Return null if no matching offers

        return jsonify(result[0]["found_offers"]), 200

    except Exception as e:
        return jsonify({"error": f"Aggregation failed: {str(e)}"}), 500

######################################################### get offer with offer id #########################################################
@offer_bp.route("/get_by_id/<given_id>", methods=["GET"])
def get_by_id(given_id): #take offer_id as string
    try:
        users = offer_collection.find()

        for user in users:
            for offer in user.get("offers", []):
                if offer.get("offer_id") == given_id:
                    return jsonify({"username": user.get("username"), "offer": offer})
                    
    except Exception:
        return jsonify({"error": "Invalid offer ID"}), 400
    
######################################################### get offer if donation #########################################################
@offer_bp.route("/get_donations", methods=["GET"])
@jwt_required()
def get_donations():
    ignore = get_jwt_identity()  
    try:
        users = offer_collection.find()
        all_donations = []
        for user in users:
            username = user.get("username")
            if username == ignore:
                continue  # skip this user completely
            for offer in user.get("offers", []):
                if offer.get("is_donation") == True:
                    all_donations.append({
                        "username": username,
                        "offer": offer
                    })

        return jsonify(all_donations), 200
                
    except Exception:
        return jsonify({"error": "Invalid offer ID"}), 400


######################################################### edit the offer #########################################################
@offer_bp.route("/edit_offer/<id>", methods=["PATCH"])
@jwt_required()
def update_offer(id):
    try:
        update_data = request.form
        username = get_jwt_identity()
        user_doc = offer_collection.find_one({"username": username})

        # Upload new images (if any)
        uploaded_images = [upload_image(image) for image in request.files.getlist("images")]
        img_urls = update_data.getlist("current") + uploaded_images

        # Dynamically build the update dict
        update_fields = {}

        def maybe_set(field_path, key, transform=lambda x: x):
            value = update_data.get(key)
            if value is not None:
                update_fields[field_path] = transform(value)

        def maybe_set_list(field_path, key):
            values = update_data.getlist(key)
            if values:
                update_fields[field_path] = values

        maybe_set("offers.$.info.title", "title")
        maybe_set("offers.$.info.offer_desc", "offer_desc")
        maybe_set("offers.$.info.categories", "categories")
        maybe_set("offers.$.info.quantity", "quantity")
        if img_urls:
            update_fields["offers.$.info.img_urls"] = img_urls

        maybe_set("offers.$.criteria.experience", "experience")
        maybe_set("offers.$.criteria.proficiency", "proficiency")
        maybe_set("offers.$.criteria.quality", "quality")

        maybe_set_list("offers.$.preferences", "preferences")
        maybe_set("offers.$.is_donation", "is_donation", lambda x: x == "true")
        maybe_set("offers.$.status", "status")

        if not update_fields:
            return jsonify({"message": "No valid fields provided."}), 400

        result = offer_collection.find_one_and_update(
            {"offers.offer_id": id},
            {"$set": update_fields},
            return_document=True
        )

        if result:
            return jsonify({"message": "Offer updated successfully."}), 200
        else:
            return jsonify({"error": "Offer not found."}), 404

    except Exception as e:
        return jsonify({"error": str(e)}), 500

######################################################### edit the offer #########################################################
@offer_bp.route("/delete_offer/<id>", methods=["DELETE"])
@jwt_required()
def delete_offer(id):
    try:
        username = get_jwt_identity()

        # Find user document
        user_doc = offer_collection.find_one({"username": username})
        if not user_doc:
            return jsonify({"error": "User not found."}), 404

        result = offer_collection.update_one(
            {"username": username},
            {"$pull": {"offers": {"offer_id": id}}}
        )

        if result.modified_count > 0:
            return jsonify({"message": "Offer deleted successfully."}), 200
        else:
            return jsonify({"error": "Offer not found or already deleted."}), 404

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@offer_bp.route("/edit_all", methods=["PUT"])
@jwt_required()
def edit_all_offers():
    try:
        username = get_jwt_identity()
        data = request.get_json()

        vacation = data.get("vacation")
        if vacation is None:
            return jsonify({"error": "'vacation' parameter is required."}), 400

        user_doc = offer_collection.find_one({"username": username})
        if not user_doc:
            return jsonify({"error": "User not found."}), 404

        offers = user_doc.get("offers", [])
        if not offers:
            return jsonify({"error": "No offers to update."}), 404

        for offer in offers:
            offer["status"] = "vacation" if vacation else "active"

        offer_collection.update_one(
            {"username": username},
            {"$set": {"offers": offers}}
        )

        return jsonify({"message": f"All offers set to status: {vacation}"}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500
