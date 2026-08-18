// ==================== APP STATE ====================
let currentLocation = { country: "india", state: "", city: "" };
let conversationHistory = [];
let isProcessing = false;
let recognition = null;
let isListening = false;

// DOM Elements
const messagesArea = document.getElementById('messagesArea');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const micBtn = document.getElementById('micBtn');
const locationNameSpan = document.getElementById('locationName');
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const voiceWave = document.getElementById('voiceWave');

// ==================== VOICE RECOGNITION ====================
function initVoice() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = 'en-US';
        recognition.onstart = () => {
            isListening = true;
            updateVoiceUI(true);
            statusText.innerText = 'Listening...';
            statusDot.className = 'status-dot listening';
        };
        recognition.onend = () => {
            isListening = false;
            updateVoiceUI(false);
            statusText.innerText = 'Ready';
            statusDot.className = 'status-dot';
        };
        recognition.onerror = (err) => {
            console.warn(err);
            updateVoiceUI(false);
            statusText.innerText = 'Ready';
            statusDot.className = 'status-dot';
            if (err.error !== 'no-speech') {
                addBotMessage("🎤 Voice input error. Please try again or type.");
            }
        };
        recognition.onresult = (event) => {
            let final = '';
            for (let i = event.resultIndex; i < event.results.length; i++) {
                if (event.results[i].isFinal) final += event.results[i][0].transcript;
            }
            if (final) {
                messageInput.value = final;
                sendMessage();
            }
        };
        return true;
    }
    return false;
}

function updateVoiceUI(listening) {
    voiceWave.style.display = listening ? 'flex' : 'none';
    if (listening) {
        micBtn.classList.add('listening');
        micBtn.innerHTML = '<i class="fas fa-microphone-slash"></i>';
    } else {
        micBtn.classList.remove('listening');
        micBtn.innerHTML = '<i class="fas fa-microphone"></i>';
    }
}

function toggleVoice() {
    if (!recognition) {
        if (!initVoice()) {
            addBotMessage("🎤 Voice not supported in this browser.");
            return;
        }
    }
    if (isListening) {
        recognition.stop();
    } else {
        try {
            recognition.start();
        } catch(e) {
            console.error(e);
            addBotMessage("🎤 Could not start microphone. Please check permissions.");
        }
    }
}

// ==================== LOCATION & STORAGE ====================
function loadLocation() {
    const saved = localStorage.getItem('drivelegal_location');
    if (saved) {
        currentLocation = JSON.parse(saved);
        updateLocationDisplay();
    } else {
        openModal('locationModal');
    }
}

function saveLocation() {
    const country = document.getElementById('modalCountry').value;
    const state = document.getElementById('modalState').value;
    if (!state) {
        addBotMessage("⚠️ Please select a state.");
        return;
    }
    currentLocation = {
        country: country,
        state: state,
        city: document.getElementById('modalCity').value
    };
    localStorage.setItem('drivelegal_location', JSON.stringify(currentLocation));
    updateLocationDisplay();
    closeModal('locationModal');
    const cd = LAWS_DB[country];
    addBotMessage(`📍 Location set to ${cd?.name || country}, ${state}. Ask about traffic laws!`);
}

function updateLocationDisplay() {
    const cd = LAWS_DB[currentLocation.country];
    let display = cd?.name || currentLocation.country;
    if (currentLocation.state) display += `, ${currentLocation.state}`;
    locationNameSpan.innerText = display;
}

function updateStateDropdown() {
    const country = document.getElementById('modalCountry').value;
    const stateSel = document.getElementById('modalState');
    stateSel.innerHTML = '<option value="">-- Select --</option>';
    if (LAWS_DB[country]?.states) {
        Object.keys(LAWS_DB[country].states).forEach(s => {
            const opt = document.createElement('option');
            opt.value = s;
            opt.textContent = s;
            stateSel.appendChild(opt);
        });
    }
}

// Improved location detection with retry and better user feedback
function detectLocation() {
    if (!navigator.geolocation) {
        addBotMessage("❌ Geolocation not supported by your browser. Please select location manually.");
        return;
    }
    const detectBtn = document.getElementById('detectLocationBtn');
    const originalText = detectBtn.innerHTML;
    detectBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Detecting...';
    detectBtn.disabled = true;

    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const { latitude, longitude } = position.coords;
            try {
                const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10&addressdetails=1`);
                const data = await response.json();
                
                if (data && data.address) {
                    const country = "india"; // Defaulting to india for this app context
                    const state = data.address.state || data.address.state_district || "";
                    const city = data.address.city || data.address.town || data.address.village || "";
                    
                    // Match state with our database keys
                    let matchedState = "";
                    if (LAWS_DB[country] && LAWS_DB[country].states) {
                        const states = Object.keys(LAWS_DB[country].states);
                        // 1. Exact match
                        matchedState = states.find(s => s.toLowerCase() === state.toLowerCase());
                        // 2. Contains match
                        if (!matchedState) matchedState = states.find(s => state.toLowerCase().includes(s.toLowerCase()));
                        // 3. Fallback to raw state if no match found
                        if (!matchedState) matchedState = state;
                    }

                    currentLocation = { 
                        country: country, 
                        state: matchedState, 
                        city: city 
                    };
                    
                    localStorage.setItem('drivelegal_location', JSON.stringify(currentLocation));
                    updateLocationDisplay();
                    closeModal('locationModal');
                    addBotMessage(`✅ Location set to ${currentLocation.state}, ${currentLocation.city}.`);
                }
            } catch (err) {
                console.error(err);
                addBotMessage("⚠️ Could not get precise address. Please select manually.");
            } finally {
                detectBtn.innerHTML = originalText;
                detectBtn.disabled = false;
            }
        },
        (error) => {
            detectBtn.innerHTML = originalText;
            detectBtn.disabled = false;
            console.warn(error);
            let msg = "❌ Could not detect location. ";
            if (error.code === 1) msg += "Please allow location permission.";
            else msg += "Please select manually.";
            addBotMessage(msg);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
}

// ==================== ENHANCED AI RESPONSE ====================
function generateResponse(userMsg) {
    const lower = userMsg.toLowerCase();
    const cd = LAWS_DB[currentLocation.country];
    if (!cd) return "⚠️ Please set your location first (tap the location card).";

    // Check for general information requests (e.g. documents)
    if (lower.includes('license') && (lower.includes('document') || lower.includes('required') || lower.includes('apply') || lower.includes('get'))) {
        if (cd.license_docs) {
            return `📜 **Driving License Requirements - ${cd.name}**\n\n` +
                   `To apply for a driving license, you typically need:\n` +
                   cd.license_docs.map(d => `• ${d}`).join('\n') + `\n\n` +
                   `⚠️ *Visit your local RTO or the official Sarathi portal for specific details.*`;
        }
    }

    const keywordMap = {
        'speeding': ['speeding', 'speed', 'over speed', 'fast driving'],
        'helmet': ['helmet', 'head gear', 'without helmet', 'no helmet'],
        'seatbelt': ['seatbelt', 'seat belt', 'safety belt'],
        'drink': ['drink', 'drunk', 'alcohol', 'dui', 'dwi', 'drink driving'],
        'red light': ['red light', 'signal jump', 'traffic light', 'jump signal'],
        'license': ['license', 'driving license', 'no license', 'without license'],
        'wrong side': ['wrong side', 'wrong way', 'opposite direction'],
        'phone': ['phone', 'mobile', 'cell phone', 'using phone'],
        'insurance': ['insurance', 'no insurance', 'policy'],
        'puc': ['puc', 'pollution', 'emission', 'smoke'],
        'triple': ['triple', 'three people', '3 riding', 'triple riding'],
        'overload': ['overload', 'extra weight', 'overloading'],
        'emergency': ['ambulance', 'fire truck', 'emergency vehicle', 'give way'],
        'juvenile': ['minor', 'underage', 'kid driving', 'juvenile', 'child driving'],
        'dangerous': ['rash driving', 'dangerous driving', 'unsafe', 'rash', 'dangerous'],
        'permit': ['permit', 'no permit', 'without permit'],
        'racing': ['racing', 'speed trial', 'drag race']
    };

    let matched = null;
    for (let [key, keywords] of Object.entries(keywordMap)) {
        if (keywords.some(kw => lower.includes(kw))) {
            matched = key;
            break;
        }
    }

    const violationMap = {
        'speeding': 'speeding',
        'helmet': 'no_helmet',
        'seatbelt': 'no_seatbelt',
        'drink': 'drink_drive',
        'red light': 'red_light',
        'license': 'no_license',
        'wrong side': 'wrong_side',
        'phone': 'using_phone',
        'insurance': 'no_insurance',
        'puc': 'no_puc',
        'triple': 'triple_riding',
        'overload': 'overloading',
        'emergency': 'obstructing_emergency',
        'juvenile': 'juvenile_offence',
        'dangerous': 'dangerous_driving',
        'permit': 'no_permit',
        'racing': 'racing'
    };
    const violationKey = violationMap[matched];

    if (violationKey && cd.laws[violationKey]) {
        const fine = calculateFine(violationKey, currentLocation.country, currentLocation.state, "4w");
        const law = cd.laws[violationKey];
        if (fine) {
            return `🚨 **${getViolationDisplayName(violationKey)}**\n\n` +
                   `📍 **Location:** ${cd.name}${currentLocation.state ? `, ${currentLocation.state}` : ''}\n` +
                   `📋 **Violation:** ${law.desc}\n\n` +
                   `💰 **Fine:** ${fine.currency}${fine.amount.toLocaleString()}\n` +
                   (law.jail ? `⛓️ **Penalty:** ${law.jail}\n` : '') +
                   `⚠️ *Follow traffic rules for safety.*`;
        }
    }

    return `🚦 **Traffic Law Assistant - ${cd.name}**\n\n` +
           `I can tell you fines for many violations including:\n` +
           `• Speeding, Helmet, Seatbelt\n` +
           `• Drink Driving, Red Light, Phone Use\n` +
           `• **No Insurance, No PUC (Pollution)**\n` +
           `• **Triple Riding, Overloading**\n` +
           `• **Emergency Vehicle Obstruction**\n` +
           `• **Minor (Juvenile) Driving**\n\n` +
           `📍 Your location: ${cd.name}${currentLocation.state ? `, ${currentLocation.state}` : ''}\n\n` +
           `Just ask like: "What is the fine for no insurance in ${currentLocation.state || 'my area'}?"`;
}

// ==================== CHAT & UI ====================
async function sendMessage() {
    const msg = messageInput.value.trim();
    if (!msg || isProcessing) return;

    addUserMessage(msg);
    messageInput.value = '';
    conversationHistory.push({ sender: 'user', text: msg });

    showTypingIndicator();
    isProcessing = true;
    statusText.innerText = 'Thinking...';
    statusDot.className = 'status-dot processing';

    setTimeout(() => {
        const reply = generateResponse(msg);
        addBotMessage(reply);
        conversationHistory.push({ sender: 'bot', text: reply });
        if (conversationHistory.length > 20) conversationHistory = conversationHistory.slice(-15);
        removeTypingIndicator();
        isProcessing = false;
        statusText.innerText = 'Ready';
        statusDot.className = 'status-dot';
    }, 500);
}

function addUserMessage(text) {
    messagesArea.appendChild(createMessage(text, 'user'));
    scrollToBottom();
}

function addBotMessage(text) {
    messagesArea.appendChild(createMessage(text, 'bot'));
    scrollToBottom();
}

function createMessage(text, type) {
    const div = document.createElement('div');
    div.className = `message ${type}-message`;
    div.innerHTML = `
        <div class="message-bubble">${text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>')}</div>
        <div class="message-time">${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
    `;
    return div;
}

let typingIndicator = null;
function showTypingIndicator() {
    typingIndicator = document.createElement('div');
    typingIndicator.className = 'message bot-message';
    typingIndicator.id = 'typingIndicator';
    typingIndicator.innerHTML = `<div class="message-bubble"><div class="typing-indicator"><span></span><span></span><span></span></div></div>`;
    messagesArea.appendChild(typingIndicator);
    scrollToBottom();
}
function removeTypingIndicator() {
    const el = document.getElementById('typingIndicator');
    if (el) el.remove();
}
function scrollToBottom() {
    messagesArea.scrollTop = messagesArea.scrollHeight;
}

// ==================== MODALS ====================
function openModal(id) {
    document.getElementById(id).style.display = 'flex';
}
function closeModal(id) {
    document.getElementById(id).style.display = 'none';
}

// Challan Calculator (still modal, button now in header)
function calculateChallanDisplay() {
    const violation = document.getElementById('calcViolation').value;
    const vehicle = document.getElementById('calcVehicle').value;
    const fine = calculateFine(violation, currentLocation.country, currentLocation.state, vehicle);
    const resultDiv = document.getElementById('calcResult');
    const cd = LAWS_DB[currentLocation.country];

    if (fine && fine.amount) {
        resultDiv.innerHTML = `
            <div class="result-card">
                <strong>${cd?.laws[violation]?.desc || violation}</strong>
                <div class="fine-amount">${fine.currency}${fine.amount.toLocaleString()}</div>
                ${fine.section ? `<small>📋 ${fine.section}</small><br>` : ''}
                ${fine.jail ? `<small>⛓️ ${fine.jail}</small><br>` : ''}
                <hr><small>📍 ${cd?.name}</small>
            </div>
        `;
        resultDiv.style.display = 'block';
    } else {
        resultDiv.innerHTML = `<div class="result-card"><p style="color:#ff6b6b;">⚠️ Fine info not available.</p></div>`;
        resultDiv.style.display = 'block';
    }
}

// ==================== EVENT LISTENERS ====================
document.addEventListener('DOMContentLoaded', () => {
    loadLocation();
    initVoice();
    updateStateDropdown();

    // Header buttons
    document.getElementById('locationWidget').onclick = () => {
        openModal('locationModal');
        updateStateDropdown();
    };
    document.getElementById('calculatorTopBtn').onclick = () => openModal('calculatorModal');
    document.getElementById('menuBtn').onclick = () => openModal('infoModal');

    // Modal close buttons
    document.querySelectorAll('.close').forEach(btn => {
        btn.onclick = () => document.querySelectorAll('.modal').forEach(m => m.style.display = 'none');
    });
    window.onclick = (e) => {
        if (e.target.classList.contains('modal')) e.target.style.display = 'none';
    };
    document.getElementById('closeInfoBtn').onclick = () => closeModal('infoModal');

    // Location modal
    document.getElementById('modalCountry').onchange = updateStateDropdown;
    document.getElementById('saveLocationBtn').onclick = saveLocation;
    document.getElementById('detectLocationBtn').onclick = detectLocation;

    // Calculator modal
    document.getElementById('calculateChallanBtn').onclick = calculateChallanDisplay;

    // Send message and mic
    sendBtn.onclick = sendMessage;
    micBtn.onclick = toggleVoice;
    messageInput.onkeypress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };
    messageInput.oninput = function () {
        this.style.height = 'auto';
        this.style.height = Math.min(this.scrollHeight, 70) + 'px';
    };

    // Suggestion chips
    document.querySelectorAll('.suggestion-chip').forEach(chip => {
        chip.onclick = () => {
            const queries = {
                speeding: "What is the fine for speeding?",
                helmet: "Tell me about helmet rules",
                drink_drive: "What are penalties for drink driving?",
                seatbelt: "What is the fine for no seatbelt?",
                red_light: "What is the penalty for red light violation?",
                license: "What documents are required for driving license?"
            };
            messageInput.value = queries[chip.dataset.query] || "Tell me about traffic laws";
            sendMessage();
        };
    });
});