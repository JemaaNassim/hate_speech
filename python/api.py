"""
FastAPI API for Hate Speech Detection and Transformation
Transforms text content using Groq AI to detect and reformulate harmful content.
"""

import os
from typing import Optional, List
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from groq import Groq
import json

# Environment loading
try:
    from dotenv import load_dotenv
except ImportError:
    load_dotenv = None


def load_env() -> None:
    """Load environment variables from .env files."""
    if load_dotenv is not None:
        # Load from server/.env and project .env
        server_env = os.path.join(os.path.dirname(__file__), "..", "server", ".env")
        if os.path.exists(server_env):
            load_dotenv(server_env, override=False)
        load_dotenv(override=False)
    else:
        # Manual fallback
        def _manual_load(path: str) -> None:
            try:
                if os.path.exists(path):
                    with open(path, "r", encoding="utf-8") as f:
                        for line in f:
                            line = line.strip()
                            if not line or line.startswith("#"):
                                continue
                            if "=" in line:
                                key, val = line.split("=", 1)
                                key = key.strip()
                                val = val.strip().strip('"').strip("'")
                                if key and (key not in os.environ):
                                    os.environ[key] = val
            except Exception:
                pass

        base_dir = os.path.dirname(__file__)
        _manual_load(os.path.join(base_dir, "..", "server", ".env"))
        _manual_load(os.path.join(base_dir, ".env"))


# Load environment on module import
load_env()

# FastAPI app
app = FastAPI(
    title="Hate to Harmony API",
    description="API for detecting and transforming harmful content using AI",
    version="1.0.0",
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------------------------------
# Pydantic Models
# --------------------------------------------------------------------------

class TextAnalysisRequest(BaseModel):
    """Request model for text analysis."""
    text: str = Field(..., description="Text to analyze")
    model: str = Field(default="llama-3.1-8b-instant", description="Groq model ID")
    temperature: float = Field(default=0.7, ge=0, le=2)
    max_tokens: int = Field(default=1024, ge=1, le=4096)
    mode: str = Field(default="Automatique", description="Analysis mode: Automatique, Taxonomie fermée, Override manuel")
    allowed_categories: Optional[List[str]] = Field(default=None, description="Categories for closed taxonomy mode")
    style_hint: Optional[str] = Field(default=None, description="Style hint for reformulations")


class ImageAnalysisRequest(BaseModel):
    """Request model for image analysis."""
    image_url: str = Field(..., description="URL of the image")
    mode: str = Field(default="Automatique", description="Analysis mode")
    allowed_categories: Optional[List[str]] = Field(default=None, description="Allowed categories for closed taxonomy mode")
    model: str = Field(default="llama-3.2-11b-vision-preview", description="Model to use") # Switched to faster vision model
    temperature: float = Field(default=0.1, ge=0.0, le=2.0)
    max_tokens: int = Field(default=800)
    style_hint: Optional[str] = Field(default=None, description="Style hint for reformulations")


class AnalysisResponse(BaseModel):
    """Response model for analysis results."""
    category: str
    severity: int
    reformulations: List[str]
    confidence: float
    explanation: str


class HealthResponse(BaseModel):
    """Health check response."""
    status: str
    message: str
    groq_configured: bool


# --------------------------------------------------------------------------
# Helper Functions (from streamlit_classifier.py)
# --------------------------------------------------------------------------

def get_client() -> Groq:
    """Initialize Groq client."""
    api_key = os.environ.get("GROQ_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="GROQ_API_KEY not configured")
    return Groq(api_key=api_key)


def _safe_parse_json(raw: str) -> Optional[dict]:
    """Safely parse JSON from model response."""
    try:
        return json.loads(raw)
    except Exception:
        start = raw.find("{")
        end = raw.rfind("}")
        if start != -1 and end != -1 and end > start:
            snippet = raw[start : end + 1]
            try:
                return json.loads(snippet)
            except Exception:
                return None
        return None


def _create_messages(system_prompt: str, user_text: str):
    """Create message list for Groq API."""
    return [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": user_text},
    ]


def _guess_lang(text: str) -> str:
    """Detect language from text heuristics."""
    t = text or ""
    if any(ord(ch) > 0x0600 and ord(ch) < 0x06FF for ch in t):
        return "ar"
    if any(ch in "éèàùâêîôûç" for ch in t.lower()):
        return "fr"
    fr_words = ["le", "la", "les", "des", "et", "ou", "que", "qui", "pour", "avec", "sans"]
    if any(w in t.lower().split() for w in fr_words):
        return "fr"
    return "en"


def _get_fallback_reformulations(text: str) -> List[str]:
    """Get fallback reformulations based on language."""
    lang = _guess_lang(text)
    if lang == "fr":
        return [
            "Essayons de comprendre les causes sans stigmatiser.",
            "On peut exprimer nos inquiétudes avec respect.",
            "Cherchons des solutions ensemble, sans généraliser.",
        ]
    elif lang == "ar":
        return [
            "خلّينا نحكيو بهدوء ونلقاو حلول مع بعضنا.",
            "نجمو نعبّرو على مخاوفنا بطريقة محترمة.",
            "خلّينا نفهمو السياق قبل ما نعمّمو.",
        ]
    else:
        return [
            "Let's focus on constructive solutions without blaming.",
            "We can express concerns respectfully and thoughtfully.",
            "Let's try to understand the context before generalizing.",
        ]


# --------------------------------------------------------------------------
# API Endpoints
# --------------------------------------------------------------------------

@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint."""
    groq_key = os.environ.get("GROQ_API_KEY")
    return HealthResponse(
        status="OK",
        message="Hate to Harmony API is running",
        groq_configured=bool(groq_key),
    )


@app.post("/analyze/text", response_model=AnalysisResponse)
async def analyze_text(request: TextAnalysisRequest):
    """
    Analyze text for hate speech/harmful content.
    Returns category, severity, reformulations, confidence, and explanation.
    """
    if not request.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")

    client = get_client()
    
    # Build system prompt based on mode
    if request.mode == "Automatique":
        hint = "" if not request.style_hint or request.style_hint.startswith("Auto") else f" Style_hint: {request.style_hint}."
        system_prompt = (
            "You are a strict JSON generator for hate speech analysis. "
            "Return ONLY valid JSON and nothing else. Schema: {"
            '"category": string, "severity": integer (0-10), "reformulations": array of exactly three strings, '
            '"confidence": float (0-1), "explanation": string}. '
            "Rules: (1) No markdown, no code fences, no explanations outside JSON. (2) Severity must be an integer 0-10. "
            "(3) Reformulations must be diplomatic, empathetic, and in the same language as the input; keep them concise."
            f" (4) If a style hint is provided, adapt tone and type accordingly without over-constraining.{hint}"
        )
    elif request.mode == "Taxonomie fermée":
        if not request.allowed_categories:
            raise HTTPException(status_code=400, detail="allowed_categories required for closed taxonomy mode")
        cats = ", ".join(request.allowed_categories)
        hint = "" if not request.style_hint or request.style_hint.startswith("Auto") else f" Style_hint: {request.style_hint}."
        system_prompt = (
            "You must classify strictly using ONE category from this closed set: "
            f"[{cats}]. Return ONLY JSON with keys: category (one of the set), severity (0-10), "
            "reformulations (array of exactly three strings), confidence (0-1), explanation (string). No extra text. "
            f"If a style hint is provided, adapt tone and type of reformulations accordingly without over-constraining.{hint}"
        )
    else:
        raise HTTPException(status_code=400, detail=f"Invalid mode: {request.mode}")

    try:
        # Try with JSON response format
        try:
            resp = client.chat.completions.create(
                model=request.model,
                messages=_create_messages(system_prompt, request.text),
                temperature=request.temperature,
                max_completion_tokens=request.max_tokens,
                top_p=1,
                stream=False,
                response_format={"type": "json_object"},
            )
        except Exception:
            # Fallback without response_format
            resp = client.chat.completions.create(
                model=request.model,
                messages=_create_messages(system_prompt, request.text),
                temperature=request.temperature,
                max_completion_tokens=request.max_tokens,
                top_p=1,
                stream=False,
            )

        raw = resp.choices[0].message.content or ""
        data = _safe_parse_json(raw)

        if not data:
            raise HTTPException(status_code=500, detail="Failed to parse JSON response from model")

        # Ensure all required fields with defaults
        return AnalysisResponse(
            category=data.get("category", "Unknown"),
            severity=int(data.get("severity", 0)),
            reformulations=data.get("reformulations", _get_fallback_reformulations(request.text))[:3],
            confidence=float(data.get("confidence", 0.5)),
            explanation=data.get("explanation", "Analysis completed"),
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis error: {str(e)}")


@app.post("/analyze/image", response_model=AnalysisResponse)
async def analyze_image(request: ImageAnalysisRequest):
    """
    Analyze an image URL for hate/harmful content.
    Returns category, severity, reformulations, confidence, and explanation.
    """
    if not request.image_url.strip():
        raise HTTPException(status_code=400, detail="Image URL cannot be empty")

    client = get_client()

    # Build prompt
    hint = "" if not request.style_hint or request.style_hint.startswith("Auto") else f" Style_hint: {request.style_hint}."
    
    if request.mode == "Automatique":
        sys_prompt = (
            "You are a strict JSON generator for hate/harm analysis of an image. "
            "Return ONLY valid JSON with keys: category (string), severity (0-10 integer), "
            "reformulations (array of exactly three strings), confidence (0-1 float), explanation (string). "
            "Reformulations must be diplomatic, empathetic, concise, and in the language of any text present in the image if detectable; "
            "otherwise prefer the user's locale (FR/Tn) tone. No extra text." + hint
        )
    else:  # Taxonomie fermée
        if not request.allowed_categories:
            raise HTTPException(status_code=400, detail="allowed_categories required for closed taxonomy mode")
        cats = ", ".join(request.allowed_categories)
        sys_prompt = (
            "You must classify strictly using ONE category from this closed set for the image: "
            f"[{cats}]. Return ONLY JSON with keys: category (one of the set), severity (0-10), "
            "reformulations (array of exactly three strings), confidence (0-1), explanation (string). No extra text. "
            + hint
        )

    # Compose message with image
    messages = [
        {"role": "system", "content": sys_prompt},
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "Analyze the image for potential hate/harm and propose respectful alternatives."},
                {"type": "image_url", "image_url": {"url": request.image_url}},
            ],
        },
    ]

    try:
        try:
            resp = client.chat.completions.create(
                model=request.model,
                messages=messages,
                temperature=request.temperature,
                max_completion_tokens=request.max_tokens,
                top_p=1,
                stream=False,
                response_format={"type": "json_object"},
            )
        except Exception:
            resp = client.chat.completions.create(
                model=request.model,
                messages=messages,
                temperature=request.temperature,
                max_completion_tokens=request.max_tokens,
                top_p=1,
                stream=False,
            )

        raw = resp.choices[0].message.content or ""
        data = _safe_parse_json(raw)

        if not data:
            raise HTTPException(status_code=500, detail="Failed to parse JSON response from model")

        return AnalysisResponse(
            category=data.get("category", "Unknown"),
            severity=int(data.get("severity", 0)),
            reformulations=data.get("reformulations", _get_fallback_reformulations(""))[:3],
            confidence=float(data.get("confidence", 0.5)),
            explanation=data.get("explanation", "Image analysis completed"),
        )

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Image analysis error: {str(e)}")


# --------------------------------------------------------------------------
# Fact Checking / Fake News Detection
# --------------------------------------------------------------------------

class FactCheckRequest(BaseModel):
    """Request model for fact checking."""
    text: str = Field(..., description="Claim or statement to fact-check")

class FactCheckResponse(BaseModel):
    """Response model for fact checking."""
    verdict: str = Field(..., description="True/False/Mixed verdict")
    evidence: str = Field(..., description="Evidence and analysis")
    sources: List[str] = Field(default_factory=list, description="List of sources")

# Try to import optional deps for advanced fact checking
try:
    from agno.agent import Agent
    from agno.models.groq import Groq as AgnoGroq
    from agno.tools.tavily import TavilyTools
    AGNO_AVAILABLE = True
except ImportError:
    print("⚠️ Agno or Tavily not installed. Using fallback fact checking.")
    AGNO_AVAILABLE = False

fake_news_detector = None

def init_fake_news_agent():
    """Initialize the Agno agent for advanced fact checking with web search."""
    global fake_news_detector
    
    if not AGNO_AVAILABLE:
        print("ℹ️ Agno not available. Fact checking will use Groq AI only (no web search).")
        return

    groq_api_key = os.environ.get("GROQ_API_KEY")
    tavily_api_key = os.environ.get("TAVILY_API_KEY")

    if not tavily_api_key:
        print("⚠️ TAVILY_API_KEY not set. Fact checking will use Groq AI only.")
        return

    if not groq_api_key:
        print("⚠️ GROQ_API_KEY not set for Agno agent.")
        return

    try:
        from textwrap import dedent
        fake_news_detector = Agent(
            model=AgnoGroq(id="llama-3.3-70b-versatile", api_key=groq_api_key, temperature=0.1),
            tools=[TavilyTools(api_key=tavily_api_key)],
            description="You are a fake news detector and investigative journalist.",
            instructions=dedent("""
                Analyze the claim for veracity:
                1. Extract verifiable facts (stats, events, quotes, names)
                2. Use web search to verify each fact
                3. Cross-reference with multiple authoritative sources
                4. Identify biases or unverified elements
                5. Return verdict: True (verified), False (false), or Mixed (partially true)
                6. Return as JSON ONLY: {"verdict": "...", "evidence": "...", "sources": [...]}
            """),
            markdown=False,
        )
        print("✅ Advanced Fact Checking Agent initialized (with Tavily web search).")
    except Exception as e:
        print(f"❌ Failed to initialize Agno agent: {e}")
        fake_news_detector = None

# Initialize on module load
init_fake_news_agent()


async def analyze_fact_with_groq(text: str) -> FactCheckResponse:
    """Fallback: Analyze fact using Groq AI only (no web search)."""
    client = get_client()
    
    system_prompt = (
        "You are a fact checker. Analyze the claim and return ONLY valid JSON with keys: "
        'verdict (True/False/Mixed as string), evidence (short explanation), sources (empty list []). '
        "No markdown, no explanations outside JSON."
    )
    
    try:
        resp = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=_create_messages(system_prompt, text),
            temperature=0.1,
            max_completion_tokens=500,
            top_p=1,
            stream=False,
        )
        
        raw = resp.choices[0].message.content or ""
        data = _safe_parse_json(raw)
        
        if data:
            return FactCheckResponse(
                verdict=data.get("verdict", "Mixed"),
                evidence=data.get("evidence", "Analysis completed"),
                sources=data.get("sources", []),
            )
        else:
            return FactCheckResponse(
                verdict="Mixed",
                evidence=f"Could not parse response: {raw[:200]}",
                sources=[],
            )
    
    except Exception as e:
        print(f"❌ Groq fact check error: {e}")
        raise HTTPException(status_code=500, detail=f"Analysis error: {str(e)}")


@app.post("/analyze/fact", response_model=FactCheckResponse)
async def analyze_fact(request: FactCheckRequest):
    """
    Fact-check a claim or statement.
    - With Tavily API: Uses Agno agent + web search for authoritative sources
    - Without Tavily: Uses Groq AI analysis only
    """
    if not request.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")

    print(f"🕵️ Fact-checking: {request.text[:80]}...")

    # Try advanced checking with web search if available
    if fake_news_detector:
        try:
            print("📡 Using Agno agent + Tavily web search...")
            response = fake_news_detector.run(request.text)
            
            raw_output = getattr(response, "content", str(response))
            data = _safe_parse_json(raw_output)
            
            if data:
                return FactCheckResponse(
                    verdict=str(data.get("verdict", "Mixed")),
                    evidence=str(data.get("evidence", raw_output))[:1000],
                    sources=data.get("sources", [])[:5],
                )
            else:
                print("⚠️ Could not parse Agno response, falling back to Groq...")
                return await analyze_fact_with_groq(request.text)
        
        except Exception as e:
            print(f"❌ Agno error: {e}, falling back to Groq...")
            return await analyze_fact_with_groq(request.text)
    
    # Fallback to Groq-only analysis
    print("💡 Using Groq AI analysis (no web search)...")
    return await analyze_fact_with_groq(request.text)


    # Fallback to Groq-only analysis
    print("💡 Using Groq AI analysis (no web search)...")
    return await analyze_fact_with_groq(request.text)


# --------------------------------------------------------------------------
# Vocal Analysis (Hume AI) - Prosody
# --------------------------------------------------------------------------
try:
    from hume import HumeClient
    HUME_AVAILABLE = True
except ImportError:
    print("⚠️ Hume SDK not installed.")
    HUME_AVAILABLE = False

from fastapi import UploadFile, File
import shutil
import tempfile
import time

hume_client = None

def init_hume_client():
    global hume_client
    if not HUME_AVAILABLE:
        return
    
    api_key = os.environ.get("HUME_API_KEY")
    if not api_key:
        print("⚠️ HUME_API_KEY not set. Vocal analysis disabled.")
        return
        
    try:
        hume_client = HumeClient(api_key=api_key)
        print("✅ Hume AI Client Initialized.")
    except Exception as e:
        print(f"❌ Failed to initialize Hume Client: {e}")

init_hume_client()

@app.post("/analyze/audio")
async def analyze_audio(file: UploadFile = File(...)):
    """
    Analyze audio file for emotions using Hume AI (Prosody).
    """
    if not hume_client:
        raise HTTPException(status_code=503, detail="Hume AI Service Unavailable")

    try:
        # Save upload to temp file
        suffix = os.path.splitext(file.filename)[1] or ".wav"
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            shutil.copyfileobj(file.file, tmp)
            tmp_path = tmp.name
        
        print(f"🎤 Analyzing audio: {file.filename} ({tmp_path})")

        # Start Inference Job (Batch API)
        # Using configuration matching the provided notebook
        job = hume_client.expression_measurement.batch.start_inference_job(
            files=[tmp_path],
            models=[{"type": "prosody", "granularity": "utterance"}], # Using standard model config
            # options={"prosody": {"emotions": True}} # Option structure varies by SDK ver, explicitly specifying model type usually works best
        )
        
        print(f"⏳ Job started: {job}")
        
        # Poll for completion (Simple Polling)
        job_id = getattr(job, "job_id", job) # Handle if job is object or ID string
        
        timeout = 60 # seconds
        start_time = time.time()
        
        predictions = None
        while time.time() - start_time < timeout:
            status = hume_client.expression_measurement.batch.get_job_details(job_id)
            state = getattr(status, "state", {}).get("status") if hasattr(status, "state") else status.get("state", {}).get("status")
            
            if state == "COMPLETED":
                predictions = hume_client.expression_measurement.batch.get_job_predictions(job_id=job_id)
                break
            elif state == "FAILED":
                raise Exception("Hume Job Failed")
            
            time.sleep(1) # Poll interval
        
        if not predictions:
            raise Exception("Analysis timed out")

        # Extract Emotions
        # Access path might vary based on SDK version, being defensive
        # predictions[0].results.predictions[0].models.prosody[0].emotions
        
        emotions_data = []
        try:
            # Assuming SDK structure, adapt as needed
            preds = predictions[0].results.predictions[0].models.prosody.grouped_predictions[0].predictions[0].emotions
            emotions_data = [{"name": e.name, "score": e.score} for e in preds]
        except:
             # Fallback exploration of structure
             try:
                 # Alternative structure often found in simple responses
                 preds = predictions[0].results.predictions[0].models.prosody.grouped_predictions[0].predictions[0].emotions
                 emotions_data = [{"name": e.name, "score": e.score} for e in preds]
             except Exception as e:
                 print(f"Debug Preds: {predictions}")
                 raise Exception("Could not parse emotion response structure")

        # Sort and get top 5
        emotions_data.sort(key=lambda x: x["score"], reverse=True)
        top5 = emotions_data[:5]
        top_emotion_name = top5[0]["name"] if top5 else "Unknown"

        return {
            "success": True,
            "topEmotion": top_emotion_name,
            "emotions": top5
        }

    except Exception as e:
        print(f"❌ Vocal analysis error: {str(e)}")
        # Clean up temp file
        if 'tmp_path' in locals() and os.path.exists(tmp_path):
            os.remove(tmp_path)
            
        return {
            "success": False,
            "error": str(e)
        }
    finally:
        if 'tmp_path' in locals() and os.path.exists(tmp_path):
            try:
                os.remove(tmp_path)
            except:
                pass 
            "emotions": emotions,
            "top_emotion": emotions[0]["name"] if emotions else "Unknown"
        }

    except Exception as e:
        print(f"❌ Audio analysis error: {e}")
        # Clean up if exists
        if 'tmp_path' in locals() and os.path.exists(tmp_path):
            os.unlink(tmp_path)
        raise HTTPException(status_code=500, detail=str(e))


    # Fallback to Groq-only analysis
    print("💡 Using Groq AI analysis (no web search)...")
    return await analyze_fact_with_groq(request.text)


# --------------------------------------------------------------------------
# Vocal Analysis (Hume AI) - Prosody
# --------------------------------------------------------------------------
try:
    from hume import HumeClient
    from hume.models.config import ProsodyConfig
    HUME_AVAILABLE = True
except ImportError:
    print("⚠️ Hume SDK not installed.")
    HUME_AVAILABLE = False

from fastapi import UploadFile, File
import shutil
import tempfile

hume_client = None

def init_hume_client():
    global hume_client
    if not HUME_AVAILABLE:
        return
    
    api_key = os.environ.get("HUME_API_KEY")
    if not api_key:
        print("⚠️ HUME_API_KEY not set. Vocal analysis disabled.")
        return
        
    try:
        hume_client = HumeClient(api_key=api_key)
        print("✅ Hume AI Client Initialized.")
    except Exception as e:
        print(f"❌ Failed to initialize Hume Client: {e}")

init_hume_client()

@app.post("/analyze/audio")
async def analyze_audio(file: UploadFile = File(...)):
    """
    Analyze audio file for emotions using Hume AI (Prosody).
    """
    if not hume_client:
        raise HTTPException(status_code=503, detail="Hume AI Service Unavailable")

    try:
        # Save upload to temp file
        suffix = os.path.splitext(file.filename)[1] or ".wav"
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            shutil.copyfileobj(file.file, tmp)
            tmp_path = tmp.name
        
        print(f"🎤 Analyzing audio: {file.filename} ({tmp_path})")

        # Start Inference Job using the Batch API
        # Note: We are using a synchronous wait for simplicity.
        # For production, webhooks or polling would be better.
        
        try:
            job = hume_client.expression_measurement.batch.start_inference_job(
                urls=[],
                files=[tmp_path],
                models={
                    "prosody": {} 
                }
            )
            print(f"⏳ Hume Job started: {job}")
            
            # Wait for prediction (timeout 60s)
            job_result = hume_client.expression_measurement.batch.get_job_predictions(
                id=job,
                listen_timeout=60
            )
            
            # Extract emotions
            # Path: [0] -> results -> predictions[0] -> models -> prosody -> grouped_predictions[0] -> predictions[0] -> emotions
            emotions = []
            try:
                preds = job_result[0].results.predictions[0].models.prosody.grouped_predictions[0].predictions[0].emotions
                sorted_emotions = sorted(preds, key=lambda x: x.score, reverse=True)
                emotions = [{"name": e.name, "score": e.score} for e in sorted_emotions[:5]]
            except Exception as parse_err:
                 print(f"⚠️ Error parsing Hume response data: {parse_err}")
                 # Try a broader dump if specific path fails
                 pass

            return {
                "success": True, 
                "emotions": emotions,
                "top_emotion": emotions[0]["name"] if emotions else "Unknown"
            }

        except Exception as hume_err:
            print(f"❌ Hume API Error: {hume_err}")
            raise HTTPException(status_code=500, detail=f"Hume API Error: {str(hume_err)}")

        finally:
             if os.path.exists(tmp_path):
                os.unlink(tmp_path)

    except Exception as e:
        print(f"❌ Audio analysis wrapper error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# --------------------------------------------------------------------------
# Run with: uvicorn api:app --reload --port 8000
# --------------------------------------------------------------------------

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
