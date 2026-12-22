# Entry point of the backend: creates the FastAPI app, allows cross-origin calls and adds the routes.
# Web framework imports
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Route imports
from api.main_workflow import router

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)

# ===== Health check =====
# Replies at the bare address so you can tell the server is running (the real routes all start with /orders).
@app.get("/")
def health():
    return {"status": "ok"}
