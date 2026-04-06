from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, owner, client
from app.database import engine
from app.models import Base

Base.metadata.create_all(bind=engine)

app = FastAPI(title="orderTo API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(owner.router, prefix="/api/owner", tags=["owner"])
app.include_router(client.router, prefix="/api/client", tags=["client"])


@app.get("/api/health")
def health_check():
    return {"status": "ok"}
