from .state import eleonor_state, eleonor_friction, eleonor_boundary, eleonor_history, user_usage_model
import tiktoken

def count_tokens(text: str, model="gpt-4o-mini"):
    """Cuenta el número de tokens en una cadena de texto."""
    try:
        encoding = tiktoken.encoding_for_model(model)
        return len(encoding.encode(text))
    except Exception:
        return len(text) // 4 # Fallback aproximado

def clamp(value, min_v=0.0, max_v=1.0):
    return max(min_v, min(max_v, value))

def update_eleonor_state(analysis):
    # Acceder a las variables globales del módulo state
    # Nota: En Python, para modificar variables importadas de otro módulo que son mutables (diccionarios, listas)
    # no necesitamos 'global', pero si son inmutables (strings, ints) sí, pero aquí importamos los objetos.
    # Sin embargo, eleonor_boundary es un string, por lo que necesitaremos manejarlo con cuidado.
    # Una mejor práctica sería tener una clase StateManager, pero mantendremos la estructura funcional por ahora
    # actualizando el módulo state directamente.
    
    from . import state # Importamos el módulo para modificar sus variables globales
    
    deltas = analysis.get("impacto_en_estado_de_eleonor", {})
    v_d = deltas.get("valence_delta", analysis.get("v", 0))
    t_d = deltas.get("tension_delta", analysis.get("t", 0))
    e_d = deltas.get("engagement_delta", analysis.get("e", 0))
    
    # print(f"DEBUG: Deltas Calculados -> V: {v_d}, T: {t_d}, E: {e_d}")
    
    if v_d > 0: state.eleonor_state["valence"] = "positiva"
    elif v_d < 0: state.eleonor_state["valence"] = "negativa"

    state.eleonor_state["tension"] = clamp(state.eleonor_state["tension"] + (t_d * 1.5))
    state.eleonor_state["engagement"] = clamp(state.eleonor_state["engagement"] + (e_d * 1.5))
    
    # Gestión de Boundary
    if state.eleonor_state["tension"] > 0.9: state.eleonor_boundary = "hold"
    elif state.eleonor_state["tension"] > 0.75: state.eleonor_boundary = "warning"
    else: state.eleonor_boundary = "none"

def map_expression(state_dict):
    # Necesitamos importar boundary del módulo state
    from . import state
    boundary = state.eleonor_boundary
    
    if boundary == "hold": return "Mentira" 
    v, t, e = state_dict["valence"], state_dict["tension"], state_dict["engagement"]
    
    if t > 0.8: return "Enojo"
    
    if v == "positiva":
        if e > 0.8: return "coqueta"
        if t < 0.4: return "Feliz"
        return "Neutro"
        
    if v == "negativa":
        if t > 0.6: return "Enojo"
        if t < 0.4: return "Tristeza"
        return "Tristeza2"
        
    return "Neutro"

def get_behavioral_mode(state_dict, analysis):
    from . import state
    boundary = state.eleonor_boundary
    
    if boundary == "hold": return "Baja Interferencia"
    if analysis.get("contradicciones_detectadas") or state_dict["tension"] > 0.65: return "Soporte Estructurado"
    if state_dict["valence"] == "negativa" or state_dict["tension"] > 0.4: return "Empatía Técnica"
    return "Normal"

def get_ssml_voice_mode(state_dict):
    v, t, e = state_dict["valence"], state_dict["tension"], state_dict["engagement"]
    
    if v == "positiva" and t < 0.4: return "calma_acompañante"
    if e > 0.75 and v == "positiva": return "energia_contenida"
    if t > 0.7: return "directiva_suave"
    if v == "negativa" or t > 0.6: return "reflexiva"
    
    return "neutral_atenta"
