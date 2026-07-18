from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
from app.config import get_settings

_engine = None
_async_session_maker = None


class Base(DeclarativeBase):
    pass


async def connect_db() -> None:
    global _engine, _async_session_maker
    settings = get_settings()
    _engine = create_async_engine(
        settings.database_url,
        echo=False,
        pool_pre_ping=True,
    )
    _async_session_maker = async_sessionmaker(
        _engine,
        class_=AsyncSession,
        expire_on_commit=False,
    )


async def close_db() -> None:
    global _engine, _async_session_maker
    if _engine:
        await _engine.dispose()
    _engine = None
    _async_session_maker = None


async def get_db() -> AsyncSession:
    if _async_session_maker is None:
        raise RuntimeError("Database not initialized")
    async with _async_session_maker() as session:
        yield session


async def init_db() -> None:
    from app.models import Base
    async with _engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
