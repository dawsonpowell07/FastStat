

from ag_ui_adk import ADKAgent, add_adk_fastapi_endpoint
from fastapi import FastAPI
from google.adk.apps import App, ResumabilityConfig
from google.adk.plugins.logging_plugin import LoggingPlugin

from app.agent.agent import stat_assistant
from app.routers import box_scores, games, players, programs, roster, seasons, teams

adk_app = app = App(
    name="stat_assitant",
    root_agent=stat_assistant,
    plugins=[LoggingPlugin()],
    resumability_config=ResumabilityConfig(is_resumable=True),  # Optional
)

agent = ADKAgent.from_app(
    app,
    user_id="demo_user",
    plugin_close_timeout=10.0,  # Optional, requires ADK 1.19+
)


fastapi_app = FastAPI(title="CourtVision API", version="0.1.0")
add_adk_fastapi_endpoint(fastapi_app, agent, path="/chat")

for router in [
    programs.router,
    seasons.router,
    teams.router,
    players.router,
    roster.router,
    games.router,
    box_scores.router,
]:
    fastapi_app.include_router(router)
