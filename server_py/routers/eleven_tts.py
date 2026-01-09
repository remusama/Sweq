from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from ..core.eleven_tts import generate_eleven_audio_base64, generate_eleven_sut

router = APIRouter(prefix="/api/eleven", tags=["ElevenLabs"])

class ElevenTTSRequest(BaseModel):
    text: str
    voice_id: str = None

class ElevenTokenRequest(BaseModel):
    token_type: str = "tts_websocket"

@router.post("/tts")
async def eleven_tts_endpoint(request: ElevenTTSRequest):
    audio = await generate_eleven_audio_base64(request.text, request.voice_id)
    if not audio:
        raise HTTPException(status_code=500, detail="Error generating ElevenLabs audio")
    return {"audio": audio}

@router.post("/token")
async def eleven_token_endpoint(request: ElevenTokenRequest = ElevenTokenRequest()):
    token = await generate_eleven_sut(request.token_type)
    if not token:
        raise HTTPException(status_code=500, detail="Error generating ElevenLabs SUT")
    return {"token": token}
