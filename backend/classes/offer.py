from pymongo import MongoClient
from bson import ObjectId
from server.db import *
from classes.upload import upload_image
import datetime as dt


class Offer:

    def __init__(self, username, offer_type, category, title, images, offer_desc, quantity, preferences, experience=None, quality=None, proficiency=None, is_donation=False,):
        self.username = self.is_valid_user(username)
        self.offer_type = self.is_valid_type(offer_type)
        self.img_url = [self.find_image_url(img) for img in images] 
        self.category = category 
        self.title = self.is_valid_title(title)
        self.offer_desc = self.is_valid_desc(offer_desc)
        self.quantity = self.is_valid_quantity(quantity)
        self.preferences = self.is_valid_preferences(preferences)
        self.experience = experience
        self.quality = quality
        self.proficiency = proficiency
        self.is_donation = str(is_donation).lower() == "true"
        
        if self.offer_type == "service":
            if proficiency == None:
                raise ValueError("Please select proficiency level")
            if experience == None:
                raise ValueError("Please select experience level")

        elif self.offer_type == "good":
            if quality == None:
                raise ValueError("Please select quality level")
        

        self.offer = self.create_offer()
        if self.offer != None:
            self.id = self.offer["offer_id"]
        else:
            raise ValueError("Offer creation unsuccessful")

    def create_offer(self):
        offer_data = {
            "offer_id": str(ObjectId()),
            "offer_type": self.offer_type,
            "info": {
                "title": self.title,
                "offer_desc": self.offer_desc,
                "img_urls": self.img_url,
                "img_urls": self.img_url,
                "categories": self.category,
                "quantity": self.quantity
            },
            "criteria": {
                "experience": self.experience,
                "proficiency": self.proficiency,
                "quality": self.quality
            },
            "is_donation": self.is_donation,
            "preferences": self.preferences,
            "status": "active",
            "date": dt.datetime.utcnow()
        }

        user = offer_collection.find_one({"username": self.username})
        
        if not user:
            offer_doc = {"username": self.username, "offers": [offer_data]}
            inserted_id = offer_collection.insert_one(offer_doc).inserted_id
            if inserted_id == None:
                raise ValueError("Offer unable to be created")
        else: 
            offer_doc = offer_collection.update_one({"username": self.username}, {"$push": {"offers": offer_data}})
            if offer_doc.modified_count == 0:
                raise ValueError("Offer unable to be created")

        return offer_data
    
    def find_image_url(self, image):
        if image:
            url = upload_image(image)
        else:
            raise ValueError(f"Please insert image of your offer")
        return url
        #commented out for testing
        # return "https://bartero-images.s3.amazonaws.com/uploads/7ffff663-d9ce-49f7-b5b4-6eb2fd78c696_Pusheen_the_Cat.png"
    
    def is_valid_preferences(self, preferences):
        # if preferences is an empty list it must be a donation
        if preferences == []:
            self.is_donation = True
        elif preferences == None:
            raise ValueError("Please select preferences in exchange for your offer")
        else:
            return preferences

    def is_valid_title(self, title):
        if len(title) < 3 or len(title) > 50:
            raise ValueError("Title must be less than 50 characters")
        else:
            return title
        
    def is_valid_desc(self, offer_desc):
        if len(offer_desc) < 15:
            raise ValueError("Please provide adequate description")
        elif len(offer_desc) > 300:
            raise ValueError("Description must be less than 300 characters")
        else:
            return offer_desc
        
    def is_valid_quantity(self, quantity):
        try:
            quantity = int(quantity)
        except ValueError:
            raise ValueError(f'Provide valid quantity')

        return quantity
    
    def is_valid_user(self, username):
        user = profile_collection.find_one({"username": username})
        if not user:
           raise ValueError(f'Invalid username')
        else:
            return username
        
    def is_valid_type(self, offer_type):
        if offer_type == "service" or offer_type == "good": 
            return offer_type
        else:
            raise ValueError(f'Invalid offer type')

        
