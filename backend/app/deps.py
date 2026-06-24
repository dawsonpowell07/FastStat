from uuid import UUID

HARDCODED_PROGRAM_ID = UUID("00000000-0000-0000-0000-000000000001")


async def get_current_program_id() -> UUID:
    return HARDCODED_PROGRAM_ID
