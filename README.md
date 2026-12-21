<!-- Project overview: what OrderTime is, how to run it and what it looks like. -->
# OrderTime
## Description
OrderTime is a practice platform designed to help users sharpen their listening and order-taking skills before starting a part-time job in a restaurant. The app simulates realistic customer interactions using web voices.
    <p align="center">
    <img src="https://img.shields.io/badge/ReactJS-61DAFB?style=for-the-badge&logo=react&logoColor=white" />
    <img src="https://img.shields.io/badge/TailwindCSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" />
    <img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" />
    <img src="https://img.shields.io/badge/FastAPI-000000?style=for-the-badge&logo=fastapi&logoColor=white" />
    <img src="https://img.shields.io/badge/Google_GenAI-4285F4?style=for-the-badge&logo=google&logoColor=white" />
    <img src="https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" />
    <img src="https://img.shields.io/badge/Elevenlab-3ECF8E?style=for-the-badge&logo=elevenlab&logoColor=white" />
    </p>

## Installsation and Activate environment
### 1. Backend  
Navigate to the backend directory, activate the virtual environment, and install dependencies:
```
cd backend
.\ai\Scripts\Activate.ps1
pip install -r requirements.txt
```

Run ```uvicorn main:app --reload``` while running the frontend.

### 2. Frontend
Navigate to the frontend directory and install the necessary packages:
```
cd frontend 
npm install
```
Run ```npm start``` while running the backend.

## Live Demo
Still working on.....

## Project preview
### Homepage
![dashboard](frontend/public/images/dashboard-1-simulation.png)
![dashboard](frontend/public/images/dashboard-1-answer.png)

| Feature | Description |
|---|---|
| **Restaurant Selector** | Choose different restaurant environments to practice in |
| **Order Simulation** | Trigger a realistic customer request with one click |
| **Answer Toggle** | Reveal or hide the answer box using the Open/Close button |
| **Audio Control** | Adjust voice speed and pitch to increase difficulty |
| **Realistic Audio** | High-quality customer voices that simulate real-world scenarios |
| **Restaurant Management** | Add new restaurants directly into the simulation |
| **Answer Box** | See exactly what the customer ordered after submitting |
| **AI Voice Integration** | Natural conversations powered by ElevenLabs AI |
| **Interactive Input** | Type in orders and verify your answers in real time |
| **Instructions** | Toggle the `?` icon near "Simulation Panel" heading anytime for a quick how-to guide |

### Menu Table Page
![menu table](frontend/public/images/menu.png)

| Feature | Description |
|---|---|
| **CRED Control Items** |  Ability to create, read, edit and delete items of the restaurant. |
| **Table Management** | Ability to delete the table. |

### Additonal features

- CRED Control Restaurant: Easily add and edit single restaurant profile.
- Authentication: Apply login and signup for user to create their own restaurant.

## Connect With Me
I'd love to connect and hear your thoughts on the project!