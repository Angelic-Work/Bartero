# Setup
* Ensure you are in ```project-bartero/backend```
* Make a virtual environment using ```python -m venv venv```
* Activate venv using ```source venv/bin/activate```
* Run ```pip install --upgrade pip```
* RUn ```pip install -r requirements.txt```

# Server 
Run ```make run```. A server should open up and you can use the endpoints. 

# Dummy data
Run ```make dummy```

# Endpoints 
## Testing endpoints
To test the API, you can utilize Postman and MongoDB Compass. 

## User Endpoints
### Create profile
Endpoint 
```http://127.0.0.1:5000/users/create_profile```
Select drop-down to POST. 
In postman, use body, type form data. Enter keys name, age, street, city, state, zip_code as type text with their values in the value column. For preferences or offers, if there is more than one use a separate row for each. Only one value can go in each row. 

### Delete offers, preferences, or entire user
Endpoint
```http://127.0.0.1:5000/users/delete/<user_id>```
Select drop-down to DELETE. 
Use body type raw-data. Format it as JSON. 
To delete a preference, use body such as 
```
{
    "preferences": "pizza"
}
```

To delete an offer, use body such as 
```
{
    "offers": "electronics"
}
```
To delete an entire user, send the request without a body. 

### Update a user
Endpoint
```http://127.0.0.1:5000/users/edit_profile/<profile_id>```
Select drop-down to PATCH. 
Send JSON with desired changes, e.g. 
```
{
    "name": "Clark Kent",
    "age": 35
}
```
to change name and age

### Get a user 
Endpoint ```http://127.0.0.1:5000/users/get```
Use drop-down to GET. 
Format request like ```http://127.0.0.1:5000/users/get?age=22?name="kate"```. 

## Offer Endpoints
### Create an offer
Endpoint
```http://127.0.0.1:5000/offers/create_offer``
* POST endpoint
* Authentication is required
* Fill in all fields with relevant information

### Get offer status endpoint
Endpoint
```http://127.0.0.1:5000/offers/get_by_user/<username>/<status>``
* GET endpoint
* Give the username and preferred status (active, in-progress, past)
* Returns all active offers in list of format --> [offer1, offer2, ...]

### Get offer with specific offer_id
Endpoint
```http://127.0.0.1:5000/offers/get_by_id/<given_id>``
* GET endpoint
* Give offer_id
* Returns found offer in format --> {"username": Alice, offer: offer1}

### Get all donations
Endpoint
```http://127.0.0.1:5000/offers/get_donations``
* GET endpoint
* Returns list of all donations in format --> [{"username": Alice, offer: offer1}]. Duplicate usernames are not combined or grouped.


# Databases

### Sandbox
* All testing should be done HERE
* This includes testing database connection, beginning stages of testing, etc.
* Once operations are finalized and results are validated in sandbox, modify other databases.

### Profiles
* The dummy version `dummy_profiles` has fake information filled through randomized techniques via backend. This one should not be adjusted
* `profiles` is where all manually added profiles from application use should be finally stored
* Includes all the user information for the profile including username, password, and relevant sign up information
* Fields: username, password, email, first_name, last_name, age, area_type, latitude, longitude, preferences, offers, rating, profile_pic, bio --> desc, res_url
* `preferences` and `offers` are lists of selected categories found in `data/info.py`
* All images are not files, but rather links to files uploaded into the AWS bucket
* `area_type` is either urban, rural, or suburban
* `bio` includes the description (capped at 200 chars) and the resume
* `rating` is a float that is rounded to 1 decimal place. Further handling of rounding is calculated on the frontend 

### Offers
* The dummy version `dummy_offers` has fake offers linked to the profiles in `dummy_profiles`
* `offers` is where all manually added offers from application use should be finally stored
* Fields: username, offers
* `offers` is a list of offer objects. Offers have object_id, offer_type, info, criteria, is_donation, preferences, status
* `info` includes all the relevant information for the offer, such as title, offer_desc, img_urls, categories, and quantity
* `criteria` has all the infomation for the offer related to the user depending on if it is a good or service. This includes experience, proficiency, and quality. Depending on if the item is a good or service, certain fields remain null.
* `preferences` is an array that contains what the user is willing to trade for this particular offer
* `is_donation` is a field that distinguishes if an offer is a donation. If True, the preferences field will be an empty list.
* `status` is a indicator of the status of the particular offer. It has 3 options: active, in-progress, or past.

### Matches

### Chat

