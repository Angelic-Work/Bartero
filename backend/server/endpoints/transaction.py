# /app/blueprints/match.py
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId
from classes.transaction import *
from classes.upload import *
import datetime as dt
from ..db import *

transaction_bp = Blueprint('transaction', __name__)


######################################################### Create transaction #########################################################
@transaction_bp.route("/create_transaction", methods=["POST"])
# We have to decide how we are choosing userA vs. UserB --> alphabetical
@jwt_required() 
def create_transaction():
    data = request.get_json()

    if not data:
        return jsonify({"error": "Data unable to be retrieved"}), 400

    try:
        convo_id = data["convo_id"]
        users = data["users"]

        if len(users) != 2:
            return jsonify({"error": "Exactly two users are required"}), 400

        # Sort users alphabetically by username
        sorted_users = sorted(users, key=lambda u: u["username"])
        user_A_data = sorted_users[0]
        user_B_data = sorted_users[1]

        transaction_data = {
            "user_A": user_A_data["username"],
            "user_B": user_B_data["username"],
            "offer_id_A": user_A_data["offer_id"],
            "offer_id_B": user_B_data["offer_id"],
            "is_accepted_A": user_A_data["acceptance"],
            "is_accepted_B": user_B_data["acceptance"],
            "convo_id": convo_id
        }

        # Add to transaction database
        transaction = Transaction(
            transaction_data['user_A'],
            transaction_data['user_B'],
            transaction_data['offer_id_A'],
            transaction_data['offer_id_B'],
            transaction_data['is_accepted_A'],
            transaction_data['is_accepted_B'],
            transaction_data['convo_id']
        )

        return jsonify({
            "message": "Transaction created successfully",
            "transaction": transaction.id
        }), 200

    except KeyError as e:
        return jsonify({"error": f"Missing field: {str(e)}"}), 400
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 400

    
######################################################### Update acceptance #########################################################
@transaction_bp.route("/accept/<transaction_id>", methods=["PATCH"])
@jwt_required() 
def accept_transaction(transaction_id):
    # Assumes that 1 user has already accepted
    # This function should also prompt the offers going from active to in-progress (frontend)
    user_name = get_jwt_identity()

    # check user (remove once we integrate authentication)
    existing_user = profile_collection.find_one({"username": user_name})
    if not existing_user:
        raise ValueError(f"Invalid user: {user_name}")
    
    # convert transaction_id
    transaction_id = ObjectId(transaction_id)

    # Find if this user accepted
    try:
        result = transaction_collection.update_one(
            {
                "_id": transaction_id,
                "user_A": user_name,
                "is_accepted_A": False
            },
            {
                "$set": { "is_accepted_A": True }
            }
        )

        # if nothing modified try other user
        if result.modified_count == 0:
            result = transaction_collection.update_one(
                {
                    "_id": transaction_id,
                    "user_B": user_name,
                    "is_accepted_B": False
                },
                {
                    "$set": { "is_accepted_B": True }
                }
            )

        if result.modified_count == 0:
            return jsonify({"message": f"{user_name} has already accepted"}, 200)
        else:
            return jsonify({"message": f"{user_name} successfully accepted the transaction"}), 200

    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    

######################################################### Pending transactions #########################################################
@transaction_bp.route("/pending", methods=["GET"])
@jwt_required() 
def pending_transaction():

    user_name = get_jwt_identity()
    # For a given user get all pending transactions (all transactions where they accepted and the other person hasn't)
    try:
        results = list(transaction_collection.find({
            "$or": [
                # You are user A and you accepted, waiting on B
                {
                    "$and": [
                        { "user_A": user_name },
                        { "is_accepted_A": True },
                        { "is_accepted_B": False }
                    ]
                },
                # You are user B and you accepted, waiting on A
                {
                    "$and": [
                        { "user_B": user_name },
                        { "is_accepted_B": True },
                        { "is_accepted_A": False }
                    ]
                },
                # You are user A and you NOT accepted, waiting on you (B accepted)
                {
                    "$and": [
                        { "user_A": user_name },
                        { "is_accepted_A": False },
                        { "is_accepted_B": True }
                    ]
                },
                # You are user B and you NOT accepted, waiting on you (A accepted)
                {
                    "$and": [
                        { "user_B": user_name },
                        { "is_accepted_B": False },
                        { "is_accepted_A": True }
                    ]
                },
            ]
        }))

        if not results:
            return jsonify({"message": f"No pending transactions for {user_name})"}, 200)
        else:
            for r in results:
                if '_id' in r:
                    r['_id'] = str(r['_id'])
            return jsonify(results)

    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 400


# ######################################################### Post Transaction Review #########################################################
@transaction_bp.route("/review/<transaction_id>", methods=["POST"]) # This function means the deal is done and offers should be marked as past
@jwt_required() 
def post_review(transaction_id):
    user_name = get_jwt_identity()

    data = request.form

    if not data:
        return jsonify({"error": "Data unable to be retrieved"}), 404

    avg = data.get("review_avg")
    img = request.files.get("review_img")

    if not img:
        return jsonify({"error": "Invalid img"}), 404
    else:
        img_filename = upload_image(img)
    try:
        # Find the transaction involving this user
        transaction = transaction_collection.find_one(
            {"_id": ObjectId(transaction_id)}
        )

        if not transaction:
            return jsonify({"error": f"User {user_name} not found"}), 404

        # Determine the user's role and prepare the update fields
        if transaction.get("user_A") == user_name:
            update_fields = {
                "review.A_rating": avg,
                "review.A_imgs": img_filename
            }
        elif transaction.get("user_B") == user_name:
            update_fields = {
                "review.B_rating": avg,
                "review.B_imgs": img_filename
            }
        else:
            return jsonify({"error": f"User {user_name} not found in transaction"}), 404

        # Perform the update
        result = transaction_collection.update_one(
            { "_id": transaction["_id"] },
            { "$set": update_fields }
        )

        if result.modified_count == 0:
            return jsonify({"error": f"User {user_name} review unable to be added"}), 404

        return jsonify({"message": f"User {user_name} review successfully added"}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 400


######################################################### Edit transaction #########################################################
@transaction_bp.route("/edit/<transaction_id>", methods=["PATCH"])
# @jwt_required() 
def update(transaction_id):
    try:
        data = request.json

        if not data:
            return jsonify({"error": "No update data provided"}), 400

        result = transaction_collection.update_one(
            {"_id": ObjectId(transaction_id)},
            {"$set": data} 
        )

        if result.matched_count == 0:
            return jsonify({"error": f"Transaction {transaction_id} not found"}), 404

        if result.modified_count == 0: 
            return jsonify({"message": f"No changes made to transaction {transaction_id}"}), 200

        return jsonify({"message": f"Transaction {transaction_id} successfully updated"}), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 400

######################################################### Find in-progress transactions #########################################################
@transaction_bp.route("/in_progress", methods=["GET"])
@jwt_required() 
def in_progress_transactions():

    user_name = get_jwt_identity()
    try:
        results = list(transaction_collection.find({
            "$and": [
                {
                    "$or": [
                        { "user_A": user_name },
                        { "user_B": user_name }
                    ]
                },
                { "is_accepted_A": True },
                { "is_accepted_B": True },
                {
                    "$or": [
                        { "complete_A": False },
                        { "complete_B": False }
                    ]
                }
            ]
        }))

        if not results:
            return jsonify({"message": f"No incomplete transactions for {user_name}"}), 200
        else:
            for r in results:
                if '_id' in r:
                    r['_id'] = str(r['_id'])
            return jsonify(results)

    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 400

######################################################### Find past transactions #########################################################
@transaction_bp.route("/past", methods=["GET"])
@jwt_required() 
def past_transactions():

    user_name = get_jwt_identity()
    try:
        results = list(transaction_collection.find({
            "$and": [
                {
                    "$or": [
                        { "user_A": user_name },
                        { "user_B": user_name }
                    ]
                },
                {
                    "$and": [
                        { "complete_A": True },
                        { "complete_B": True }
                    ]
                }
            ]
        }))

        if not results:
            return jsonify({"message": f"No completed transactions for {user_name}"}), 200
        else:
            for r in results:
                if '_id' in r:
                    r['_id'] = str(r['_id'])
            return jsonify(results)

    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 400

@transaction_bp.route("/delete/<id>", methods=["DELETE"])
def delete_transaction(id):
    try:
        result = transaction_collection.delete_one({"_id": ObjectId(id)})

        if result.deleted_count == 1:
            return jsonify({"message": "Transaction deleted successfully"}), 200
        else:
            return jsonify({"error": "Transaction not found"}), 404

    except PyMongoError as e:
        return jsonify({"error": str(e)}), 500
    except Exception as e:
        return jsonify({"error": "Invalid ID format"}), 400


######################################################### Find in-progress transactions #########################################################
@transaction_bp.route("/vacation_allowed", methods=["GET"])
@jwt_required() 
def all_transactions():

    user_name = get_jwt_identity()
    try:
        cancelable = list(transaction_collection.find({
            "$and": [
                {
                    "$or": [
                        { "user_A": user_name },
                        { "user_B": user_name }
                    ]
                },
                {
                    "$and": [
                        { "stage_A": 1 },
                        { "stage_B": 1 }
                    ]
                }
            ]
        }))

        no_cancel = list(transaction_collection.find({
            "$and": [
                {
                    "$or": [
                        { "user_A": user_name },
                        { "user_B": user_name }
                    ]
                },
                {
                    "$or": [  # use $or here, not $and
                        { "stage_A": { "$gte": 2 } },
                        { "stage_B": { "$gte": 2 } }
                    ]
                },
                {
                    "$or": [
                        { "complete_A": False },
                        { "complete_B": False }
                    ]
                }
            ]
        }))

        if no_cancel:
            return jsonify({"allowed": False}), 200
        else:
            transactions = []
            for doc in cancelable:
                doc["_id"] = str(doc["_id"]) 
                transactions.append(doc)
            
            return jsonify({"allowed": True, "transactions": transactions}), 200


    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 400
