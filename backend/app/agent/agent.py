from dotenv import load_dotenv
from google.adk.agents.llm_agent import Agent

load_dotenv("../.env")


# Mock tool implementation
def get_current_time(city: str) -> dict:
    """Returns the current time in a specified city."""
    return {"status": "success", "city": city, "time": "10:30 AM"}


stat_assistant = Agent(
    name="assistant",
    model="gemini-3.5-flash",
    instruction="You are a helpful assistant.",
    tools=[  # Add the tools provided by the AG-UI client
    ],
)
