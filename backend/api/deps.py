from collections.abc import Generator
from typing import Annotated

from fastapi.security import OAuth2PasswordBearer

from sqlmodel import Session

def get_db() -> Generator[Session, None, None]:
    with Session(engine) as session:
        yield session
