from urllib.parse import quote
from pymongo import MongoClient
from server.db import *
from classes.upload import upload_image
import requests
import re


class User:
    def __init__(self, username, password, email, first_name, last_name, age, area_type, street=None, city=None, state=None, zip_code=None, lat=None, long=None,  preferences=[], offers=[], profile_pic=None, desc=None, resume=None):
        # set the credentials
        self.username = self.validate_username(username)
        self.password = self.validate_password(password)
        self.email = self.validate_email(email)
        self.first_name = self.validate_name(first_name)
        self.last_name = self.validate_name(last_name)
        
        # validate the age and return error
        self.age = self.validate_age(age)

        # set area_type and validate coordinates
        self.area_type = area_type
        self.street = street
        self.city = city 
        self.state = state
        self.zip_code = zip_code
        if not lat and not long:
            self.zip_code = self.validate_zip_code(zip_code)

        if lat and long:
            self.lat, self.long = lat, long
        else:
            self.lat, self.long = self.is_valid_address(self.street, self.city, self.state, self.zip_code)


        # set preferences and offers
        self.preferences = preferences
        self.offers = offers

        # set bio information
        self.pfp_url= self.find_image_url(profile_pic)
        self.desc = self.validate_desc(desc)
        self.res_url = self.find_image_url(resume)

        # create profile and grab id
        self.profile = self.create_profile()
        if self.profile != None:
            self.id = self.profile["_id"]
        else:
            print(f"Error: Profile unsuccessfully added")


    def validate_email(self, email): 
        pattern = r"^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$"
        if email and re.fullmatch(pattern, email):
            return email
        else:
            raise ValueError("Email")

    def validate_name(self, name): 
        if name and 0 < len(name) <= 50:
            return name
        else:
            raise ValueError("Name")

    def validate_desc(self, desc): 
        if desc and len(desc) > 200:
            raise ValueError("Desc")
        else:
            return desc
            
    def validate_username(self, username): 
        min_length = 1
        max_length = 20
        
        existing_user = profile_collection.find_one({"username": username})

        if existing_user:
            raise ValueError("Username already taken")

        if not username or (len(username) < min_length or len(username) > max_length):
            raise ValueError(f"Username must be between {min_length} and {max_length} characters")

        return str(username)

    def validate_password(self, password):
        pattern = r'^(?=.*[A-Z])(?=.*[\W_])(?=.*\d).{8,20}$'
        
        if password and re.fullmatch(pattern, password):
            return password
        else:
            raise ValueError("Password")

    def validate_age(self, age):
        try:
            age = int(age)  
        except (ValueError, TypeError):
            raise TypeError("Age must be an integer")

        if not age or age < 18:
            raise ValueError(f'{age} is less than required age of 18')
        else: 
            return age

    def validate_zip_code(self, zip_code):  
        if not zip_code or not re.fullmatch(r"\d{5}", str(zip_code)):  
            raise ValueError("Zip code must be a 5-digit number")
        return zip_code

    def is_valid_address(self, street, city, state, zip_code):
        if street == None or city == None or state == None:
            raise ValueError(f'Given address is invalid!')
        lat, long = self.find_coordinates(street, city, state)
        
        if lat == None or long == None:
            #prompt trying again and allowing for location tracking
            address = ",".join([street, city, state, zip_code, "US"])
            raise ValueError(f'{address} has no distinct coordinates, please use allow location.')
        else:
            return lat, long

    def find_image_url(self, image):
        if image:
            url = upload_image(image)
        else:
            url = None
        return url
        
    def create_profile(self):
        profile_data = {
            "username": self.username,
            "password": self.password,
            "email": self.email,
            "first_name": self.first_name,
            "last_name": self.last_name,
            "age": self.age,
            "area_type": self.area_type,
            "latitude": self.lat, 
            "longitude": self.long,
            "preferences": self.preferences,
            "offers": self.offers,
            "rating": None,
            "num_reviews": 0, 
            "profile_pic": self.pfp_url,
            "bio": {
                "desc": self.desc,
                "res_url": self.res_url,
            },
        }
        inserted_id = profile_collection.insert_one(profile_data).inserted_id

        if inserted_id == None:
            raise ValueError("Profile unable to be created")
        
        profile_data["_id"] = str(inserted_id)  
        
        return profile_data
    
    # Fill coordinates based on address
    def find_coordinates(self,street, city, state):
        # grab the address
        address = ",".join([street, city, state])
        address = quote(address)

        # use website
        url = f"https://nominatim.openstreetmap.org/search?q={address}&format=json&limit=1"  # 1 request per second limit

        response = requests.get(url, headers={"User-Agent": "Mozilla/5.0"})
        data = response.json()

        # grab coordinates
        if data:
            lat, long = data[0]["lat"], data[0]["lon"]
        else:
            return None, None

        # return and convert coordinates
        return [round(float(lat), 6), round(float(long),6)]


    def hash_password(self, password):
        salt = bcrypt.gensalt()  
        hashed = bcrypt.hashpw(password.encode(), salt) 
        return hashed.decode() 
    
