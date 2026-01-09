import sys
import os

# Permitir ejecutar como script desde server_py/ o desde root
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from server_py.routers import chat, stt, health, diagnosis, tts, eleven_tts, gemini

app = FastAPI()

# Configuración CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Incluir Routers
app.include_router(chat.router)
app.include_router(stt.router)
app.include_router(gemini.router)
app.include_router(health.router)
app.include_router(diagnosis.router)
app.include_router(tts.router)
app.include_router(eleven_tts.router)

if __name__ == "__main__":
    import uvicorn
    # Recargar solo si se desea desarrollo
    uvicorn.run(app, host="0.0.0.0", port=8000)
