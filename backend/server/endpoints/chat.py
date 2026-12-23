# /app/blueprints/chat.py
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId
import datetime as dt
from ..db import *

chat_bp = Blueprint('chat', __name__)


######################################################### Send message to a user #########################################################
@chat_bp.route("/send_msg", methods=["POST"])
def send_message():
    # Pull information
    data = request.form
    sender = data.get("sender")

    # Check the reciever exists
    reciever = data.get("reciever")
    if profile_collection.find_one({"username": reciever}) == None:
        return jsonify({"error": "Unable to send to non-existent user"}), 404

    # Grab the message
    message = data.get("message")

    # Add time consistency markers
    is_read = False
    timestamp = dt.datetime.utcnow()

    # Add conversation id for identification 
    id_list = sorted([sender, reciever])
    convo_id = f"{id_list[0]}_{id_list[1]}"

    # Store in database
    mesg_info = {"conversation_id": convo_id, 
                 "sender": sender,
                 "reciever": reciever,
                 "message": message,
                 "is_read": is_read,
                 "timestamp": timestamp}

    try:
        sent = chat_collection.insert_one(mesg_info)
        if sent:
            return jsonify({"message": convo_id}), 200
        else:
            return jsonify({"error": "message unable to be sent"}), 400
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 400

######################################################### Get conversation from a user #########################################################
@chat_bp.route("/get_convo/<given_convo_id>", methods=["GET"])
def get_convo(given_convo_id):
    # Pull information
    data = request.form
    limit = data.get("limit") # how many messages to pull?
    if not limit:
        limit = 10 #default to 10
    before_ts = data.get("before_ts") # how long ago?

    if chat_collection.find_one({"conversation_id": given_convo_id}) == None:
        return jsonify(None), 200

    query = {"conversation_id": given_convo_id}

    if before_ts:
        try:
            before_dt = dt.datetime.fromisoformat(before_ts)
            query["timestamp"] = {"$lt": before_dt}
        except ValueError:
            return jsonify({"error": "Invalid 'before' timestamp format"}), 400

    messages = list(chat_collection
        .find(query)
        .sort("timestamp", -1)
        .limit(limit))
    
    if not messages:
        return jsonify({"error": "No messages found"}), 404

    messages.reverse() 

    # reformat
    for msg in messages:
        msg["_id"] = str(msg["_id"])
        msg["timestamp"] = msg["timestamp"].isoformat()

    return jsonify(messages), 200


######################################################### Get last message sent between 2 users #########################################################
@chat_bp.route("/get_last_msg/<given_convo_id>", methods=["GET"])
def get_last_msg(given_convo_id):

    # Check for valid conversation
    if chat_collection.find_one({"conversation_id": given_convo_id}) == None:
        return jsonify({"error": "Invalid conversation id"}), 404

    query = {"conversation_id": given_convo_id}

    messages = list(chat_collection
        .find(query)
        .sort("timestamp", -1)
        .limit(1))

    if not messages:
        return jsonify({"error": "Last message not found"}), 404
    
    message = messages[0]

    # reformat
    message["_id"] = str(message["_id"])
    message["timestamp"] = message["timestamp"].isoformat()

    return jsonify(message), 200

######################################################### Mark opened conversations as read #########################################################
@chat_bp.route("/mark_read/<given_convo_id>", methods=["POST"])
@jwt_required()
def mark_as_read(given_convo_id):
    username = get_jwt_identity()

    if chat_collection.find_one({"conversation_id": given_convo_id}) == None:
        return jsonify({"error": "Invalid conversation id"}), 404

    query = {
        "conversation_id": given_convo_id,
        "reciever": username,
        "is_read": False
    }

    update = {"$set": {"is_read": True}}
    
    try:
        unread = chat_collection.count_documents(query)
        result = chat_collection.update_many(query, update)
        marked = result.modified_count
        
        if unread - marked == 0:
            return jsonify({"message": f"{marked} messages marked as read"}), 200
        elif unread - marked > 0:
            return jsonify({"error": f"{unread - marked} messages unable to be marked as read"}), 401
        else:
            return jsonify({"error": f"Issue with query {unread = } and {marked = }"}), 401
    except ValueError as e:
        return jsonify({"error": str(e)}), 400
    except Exception as e:
        return jsonify({"error": str(e)}), 400
    
######################################################### Get all last messages sent to a user #########################################################

@chat_bp.route("/chat_list", methods=["GET"])
@jwt_required()
def get_user_conversations():
    username = get_jwt_identity()
    pipeline = [
        {
            "$match": {
                "$or": [
                    {"sender": username},
                    {"reciever": username}
                ]
            }
        },
        {
            "$sort": {"timestamp": -1}
        },
        {
            "$group": {
                "_id": "$conversation_id",
                "latestMessage": {"$first": "$message"},
                "sender": {"$first": "$sender"},
                "reciever": {"$first": "$reciever"},
                "timestamp": {"$first": "$timestamp"},
                "is_read": {"$first": "$is_read"}
            }
        },
        {
            "$sort": {"timestamp": -1}
        }
    ]

    result = list(chat_collection.aggregate(pipeline))
    
    # Format ObjectIds and datetime for JSON response
    for chat in result:
        chat["conversation_id"] = chat.pop("_id")
        if "timestamp" in chat and hasattr(chat["timestamp"], "isoformat"):
            chat["timestamp"] = chat["timestamp"].isoformat()

    return jsonify(result)

@chat_bp.route("/count_unread", methods=["GET"])
@jwt_required()
def get_unread_message_count():
    username = get_jwt_identity()

    count = chat_collection.count_documents({
        "reciever": username,
        "is_read": False
    })

    return jsonify({"count": count}), 200








