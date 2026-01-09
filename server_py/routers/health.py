from fastapi import APIRouter
from ..core.state import eleonor_state, eleonor_boundary, user_usage_model

router = APIRouter()

@router.get("/")
def read_root():
    return {
        "status": "ok", 
        "state": eleonor_state, 
        "usage": user_usage_model, 
        "boundary": eleonor_boundary
    }
