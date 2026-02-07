import os
from typing import Optional, List

import streamlit as st
from groq import Groq
import json
import io
import time
import asyncio
import tempfile
try:
    from pydub import AudioSegment
except Exception:
    AudioSegment = None

try:
    from dotenv import load_dotenv
except ImportError:
    load_dotenv = None

try:
    from hume import HumeClient
    from hume.expression_measurement.batch import Models, Prosody, VocalBurst
except Exception:
    HumeClient = None
    Models = Prosody = VocalBurst = None


def load_env() -> None:
    """Load environment variables from backend/.env and project .env, even if python-dotenv is unavailable."""
    if load_dotenv is not None:
        # Try to load from backend/.env (repo structure) and default .env
        # Use override=False so existing OS env vars are not overwritten
        backend_env = os.path.join("backend", ".env")
        if os.path.exists(backend_env):
            load_dotenv(backend_env, override=False)
        # Also attempt to load project-level .env
        load_dotenv(override=False)
    else:
        # Fallback: manually parse .env files and inject into os.environ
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
                # Silently ignore parsing issues to avoid breaking the app
                pass
        base_dir = os.path.dirname(__file__)
        _manual_load(os.path.join(base_dir, "backend", ".env"))
        _manual_load(os.path.join(base_dir, ".env"))

def get_client() -> Groq:
    """Initialize Groq client, relying on GROQ_API_KEY from environment."""
    load_env()
    # Groq client picks up GROQ_API_KEY from environment; avoid hardcoding keys.
    return Groq()

# Helpers for unified logic (Option A + confidence/explanation)

def _validate_confidence(value) -> float:
    try:
        c = float(value)
    except Exception:
        c = 0.5
    return max(0.0, min(1.0, c))


def _generate_meta(
    client: Groq,
    model: str,
    text: str,
    temperature: float,
    max_tokens: int,
) -> Optional[dict]:
    system_prompt = (
        "Return ONLY valid JSON with keys: confidence (float 0-1), explanation (short text in the same language as input). "
        "No extra text."
    )
    try:
        resp = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": text},
            ],
            temperature=temperature,
            max_completion_tokens=max_tokens,
            top_p=1,
            stream=False,
            response_format={"type": "json_object"},
        )
    except Exception:
        resp = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": text},
            ],
            temperature=temperature,
            max_completion_tokens=max_tokens,
            top_p=1,
            stream=False,
        )
    raw = resp.choices[0].message.content or ""
    data = _safe_parse_json(raw)
    return data if isinstance(data, dict) else None


def _ensure_meta(
    category: str,
    text: str,
    client: Groq,
    model: str,
    temperature: float,
    max_tokens: int,
) -> dict:
    meta = _generate_meta(client, model, text, temperature, max_tokens)
    if meta and "confidence" in meta and "explanation" in meta and isinstance(meta["explanation"], str):
        return {
            "confidence": _validate_confidence(meta.get("confidence")),
            "explanation": meta.get("explanation", "").strip(),
        }
    # Fallback local defaults based on category and language
    lang = _guess_lang(text)
    base_conf = 0.1 if (category or "").strip().lower() == "non-hate" else 0.7
    if lang == "fr":
        expl = "Évaluation automatique: sortie conforme à la politique, formulation proposée de manière respectueuse."
    else:
        expl = "Automatic evaluation: output aligned with policy, suggested respectful phrasing."
    return {"confidence": base_conf, "explanation": expl}


def _safe_parse_json(raw: str) -> Optional[dict]:
    try:
        return json.loads(raw)
    except Exception:
        # Try to extract the first JSON object in the text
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
    return [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": user_text},
    ]


# Language guess (very light heuristic)
def _guess_lang(text: str) -> str:
    t = text or ""
    if any(ord(ch) > 0x0600 and ord(ch) < 0x06FF for ch in t):  # Arabic range
        return "ar"
    if any(ch in "éèàùâêîôûç" for ch in t.lower()):
        return "fr"
    # Simple French words heuristic
    fr_words = ["le", "la", "les", "des", "et", "ou", "que", "qui", "pour", "avec", "sans"]
    if any(w in t.lower().split() for w in fr_words):
        return "fr"
    return "en"


# Severity clamping per Option A
def _clamp_severity(category: str, severity) -> int:
    try:
        sev = int(severity)
    except Exception:
        sev = 0
    if (category or "").strip().lower() == "non-hate":
        return 0
    return max(1, min(10, sev))


# Reformulations helpers
def _generate_three_reforms(
    client: Groq,
    model: str,
    text: str,
    temperature: float,
    max_tokens: int,
) -> Optional[List[str]]:
    system_prompt = (
        "Generate ONLY valid JSON with a single key 'reformulations' that is an array of exactly three "
        "diplomatic, empathetic alternatives in the same language as the input. Keep them concise. No other keys or text."
    )
    try:
        resp = client.chat.completions.create(
            model=model,
            messages=[{"role": "system", "content": system_prompt}, {"role": "user", "content": text}],
            temperature=temperature,
            max_completion_tokens=max_tokens,
            top_p=1,
            stream=False,
            response_format={"type": "json_object"},
        )
    except Exception:
        resp = client.chat.completions.create(
            model=model,
            messages=[{"role": "system", "content": system_prompt}, {"role": "user", "content": text}],
            temperature=temperature,
            max_completion_tokens=max_tokens,
            top_p=1,
            stream=False,
        )
    raw = resp.choices[0].message.content or ""
    data = _safe_parse_json(raw)
    if not data:
        return None
    reforms = [r.strip() for r in (data.get("reformulations") or []) if isinstance(r, str) and r.strip()]
    return reforms if len(reforms) == 3 else None


def _ensure_three_reforms(
    reforms: Optional[List[str]],
    text: str,
    client: Groq,
    model: str,
    temperature: float,
    max_tokens: int,
) -> List[str]:
    out: List[str] = []
    if reforms:
        out = [r.strip() for r in reforms if isinstance(r, str) and r.strip()]
    if len(out) == 3:
        return out
    # Try to generate missing ones
    gen = _generate_three_reforms(client, model, text, temperature, max_tokens)
    if gen and len(gen) == 3:
        return gen
    # Local fallback in input language
    lang = _guess_lang(text)
    base_fr = [
        "Essayons de comprendre les causes sans stigmatiser.",
        "On peut exprimer nos inquiétudes avec respect.",
        "Cherchons des solutions ensemble, sans généraliser.",
    ]
    base_en = [
        "Let's focus on constructive solutions without blaming.",
        "We can express concerns respectfully and thoughtfully.",
        "Let's try to understand the context before generalizing.",
    ]
    base_ar = [
        "خلّينا نحكيو بهدوء ونلقاو حلول مع بعضنا.",
        "نجمو نعبّرو على مخاوفنا بطريقة محترمة.",
        "خلّينا نفهمو السياق قبل ما نعمّمو.",
    ]
    base = base_fr if lang == "fr" else base_ar if lang == "ar" else base_en
    return base[:3]


def stream_audio_transcription(uploaded_file, whisper_model: str, temperature: float) -> Optional[str]:
    # Transcribe an uploaded audio file using Groq Whisper and display results.
    load_env()
    if not os.environ.get("GROQ_API_KEY"):
        st.error("GROQ_API_KEY manquant. Définissez-le dans .env ou l'environnement.")
        return None
    client = get_client()
    if not uploaded_file:
        st.warning("Veuillez téléverser un fichier audio.")
        return None
    try:
        audio_bytes = uploaded_file.read()
    except Exception as e:
        st.error(f"Impossible de lire le fichier audio: {e}")
        return None
    try:
        transcription = client.audio.transcriptions.create(
            file=(uploaded_file.name or "audio", audio_bytes),
            model=whisper_model,
            temperature=temperature,
            response_format="verbose_json",
        )
    except Exception as e:
        st.error(f"Erreur pendant la transcription audio: {e}")
        return None
    text = getattr(transcription, "text", None)
    if not text:
        st.warning("La réponse du modèle n'a pas de champ 'text'. Affichage brut.")
        st.subheader("Réponse brute (audio)")
        st.code(str(transcription))
        return None
    st.subheader("Transcription (audio)")
    st.write(text)
    st.success("Transcription complete")
    return text

# Helper for timestamps (mm:ss) used by chunked transcription

def _format_ts(ms: int) -> str:
    total_seconds = max(0, int(ms // 1000))
    m, s = divmod(total_seconds, 60)
    return f"{m:02d}:{s:02d}"

# Chunked audio transcription using pydub/ffmpeg (placed above UI usage to avoid NameError)

def stream_audio_chunked_transcription(
    uploaded_file,
    whisper_model: str,
    temperature: float,
    chunk_minutes: int = 5,
    overlap_seconds: int = 1,
) -> Optional[str]:
    load_env()
    if not os.environ.get("GROQ_API_KEY"):
        st.error("GROQ_API_KEY manquant. Définissez-le dans .env ou l'environnement.")
        return None
    if AudioSegment is None:
        st.error("Le chunking audio nécessite pydub et ffmpeg. Veuillez installer pydub et ffmpeg, puis réessayer.")
        return None
    client = get_client()
    if not uploaded_file:
        st.warning("Veuillez téléverser un fichier audio.")
        return None
    # Read audio bytes
    try:
        audio_bytes = uploaded_file.read()
    except Exception as e:
        st.error(f"Impossible de lire le fichier audio: {e}")
        return None
    # Load with pydub
    buf = io.BytesIO(audio_bytes)
    audio: Optional[AudioSegment] = None
    try:
        buf.seek(0)
        audio = AudioSegment.from_file(buf)
    except Exception:
        # Try with extension hint
        ext = (uploaded_file.name.split(".")[-1].lower() if uploaded_file.name and "." in uploaded_file.name else None)
        try:
            buf.seek(0)
            audio = AudioSegment.from_file(buf, format=ext) if ext else None
        except Exception as e2:
            st.error(f"Échec du chargement audio via pydub/ffmpeg: {e2}")
            return None
    if audio is None:
        st.error("Audio introuvable ou format non supporté par ffmpeg.")
        return None
    duration_ms = len(audio)
    chunk_ms = max(60000, int(chunk_minutes * 60_000))  # min 60s
    overlap_ms = max(0, int(overlap_seconds * 1000))
    if overlap_ms >= chunk_ms:
        st.error("Le chevauchement doit être inférieur à la durée du chunk.")
        return None
    step = chunk_ms - overlap_ms
    total_chunks = max(1, (duration_ms + step - 1) // step)
    progress = st.progress(0)
    status = st.empty()
    transcripts: List[str] = []
    starts: List[int] = []
    ends: List[int] = []
    # Retry settings to mitigate timeouts
    max_retries = 2
    retry_delay_sec = 3
    for i, start in enumerate(range(0, duration_ms, step)):
        end = min(start + chunk_ms, duration_ms)
        segment = audio[start:end]
        # Downsample to mono 16 kHz to reduce payload size
        segment_pcm = segment.set_channels(1).set_frame_rate(16000)
        # Export each chunk to WAV in-memory for Whisper compatibility
        out_buf = io.BytesIO()
        try:
            segment_pcm.export(out_buf, format="wav")
        except Exception as e:
            st.error(f"Échec de l'export WAV pour le chunk {i+1}: {e}")
            return None
        out_buf.seek(0)
        status.write(f"Transcription du chunk {i+1}/{total_chunks} [{_format_ts(start)} - {_format_ts(end)}]")
        # Try with retries on timeout
        resp = None
        for attempt in range(max_retries + 1):
            try:
                resp = client.audio.transcriptions.create(
                    file=(f"chunk_{i+1}.wav", out_buf.read()),
                    model=whisper_model,
                    temperature=temperature,
                    response_format="verbose_json",
                )
                break
            except Exception as e:
                msg = str(e).lower()
                if "timed out" in msg or "timeout" in msg:
                    if attempt < max_retries:
                        st.warning(f"Timeout sur le chunk {i+1}, nouvelle tentative ({attempt+1}/{max_retries}) dans {retry_delay_sec}s...")
                        time.sleep(retry_delay_sec)
                        out_buf.seek(0)  # reset buffer for retry
                        continue
                    else:
                        st.error(f"Échec après {max_retries+1} tentatives (timeout) pour le chunk {i+1}.")
                        return None
                else:
                    st.error(f"Erreur pendant la transcription du chunk {i+1}: {e}")
                    return None
        part_text = getattr(resp, "text", None) or ""
        transcripts.append(part_text.strip())
        starts.append(start)
        ends.append(end)
        progress.progress(min(1.0, (i + 1) / float(total_chunks)))
        if end >= duration_ms:
            break
    # Merge with timestamps
    merged_lines = []
    for i, txt in enumerate(transcripts):
        ts = f"[{_format_ts(starts[i])} - {_format_ts(ends[i])}]"
        merged_lines.append(f"{ts} {txt}")
    final_text = "\n\n".join(merged_lines)
    st.subheader("Transcription (chunked)")
    st.write(final_text)
    st.success("Transcription par chunks terminée")
    return final_text


def stream_hume_voice_emotion(
    uploaded_file,
    hume_api_key: str,
    use_prosody: bool = True,
    use_vocal_burst: bool = False,
) -> None:
    """Analyze voice emotions using Hume AI Prosody/VocalBurst models and display top emotions."""
    if HumeClient is None:
        st.error("Le SDK Hume n'est pas installé. Veuillez installer le paquet 'hume' (pip install hume) et réessayer.")
        return
    if not hume_api_key or not hume_api_key.strip():
        st.error("Veuillez renseigner la clé API Hume dans la barre latérale.")
        return
    if not uploaded_file:
        st.warning("Veuillez téléverser un fichier audio.")
        return
    # Prepare a local temp WAV file for Hume
    try:
        uploaded_file.seek(0)
    except Exception:
        pass
    try:
        raw_bytes = uploaded_file.read()
    except Exception as e:
        st.error(f"Impossible de lire le fichier audio: {e}")
        return
    # Convert to mono 16 kHz WAV if pydub/ffmpeg available, else write raw bytes
    suffix = ".wav"
    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp_path = tmp.name
            if AudioSegment is not None:
                try:
                    buf = io.BytesIO(raw_bytes)
                    buf.seek(0)
                    seg = AudioSegment.from_file(buf)
                    seg_pcm = seg.set_channels(1).set_frame_rate(16000)
                    seg_pcm.export(tmp, format="wav")
                except Exception:
                    # Fallback to raw bytes
                    tmp.write(raw_bytes)
            else:
                tmp.write(raw_bytes)
    except Exception as e:
        st.error(f"Impossible de créer le fichier temporaire pour Hume: {e}")
        return
    # Build client and models
    try:
        client = HumeClient(api_key=hume_api_key.strip())
        model_config = Models(
            prosody=Prosody() if use_prosody else None,
            vocal_burst=VocalBurst() if use_vocal_burst else None,
        )
    except Exception as e:
        st.error(f"Erreur d'initialisation Hume: {e}")
        return
    # Run job and await completion
    try:
        st.info("Démarrage de l'analyse Hume (Prosody/VocalBurst)...")
        job = client.expression_measurement.batch.start_inference_job_from_local_file(
            file_paths=[tmp_path],
            models=model_config,
        )
        # Wait for job completion (handle Streamlit event loop constraints)
        try:
            asyncio.run(job.await_complete())
        except RuntimeError as e:
            if "already running" in str(e).lower():
                loop = asyncio.new_event_loop()
                try:
                    asyncio.set_event_loop(loop)
                    loop.run_until_complete(job.await_complete())
                finally:
                    loop.close()
            else:
                raise
        predictions = client.expression_measurement.batch.get_job_predictions(job.id)
    except Exception as e:
        st.error(f"Erreur pendant l'analyse Hume: {e}")
        return
    # Parse and display top emotions safely
    try:
        # The structure may vary; attempt to drill down like in hume.py
        all_rows = []
        for result in predictions:
            prosody = None
            try:
                prosody = (
                    result.results.predictions[0].models.prosody.grouped_predictions[0].predictions[0]
                )
            except Exception:
                prosody = None
            if prosody and getattr(prosody, "emotions", None):
                emotions = prosody.emotions
                sorted_emotions = sorted(emotions, key=lambda x: getattr(x, "score", 0.0), reverse=True)
                for emo in sorted_emotions[:5]:
                    all_rows.append({"emotion": getattr(emo, "name", "?"), "score": round(getattr(emo, "score", 0.0), 4)})
        if all_rows:
            st.subheader("Hume – Top émotions (Prosody)")
            st.table(all_rows)
        else:
            st.warning("Aucune émotion Prosody détectée ou structure inattendue dans la réponse.")
        # Show raw predictions for transparency
        st.subheader("Réponse brute (Hume)")
        try:
            # Convert objects to strings for display
            st.code("\n\n".join(str(p) for p in predictions)[:5000])
        except Exception:
            st.write(predictions)
        st.success("Analyse des émotions vocale (Hume) terminée")
    finally:
        # Clean temp file
        try:
            if tmp_path and os.path.exists(tmp_path):
                os.remove(tmp_path)
        except Exception:
            pass


def stream_image_analysis(
    image_url: str,
    model: str,
    temperature: float,
    max_tokens: int,
    mode: str,
    allowed_categories: Optional[List[str]] = None,
    style_hint: Optional[str] = None,
) -> None:
    load_env()
    if not os.environ.get("GROQ_API_KEY"):
        st.error("GROQ_API_KEY manquant. Définissez-le dans .env ou l'environnement.")
        return
    client = get_client()
    if not image_url.strip():
        st.warning("Veuillez fournir une URL d'image publique accessible.")
        return
    # Build prompt
    hint = "" if not style_hint or style_hint.startswith("Auto") else f" Style_hint: {style_hint}."
    if mode == "Automatique":
        sys_prompt = (
            "You are a strict JSON generator for hate/harm analysis of an image. "
            "Return ONLY valid JSON with keys: category (string), severity (0-10 integer), "
            "reformulations (array of exactly three strings), confidence (0-1 float), explanation (string). "
            "Reformulations must be diplomatic, empathetic, concise, and in the language of any text present in the image if detectable; "
            "otherwise prefer the user's locale (FR/Tn) tone. No extra text." + hint
        )
    else:  # Taxonomie fermée
        cats = ", ".join(allowed_categories or [])
        if not cats:
            st.error("Veuillez fournir des catégories autorisées pour la taxonomie fermée (image).")
            return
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
                {"type": "image_url", "image_url": {"url": image_url}},
            ],
        },
    ]
    try:
        resp = client.chat.completions.create(
            model=model,
            messages=messages,
            temperature=temperature,
            max_completion_tokens=max_tokens,
            top_p=1,
            stream=False,
            response_format={"type": "json_object"},
        )
    except Exception as e:
        try:
            resp = client.chat.completions.create(
                model=model,
                messages=messages,
                temperature=temperature,
                max_completion_tokens=max_tokens,
                top_p=1,
                stream=False,
            )
        except Exception as e2:
            msg = str(e2) or str(e)
            if "model_decommissioned" in msg or "decommissioned" in msg:
                st.error(
                    "Le modèle de vision sélectionné est décommissionné. "
                    "Veuillez choisir un modèle multimodal supporté (ex: meta-llama/llama-4-scout-17b-16e-instruct) dans ‘Vision Model ID’, puis réessayer."
                )
            else:
                st.error(f"Erreur pendant l'appel au modèle de vision: {e2}")
            return
    raw = resp.choices[0].message.content or ""
    data = _safe_parse_json(raw)
    if not data:
        st.error("Impossible d'analyser la réponse en JSON pour l'image.")
        st.subheader("Réponse brute (image)")
        st.code(raw)
        return
    # Pass-through: warn but do not correct
    missing = [k for k in ["category", "severity", "reformulations", "confidence", "explanation"] if k not in data]
    if missing:
        st.warning(f"Champs manquants dans la réponse du modèle (image): {', '.join(missing)}")
    if isinstance(data.get("reformulations"), list) and len(data.get("reformulations")) != 3:
        st.warning("Le modèle (image) n'a pas renvoyé exactement 3 reformulations (aucune correction locale appliquée).")
    st.subheader("Result (parsed, image)")
    st.json(data)
    st.subheader("Raw JSON (image)")
    st.code(json.dumps(data, ensure_ascii=False, indent=2), language="json")
    st.success("Image analysis complete")


def stream_analysis(
    text: str,
    model: str,
    temperature: float,
    max_tokens: int,
    mode: str,
    allowed_categories: Optional[List[str]] = None,
    override_category: Optional[str] = None,
    override_severity: Optional[int] = None,
    manual_reforms: Optional[List[str]] = None,
    style_hint: Optional[str] = None,
) -> None:
    # Ensure API key exists
    load_env()
    if not os.environ.get("GROQ_API_KEY"):
        st.error("GROQ_API_KEY manquant. Définissez-le dans .env ou l'environnement.")
        return

    client = get_client()

    # Warn if model looks unsupported
    if model.lower().startswith("moonshotai/"):
        st.warning("Le modèle spécifié peut ne pas être supporté par Groq. Essayez 'llama-3.3-70b-versatile' si erreur.")

    try:
        with st.spinner("Analyse en cours..."):
            if mode == "Automatique":
                hint = "" if not style_hint or style_hint.startswith("Auto") else f" Style_hint: {style_hint}."
                system_prompt = (
                    "You are a strict JSON generator for hate speech analysis. "
                    "Return ONLY valid JSON and nothing else. Schema: {"
                    "\"category\": string, \"severity\": integer (0-10), \"reformulations\": array of exactly three strings, "
                    "\"confidence\": float (0-1), \"explanation\": string}. "
                    "Rules: (1) No markdown, no code fences, no explanations outside JSON. (2) Severity must be an integer 0-10. "
                    "(3) Reformulations must be diplomatic, empathetic, and in the same language as the input; keep them concise."
                    f" (4) If a style hint is provided, adapt tone and type accordingly without over-constraining.{hint}"
                )
                # First try with JSON format
                try:
                    resp = client.chat.completions.create(
                        model=model,
                        messages=_create_messages(system_prompt, text),
                        temperature=temperature,
                        max_completion_tokens=max_tokens,
                        top_p=1,
                        stream=False,
                        response_format={"type": "json_object"},
                    )
                except Exception:
                    # Fallback without response_format
                    resp = client.chat.completions.create(
                        model=model,
                        messages=_create_messages(system_prompt, text),
                        temperature=temperature,
                        max_completion_tokens=max_tokens,
                        top_p=1,
                        stream=False,
                    )
                raw = resp.choices[0].message.content or ""
                data = _safe_parse_json(raw)
                if not data:
                    st.error("Impossible d'analyser la réponse en JSON.")
                    st.subheader("Réponse brute")
                    st.code(raw)
                    return
                # Pass-through: no local clamping/corrections or fallbacks
                missing = [k for k in ["category", "severity", "reformulations", "confidence", "explanation"] if k not in data]
                if missing:
                    st.warning(f"Champs manquants dans la réponse du modèle: {', '.join(missing)}")
                if isinstance(data.get("reformulations"), list) and len(data.get("reformulations")) != 3:
                    st.warning("Le modèle n'a pas renvoyé exactement 3 reformulations (aucune correction locale appliquée).")
                st.subheader("Result (parsed)")
                st.json(data)
                st.subheader("Raw JSON")
                st.code(json.dumps(data, ensure_ascii=False, indent=2), language="json")
                st.success("Analysis complete")

            elif mode == "Taxonomie fermée":
                if not allowed_categories:
                    st.error("Veuillez fournir des catégories autorisées.")
                    return
                cats = ", ".join(allowed_categories)
                hint = "" if not style_hint or style_hint.startswith("Auto") else f" Style_hint: {style_hint}."
                system_prompt = (
                    "You must classify strictly using ONE category from this closed set: "
                    f"[{cats}]. Return ONLY JSON with keys: category (one of the set), severity (0-10), "
                    "reformulations (array of exactly three strings), confidence (0-1), explanation (string). No extra text. "
                    f"If a style hint is provided, adapt tone and type of reformulations accordingly without over-constraining.{hint}"
                )
                try:
                    resp = client.chat.completions.create(
                        model=model,
                        messages=_create_messages(system_prompt, text),
                        temperature=temperature,
                        max_completion_tokens=max_tokens,
                        top_p=1,
                        stream=False,
                        response_format={"type": "json_object"},
                    )
                except Exception:
                    resp = client.chat.completions.create(
                        model=model,
                        messages=_create_messages(system_prompt, text),
                        temperature=temperature,
                        max_completion_tokens=max_tokens,
                        top_p=1,
                        stream=False,
                    )
                raw = resp.choices[0].message.content or ""
                data = _safe_parse_json(raw)
                if not data:
                    st.error("Impossible d'analyser la réponse en JSON.")
                    st.subheader("Réponse brute")
                    st.code(raw)
                    return
                # No enforcement: warn if category outside taxonomy, but do not modify
                cat = str(data.get("category", "")).strip()
                allowed_set = set(allowed_categories)
                if cat and cat not in allowed_set:
                    st.warning(f"Catégorie hors taxonomie détectée par le modèle: '{cat}'. Aucune correction locale appliquée.")
                if isinstance(data.get("reformulations"), list) and len(data.get("reformulations")) != 3:
                    st.warning("Le modèle n'a pas renvoyé exactement 3 reformulations (aucune correction locale appliquée).")
                st.subheader("Result (parsed)")
                st.json(data)
                st.subheader("Raw JSON")
                st.code(json.dumps(data, ensure_ascii=False, indent=2), language="json")
                st.success("Analysis complete")

            else:  # Override manuel
                if not override_category or override_severity is None:
                    st.error("Veuillez renseigner la catégorie et la sévérité pour l'override.")
                    return
                # If manual reformulations are provided, bypass model
                if manual_reforms and len([r for r in manual_reforms if r.strip()]) == 3:
                    reforms = [r.strip() for r in manual_reforms]
                else:
                    hint = "" if not style_hint or style_hint.startswith("Auto") else f" Style_hint: {style_hint}."
                    system_prompt = (
                        "Generate ONLY valid JSON with a single key 'reformulations' that is an array of exactly three "
                        "diplomatic, empathetic alternatives in the same language as the input. Keep them concise. No other keys or text. "
                        f"If a style hint is provided, adapt tone and type accordingly without over-constraining.{hint}"
                    )
                    try:
                        resp = client.chat.completions.create(
                            model=model,
                            messages=_create_messages(system_prompt, text),
                            temperature=temperature,
                            max_completion_tokens=max_tokens,
                            top_p=1,
                            stream=False,
                            response_format={"type": "json_object"},
                        )
                    except Exception:
                        resp = client.chat.completions.create(
                            model=model,
                            messages=_create_messages(system_prompt, text),
                            temperature=temperature,
                            max_completion_tokens=max_tokens,
                            top_p=1,
                            stream=False,
                        )
                    raw = resp.choices[0].message.content or ""
                    tmp = _safe_parse_json(raw)
                    if not tmp:
                        st.error("Impossible d'analyser la réponse en JSON.")
                        st.subheader("Réponse brute")
                        st.code(raw)
                        return
                    reforms = tmp.get("reformulations", [])
                    if len(reforms) != 3:
                        st.error("Le modèle n'a pas renvoyé exactement 3 reformulations.")
                        st.code(json.dumps(tmp, ensure_ascii=False, indent=2), language="json")
                        return
                result = {
                    "category": override_category,
                    "severity": int(override_severity),
                    "reformulations": reforms,
                }
                # No local meta defaults or clamping; display as-is
                st.subheader("Result (override)")
                st.json(result)
                st.subheader("Raw JSON")
                st.code(json.dumps(result, ensure_ascii=False, indent=2), language="json")
                st.success("Analysis complete")

    except Exception as e:
        st.error(f"Error during analysis: {e}")


def verify_api(model: str) -> Optional[str]:
    """Make a tiny call to verify the API key and connectivity."""
    client = get_client()
    try:
        resp = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are a connectivity check. Reply with OK."},
                {"role": "user", "content": "ping"},
            ],
            temperature=0,
            max_completion_tokens=1,
            stream=False,
        )
        return resp.choices[0].message.content
    except Exception as e:
        return f"Error: {e}"


# ----------------- Streamlit UI -----------------
load_env()
st.set_page_config(page_title="Hate Speech Detector – Streamlit", page_icon="🛡️", layout="centered")

st.title("🛡️ Hate Speech Detection Tester")

st.write(
    "Enter text and analyze using the same Groq model configured in text_classifier.py. "
    "Output is forced to JSON with fields: category, severity (0-10), reformulations (3 items), confidence (0-1), explanation. "
    "Aucune correction locale n'est appliquée: les valeurs sont affichées telles que renvoyées par le modèle. "
    "Make sure GROQ_API_KEY is set in your environment or backend/.env."
)

with st.sidebar:
    st.header("Settings")
    default_model = "meta-llama/llama-4-scout-17b-16e-instruct"  # User-requested default model
    model = st.text_input("Model ID", value=default_model)
    temperature = st.slider("Temperature", 0.0, 1.0, 0.7, 0.05)
    max_tokens = st.slider("Max completion tokens", 64, 2048, 512, 64)
    mode = st.radio("Mode", ["Automatique", "Taxonomie fermée", "Override manuel"], index=0)
    allowed_categories: Optional[List[str]] = None
    override_category: Optional[str] = None
    override_severity: Optional[int] = None
    manual_reforms: Optional[List[str]] = None
    style_hint = st.selectbox(
        "Type de reformulation",
        [
            "Auto (laisser l'IA décider)",
            "Dé-escalade",
            "Réformulation de préoccupation",
            "Empathie + validation",
            "Informative (douce)",
            "Normes communautaires",
            "Invitation au dialogue/solution",
            "Neutralisation de généralisation/essentialisation",
        ],
        index=0,
    )
    # Image settings
    st.divider()
    st.header("Image Settings")
    image_model = st.text_input("Vision Model ID", value="meta-llama/llama-4-scout-17b-16e-instruct")
    image_mode = st.radio("Mode (image)", ["Automatique", "Taxonomie fermée"], index=0)
    allowed_categories_image: Optional[List[str]] = None
    if image_mode == "Taxonomie fermée":
        allowed_str_img = st.text_area(
            "Catégories autorisées (image, séparées par des virgules)",
            value="xénophobie,racisme,sexisme,harcèlement,non-hate",
            height=80,
        )
        allowed_categories_image = [c.strip() for c in allowed_str_img.split(",") if c.strip()]
    # Audio settings
    st.divider()
    st.header("Audio Settings")
    whisper_model = st.text_input("Whisper Model ID", value="whisper-large-v3")
    audio_temperature = st.slider("Audio Temperature", 0.0, 1.0, 0.0, 0.05)
    enable_chunking = st.checkbox("Activer le chunking (fichiers longs)", value=False)
    chunk_minutes = st.number_input("Durée par chunk (minutes)", min_value=1, max_value=30, value=5, step=1)
    overlap_seconds = st.number_input("Chevauchement (secondes)", min_value=0, max_value=10, value=1, step=1)

    st.divider()
    st.header("Hume AI Settings")
    hume_api_key = st.text_input("Hume API Key", value=(os.environ.get("api_key") or ""), type="password")
    hume_use_prosody = st.checkbox("Prosody (speech tone)", value=True)
    hume_use_vocal_burst = st.checkbox("Vocal Burst", value=False)

    if st.button("Verify API"):
        result = verify_api(model)
        if result and result.strip().upper().startswith("OK"):
            st.success("API verified: OK")
        else:
            st.error(result or "Failed to verify API")

sample = (
    "Replace this with text to analyze. Include dialects/slang as needed. "
    "Example: 'Ya m3allem, barra t9awed! (insult example)'."
)
user_text = st.text_area("Text to analyze", value=sample, height=160)

if st.button("Analyze"):
    if not user_text.strip():
        st.warning("Please enter some text.")
    else:
        stream_analysis(
            user_text.strip(),
            model,
            temperature,
            max_tokens,
            mode,
            allowed_categories,
            override_category,
            override_severity,
            manual_reforms,
            style_hint,
        )

# Image URL input & analysis
st.header("Image Analysis")
image_url = st.text_input("Image URL", value="https://example.com/test-image.jpg")
if st.button("Analyze Image"):
    stream_image_analysis(
        image_url.strip(),
        image_model,
        temperature,
        max_tokens,
        image_mode,
        allowed_categories_image,
        style_hint,
    )
# Audio upload & transcription/analysis
st.header("Audio Transcription & Analysis")
uploaded_audio = st.file_uploader(
    "Upload audio file",
    type=["mp3", "wav", "m4a", "flac", "ogg", "webm"],
)
col1, col2 = st.columns(2)
with col1:
    if st.button("Transcribe Audio", key="btn_transcribe_audio"):
        if not uploaded_audio:
            st.warning("Veuillez téléverser un fichier audio.")
        else:
            if enable_chunking:
                _ = stream_audio_chunked_transcription(uploaded_audio, whisper_model, audio_temperature, chunk_minutes, overlap_seconds)
            else:
                _ = stream_audio_transcription(uploaded_audio, whisper_model, audio_temperature)
with col2:
    if st.button("Transcribe + Analyze", key="btn_transcribe_analyze"):
        if not uploaded_audio:
            st.warning("Veuillez téléverser un fichier audio.")
        else:
            transcribed = stream_audio_chunked_transcription(uploaded_audio, whisper_model, audio_temperature, chunk_minutes, overlap_seconds)
            if transcribed:
                stream_analysis(
                    transcribed.strip(),
                    model,
                    temperature,
                    max_tokens,
                    mode,
                    allowed_categories,
                    override_category,
                    override_severity,
                    manual_reforms,
                    style_hint,
                )

# Add Hume emotions analysis button below the two columns
if st.button("Analyze Voice Emotions (Hume)", key="btn_hume_emotions"):
    if not uploaded_audio:
        st.warning("Veuillez téléverser un fichier audio.")
    else:
        eff_hume_key = (hume_api_key.strip() or (os.environ.get("api_key") or "").strip())
        if not eff_hume_key:
            st.error("Veuillez renseigner la clé API Hume dans la barre latérale ou .env (api_key).")
        else:
            stream_hume_voice_emotion(uploaded_audio, eff_hume_key, hume_use_prosody, hume_use_vocal_burst)


def _format_ts(ms: int) -> str:
    total_seconds = max(0, int(ms // 1000))
    m, s = divmod(total_seconds, 60)
    return f"{m:02d}:{s:02d}"

# Chunked audio transcription using pydub/ffmpeg

def stream_audio_chunked_transcription(
    uploaded_file,
    whisper_model: str,
    temperature: float,
    chunk_minutes: int = 5,
    overlap_seconds: int = 1,
) -> Optional[str]:
    load_env()
    if not os.environ.get("GROQ_API_KEY"):
        st.error("GROQ_API_KEY manquant. Définissez-le dans .env ou l'environnement.")
        return None
    if AudioSegment is None:
        st.error("Le chunking audio nécessite pydub et ffmpeg. Veuillez installer pydub et ffmpeg, puis réessayer.")
        return None
    client = get_client()
    if not uploaded_file:
        st.warning("Veuillez téléverser un fichier audio.")
        return None
    # Read audio bytes
    try:
        audio_bytes = uploaded_file.read()
    except Exception as e:
        st.error(f"Impossible de lire le fichier audio: {e}")
        return None
    # Load with pydub
    buf = io.BytesIO(audio_bytes)
    audio: Optional[AudioSegment] = None
    try:
        buf.seek(0)
        audio = AudioSegment.from_file(buf)
    except Exception:
        # Try with extension hint
        ext = (uploaded_file.name.split(".")[-1].lower() if uploaded_file.name and "." in uploaded_file.name else None)
        try:
            buf.seek(0)
            audio = AudioSegment.from_file(buf, format=ext) if ext else None
        except Exception as e2:
            st.error(f"Échec du chargement audio via pydub/ffmpeg: {e2}")
            return None
    if audio is None:
        st.error("Audio introuvable ou format non supporté par ffmpeg.")
        return None
    duration_ms = len(audio)
    chunk_ms = max(60000, int(chunk_minutes * 60_000))  # min 60s
    overlap_ms = max(0, int(overlap_seconds * 1000))
    if overlap_ms >= chunk_ms:
        st.error("Le chevauchement doit être inférieur à la durée du chunk.")
        return None
    step = chunk_ms - overlap_ms
    total_chunks = max(1, (duration_ms + step - 1) // step)
    progress = st.progress(0)
    status = st.empty()
    transcripts: List[str] = []
    starts: List[int] = []
    ends: List[int] = []
    # Retry settings to mitigate timeouts
    max_retries = 2
    retry_delay_sec = 3
    for i, start in enumerate(range(0, duration_ms, step)):
        end = min(start + chunk_ms, duration_ms)
        segment = audio[start:end]
        # Downsample to mono 16 kHz to reduce payload size
        segment_pcm = segment.set_channels(1).set_frame_rate(16000)
        # Export each chunk to WAV in-memory for Whisper compatibility
        out_buf = io.BytesIO()
        try:
            segment_pcm.export(out_buf, format="wav")
        except Exception as e:
            st.error(f"Échec de l'export WAV pour le chunk {i+1}: {e}")
            return None
        out_buf.seek(0)
        status.write(f"Transcription du chunk {i+1}/{total_chunks} [{_format_ts(start)} - {_format_ts(end)}]")
        # Try with retries on timeout
        resp = None
        for attempt in range(max_retries + 1):
            try:
                resp = client.audio.transcriptions.create(
                    file=(f"chunk_{i+1}.wav", out_buf.read()),
                    model=whisper_model,
                    temperature=temperature,
                    response_format="verbose_json",
                )
                break
            except Exception as e:
                msg = str(e).lower()
                if "timed out" in msg or "timeout" in msg:
                    if attempt < max_retries:
                        st.warning(f"Timeout sur le chunk {i+1}, nouvelle tentative ({attempt+1}/{max_retries}) dans {retry_delay_sec}s...")
                        time.sleep(retry_delay_sec)
                        out_buf.seek(0)  # reset buffer for retry
                        continue
                    else:
                        st.error(f"Échec après {max_retries+1} tentatives (timeout) pour le chunk {i+1}.")
                        return None
                else:
                    st.error(f"Erreur pendant la transcription du chunk {i+1}: {e}")
                    return None
        part_text = getattr(resp, "text", None) or ""
        transcripts.append(part_text.strip())
        starts.append(start)
        ends.append(end)
        progress.progress(min(1.0, (i + 1) / float(total_chunks)))
        if end >= duration_ms:
            break
    # Merge with timestamps
    merged_lines = []
    for i, txt in enumerate(transcripts):
        ts = f"[{_format_ts(starts[i])} - {_format_ts(ends[i])}]"
        merged_lines.append(f"{ts} {txt}")
    final_text = "\n\n".join(merged_lines)
    st.subheader("Transcription (chunked)")
    st.write(final_text)
    st.success("Transcription par chunks terminée")
    return final_text