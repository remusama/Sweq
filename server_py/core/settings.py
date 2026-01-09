import os
from dotenv import load_dotenv
import openai

# Cargar API Key para OpenAI
# Ajustamos la ruta para salir de server_py/core/ a la raíz
root_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
load_dotenv(os.path.join(root_dir, '.env'))

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

if not OPENAI_API_KEY:
    print("❌ ADVERTENCIA: No se encontró OPENAI_API_KEY en el .env")

# Cliente asíncrono global
client = openai.AsyncOpenAI(api_key=OPENAI_API_KEY)

# Configuración Gemini
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    print("❌ ADVERTENCIA: No se encontró GEMINI_API_KEY en el .env")

# Configuración ElevenLabs
ELEVENLABS_API_KEY = os.getenv("ELEVENLABS_API_KEY")
if not ELEVENLABS_API_KEY:
    print("❌ ADVERTENCIA: No se encontró ELEVENLABS_API_KEY en el .env")

# Constantes
VOICE_EDGE = "es-MX-DaliaNeural"
VOICE_OPENAI = "nova"
VOICE_ELEVENLABS = "Mady" # Aquí pondremos el ID real si el usuario lo proporciona
