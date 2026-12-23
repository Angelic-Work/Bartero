# MongoDB-Based Matching Algorithm

This matching algorithm matches users based on their geographic proximity and shared interests using MongoDB, NetworkX, and Geopy. The algorithm incorporates geocoding, proximity filtering, shared interests matching, and graph-based ranking.

---

## Key Components

### 1. Geocoding
- **Purpose:** Ensure that all users have geographic coordinates.
- **How it works:**
  - checks if the user has the latitude and longitude.

### 2. Radius Filtering
- **Purpose:** Identifies users that are geographically close to the base user.
- **How it works:**
  - The algorithm retrieves the base user’s location using their unique user ID.
  - It iterates over all other users in the database and calculates the geodesic distance (using Geopy) between each user and the base user.
  - Only users within a specified radius (default is 10 km, but can be adjusted) are considered for matching.

### 3. Shared Interests Matching
The algorithm uses two matching methods:

#### a. Offer-Specific Matching
- **Description:** 
  - Checks if there exists a pair of offers between the base user and another user where each offer has a non-empty `desired` list.
  - A mutual match exists if:
    - The categories that the base user desires (from one offer) intersect with the categories that the other user is offering.
    - **AND** the categories that the other user desires intersect with the categories that the base user is offering.

#### b. General Preference Matching
- **Description:** 
  - If no offer-specific match is found, the algorithm compares the base user’s general preferences (a list of desired categories) with the offered categories from other users.
  - A match is confirmed if there is any intersection between these categories.

### 4. Graph Construction & Ranking
- **Purpose:** Prioritize and rank matches based on shared interests and proximity.
- **How it works:**
  - A graph is built using NetworkX where:
    - **Nodes** represent users.
    - **Edges** are added between the base user and nearby users if they share mutual interests (from either matching method).
  - **Edge Weight:** Set as the inverse of the geographic distance (with a small constant added to avoid division by zero), meaning closer users receive a higher weight.
  - **Ranking:** Matches (neighbors in the graph) are sorted by distance. If no direct matches are found, the algorithm falls back to suggesting the five closest users.

### 5. Matching Endpoint
- **Endpoint:** `/find_matches`
- **Input:** Accepts a `user_id` and an optional `r_distance` (search radius).
- **Output:** Returns a JSON object that contains:
  - A list of matched users (with details such as username, distance, and match type) if mutual matches are found.

  - **Output:** Returns a JSON object that contains:
  - A list of matched users (with details such as username, distance, and match type) if mutual matches are found.



### Testing
- **shell** `python3 -m classes.matching`
- Ensure that you are in the backend directory before testing 

