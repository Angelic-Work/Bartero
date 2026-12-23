import os
from flask import Flask, request, jsonify
from pymongo import MongoClient
from bson import ObjectId
from geopy.distance import geodesic
from dotenv import load_dotenv
from server.db import *

city = 24 # in km but is 15 miles
rural = 80 # in km but is 50 
suburban = 40 # in km but is 25

# Load environment variables (assumes .env is located in the server/ directory)
dotenv_path = "server/.env"
matches_num = 5
load_dotenv(dotenv_path)

# Set up MongoDB connection
MONGO_URI = os.getenv("MONGO_URI")
print("MONGO_URI =", MONGO_URI)
client = MongoClient(MONGO_URI)
print(client)
db = client["bartero"]

def find_matches(user_id, r_distance=10):
    user = profile_collection.find_one({"username": user_id})
    if not user:
        return {"error": "User not found"}

    lat = user.get("latitude")
    lon = user.get("longitude")
    if lat is None or lon is None:
        return {"error": "User location not available"}

    user_location = (lat, lon)

    # Area-based radius
    if user["area_type"] == "urban":
        r_distance = city
    elif user["area_type"] == "suburban":
        r_distance = suburban
    else:
        r_distance = rural

    users_within_r = []
    for u in profile_collection.find():
        if u["_id"] != user["_id"] and "latitude" in u and "longitude" in u:
            u_location = (u.get("latitude"), u.get("longitude"))
            distance = geodesic(user_location, u_location).km
            if distance <= r_distance:
                u["distance"] = distance
                users_within_r.append(u)

    # Match results
    offer_ids_combined = []
    hide_offer_combined = []
    general_ids_combined = []
    hide_general_combined = []
    offer_matched_usernames = set()

    # Offer-specific matches
    for u in users_within_r:
        if offer_match(user, u):
            user_offers = offers_collection.find_one({"username": u.get("username")})
            if not user_offers:
                continue

            user_offer_categories = {
                o.get("info", {}).get("categories")
                for o in offers_collection.find_one({"username": user.get("username")}).get("offers", [])
            }

            for offer in user_offers.get("offers", []):
                desired = offer.get("preferences", [])
                if desired and set(desired) & user_offer_categories:
                    offer_ids_combined.append((offer["offer_id"], u["distance"]))
                    hide_offer_combined.append(False)

            offer_matched_usernames.add(u["username"])

    # General-preference matches
    for u in users_within_r:
        if u["username"] in offer_matched_usernames:
            continue

        if general_preference_match(user, u):
            user_offers = offers_collection.find_one({"username": u.get("username")})
            if not user_offers:
                continue

            for offer in user_offers.get("offers", []):
                general_ids_combined.append((offer["offer_id"], u["distance"]))
                hide_general_combined.append(False)

    # Sort by distance
    offer_ids_combined.sort(key=lambda x: x[1])
    general_ids_combined.sort(key=lambda x: x[1])

    offer_specific_matches = {
        "offers": [oid for oid, _ in offer_ids_combined],
        "hide": hide_offer_combined
    }

    general_preference_matches = {
        "offers": [oid for oid, _ in general_ids_combined],
        "hide": hide_general_combined
    }

    # Closest neighbors
    closest_users = sorted(users_within_r, key=lambda u: u["distance"])[:matches_num]
    closest_users_output = [
        {"username": u.get("username"), "distance": u["distance"]}
        for u in closest_users
    ]

    result = {
        "offer_specific_matches": offer_specific_matches,
        "general_preference_matches": general_preference_matches,
        "closest_users": closest_users_output
    }

    matches_collection.replace_one(
        {"_id": user["_id"]},
        {
            "_id": user["_id"],
            "username": user.get("username"),
            **result
        },
        upsert=True
    )

    # Add radius IF not already set:
    matches_collection.update_one(
    {"_id": user["_id"], "radius": {"$exists": False}},
    {"$set": {"radius": r_distance}}
    )

    return result


def offer_match(user_a, user_b):

    # grabbing users from the database and checking if they exist 
    offers_a_doc = offers_collection.find_one({"username": user_a.get("username")})
    offers_b_doc = offers_collection.find_one({"username": user_b.get("username")})
    if not offers_a_doc or not offers_b_doc:
        return False

    for offer_a in offers_a_doc.get("offers", []):
        desired_a = offer_a.get("preferences", [])
        categories_a = [offer_a.get("info", {}).get("categories")]
        if not desired_a:
            continue
        for offer_b in offers_b_doc.get("offers", []):
            desired_b = offer_b.get("preferences", [])
            categories_b = [offer_b.get("info", {}).get("categories")]
            if not desired_b:
                continue
            if set(desired_a) & set(categories_b) and set(desired_b) & set(categories_a):
                return True
    return False

def general_preference_match(user_a, user_b):
    general_preferences = user_a.get("preferences", [])
    if not general_preferences:
        return False

    offers_b_doc = offers_collection.find_one({"username": user_b.get("username")})
    if not offers_b_doc:
        return False

    for offer in offers_b_doc.get("offers", []):
        category = offer.get("info", {}).get("categories")
        if category and category in general_preferences:
            return True
    return False


# TESTING 
if __name__ == "__main__":
    print("Available users in the database:")
    users = list(profile_collection.find())
    for user in users:
        print(f"Username: {user.get('username')}, ID: {user.get('_id')}")

    if users:
        for user in users:
            print(f"\nGenerating matches for user: {user.get('username')} ({user['_id']})")
            result = find_matches(user["username"])
            print("Stored in matches collection.")
    else:
        print("No users found in the database.")