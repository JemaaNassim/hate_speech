// extension/background.js
const API_URL = "http://localhost:5000/api/logs";
const EMAIL_WEBHOOK_URL =
  "https://dentalteams2025.app.n8n.cloud/webhook/email-sender";
const VAPI_CALL_URL = "http://localhost:8000/call";
const PYTHON_API_URL = "http://localhost:8000"; // FastAPI for AI analysis

console.log("⚙️ Hate to Harmony background.js chargé");

// Get authenticated user info from storage
async function getAuthInfo() {
  const { authToken, userId, userEmail, userPhone } =
    await chrome.storage.local.get([
      "authToken",
      "userId",
      "userEmail",
      "userPhone",
    ]);
  return { authToken, userId, userEmail, userPhone };
}

// Get notification preferences from storage
async function getNotificationPreferences() {
  const { notificationPreferences } = await chrome.storage.local.get([
    "notificationPreferences",
  ]);
  return (
    notificationPreferences || {
      email: false,
      phone: false,
      push: true,
    }
  );
}

// Detect platform from URL
function detectPlatform(url) {
  if (!url) return "other";
  if (url.includes("facebook.com")) return "facebook";
  if (url.includes("instagram.com")) return "instagram";
  if (url.includes("messenger.com")) return "messenger";
  if (url.includes("twitter.com") || url.includes("x.com")) return "twitter";
  if (url.includes("tiktok.com")) return "tiktok";
  if (url.includes("youtube.com")) return "youtube";
  return "other";
}

// Determine severity based on hate type and content
function determineSeverity(hateType, content) {
  const highSeverityTypes = ["racism", "religious", "lgbtq"];
  const violentKeywords = ["kill", "mort", "violence", "attack", "hate"];

  if (highSeverityTypes.includes(hateType)) {
    return "high";
  }

  const lowerContent = content.toLowerCase();
  if (violentKeywords.some((keyword) => lowerContent.includes(keyword))) {
    return "high";
  }

  return "medium";
}

// Send notification via n8n webhook and Vapi
async function sendNotification(detectionData) {
  console.log("🔔 [NOTIFICATION] Fonction sendNotification appelée");
  console.log("🔔 [NOTIFICATION] detectionData:", detectionData);

  try {
    const { authToken, userId, userEmail, userPhone } = await getAuthInfo();
    console.log("🔔 [NOTIFICATION] Auth info:", {
      hasToken: !!authToken,
      userId,
      userEmail,
      userPhone,
    });

    const notificationPrefs = await getNotificationPreferences();
    console.log("🔔 [NOTIFICATION] Préférences:", notificationPrefs);

    // Ne pas envoyer si aucune notification n'est activée
    if (!notificationPrefs.email && !notificationPrefs.phone) {
      console.log(
        "❌ [NOTIFICATION] Notifications désactivées - email:",
        notificationPrefs.email,
        "phone:",
        notificationPrefs.phone,
      );
      return { success: true, message: "Notifications disabled" };
    }

    console.log("✅ [NOTIFICATION] Au moins une notification est activée");

    const severity = determineSeverity(
      detectionData.metadata?.hateType || "other",
      detectionData.content,
    );
    console.log("🔔 [NOTIFICATION] Sévérité déterminée:", severity);

    const results = {
      email: false,
      call: false,
      message: "",
    };

    // Envoyer un email via n8n webhook si activé
    console.log(
      "📧 [EMAIL] Vérification conditions - email activé:",
      notificationPrefs.email,
      "userEmail:",
      userEmail,
    );

    if (notificationPrefs.email && userEmail) {
      console.log("✅ [EMAIL] Conditions remplies - Préparation de l'email");
      try {
        // Construire le message email simple
        const emailBody = `
🚨 Alerte Hate to Harmony

📍 Plateforme: ${detectionData.platform}
🏷️ Type: ${detectionData.metadata?.hateType || "other"}
⚠️ Sévérité: ${severity}

❌ Contenu détecté:
"${detectionData.content}"

✅ Suggestion positive:
"${detectionData.suggestion}"

🔗 Voir le dashboard: http://localhost:5173/dashboard
        `;

        // Envoyer seulement 2 variables: email-sender et emailBody
        const emailPayload = {
          "email-sender": userEmail,
          emailBody: emailBody,
        };

        console.log("📧 [EMAIL] Payload préparé:", emailPayload);
        console.log("📧 [EMAIL] URL webhook:", EMAIL_WEBHOOK_URL);
        console.log("📧 [EMAIL] Envoi en cours...");

        const emailResponse = await fetch(EMAIL_WEBHOOK_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(emailPayload),
        });

        console.log(
          "📧 [EMAIL] Réponse reçue - Status:",
          emailResponse.status,
          emailResponse.statusText,
        );

        if (emailResponse.ok) {
          console.log("✅ [EMAIL] Email envoyé avec succès!");
          results.email = true;
        } else {
          const errorText = await emailResponse.text();
          console.error(
            "❌ [EMAIL] Erreur envoi - Status:",
            emailResponse.status,
          );
          console.error("❌ [EMAIL] Erreur détails:", errorText);
        }
      } catch (e) {
        console.error("❌ [EMAIL] Exception lors de l'envoi:", e);
        console.error("❌ [EMAIL] Stack trace:", e.stack);
      }
    } else {
      console.log("⏭️ [EMAIL] Email non envoyé - Raisons:");
      console.log("   - Email activé:", notificationPrefs.email);
      console.log("   - User email:", userEmail);
    }

    // Déclencher un appel via Vapi si activé et sévérité haute
    if (notificationPrefs.phone && userPhone && severity === "high") {
      try {
        const callPayload = {
          phoneNumber: userPhone,
        };

        console.log("☎️ Déclenchement appel Vapi:", callPayload);

        const callResponse = await fetch(VAPI_CALL_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(callPayload),
        });

        if (callResponse.ok) {
          const callResult = await callResponse.json();
          console.log("✅ Appel déclenché:", callResult);
          results.call = true;
        } else {
          console.error("❌ Erreur appel:", await callResponse.text());
        }
      } catch (e) {
        console.error("❌ Erreur appel:", e);
      }
    }

    // Préparer le message de réponse
    if (results.email || results.call) {
      results.message = "Notifications envoyées avec succès";
    } else {
      results.message = "Aucune notification envoyée";
    }

    return { success: true, data: results };
  } catch (e) {
    console.error("❌ Erreur d'envoi de notification:", e);
    return { success: false, error: e.message };
  }
}

async function logDetection(
  type,
  content,
  suggestion,
  action,
  points = 0,
  metadata = {},
) {
  try {
    const { authToken, userId, userEmail } = await getAuthInfo();

    if (!authToken || !userId) {
      console.warn(
        "⚠️ Utilisateur non connecté - données non enregistrées. Token:",
        !!authToken,
        "UserId:",
        !!userId,
      );
      return { success: false, error: "Not authenticated" };
    }

    // Use platform from metadata (content script) or detect from tab URL
    let platform = metadata.platform || "other";
    if (platform === "other") {
      try {
        const [tab] = await chrome.tabs.query({
          active: true,
          currentWindow: true,
        });
        if (tab && tab.url) {
          platform = detectPlatform(tab.url);
        }
      } catch (e) {
        console.warn("Could not detect platform:", e);
      }
    }

    console.log("[DEBUG] Sending to API:", {
      userId,
      userEmail,
      type,
      content,
      suggestion,
      action,
      points,
      platform,
      hateType: metadata.hateType || "other",
      metadata,
    });

    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        userId,
        userEmail,
        type,
        content,
        suggestion,
        action,
        points,
        platform,
        hateType: metadata.hateType || "other",
        metadata,
      }),
    });

    console.log("[DEBUG] API response status:", response.status);

    if (response.ok) {
      const responseData = await response.json();
      console.log(
        "✅ Log envoyé au serveur pour",
        userEmail,
        "sur",
        platform,
        "Response:",
        responseData,
      );

      // Envoyer une notification si la détection est acceptée
      console.log("🔍 [DETECTION] Action reçue:", action);
      if (action === "accepted") {
        console.log(
          "✅ [DETECTION] Action = 'accepted' - Envoi de notification",
        );
        await sendNotification({
          type,
          content,
          suggestion,
          platform,
          metadata,
        });
      } else {
        console.log(
          "⏭️ [DETECTION] Action != 'accepted' ('" +
            action +
            "') - Pas de notification",
        );
      }

      return { success: true, data: responseData };
    } else {
      const errorText = await response.text();
      console.error("❌ Erreur API:", errorText);
      return { success: false, error: errorText };
    }
  } catch (e) {
    console.error("❌ Fetch error:", e);
    return { success: false, error: e.message };
  }
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  console.log("📥 Message reçu :", msg);

  if (msg.action === "logDetection") {
    console.log("[DEBUG] Background received logDetection:", msg);
    logDetection(
      msg.type,
      msg.content,
      msg.suggestion,
      msg.logAction,
      msg.points || 0,
      msg.metadata || {},
    )
      .then((result) => {
        console.log("[DEBUG] Background response:", result);
        sendResponse(result);
      })
      .catch((error) => {
        console.error("[DEBUG] Background error:", error);
        sendResponse({ success: false, error: error.message });
      });
    return true;
  }

  // AI-powered text analysis via FastAPI
  if (msg.action === "analyzeText") {
    console.log(
      "🤖 [AI] Analyzing text with FastAPI:",
      msg.text?.substring(0, 50),
    );

    (async () => {
      try {
        const response = await fetch(`${PYTHON_API_URL}/analyze/text`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: msg.text,
            mode: "Automatique",
          }),
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error("❌ [AI] API error:", response.status, errorText);
          sendResponse({ success: false, error: errorText });
          return;
        }

        const data = await response.json();
        console.log("✅ [AI] Analysis result:", data);

        // Return AI analysis results
        sendResponse({
          success: true,
          isHarmful: data.severity >= 3, // Severity 3+ is considered harmful
          category: data.category,
          severity: data.severity,
          confidence: data.confidence,
          reformulations: data.reformulations,
          explanation: data.explanation,
        });
      } catch (error) {
        console.error("❌ [AI] Fetch error:", error);
        sendResponse({ success: false, error: error.message });
      }
    })();

    return true;
  }

  // AI-powered FACT CHECK Analysis via FastAPI
  if (msg.action === "analyzeFact") {
    console.log(
      "🕵️ [FACT] Checking fact with FastAPI:",
      msg.text?.substring(0, 50),
    );

    (async () => {
      try {
        const response = await fetch(`${PYTHON_API_URL}/analyze/fact`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: msg.text,
          }),
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error("❌ [FACT] API error:", response.status, errorText);
          sendResponse({ success: false, error: errorText });
          return;
        }

        const data = await response.json();
        console.log("✅ [FACT] Analysis result:", data);

        // Return AI analysis results
        sendResponse({
          success: true,
          verdict: data.verdict,
          evidence: data.evidence,
          sources: data.sources,
        });
      } catch (error) {
        console.error("❌ [FACT] Fetch error:", error);
        sendResponse({ success: false, error: error.message });
      }
    })();

    return true;
  }
  
  // AI-powered AUDIO Analysis via FastAPI (Hume)
  if (msg.action === "analyzeAudio") {
    console.log("🎤 [AUDIO] Analyzing audio with Hume (via FastAPI)...");
    
    (async () => {
      try {
        // msg.audioData is expected to be a Base64 string
        const base64Response = await fetch(msg.audioData);
        const audioBlob = await base64Response.blob();
        
        const formData = new FormData();
        formData.append("file", audioBlob, "message.wav"); // Filename is important for extension detection

        const response = await fetch(`${PYTHON_API_URL}/analyze/audio`, {
          method: "POST",
          body: formData, // No Content-Type header, let browser set boundary
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error("❌ [AUDIO] API error:", response.status, errorText);
          sendResponse({ success: false, error: errorText });
          return;
        }

        const data = await response.json();
        console.log("✅ [AUDIO] Analysis result:", data);
        
        sendResponse({
          success: true,
          emotions: data.emotions,
          topEmotion: data.top_emotion
        });
      } catch (error) {
        console.error("❌ [AUDIO] Fetch error:", error);
        sendResponse({ success: false, error: error.message });
      }
    })();
    
    return true;
  }
  
  // AI-powered IMAGE Analysis via FastAPI
  if (msg.action === "analyzeImage") {
    console.log("🖼️ [IMAGE] Analyzing image with FastAPI:", msg.imageUrl);
    
    (async () => {
      try {
        const response = await fetch(`${PYTHON_API_URL}/analyze/image`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            image_url: msg.imageUrl,
            mode: "Automatique" // or "Taxonomie fermée" if needed
          }),
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error("❌ [IMAGE] API error:", response.status, errorText);
          sendResponse({ success: false, error: errorText });
          return;
        }

        const data = await response.json();
        console.log("✅ [IMAGE] Analysis result:", data);
        
        sendResponse({
          success: true,
          isHarmful: data.severity >= 4, // Higher threshold for images maybe?
          category: data.category,
          severity: data.severity,
          confidence: data.confidence,
          explanation: data.explanation
        });
      } catch (error) {
        console.error("❌ [IMAGE] Fetch error:", error);
        sendResponse({ success: false, error: error.message });
      }
    })();
    
    return true;
  }

  if (msg.action === "getAuthStatus") {
    getAuthInfo().then((info) => {
      sendResponse({
        isAuthenticated: !!info.authToken,
        userEmail: info.userEmail,
      });
    });
    return true;
  }

  if (msg.action === "updateNotificationPreferences") {
    chrome.storage.local
      .set({
        notificationPreferences: msg.preferences,
      })
      .then(() => {
        sendResponse({ success: true });
      });
    return true;
  }
});

// Injection dans les réseaux sociaux
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === "complete" && tab.url) {
    const url = tab.url;
    if (
      url.includes("facebook.com") ||
      url.includes("instagram.com") ||
      url.includes("messenger.com") ||
      url.includes("twitter.com") ||
      url.includes("x.com") ||
      url.includes("tiktok.com")
    ) {
      chrome.scripting
        .executeScript({
          target: { tabId, allFrames: true },
          files: ["content.script.js"],
        })
        .catch((e) => console.warn("Inject failed:", e));
    }
  }
});
