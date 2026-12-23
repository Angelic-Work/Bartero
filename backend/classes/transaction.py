from pymongo import MongoClient
from bson import ObjectId
from server.db import *
from classes.upload import upload_image
import datetime as dt


class Transaction:
    def __init__(self, user_A, user_B, offer_id_A, offer_id_B, is_accepted_A, is_accepted_B, convo_id):
        # Check users exists
        self.user_A = self.valid_user(user_A)
        self.user_B = self.valid_user(user_B)
        
        # Check both offers exist
        self.offer_id_A = offer_id_A
        self.offer_id_B = offer_id_B

        # Check conversation history exists
        existing_convo = chat_collection.find_one({"conversation_id": convo_id})
        if not existing_convo:
            raise ValueError(f"Invalid user: {convo_id}")
        self.convo_id = convo_id

        # Check transaction doesn't already exist?

        # Store acceptance
        self.is_accepted_A = is_accepted_A
        self.is_accepted_B = is_accepted_B
        
        # Store in transaction database
        self.transaction = self.create_transaction()
        if self.transaction != None:
            self.id = self.transaction["_id"]

    def valid_user(self, user):
        existing_user = profile_collection.find_one({"username": user})
        if not existing_user:
            raise ValueError(f"Invalid user: {user}")
        return user

    def valid_offer(self, offer_id, user):
        user_offers = offer_collection.find_one({"username": user})

        if not user_offers or 'offers' not in user_offers:
            raise ValueError(f"User '{user}' not found or has no offers")

        found_offer = None
        for offer in user_offers['offers']:
            if offer["offer_id"] == offer_id:
                found_offer = offer
        
        if not found_offer:
            raise ValueError(f"Invalid offer_id {offer_id} for user {user}")
        
        if found_offer['status'] == "past":
            raise ValueError(f"Invalid status for offer_id {offer_id} for user {user}")
        
        return offer_id

    def create_transaction(self):
        transaction_data = {
            "conversation_id": self.convo_id,
            "user_A": self.user_A,
            "user_B": self.user_B,
            "offer_id_A": self.offer_id_A,
            "offer_id_B": self.offer_id_B,
            "timestamp": dt.datetime.utcnow(),
            "is_accepted_A": self.is_accepted_A,
            "is_accepted_B": self.is_accepted_B,
            "stage_A": 1,
            "stage_B": 1, 
            "review": {
                "A_rating": None,
                "B_rating": None,
                "A_imgs": None,
                "B_imgs": None
            },
            "complete_A": False, # set equal to A_rating and A_imgs
            "complete_B": False # set equal to B_rating and B_imgs
        }
        inserted_id = transaction_collection.insert_one(transaction_data).inserted_id

        if inserted_id == None:
            raise ValueError("Transaction unable to be created")
        
        transaction_data["_id"] = str(inserted_id)  
        
        return transaction_data
