import os
from sqlalchemy import create_engine, Column, Integer, String, Float, JSON, DateTime, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import datetime

# Base path for the database
DB_PATH = "sqlite:///skill_tech.db"

engine = create_engine(DB_PATH, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class UserSkill(Base):
    __tablename__ = "user_skills"
    
    id = Column(Integer, primary_key=True, index=True)
    area = Column(String, unique=True, index=True) # e.g., "matematicas", "razonamiento"
    level = Column(Integer, default=0) # 0-100
    last_updated = Column(DateTime, default=datetime.datetime.utcnow)

class ExamResult(Base):
    __tablename__ = "exam_results"
    
    id = Column(Integer, primary_key=True, index=True)
    area = Column(String, index=True)
    score = Column(Integer)
    data = Column(JSON) # Store raw AI diagnosis JSON
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

class EleonorHistory(Base):
    __tablename__ = "eleonor_history"
    
    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    summary = Column(String) # "Mejora sostenida en razonamiento estructural..."
    signals = Column(JSON) # ["razonamiento_up", "adaptabilidad_tension"]
    confidence = Column(Float)

class ChatMessage(Base):
    __tablename__ = "chat_messages"
    
    id = Column(Integer, primary_key=True, index=True)
    role = Column(String) # "user" or "assistant"
    content = Column(String)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    session_id = Column(String, default="default")

class EleonorSession(Base):
    __tablename__ = "eleonor_sessions"
    
    id = Column(String, primary_key=True, index=True)
    valence = Column(String, default="neutra")
    tension = Column(Float, default=0.5)
    engagement = Column(Float, default=0.5)
    last_updated = Column(DateTime, default=datetime.datetime.utcnow)

def init_db():
    Base.metadata.create_all(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
