# Test Hume AI — Analyse des émotions (messages vocaux)

## Prérequis

1. **Clé API Hume**  
   Créer un compte sur [Hume AI](https://www.hume.ai/), récupérer une clé API.

2. **Python**  
   Dans le dossier `python/` :
   ```bash
   pip install -r requirements.txt
   ```
   (inclut `hume`)

## Configuration

Dans `python/.env` (ou variables d’environnement) :

```env
HUME_API_KEY=votre_cle_hume_ici
```

## Lancement

1. **API Python (FastAPI)**  
   ```bash
   cd python
   uvicorn api:app --reload --port 8000
   ```
   Au démarrage, tu dois voir : `✅ Hume AI Client initialized (Prosody).`

2. **Serveur Node**  
   ```bash
   cd server
   npm run dev
   ```
   (proxy `/api/classify/audio` vers `http://localhost:8000/analyze/audio`)

3. **Frontend**  
   ```bash
   cd frontend
   npm run dev
   ```

## Tester dans l’interface

1. Aller sur la page **Détection intelligente** (bouton « Tester un message » sur la page d’accueil ou route `/detection`).
2. Se connecter (l’analyse vocale nécessite un token).
3. Onglet **Vocal**.
4. Choisir un fichier audio (WAV, MP3, etc. — max 25 MB).
5. Cliquer sur **Analyser le contenu**.

Le résultat affiche l’**émotion dominante** et le **top 5 des émotions** (Hume Prosody), avec un score en %.

## Endpoints

- **Frontend → Node** : `POST /api/classify/audio` (multipart, champ `file`), avec `Authorization: Bearer <token>`.
- **Node → Python** : `POST http://localhost:8000/analyze/audio` (multipart, champ `file`).
- **Réponse** : `{ success, top_emotion, topEmotion, emotions: [{ name, score }] }`.

## Dépannage

- **503 Hume AI non configuré** : vérifier `HUME_API_KEY` dans `python/.env`.
- **503 Python API not available** : l’API Python n’est pas démarrée ou pas joignable sur le port 8000.
- **Erreur réseau / CORS** : en dev, le frontend appelle `/api` (proxy Vite vers le serveur Node) ; pas d’appel direct au Python depuis le navigateur.
