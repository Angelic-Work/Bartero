# Bartero
<img width="600" alt="bartero" src="https://github.com/user-attachments/assets/36ab4fd7-8a91-434b-94d6-7f084c836791" />

A marketplace-like bartering iOS app that matches users based on each user's interest and offering preferences as well as location. 

## Architecture
Frontend 
* React Native
    * Zustand for state management
    * Axios for API calls
    * Expo Go for app testing and releases
    * GlueStack UI Library
    * NativeWind UI Library
* Figma 

Backend 
* Python 
    * Flask 
    * Pymongo 
    * networkx 
    * pandas
    * Various other dependencies that are set up with virtual environment via requirements.txt 
* Mongo 
    * MongoDB Compass for db viewing 
* Postman for API testing
* AWS S3 for image collection 
* AWS EC2 for database hosting 
* AWS Elastic Beanstalk for server hosting 

Code Organization 
* currently using single repo with frontend and backend directories 

## Setup
Frontend
* ```cd``` into ```frontend```
* install dependencies using ```npm install```
* run the app using ```npx expo start```
    * expo will give you three options to preview the app, on a website, ios device, or android
    * use local host to preview the website version
    * install ```Expo Go``` on your phone and scan the qr code to preview the app on a mobile device

Backend 
* ```cd``` into ```backend```
* using a virtual environment to run server
    * create env using ```python3 -m venv myenv```
    * activate env using ```source myenv/bin/activate```
    * install dependencies using ```pip install -r requirements.txt```
    * run the server from ```backend/server``` by running ```python main.py```
* Environment variables stored in .env 
    * AWS access key 
    * AWS secret access key 
    * AWS region 
    * S3 bucket name 
    * Mongo URI

## Deployment

We will deploy the app on the Apple App Store for iOS devices and the Google Play Store for Android devices.


## Authors

Maya Cole 
Aya Hajjeh 
Tahjae Jackson 
Anastasia Johnson
Angelic McPherson
Kate Spillane
<img width="400" alt="Bartero-sprint3-Spring" src="https://github.com/user-attachments/assets/03cbf9d3-3fd0-478b-8e76-574d5b8e5baa" />

## My Role
Project Manager, and contributed to the backend: designed and implemented backend classes, structured and managed the databases, and integrated the backend with the frontend.

## Acknowledgments
All credits are given accordingly when needed throughout the project. You can see the credited source either at the top of a page or at the top of a function/block of code.
