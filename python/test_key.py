
import os
from dotenv import load_dotenv
from groq import Groq

# 1. Try to load env manually like api.py
print("--- Loading Environment ---")
base_dir = os.path.dirname(os.path.abspath(__file__))
server_env = os.path.join(base_dir, "..", "server", ".env")
python_env = os.path.join(base_dir, ".env")

print(f"Checking {server_env}: {os.path.exists(server_env)}")
print(f"Checking {python_env}: {os.path.exists(python_env)}")

load_dotenv(server_env)
load_dotenv(python_env)

api_key = os.environ.get("GROQ_API_KEY")

if not api_key:
    print("\n❌ ERROR: GROQ_API_KEY not found in environment variables.")
    print("Please ensure you have a .env file in 'python/' or 'server/' containing GROQ_API_KEY=your_key")
else:
    print(f"\n✅ GROQ_API_KEY found (starts with: {api_key[:10]}...)")
    
    print("\n--- Testing API Call ---")
    try:
        client = Groq(api_key=api_key)
        chat_completion = client.chat.completions.create(
            messages=[
                {
                    "role": "user",
                    "content": "Hello",
                }
            ],
            model="llama3-8b-8192",
        )
        print("✅ API Call Successful!")
        print("Response:", chat_completion.choices[0].message.content)
    except Exception as e:
        print(f"❌ API Call Failed: {e}")
