from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import get_settings
from app.database import close_db, connect_db, init_db
from app.routes import auth, vehicles, rides, trips, wallet, admin, realtime

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    await connect_db()
    await init_db()
    yield
    await close_db()


app = FastAPI(
    title="Carpool Platform API",
    description="Enterprise Carpooling Platform - Hackathon Project",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(vehicles.router, prefix="/api")
app.include_router(rides.router, prefix="/api")
app.include_router(trips.router, prefix="/api")
app.include_router(wallet.router, prefix="/api")
app.include_router(admin.router, prefix="/api")
app.include_router(realtime.router, prefix="/api")


@app.get("/")
async def root():
    return {"message": "Carpool Platform API", "docs": "/docs", "status": "running"}


@app.get("/health")
async def health():
    return {"status": "healthy"}
