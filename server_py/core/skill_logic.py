from sqlalchemy.orm import Session
from .database import UserSkill, ExamResult, EleonorHistory
import datetime
import json

# Mapping AI Areas to SkillMap Categories
AREA_MAPPING = {
    "matematicas": "Matemática",
    "matemática": "Matemática",
    "ciencias": "Ciencia",
    "ciencía": "Ciencia",
    "humanidades": "Comunicación",
    "ingenieria": "Tecnología",
    "ingeniería": "Tecnología",
    "medicina": "Ciencia",
    "vocacional": "Interés",
    "razonamiento": "Pensamiento Crítico",
    "aprendizaje": "Metacognición",
    "criterio": "Pensamiento Crítico",
    "adaptabilidad": "Flexibilidad",
    "autonomia": "Autogestión",
    "autonomía": "Autogestión"
}


def update_user_skills(db: Session, area: str, ai_diagnosis: dict):
    """
    Translates AI JSON output into a numerical skill update.
    """
    skill_name = AREA_MAPPING.get(area.lower(), area)
    new_level = ai_diagnosis.get("nivel", 0)
    
    # Update or Create UserSkill
    skill = db.query(UserSkill).filter(UserSkill.area == skill_name).first()
    if not skill:
        skill = UserSkill(area=skill_name, level=new_level)
        db.add(skill)
    else:
        # Weighted average to smooth transitions
        # current * 0.7 + new * 0.3
        skill.level = int((skill.level * 0.7) + (new_level * 0.3))
        skill.last_updated = datetime.datetime.utcnow()
    
    # Save raw exam result for history
    exam_record = ExamResult(
        area=area,
        score=new_level,
        data=ai_diagnosis
    )
    db.add(exam_record)
    
    # Logic for EleonorHistory (State Compression)
    # This will be used to generate the "Signals" and "Trends"
    _update_eleonor_history(db, area, ai_diagnosis, skill.level)
    
    db.commit()

def _update_eleonor_history(db: Session, area: str, diagnosis: dict, current_level: int):
    """
    Compresses technical diagnosis into a cognitive signal for Eleonor.
    """
    potencial = diagnosis.get("potencial", "Medio")
    observaciones = diagnosis.get("observaciones", "")
    
    # Determine signal
    signal = f"{area}_up" if diagnosis.get("nivel", 0) > 60 else f"{area}_needs_work"
    
    history_entry = EleonorHistory(
        summary=f"Evaluación de {area}: {observaciones}",
        signals=[signal, f"potencial_{potencial.lower()}"],
        confidence=0.8 # Static for now, could be dynamic from AI
    )
    db.add(history_entry)

def get_skill_snapshot(db: Session):
    """
    Returns a compressed snapshot of all skills for unified_synthesizer.
    """
    skills = db.query(UserSkill).all()
    snapshot = {}
    for s in skills:
        level_label = "alto" if s.level > 70 else "medio" if s.level > 40 else "bajo"
        snapshot[s.area.lower()] = level_label
    
    return snapshot

def get_trends(db: Session):
    """
    Calculates trends based on last 5 exams vs previous state.
    """
    from sqlalchemy import func
    
    trends = {}
    
    # Get last 3 areas evaluated
    last_areas = db.query(ExamResult.area).order_by(ExamResult.timestamp.desc()).limit(3).all()
    unique_areas = list(set([a[0] for a in last_areas]))
    
    for area in unique_areas:
        # Average of last 2 vs average of previous 5
        results = db.query(ExamResult.score).filter(ExamResult.area == area).order_by(ExamResult.timestamp.desc()).limit(7).all()
        scores = [r[0] for r in results]
        
        if len(scores) >= 3:
            recent_avg = sum(scores[:2]) / 2
            past_avg = sum(scores[2:]) / len(scores[2:])
            
            diff = recent_avg - past_avg
            if diff > 5: trends[area] = "up"
            elif diff < -5: trends[area] = "down"
            else: trends[area] = "stable"
            
    return trends if trends else {"general": "estático"}
