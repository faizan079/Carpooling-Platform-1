import uuid
from datetime import datetime, timezone
from typing import AsyncGenerator
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.auth import create_access_token, get_current_user, hash_password, verify_password
from app.database import get_db
from app.schemas import TokenResponse, UserLogin, UserRegister, UserResponse, UserUpdate
from app.models import User, Organization

router = APIRouter(prefix="/auth", tags=["Authentication"])


async def build_user_response(user: User, db: AsyncSession) -> UserResponse:
    result = await db.execute(select(Organization).where(Organization.id == user.organization_id))
    org = result.scalar_one_or_none()
    return UserResponse(
        id=user.id,
        name=user.name,
        email=user.email,
        phone=user.phone,
        role=user.role.value,
        organization_id=user.organization_id,
        organization_name=org.name if org else None,
        wallet_balance=user.wallet_balance,
        avatar=user.avatar,
        created_at=user.created_at,
    )


@router.post("/register", response_model=TokenResponse)
async def register(payload: UserRegister, db: AsyncSession = Depends(get_db)):
    async with db as session:
        result = await session.execute(select(User).where(User.email == payload.email.lower()))
        existing = result.scalar_one_or_none()
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")

        result = await session.execute(select(Organization).where(Organization.code == payload.organization_code.upper()))
        org = result.scalar_one_or_none()
        if not org:
            raise HTTPException(status_code=400, detail="Invalid organization code")

        if payload.role == "admin":
            result = await session.execute(
                select(User).where(User.organization_id == org.id, User.role == "admin")
            )
            admin_exists = result.scalar_one_or_none()
            if admin_exists:
                raise HTTPException(status_code=400, detail="Organization already has an admin")

        user_id = str(uuid.uuid4())
        user = User(
            id=user_id,
            name=payload.name,
            email=payload.email.lower(),
            hashed_password=hash_password(payload.password),
            phone=payload.phone,
            role=payload.role,
            organization_id=org.id,
            wallet_balance=500.0,
            avatar=None,
            created_at=datetime.now(timezone.utc),
        )
        session.add(user)
        await session.commit()
        await session.refresh(user)
        
        token = create_access_token({"sub": user_id})
        user_response = await build_user_response(user, session)
        return TokenResponse(access_token=token, user=user_response)


@router.post("/login", response_model=TokenResponse)
async def login(payload: UserLogin, db: AsyncSession = Depends(get_db)):
    async with db as session:
        result = await session.execute(select(User).where(User.email == payload.email.lower()))
        user = result.scalar_one_or_none()
        if not user or not verify_password(payload.password, user.hashed_password):
            raise HTTPException(status_code=401, detail="Invalid email or password")
        
        token = create_access_token({"sub": user.id})
        user_response = await build_user_response(user, session)
        return TokenResponse(access_token=token, user=user_response)


@router.get("/me", response_model=UserResponse)
async def get_me(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await build_user_response(current_user, db)


@router.patch("/profile", response_model=UserResponse)
async def update_profile(payload: UserUpdate, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    async with db as session:
        updates = payload.model_dump(exclude_none=True)
        for field, value in updates.items():
            setattr(current_user, field, value)
        await session.commit()
        await session.refresh(current_user)
        return await build_user_response(current_user, session)
