import os
from pymongo import MongoClient
from pymongo import ASCENDING, DESCENDING
from dotenv import load_dotenv

# Read .env into the venv
dotenv_path = "server/.env" 
load_dotenv(dotenv_path)
selected_db = os.getenv("MONGO_URI")
print(f' { selected_db = }') 

MONGO_URI = os.getenv("MONGO_URI")
client = MongoClient(MONGO_URI)

db = client["bartero"]  
profile_collection = db["profiles"] #final profile collection for app use

db.profile_collection.create_index("username", unique=True) # tracks unique usernames only
dummy_profile_collection = db["dummy_profiles"] #solely to store dummy data, no modification

sandbox = db["sandbox"] #use for testing and adding before modifying other dbs
dummy_matches_collection = db['dummy_matches'] 
matches_collection = db['match']

blocklist = db["blocklist"]
blocklist.create_index("time", expireAfterSeconds=0)

offer_collection = db["offers"] #final offer collection for app use
dummy_offer_collection = db["dummy_offers"] #solely to store dummy data, no modification

chat_collection = db["chat"] #final chat collection solely for app use
dummy_chat_collection = db["dummy_chat"] #mainly to store dummy data for the chat, no modification 
chat_collection.create_index([("conversation_id", ASCENDING), ("timestamp", DESCENDING)]) #indexes for easy chat retrieval
chat_collection.create_index([("reciever", ASCENDING), ("is_read", ASCENDING)])

transaction_collection = db["transactions"] # stores transactions between users