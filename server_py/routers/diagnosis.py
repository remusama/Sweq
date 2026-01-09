from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session

# Updated import to point to the new modular package
from server_py.core.gemini_pro_diagnostic import analyze_exam, generate_unified_prompt
from server_py.core.database import get_db, UserSkill, ExamResult, EleonorHistory
from server_py.core.skill_logic import update_user_skills, get_skill_snapshot, get_trends, AREA_MAPPING

router = APIRouter(prefix="/api/diagnosis", tags=["Diagnosis"])

class ExamItem(BaseModel):
    questionId: int
    question: str
    answer: str 
    type: str

class ExamSubmission(BaseModel):
    examTitle: str
    area: str
    items: List[ExamItem]
    totalTime: float

@router.post("/")
async def submit_exam(submission: ExamSubmission, db: Session = Depends(get_db)):
    try:
        # 1. Analyze with AI (via Modular Agents)
        ai_result = analyze_exam(submission.area, submission.dict())
        
        # 2. Store result and update skills in DB
        update_user_skills(db, submission.area, ai_result)
        
        # 3. Get Unified Context for Eleonor (Compressed State)
        skill_snapshot = get_skill_snapshot(db)
        trends = get_trends(db)
        # Fetch last 5 episodic milestones
        history_milestones = db.query(EleonorHistory).order_by(EleonorHistory.timestamp.desc()).limit(5).all()
        history_list = [{"summary": h.summary, "signals": h.signals} for h in history_milestones]
        
        # Generate unified prompt using compressed state
        unified_prompt = generate_unified_prompt(ai_result, skill_snapshot, trends, history_list) 

        return {
            "analysis": ai_result,
            "session_state": {
                "skill_snapshot": skill_snapshot,
                "trends": trends,
                "unified_prompt_preview": unified_prompt
            }
        }
        
    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"Error processing exam: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/skills")
async def get_all_skills(db: Session = Depends(get_db)):
    skills = db.query(UserSkill).all()
    return skills


@router.get("/progress-history")
async def get_progress_history(db: Session = Depends(get_db)):
    """
    Returns data for the 'Evolución de Aprendizaje' chart.
    Groups exam results by month and area.
    """
    results = db.query(ExamResult).order_by(ExamResult.timestamp.asc()).all()
    
    # Simple grouping by month (Ene, Feb, etc.)
    months_map = {1: "Ene", 2: "Feb", 3: "Mar", 4: "Abr", 5: "May", 6: "Jun", 
                  7: "Jul", 8: "Ago", 9: "Sep", 10: "Oct", 11: "Nov", 12: "Dic"}
    
    history = {}
    for r in results:
        month_name = months_map.get(r.timestamp.month, "Unknown")
        if month_name not in history:
            history[month_name] = {"name": month_name}
        
        # Skill name from mapping
        skill_name = AREA_MAPPING.get(r.area.lower(), r.area)
        # Store latest score for that month/area
        history[month_name][skill_name] = r.score / 10 # Scale to 0-10 for chart
        
    # Convert to list and ensure chronological order (simple list for now)
    return list(history.values())


@router.get("/benchmarking")
async def get_benchmarking(db: Session = Depends(get_db)):
    """
    Returns data for the 'Análisis Comparativo' chart.
    Compares current user levels with global averages.
    """
    skills = db.query(UserSkill).all()
    comparison = []
    
    # Synthetic global averages (could be real in a multi-user DB)
    global_averages = {
        "Comunicación": 5.5,
        "Matemática": 6.2,
        "Ciencia": 5.8,
        "Tecnología": 7.1,
        "Música": 4.3,
        "Deporte": 6.5,
        "Pensamiento Crítico": 6.0
    }
    
    for s in skills:
        comparison.append({
            "name": s.area,
            "Nivel": s.level / 10,
            "Promedio": global_averages.get(s.area, 5.0)
        })
    
    return comparison


@router.get("/unified-prompt")
async def get_unified_prompt():
    return {"prompt": "Contexto unificado no disponible mediante este endpoint."}
