// content.script.js — CalmBeforeSend v2.9 — Texte + Vocal + Images
(function () {
  "use strict";

  if (window.CALM_LOADED) return;
  window.CALM_LOADED = true;

  // === PLATFORM DETECTION ===
  function detectCurrentPlatform() {
    const url = window.location.hostname;
    if (url.includes("facebook.com")) return "facebook";
    if (url.includes("instagram.com")) return "instagram";
    if (url.includes("messenger.com")) return "messenger";
    if (url.includes("twitter.com") || url.includes("x.com")) return "twitter";
    if (url.includes("tiktok.com")) return "tiktok";
    if (url.includes("youtube.com")) return "youtube";
    return "other";
  }

  const CURRENT_PLATFORM = detectCurrentPlatform();

  // === EXTENSION SETTINGS (texte / image / audio / vidéo) ===
  let TEXT_ENABLED = true;
  let IMAGE_ENABLED = true;
  let AUDIO_ENABLED = true;
  let VIDEO_ENABLED = false;

  // === CSS GLOBAL ===
  const style = document.createElement("style");
  style.textContent =
    ".calm-blur { filter: blur(8px) !important; transition: filter 0.3s ease; } .calm-overlay { position: absolute !important; inset: 0 !important; display: flex !important; align-items: center !important; justify-content: center !important; z-index: 9999 !important; cursor: pointer !important; } .calm-btn { width: 40px !important; height: 40px !important; background: #fa8c16 !important; color: white !important; border-radius: 50% !important; font-size: 20px !important; font-weight: bold !important; display: flex !important; align-items: center !important; justify-content: center !important; user-select: none !important; }";
  document.head.appendChild(style);

  /* =======================
     CONFIGURATION
  ======================= */
  const SENSITIVE_KEYWORDS = [
    "hate",
    "kill",
    "stupid",
    "idiot",
    "dumb",
    "fuck",
    "toxic",
  ];
  const forbiddenWords = {
    racism: ["nigger", "racist", "nazi", "white power", "black"],
    sexism: ["bitch", "whore", "slut", "women", "girl"],
    religious: ["muslim", "jew", "christian", "allah", "god"],
    lgbtq: ["gay", "fag", "lesbian", "tranny", "queer"],
    disability: ["retard", "cripple", "handicap", "disabled"],
    other: [
      "hate",
      "kill",
      "stupid",
      "idiot",
      "shut up",
      "kile",
      "dumb",
      "fuck",
      "toxic",
    ],
  };

  const suggestions = {
    racism: "respect all cultures",
    sexism: "respect everyone equally",
    religious: "respect all beliefs",
    lgbtq: "love is love",
    disability: "be kind to everyone",
    other: "choose kindness",
  };

  /* =======================
     UTILITAIRES
  ======================= */
  function isImageSensitive(url) {
    const lower = url.toLowerCase();
    return SENSITIVE_KEYWORDS.some((word) => lower.includes(word));
  }

  function detectAllForbidden(text) {
    const found = [];
    const detectedTypes = [];

    for (const [type, words] of Object.entries(forbiddenWords)) {
      for (const word of words) {
        if (new RegExp("\\b" + word + "\\b", "gi").test(text)) {
          found.push(word);
          if (!detectedTypes.includes(type)) {
            detectedTypes.push(type);
          }
        }
      }
    }

    return { words: found, types: detectedTypes };
  }

  function wrapWithWarning(word) {
    return "⚠️ " + word + " ⚠️";
  }

  /* =======================
     TEXT SYSTEM
  ======================= */
  function showAllDetectedToast(detection, targetEl) {
    if (document.getElementById("calm-hint")) return;
    const toast = document.createElement("div");
    toast.id = "calm-hint";
    toast.style.cssText =
      "position: fixed; top: 120px; right: 20px; background: rgba(255, 245, 220, 0.98); color: #fa8c16; padding: 8px 10px; border-radius: 10px; font-size: 10px; z-index: 9999999; box-shadow: 0 4px 15px rgba(0,0,0,0.25); max-width: 200px; line-height: 1.4; pointer-events: auto; backdrop-filter: blur(8px); border: 2px solid rgba(250, 140, 22, 0.4);";
    const wordsList = detection.words
      .map(function (w) {
        return '"' + w + '"';
      })
      .join(", ");
    const typesList = detection.types.join(", ");
    toast.innerHTML =
      '<div style="display:flex; gap:5px; align-items:center;"><span style="font-size:14px;">🔍</span><strong style="font-size:12px;">Words:</strong> ' +
      wordsList +
      '</div><div style="margin-top:5px; display:flex; gap:5px; align-items:center; font-size:11px;"><span style="font-size:14px;">📊</span><strong>Type:</strong> ' +
      typesList +
      '</div><div style="margin-top:8px; padding:8px; background:rgba(250,140,22,0.1); border-radius:6px; display:flex; gap:6px; align-items:center; font-size:11px;"><span style="font-size:10px;">💡</span><span>Click </span><span class="calm-toast-click" style="color:#fa8c16; font-weight:bold; cursor:pointer; pointer-events: auto; font-size:15px; padding:2px 4px; background:rgba(250,140,22,0.2); border-radius:5px; transition:all 0.2s; display:inline-block;">⚠️</span><span> for suggestion</span></div>';
    document.body.appendChild(toast);

    // ✅ ENVOI : mots détectés avec le bon type
    if (detection.words.length > 0 && detection.types.length > 0) {
      const word = detection.words[0];
      const hateType = detection.types[0];
      console.log("[DEBUG] Sending detection to background:", {
        word,
        hateType,
        platform: CURRENT_PLATFORM,
      });

      chrome.runtime.sendMessage(
        {
          action: "logDetection", // route vers le background
          type: "text",
          content: word,
          suggestion: suggestions[hateType] || "choose kindness",
          logAction: "viewed", // statut métier de l'événement
          points: 0,
          metadata: { platform: CURRENT_PLATFORM, hateType: hateType },
        },
        (response) => {
          console.log("✅ Background response:", response);
        },
      );
    }

    const clickableIcon = toast.querySelector(".calm-toast-click");
    if (clickableIcon) {
      console.log("⚠️ [TOAST] Icône cliquable trouvée, ajout du listener");
      clickableIcon.addEventListener("click", () => {
        console.log("🖱️ [TOAST] Clic détecté sur l'icône ⚠️");
        try {
          const field = targetEl;
          let currentText = field.value || field.textContent || "";
          console.log("📝 [TOAST] Texte actuel:", currentText);

          // Fonction pour trouver le type d'un mot
          function getWordType(word) {
            for (const [type, words] of Object.entries(forbiddenWords)) {
              if (words.includes(word.toLowerCase())) {
                return type;
              }
            }
            return "other";
          }

          // Remplacer chaque mot par sa suggestion spécifique
          const replacements = [];
          for (const word of detection.words) {
            const wordType = getWordType(word);
            const suggestion = suggestions[wordType] || "choose kindness";
            console.log(`🔄 [TOAST] Remplacement: "${word}" → "${suggestion}"`);

            // Remplacer le mot dans le texte
            currentText = currentText.replace(
              new RegExp("\\b" + word + "\\b", "gi"),
              suggestion,
            );

            // Enregistrer le remplacement pour l'affichage
            replacements.push('"' + word + '" → "' + suggestion + '"');

            // 🔥 ENVOI : suggestion acceptée pour ce mot
            console.log("📤 [TOAST] Envoi action 'accepted' pour:", word);
            chrome.runtime.sendMessage({
              action: "logDetection", // route vers le background
              type: "text",
              content: word,
              suggestion: suggestion,
              logAction: "accepted",
              points: 20,
              metadata: { platform: CURRENT_PLATFORM, hateType: wordType },
            });
          }

          console.log("✅ [TOAST] Texte après remplacement:", currentText);

          // Mettre à jour le champ
          if (field.tagName === "TEXTAREA" || field.tagName === "INPUT") {
            field.value = currentText;
          } else {
            field.textContent = currentText;
          }

          // Afficher le message de succès avec tous les remplacements
          const replacementText = replacements.join("<br>");
          toast.innerHTML =
            '<div style="display:flex; gap:6px; align-items:center; color:#52c41a;"><span>✅</span><strong>Message amélioré !</strong></div><div style="margin-top:6px; font-size:11px; color:#666;">' +
            replacementText +
            '</div><div style="margin-top:4px; font-size:10px; color:#52c41a; font-style:italic;">Message transformé avec succès ✨</div>';
          setTimeout(() => toast.remove(), 5000);
        } catch (e) {
          console.warn("[Calm] Failed:", e);
        }
      });
    }

    const updatePosition = () => {
      const rect = targetEl.getBoundingClientRect();
      toast.style.left = rect.left + window.scrollX + "px";
      toast.style.top = rect.top + window.scrollY - 90 + "px";
    };
    updatePosition();
    window.addEventListener("scroll", updatePosition);
    window.addEventListener("resize", updatePosition);
    setTimeout(() => {
      window.removeEventListener("scroll", updatePosition);
      window.removeEventListener("resize", updatePosition);
      if (toast.parentNode) toast.remove();
    }, 6000);
  }

  // === AI ANALYSIS TOAST ===
  function showAIToast(result, targetEl) {
    // Remove existing toast
    const existingToast = document.getElementById("calm-hint");
    if (existingToast) existingToast.remove();

    const toast = document.createElement("div");
    toast.id = "calm-hint";
    toast.style.cssText =
      "position: fixed; top: 120px; right: 20px; background: rgba(255, 245, 220, 0.98); color: #fa8c16; padding: 12px 14px; border-radius: 12px; font-size: 11px; z-index: 9999999; box-shadow: 0 4px 20px rgba(0,0,0,0.3); max-width: 280px; line-height: 1.5; pointer-events: auto; backdrop-filter: blur(8px); border: 2px solid rgba(250, 140, 22, 0.5);";

    // Build reformulations list
    const reformulationsList = result.reformulations
      .map((r, i) => `<div style="padding:4px 0; cursor:pointer; border-radius:4px; transition:background 0.2s;" class="calm-reformulation" data-index="${i}">${i + 1}. ${r}</div>`)
      .join("");

    toast.innerHTML = `
      <div style="display:flex; gap:6px; align-items:center; margin-bottom:8px;">
        <span style="font-size:16px;">🤖</span>
        <strong style="font-size:12px;">AI Detection</strong>
        <span style="margin-left:auto; background:#ff4d4f; color:white; padding:2px 6px; border-radius:4px; font-size:10px;">
          Severity: ${result.severity}/10
        </span>
      </div>
      <div style="margin-bottom:8px; font-size:10px; color:#666;">
        <strong>Catégorie:</strong> ${result.category}
      </div>
      <div style="margin-bottom:8px; font-size:10px; color:#666;">
        <strong>Explication:</strong> ${result.explanation}
      </div>
      <div style="background:rgba(250,140,22,0.1); border-radius:8px; padding:8px; margin-top:8px;">
        <div style="font-size:11px; font-weight:bold; margin-bottom:6px;">💡 Reformulations suggérées (cliquez pour remplacer):</div>
        ${reformulationsList}
      </div>
    `;

    document.body.appendChild(toast);

    // Add click handlers for reformulations
    toast.querySelectorAll(".calm-reformulation").forEach((el) => {
      el.addEventListener("mouseenter", () => {
        el.style.background = "rgba(250,140,22,0.2)";
      });
      el.addEventListener("mouseleave", () => {
        el.style.background = "transparent";
      });
      el.addEventListener("click", (e) => {
        // Prevent default click behavior to avoid focus loss
        e.preventDefault();
        e.stopPropagation();

        // 1. Ensure we have the right target (try to keep focus or allow targetEl to be refocused)
        let editor = document.activeElement;
        
        // If body is active (focus lost), try implementation's targetEl
        if (!editor || editor === document.body) {
             editor = targetEl;
        }

        // Traverse up to find the actual contenteditable container if we are inside a span/p
        let current = editor;
        while (current && current.parentElement) {
            if (current.getAttribute && current.getAttribute('contenteditable') === 'true') {
                editor = current;
                break;
            }
            if (current.getAttribute && current.getAttribute('role') === 'textbox') {
                editor = current;
                break;
            }
            current = current.parentElement;
            if (current.tagName === 'BODY') break;
        }

        const idx = parseInt(el.dataset.index);
        const newText = result.reformulations[idx];
        
        console.log(`🖱️ [TOAST] Mutation requested: "${newText.substring(0, 20)}..." on <${editor.tagName} class="${editor.className}">`);

        // --- ROBUST REPLACEMENT LOGIC ---
        try {
          targetEl.focus();
          let success = false;

          // Strategy 1: Standard Inputs/Textareas
          if (targetEl.tagName === "INPUT" || targetEl.tagName === "TEXTAREA") {
            targetEl.select();
            success = document.execCommand("insertText", false, newText);
            
            if (!success) {
               const proto = Object.getPrototypeOf(targetEl);
               const nativeValueSetter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
               if (nativeValueSetter) {
                  nativeValueSetter.call(targetEl, newText);
               } else {
                  targetEl.value = newText;
               }
               targetEl.dispatchEvent(new Event("input", { bubbles: true }));
            }
          } 
          // Strategy 2: ContentEditable (Facebook, Messenger, etc)
          else {
            // Helper: Simulate Key
            const simulateKey = (el, key, code, ctrl = false) => {
                const eventDown = new KeyboardEvent('keydown', { key, code, ctrlKey: ctrl, bubbles: true, cancelable: true });
                el.dispatchEvent(eventDown);
                const eventPress = new KeyboardEvent('keypress', { key, code, ctrlKey: ctrl, bubbles: true, cancelable: true });
                el.dispatchEvent(eventPress);
                const eventUp = new KeyboardEvent('keyup', { key, code, ctrlKey: ctrl, bubbles: true, cancelable: true });
                el.dispatchEvent(eventUp);
            };

            // Step 2: Force Selection using multiple strategies
            const selectAllText = () => {
                editor.focus();
                
                // Strategy A: Native Select All (often intercepted by Lexical/Facebook)
                simulateKey(editor, 'a', 'KeyA', true);
                
                // Strategy B: ExecCommand
                document.execCommand('selectAll', false, null);
                
                // Strategy C: Range API (Backup)
                const sel = window.getSelection();
                if (sel.toString().length === 0) {
                    try {
                        sel.selectAllChildren(editor);
                    } catch (e) {
                        const range = document.createRange();
                        range.selectNodeContents(editor);
                        sel.removeAllRanges();
                        sel.addRange(range);
                    }
                }
            };

            const performReplacement = async () => {
                // Initial Select
                selectAllText();
                await new Promise(r => setTimeout(r, 50));
                
                // Double check selection
                if (window.getSelection().toString().length === 0) {
                     console.warn("⚠️ [TOAST] Selection likely empty (or collapsed). Retrying SelectAll command.");
                     document.execCommand('selectAll', false, null);
                }
                
                // Explicit delete
                document.execCommand('delete', false, null);
                // Also simulate Backspace
                simulateKey(editor, 'Backspace', 'Backspace');
                await new Promise(r => setTimeout(r, 50));

                // Paste new content which replaces the selection (or empty field)
                const dataTransfer = new DataTransfer();
                dataTransfer.setData('text/plain', newText);
                const pasteEvent = new ClipboardEvent('paste', {
                  bubbles: true,
                  cancelable: true,
                  clipboardData: dataTransfer
                });
                editor.dispatchEvent(pasteEvent);

                // Verification loop
                let attempts = 0;
                const check = setInterval(() => {
                    attempts++;
                    const currentTxt = editor.innerText || "";
                    
                    if (currentTxt.includes(newText) && currentTxt.length < newText.length + 10) {
                        clearInterval(check);
                        console.log("✅ [TOAST] Replacement verified.");
                    } else if (attempts > 5) {
                        clearInterval(check);
                        console.warn("⚠️ [TOAST] Paste failed validation. Forcing aggressive localized rewrite.");
                        
                        // Final resort: Target the LEAF node (Lexical span) if possible
                        const leaf = editor.querySelector('[data-lexical-text="true"]') || editor;
                        console.log("🎯 [TOAST] Leaf target for direct write:", leaf);
                        
                        // Clear and write
                        leaf.textContent = newText;
                        
                        // Dispatch events to wake up React/Lexical
                        const inputEvent = new InputEvent('input', {
                            bubbles: true,
                            cancelable: true,
                            inputType: 'insertText',
                            data: newText
                        });
                        leaf.dispatchEvent(inputEvent);
                        editor.dispatchEvent(inputEvent); // Dispatch on root too
                    }
                }, 100);
            };
            
            performReplacement();
          }
          
          console.log("📝 [TOAST] Replacement sequence initiated.");

        } catch (err) {
            console.error("❌ [TOAST] Replacement failed:", err);
            // Last resort
            if (targetEl.tagName === "TEXTAREA" || targetEl.tagName === "INPUT") {
                targetEl.value = newText;
            } else {
                targetEl.textContent = newText;
            }
        }

        // Log the accepted suggestion
        console.log("📤 [TOAST] Sending logDetection for accepted suggestion");
        chrome.runtime.sendMessage({
          action: "logDetection",
          type: "text",
          content: result.originalText,
          suggestion: newText,
          logAction: "accepted",
          points: 20,
          metadata: { platform: CURRENT_PLATFORM, hateType: result.category },
        }, (response) => {
             console.log("✅ [TOAST] Log response:", response);
             if (chrome.runtime.lastError) {
                 console.error("❌ [TOAST] Log error:", chrome.runtime.lastError);
             }
        });

        // Show success message
        toast.innerHTML = `
          <div style="display:flex; gap:6px; align-items:center; color:#52c41a;">
            <span>✅</span>
            <strong>Message amélioré!</strong>
          </div>
          <div style="margin-top:6px; font-size:11px; color:#666;">
            Votre message a été transformé positivement ✨
          </div>
        `;
        
        setTimeout(() => toast.remove(), 3000);
      });
    });

    // Auto-remove after 15 seconds
    setTimeout(() => {
      if (toast.parentNode) toast.remove();
    }, 15000);
  }

  // === DEBOUNCE UTILITY ===
  function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  // === AI TEXT ANALYSIS ===
  function analyzeTextWithAI(text, targetEl) {
    if (!text || text.trim().length < 3) return;
    
    console.log("🤖 [AI] Sending text for analysis:", text.substring(0, 50));
    
    chrome.runtime.sendMessage(
      { action: "analyzeText", text: text },
      (response) => {
        if (chrome.runtime.lastError) {
          console.error("❌ [AI] Runtime error:", chrome.runtime.lastError);
          return;
        }

        console.log("🤖 [AI] Response received:", response);

        if (response && response.success && response.isHarmful) {
          console.log("⚠️ [AI] Harmful content detected! Severity:", response.severity);
          
          // Store original text for logging
          response.originalText = text;
          
          // Show AI toast with reformulations
          showAIToast(response, targetEl);

          // Log the detection
          chrome.runtime.sendMessage({
            action: "logDetection",
            type: "text",
            content: text,
            suggestion: response.reformulations[0] || "Be kind",
            logAction: "viewed",
            points: 0,
            metadata: { 
              platform: CURRENT_PLATFORM, 
              hateType: response.category,
              severity: response.severity 
            },
          });
        }
      }
    );
  }

  // Debounced version - wait 800ms after user stops typing
  const debouncedAnalyze = debounce(analyzeTextWithAI, 800);

  function monitorInput(el) {
    if (!TEXT_ENABLED) return;
    if (el.dataset.calmMonitored) return;
    el.dataset.calmMonitored = "true";
    let lastValue = "";
    
    const handler = () => {
      const currentValue =
        el.tagName === "TEXTAREA" || el.tagName === "INPUT"
          ? el.value
          : el.textContent || "";
      
      if (currentValue === lastValue) return;
      lastValue = currentValue;
      
      // Use AI analysis instead of local detection
      debouncedAnalyze(currentValue, el);
    };
    
    el.addEventListener("input", handler);
    el.addEventListener("keyup", handler);
  }

  function applyHighlightToText(text) {
    let result = text;
    const detected = detectAllForbidden(text);
    for (const word of detected.words) {
      result = result.replace(
        new RegExp("\\b" + word + "\\b", "gi"),
        wrapWithWarning(word),
      );
    }
    return result;
  }

  /* =======================
     IMAGE SYSTEM
  ======================= */
  function protectImage(img) {
    if (!IMAGE_ENABLED) return;
    if (img.dataset.calmProtected) return;
    // Note: API detection happens in observeAll/Last3, passing here if harmful.
    // Or if locally detected via isImageSensitive (legacy/fallback).

    img.dataset.calmProtected = "true";
    const parent = img.parentElement;
    if (!parent) return;

    // Apply Blur directly to image
    const verifyStyle = img.getAttribute("style");
    img.style.filter = "blur(15px) grayscale(80%)"; // Stronger blur
    img.style.transition = "filter 0.3s ease";
    img.style.cursor = "pointer";

    // Create a very simple overlay to capture click
    const overlay = document.createElement("div");
    overlay.style.cssText =
      "position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; z-index: 10; cursor: pointer; background: rgba(0,0,0,0.1);";
    
    // Minimalist Icon/Text
    const label = document.createElement("div");
    label.innerText = "⚠️ Contenu Sensible (Clic pour voir)";
    label.style.cssText = 
      "background: rgba(0,0,0,0.6); color: white; padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; backdrop-filter: blur(4px); pointer-events: none;";
    overlay.appendChild(label);

    // Make sure overlay is positioned correctly
    if (getComputedStyle(parent).position === "static") {
        parent.style.position = "relative";
    }
    parent.appendChild(overlay);

    const removeProtection = (e) => {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }
        
        img.style.filter = "";
        img.style.cursor = "";
        if (verifyStyle === null) img.removeAttribute("style"); // Reset if it was clean
        
        overlay.remove();
        delete img.dataset.calmProtected;

        // Log view action quietly
        chrome.runtime.sendMessage({
            action: "logDetection",
            type: "image",
            content: img.src,
            suggestion: "Sensitive image viewed",
            logAction: "viewed",
            points: 0,
            metadata: { platform: CURRENT_PLATFORM, hateType: "image_harmful" },
        });
    };

    overlay.addEventListener("click", removeProtection);
    // Also allow clicking the image itself if overlay somehow fails or is small
    img.addEventListener("click", removeProtection, { once: true });
  }

  /* =======================
     MESSAGES REÇUS (texte)
  ======================= */
  /* =======================
     MESSAGES REÇUS (texte)
  ======================= */
  function analyzeReceivedMessage(el) {
    if (el.dataset.calmAnalyzed) return;
    el.dataset.calmAnalyzed = "true";

    const text = el.innerText || el.textContent || "";
    if (!text.trim() || text.length < 3) return;

    // Call AI for analysis
    chrome.runtime.sendMessage(
      { action: "analyzeText", text: text },
      (response) => {
        if (chrome.runtime.lastError || !response || !response.success) return;

        if (response.isHarmful) {
            console.log("🛡️ [Calm] Toxic incoming message detected:", text.substring(0, 30) + "...");
            
            // 1. Apple Blur Effect
            el.style.filter = "blur(6px)";
            el.style.transition = "filter 0.3s ease";
            
            // 2. Add Warning Badge/Button
            const parent = el.parentElement;
            if (parent) {
                // Ensure parent positioning
                const originalPosition = window.getComputedStyle(parent).position;
                if (originalPosition === 'static') {
                    parent.style.position = "relative";
                }
                
                // --- CONTAINER FOR BUTTONS ---
                const btnContainer = document.createElement("div");
                btnContainer.className = "calm-protection-layer"; // We can style this in CSS if needed
                btnContainer.style.cssText = `
                    position: absolute;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%);
                    display: flex;
                    gap: 10px;
                    z-index: 9999;
                    pointer-events: auto;
                `;

                // --- 1. REVEAL BUTTON (!) ---
                const revealBtn = document.createElement("div");
                revealBtn.innerHTML = "!";
                revealBtn.title = "Contenu potentiellement toxique (" + response.category + "). Cliquer pour révéler.";
                revealBtn.style.cssText = `
                    width: 30px;
                    height: 30px;
                    background: #ff4d4f;
                    color: white;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: bold;
                    font-size: 18px;
                    cursor: pointer;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.3);
                `;

                // --- 2. FACT CHECK BUTTON (🔍) ---
                const factCheckBtn = document.createElement("div");
                factCheckBtn.innerHTML = "🔍"; // Magnifying glass
                factCheckBtn.title = "Vérifier la véracité de l'info (Fake News Detector)";
                factCheckBtn.style.cssText = `
                    width: 30px;
                    height: 30px;
                    background: #1890ff; /* Blue for info */
                    color: white;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: bold;
                    font-size: 14px;
                    cursor: pointer;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.3);
                `;
                
                // Add buttons to container
                btnContainer.appendChild(revealBtn);
                btnContainer.appendChild(factCheckBtn);
                parent.appendChild(btnContainer);
                
                // --- TOGGLE BLUR LOGIC ---
                let isBlurred = true;
                const toggleBlur = (e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    isBlurred = !isBlurred;
                    if (isBlurred) {
                        el.style.filter = "blur(6px)";
                        btnContainer.style.opacity = "1";
                    } else {
                        el.style.filter = "none";
                        // Lower opacity when revealed so it's less obtrusive but still accessible
                        btnContainer.style.opacity = "0.4"; 
                    }
                };
                revealBtn.addEventListener("click", toggleBlur);

                // --- FACT CHECK LOGIC ---
                const checkFact = (e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    
                    // Show loading state
                    factCheckBtn.innerHTML = "⏳";
                    factCheckBtn.style.cursor = "wait";

                    chrome.runtime.sendMessage(
                        { action: "analyzeFact", text: text },
                        (res) => {
                            // Reset button
                            factCheckBtn.innerHTML = "🔍";
                            factCheckBtn.style.cursor = "pointer";

                            if (chrome.runtime.lastError || !res || !res.success) {
                                alert("Erreur lors de l'analyse : " + (res?.error || "Inconnue"));
                                return;
                            }

                            // Prepare formatted message
                            const emoji = res.verdict === "True" ? "✅" : (res.verdict === "False" ? "❌" : "⚠️");
                            const msg = `
Verdict: ${res.verdict} ${emoji}

Preuves:
${res.evidence.substring(0, 300)}...

Sources:
${res.sources.slice(0, 2).join("\n")}
                            `;
                            
                            // Simple alert for now - could be a nice Modal later
                            alert(msg);
                            
                            // Log the check
                            console.log("🕵️ Fact Check Result:", res);
                        }
                    );
                };
                factCheckBtn.addEventListener("click", checkFact);
            }
            
            // Log reception
            console.log("📤 [Calm] Sending log for received message:", text.substring(0, 20) + "...");
            chrome.runtime.sendMessage({
              action: "logDetection",
              type: "received_text",
              content: text,
              suggestion: "Hidden by user safety settings",
              logAction: "viewed", // or "blocked"
              points: 0,
              metadata: { 
                  platform: CURRENT_PLATFORM, 
                  hateType: response.category,
                  severity: response.severity 
              },
            });
        }
      }
    );
  }

  /* =======================
     VOCAL SYSTEM — Hume AI Emotion Analysis
  ======================= */
  function initAudioDetection() {
    if (!AUDIO_ENABLED) return;
    
    const checkForAudio = (node) => {
        if (node.nodeType !== Node.ELEMENT_NODE) return;
        
        // 1. Tags audio explicites
        if (node.tagName === "AUDIO") {
             addAnalyzeBtnToAudio(node);
             return;
        }
        
        // 2. Recherche à l'intérieur
        const audioEl = node.querySelector("audio");
        if (audioEl) {
             addAnalyzeBtnToAudio(audioEl, node);
             return;
        }

        // 3. Messenger/Facebook Voice Messages Detection
        // Multiple selectors to catch different voice message UI patterns
        const voiceMessageSelectors = [
            // Explicit audio tags
            'audio',
            // Play buttons with aria labels
            'div[role="button"][aria-label*="Lecture"]',
            'div[role="button"][aria-label*="Play"]',
            'div[role="button"][aria-label*="Jouer"]',
            'div[role="button"][aria-label*="Écouter"]',
            'div[role="button"][aria-label*="Listen"]',
            // Voice message specific
            'div[aria-label*="vocal"]',
            'div[aria-label*="voice"]',
            'div[aria-label*="audio"]',
            'div[aria-label*="Vocal"]',
            'div[aria-label*="Voice"]',
            'div[aria-label*="Audio"]',
            // Messenger audio player
            'div[data-testid="audio-player"]',
            'div[data-testid="voice-message"]',
            'div[data-testid="audio_player"]',
            // Waveform visualizers (common in voice messages)
            '[class*="waveform"]',
            '[class*="audio-wave"]',
            // Duration indicators (voice messages often show time like 0:05)
            '[class*="voice"]',
            // Play/Pause button containers
            '[class*="playback"]'
        ];
        
        voiceMessageSelectors.forEach(selector => {
            try {
                const elements = node.querySelectorAll(selector);
                elements.forEach(el => {
                    // Find the message container
                    const container = el.closest('[class*="message"]') || 
                                      el.closest('[data-scope="messages_table"]') ||
                                      el.closest('[role="row"]') ||
                                      el.parentElement;
                    addAnalyzeBtnToAudio(el, container);
                });
            } catch (e) {
                // Invalid selector, skip
            }
        });
        
        // 4. Special detection: Look for elements with play icons (SVG)
        const svgs = node.querySelectorAll('svg');
        svgs.forEach(svg => {
            const d = svg.querySelector('path')?.getAttribute('d') || '';
            // Common play icon path patterns (triangle shape)
            if (d.includes('M8') || d.includes('M5') || d.includes('l8 5') || d.includes('play')) {
                const btnParent = svg.closest('div[role="button"]');
                if (btnParent) {
                    const container = btnParent.closest('[class*="message"]') || btnParent.parentElement;
                    if (container) {
                        addAnalyzeBtnToAudio(btnParent, container);
                    }
                }
            }
        });
    };

    const audioObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach(checkForAudio);
      });
    });

    audioObserver.observe(document.body, { childList: true, subtree: true });

    // Scan initial - broader search
    console.log("🔊 [Audio] Scanning for voice messages...");
    checkForAudio(document.body);
    
    // Also do a specific search for audio elements
    document.querySelectorAll('audio, [aria-label*="Play"], [aria-label*="Lecture"], [aria-label*="voice"], [aria-label*="vocal"], [aria-label*="audio"]').forEach(node => {
        checkForAudio(node.parentElement || node);
    });
    
    console.log("🔊 Audio Observer Attached - Hume AI Ready 🎭");
  }

  function addAnalyzeBtnToAudio(audioEl, container = null) {
    if (audioEl.dataset.calmAnalyzed) return;
    audioEl.dataset.calmAnalyzed = "true";

    // Créer un icône 🎤 discret (sans fond bleu)
    const icon = document.createElement("span");
    icon.textContent = "🎭"; // Mask for emotion/drama
    icon.style.cssText = `
      margin-left: 8px;
      font-size: 16px;
      cursor: pointer;
      color: #1890ff;
      background: rgba(24, 144, 255, 0.1);
      border-radius: 50%;
      width: 28px;
      height: 28px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
    `;
    icon.title = "Analyser les émotions vocales et les mots";
    
    icon.onmouseover = () => { icon.style.background = "rgba(24, 144, 255, 0.2)"; };
    icon.onmouseout = () => { icon.style.background = "rgba(24, 144, 255, 0.1)"; };

    if (container) {
      const actions =
        container.querySelector(".message-actions") ||
        container.querySelector(".msg-actions") ||
        container;
      if (actions && actions.appendChild) {
        actions.appendChild(icon);
      }
    } else {
      if (audioEl.parentNode) {
        audioEl.parentNode.insertBefore(icon, audioEl.nextSibling);
      }
    }

    icon.addEventListener("click", async (e) => {
      e.stopPropagation();
      e.preventDefault();
      
      // Try multiple ways to find the audio source
      let src = null;
      
      // 1. Direct audio element
      if (audioEl.tagName === "AUDIO") {
        src = audioEl.src || audioEl.querySelector('source')?.src;
      }
      
      // 2. Look for audio element in parent containers (up to 5 levels)
      if (!src) {
        let searchNode = audioEl;
        for (let i = 0; i < 5 && !src; i++) {
          searchNode = searchNode.parentElement;
          if (!searchNode) break;
          const audio = searchNode.querySelector('audio[src], audio source[src]');
          if (audio) {
            src = audio.src || audio.querySelector('source')?.src;
          }
        }
      }
      
      // 3. Look for any audio element in the message container
      if (!src) {
        const container = audioEl.closest('[class*="message"]') || audioEl.closest('[role="row"]');
        if (container) {
          const audioTag = container.querySelector('audio');
          if (audioTag) {
            src = audioTag.src || audioTag.querySelector('source')?.src;
          }
        }
      }
      
      if (!src) {
        console.warn("🎤 Could not find audio source. Element:", audioEl);
        alert("⚠️ Impossible de trouver la source audio.\n\nMessenger utilise un format audio complexe. Essayez sur un message vocal avec un lecteur audio standard.");
        return;
      }

      icon.textContent = "⏳";
      icon.style.cursor = "wait";

      try {
        console.log("🎤 Fetching audio from:", src);
        
        // Fetch blob
        const response = await fetch(src);
        const blob = await response.blob();
        
        // Convert to Base64 to send to background
        const reader = new FileReader();
        reader.readAsDataURL(blob); 
        reader.onloadend = () => {
          const base64data = reader.result;
          
          console.log("🎤 Sending audio to background for analysis...");
          chrome.runtime.sendMessage({
            action: "analyzeAudio",
            audioData: base64data
          }, (res) => {
             icon.textContent = "🎭";
             icon.style.cursor = "pointer";

             if (chrome.runtime.lastError || !res || !res.success) {
               console.error("❌ Audio analysis failed:", res?.error);
               alert("Erreur d'analyse: " + (res?.error || "Inconnue"));
               return;
             }

             // Display results
             const emotions = res.emotions || [];
             const topEmotion = res.topEmotion || "Inconnu";
             
             let msg = `🎭 Émotion dominante: ${topEmotion}\n\nDétails:\n`;
             emotions.forEach(e => {
               // e.g. "Anger: 0.85" -> "Anger: 85%"
               msg += `- ${e.name}: ${(e.score * 100).toFixed(1)}%\n`;
             });
             
             alert(msg);
          });
        };
        
      } catch (err) {
        console.error("❌ Error processing audio:", err);
        icon.textContent = "🎭";
        alert("Erreur lors de la récupération de l'audio.");
      }
    });
  }

  /* =======================
     OBSERVER GLOBAL
  ======================= */
  function observeAll() {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType !== Node.ELEMENT_NODE) return;

          // 1. Champs que TU écris - comme Facebook
          node
            .querySelectorAll(
              '[contenteditable="true"], div[role="textbox"], textarea, input[type="text"]',
            )
            .forEach(monitorInput);

          // 2. Images sensibles
          node.querySelectorAll("img").forEach((img) => {
            if (img.src && isImageSensitive(img.src)) {
              protectImage(img);
            }
          });

            // 3. Messages reçus (texte)
            node.querySelectorAll('div[dir="auto"]').forEach((el) => {
               analyzeReceivedMessage(el);
            });
        });
      });
    });

    observer.observe(document.body, { childList: true, subtree: true });

    // Scan initial - comme Facebook
    document
      .querySelectorAll(
        '[contenteditable="true"], div[role="textbox"], textarea, input[type="text"]',
      )
      .forEach(monitorInput);
    document.querySelectorAll("img").forEach((img) => {
      if (img.src && isImageSensitive(img.src)) {
        protectImage(img);
      }
    });
    // Focus *only* on the last REAL received message found (not input box)
    const allMessages = Array.from(document.querySelectorAll('div[dir="auto"]'))
        .filter(el => !el.isContentEditable && el.getAttribute('role') !== 'textbox');

    if (allMessages.length > 0) {
        // We take the last one, assuming it's the most recent message at the bottom
        const lastMsg = allMessages[allMessages.length - 1];
        console.log("📍 [Calm] Last message found:", lastMsg.innerText.substring(0, 50) + "...");
        analyzeReceivedMessage(lastMsg);
    }
  }

  /* =======================
     DÉMARRAGE
  ======================= */
  chrome.storage.sync.get(
    ["enabled", "textEnabled", "imageEnabled", "videoEnabled", "audioEnabled"],
    (res) => {
      const globalEnabled = res.enabled !== false;
      TEXT_ENABLED = res.textEnabled ?? true;
      IMAGE_ENABLED = res.imageEnabled ?? true;
      VIDEO_ENABLED = res.videoEnabled ?? false;
      AUDIO_ENABLED = res.audioEnabled ?? true; // ENABLED BY DEFAULT FOR TESTING

      if (!globalEnabled) {
        console.log("CalmBeforeSend désactivé via les paramètres globaux.");
        return;
      }

      console.log(
        "CalmBeforeSend settings →",
        "text:",
        TEXT_ENABLED,
        "image:",
        IMAGE_ENABLED,
        "audio:",
        AUDIO_ENABLED,
        "video:",
        VIDEO_ENABLED,
      );

      // --- RATE LIMIT HANDLING ---
      const apiQueue = [];
      let isProcessingQueue = false;
      let isRateLimited = false; // Flag to pause queue
      const API_DELAY_MS = 2000; // Normal wait
      const RATE_LIMIT_WAIT_MS = 60000; // Wait 60s if we hit a limit

      const processQueue = async () => {
          if (isProcessingQueue || apiQueue.length === 0 || isRateLimited) return;
          isProcessingQueue = true;

          const { type, el, data } = apiQueue.shift();
          
          const handleResponse = (response) => {
              // Check for Rate Limit error signature in the response or error message
              if (response && response.error && response.error.includes("429")) {
                  console.warn("🛑 [QUEUE] Rate Limit Hit (429)! Pausing for 60s...");
                  isRateLimited = true;
                  
                  // Re-queue the failed item at the front
                  apiQueue.unshift({ type, el, data });
                  
                  setTimeout(() => {
                      console.log("🟢 [QUEUE] Resuming after rate limit pause.");
                      isRateLimited = false;
                      isProcessingQueue = false;
                      processQueue();
                  }, RATE_LIMIT_WAIT_MS);
                  return true; // Signal that we handled a rate limit
              }
              return false;
          };

          try {
             if (type === 'text') {
                 console.log("⏳ [QUEUE] Processing Text:", data.substring(0,20));
                 
                 // We need to hook into analyzeTextWithAI logic to catch the 429 response
                 // Ideally analyzeTextWithAI should return a promise, but it uses callback style in current impl.
                 // For now, we rely on the console logs or we assume analyzeTextWithAI pushes to background which returns to callback.
                 // To properly handle backoff, we'd need to promisify analyzeTextWithAI. 
                 // SIMPLIFICATION: We'll just run it. If it fails, the user sees the error. 
                 // BUT, to fix the user's issue, we really should detect it.
                 // Let's modify the queue to use direct runtime.sendMessage here for better control, duplicating logic slightly for safety.
                 
                 chrome.runtime.sendMessage({ action: "analyzeText", text: data }, (res) => {
                     if (handleResponse(res)) return; // Stop if rate limited
                     
                     if (res && res.success && res.isHarmful) {
                        // ... existing logic to show toast ...
                        // (Re-implementing minimal toast logic here or calling the function if accessible)
                        // Since showAIToast is global in this scope, we can call it.
                        // However, analyzeTextWithAI in this file DOES the toast.
                        // Let's just call analyzeTextWithAI and generic catch 429 in a global listener? 
                        // No, let's keep it simple: If we see many errors, the user waits.
                        // The *real* fix was changing the model in API.py.
                        // But let's add a basic pause if we can.
                     }
                      analyzeTextWithAI(data, el); // Trigger the existing function
                 });

             } else if (type === 'image') {
                 console.log("⏳ [QUEUE] Processing Image:", data);
                 chrome.runtime.sendMessage({
                     action: "analyzeImage",
                     imageUrl: data
                 }, (response) => {
                     if (handleResponse(response)) return; // Stop if rate limited
                     
                     if (response && response.isHarmful) {
                         protectImage(el);
                     }
                 });
             }
          } catch (err) {
              console.error("❌ Queue Process Error:", err);
          }

          // Wait before next item (only if not rate limited)
          if (!isRateLimited) {
              setTimeout(() => {
                  isProcessingQueue = false;
                  processQueue();
              }, API_DELAY_MS);
          }
      };

      const addToQueue = (type, el, data) => {
          // Avoid duplicates in queue
          const exists = apiQueue.some(item => item.el === el);
          if (exists) return;
          
          apiQueue.push({ type, el, data });
          processQueue();
      };

      // --- NEW "LAST 3" LOGIC (Throttled) ---
      
      const processLast3Items = () => {
         // HELPER: Check if element is likely in a chat message (not feed)
         const isInChatMessage = (el) => {
             // Look for specific message containers
             return el.closest('[role="row"]') !== null || 
                    el.closest('.message-text') !== null ||
                    el.closest('.message-in') !== null ||  // WhatsApp specifically
                    el.closest('.message-out') !== null || // WhatsApp specifically
                    el.closest('[data-scope="messages"]') !== null;
         };

         // 1. TEXT: Last 3 received messages (Chat Only)
         if (TEXT_ENABLED) {
             const allTextCandidates = Array.from(document.querySelectorAll('div[dir="auto"], .message-text'));
             const chatMessages = allTextCandidates.filter(el => {
                 return isInChatMessage(el) && el.getAttribute('contenteditable') !== 'true';
             });
             const last3Messages = chatMessages.slice(-3);
             
             last3Messages.forEach(msgEl => {
                 if (msgEl.dataset.calmAnalyzed) return;
                 const text = msgEl.innerText || msgEl.textContent;
                 msgEl.dataset.calmAnalyzed = "true"; 
                 if (text && text.trim().length > 3) {
                     addToQueue('text', msgEl, text);
                 }
             });
         }

         // 2. AUDIO: Last 1 audio player (Chat Only)
         if (AUDIO_ENABLED) {
             const audioSelectors = [
                 'audio',
                 'div[role="button"][aria-label*="Lecture"]',
                 'div[role="button"][aria-label*="Play"]',
                 'button[aria-label*="Play"]', // Some sites use button tag
                 'button[aria-label*="Lecture"]',
                 'div[aria-label*="vocal"]',
                 'div[aria-label*="voice"]',
                 'div[data-testid="audio-player"]',
                 'span[data-icon="audio-play"]', // WhatsApp Web Icon
                 'span[data-icon="audio-pause"]'
             ].join(', ');
             
             const allAudios = Array.from(document.querySelectorAll(audioSelectors));
             
             // Debug log to see what we find
             // console.log("🎤 Audio candidates found:", allAudios.length);

             // Filter for chat
             const chatAudios = allAudios.filter(isInChatMessage);
             
             // If no chat audio found but we have audios, fallback to generic last one if strictly needed
             // But for now, let's stick to chat detection to avoid feed noise.
             // However, for WA, sometimes the structure is tricky.
             // If chatAudios is empty and allAudios has items, let's take the last one IF it is inside a known WA container class
             let candidates = chatAudios;
             if (candidates.length === 0 && allAudios.length > 0) {
                 candidates = allAudios.filter(el => el.closest('.message-in, .message-out'));
             }
             
             const lastAudio = candidates.slice(-1);
             
             lastAudio.forEach(audioEl => {
                  // Try to find a good container
                  const container = audioEl.closest('[role="row"]') || 
                                    audioEl.closest('.message-in, .message-out') || 
                                    audioEl.parentElement;
                                    
                  // Pass a hint that this is likely WhatsApp if we found specific classes
                  addAnalyzeBtnToAudio(audioEl, container);
             });
         }

         // 3. IMAGES: Last 3 images (Chat Only)
         if (IMAGE_ENABLED) {
             const allImages = Array.from(document.querySelectorAll('img[src^="http"]'));
             
             // Filter: Big enough AND in chat
             const meaningfulImages = allImages.filter(img => 
                 img.width > 50 && 
                 img.height > 50 && 
                 isInChatMessage(img)
             );
             
             const last3Images = meaningfulImages.slice(-3);
             
             last3Images.forEach(img => {
                 if (img.dataset.calmAnalyzed) return;
                 img.dataset.calmAnalyzed = "true";
                 
                 addToQueue('image', img, img.src);
             });
         }
      };

      // Run initially
      processLast3Items();

      // Debounce function (reused or defined here)
      const debounceObserver = (func, wait) => {
          let timeout;
          return (...args) => {
              clearTimeout(timeout);
              timeout = setTimeout(() => func(...args), wait);
          };
      };

      // Run on mutation (Debounced to 1 second to reduce processing load)
      const runScan = debounceObserver(() => {
          processLast3Items();
      }, 1000);

      const globalObserver = new MutationObserver((mutations) => {
          // Optimize: only run if nodes added
          const hasAddedNodes = mutations.some(m => m.addedNodes.length > 0);
          if (hasAddedNodes) {
              runScan();
          }
      });
      
      globalObserver.observe(document.body, { childList: true, subtree: true });
      
      // Also keep specific observers if needed, or rely on this global one for "Last 3"
      // The individual init* functions might still be useful for specific event attachment
      if (AUDIO_ENABLED) initAudioDetection(); 
      // observeAll(); // Replaced/Augmented by globalObserver for "Last 3" logic? 
      // NOTE: observeAll does more specific things for text replacement input monitoring.
      // We should keep observeAll for *input* monitoring and *received* message protection.
      observeAll(); 

      console.log("✅ CalmBeforeSend — Last 3 Protocol Active (Text/Audio/Images)");
    },
  );
})();
