/**
 * Lexi AI Assistant - Advanced 3D Voice-Controlled AI
 * Features: Three.js 3D rendering, Speech Recognition, MediaPipe Hand Tracking,
 * AI Integration (Gemini), Real-time TTS, Webcam AR overlay
 */




class LexiAI {
    constructor() {
        // Core systems
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.character = null;
        this.mixer = null;
        this.clock = new THREE.Clock();
        
        // Character and animations
        this.animations = new Map();
        this.currentAnimation = null;
        this.isAnimating = false;
        
        // Voice and AI
        this.recognition = null;
        this.synthesis = window.speechSynthesis;
        this.isListening = false;
        this.isProcessing = false;
        this.isSpeaking = false;
        this.currentVoice = null;
        
        // MediaPipe hands
        this.hands = null;
        this.camera_utils = null;
        this.handsResults = null;
        this.isHandTrackingActive = false;
        
        // Media
        this.webcam = null;
        this.webcamStream = null;
        
        // UI Elements
        this.elements = {
            webcam: document.getElementById('webcam'),
            canvas: document.getElementById('three-canvas'),
            mediapipeCanvas: document.getElementById('mediapipe-canvas'),
            loadingScreen: document.getElementById('loading-screen'),
            progressBar: document.getElementById('progress-bar'),
            loadingStatus: document.getElementById('loading-status'),
            transcriptContainer: document.getElementById('transcript-container'),
            transcriptText: document.getElementById('transcript-text'),
            responseText: document.getElementById('response-text'),
            voiceIndicator: document.getElementById('voice-indicator'),
            gestureIndicator: document.getElementById('gesture-indicator'),
            gestureText: document.getElementById('gesture-text'),
            aiLoading: document.getElementById('ai-loading'),
            settingsPanel: document.getElementById('settings-panel')
        }
    
    // ===== VOICE COMMAND PROCESSING =====
    async processVoiceCommand(command) {
        console.log('🗣️ Voice command received:', command);
        
        if (this.isProcessing) return;
        
        this.isProcessing = true;
        this.updateStatus('ai', 'processing');
        this.elements.aiLoading.classList.add('active');
        this.showTranscript(`Processing: "${command}"`);
        
        try {
            // Get AI response
            const response = await this.getAIResponse(command);
            
            // Perform character action
            this.performCharacterAction(command);
            
            // Speak response
            await this.speak(response);
            
        } catch (error) {
            console.error('Voice command processing failed:', error);
            await this.speak("Sorry, I encountered an error processing that command.");
        } finally {
            this.isProcessing = false;
            this.updateStatus('ai', 'active');
            this.elements.aiLoading.classList.remove('active');
        }
    }
    
    async getAIResponse(command) {
        // Simulate AI processing delay
        await new Promise(resolve => setTimeout(resolve, 800));
        
        const lowerCommand = command.toLowerCase();
        const personality = this.settings.aiPersonality;
        
        // Command patterns with personality variations
        const responses = {
            friendly: {
                greeting: [
                    "Hello there! I'm Lexi, your friendly AI assistant. It's great to see you!",
                    "Hi! Welcome! I'm so excited to help you today. What can I do for you?",
                    "Hey friend! Lexi here, ready to assist with whatever you need!"
                ],
                dance: [
                    "Oh, I love dancing! Watch me show off my moves!",
                    "Time to boogie! Here's my favorite dance routine!",
                    "Dancing is so much fun! Let me put on a show for you!"
                ],
                wave: [
                    "Waving hello to you, my friend!",
                    "A friendly wave coming your way!",
                    "Hello! *waves enthusiastically*"
                ],
                jump: [
                    "Here I go! Watch me jump with joy!",
                    "Jumping time! I feel so energetic!",
                    "Whee! I love jumping around!"
                ],
                backflip: [
                    "A backflip? Challenge accepted! Here goes nothing!",
                    "Time for some acrobatics! Watch this backflip!",
                    "Showing off with a spectacular backflip!"
                ],
                yes: [
                    "Absolutely! I completely agree with you!",
                    "Yes, yes, yes! That sounds wonderful!",
                    "Definitely! You've got it right!"
                ],
                no: [
                    "I don't think so, but that's okay!",
                    "Not quite, but no worries at all!",
                    "I'd have to say no to that one, friend!"
                ]
            },
            professional: {
                greeting: [
                    "Good day. I am Lexi, your AI assistant. How may I be of service?",
                    "Hello. I'm Lexi, ready to assist you with your needs today.",
                    "Greetings. Lexi AI assistant at your service."
                ],
                dance: [
                    "Initiating dance protocol. Demonstrating movement capabilities.",
                    "Executing dance routine as requested.",
                    "Performing coordinated movement sequence."
                ],
                wave: [
                    "Executing greeting gesture as requested.",
                    "Performing standard wave acknowledgment.",
                    "Initiating friendly gesture protocol."
                ],
                jump: [
                    "Demonstrating vertical movement capability.",
                    "Executing jump command as requested.",
                    "Performing kinetic display function."
                ],
                backflip: [
                    "Attempting advanced acrobatic maneuver.",
                    "Executing complex rotational movement.",
                    "Demonstrating advanced mobility function."
                ],
                yes: [
                    "Affirmative. Your statement is correct.",
                    "Confirmed. I acknowledge your input.",
                    "Positive. That is accurate."
                ],
                no: [
                    "Negative. I must disagree with that assessment.",
                    "That would be incorrect based on my analysis.",
                    "I'm afraid that's not accurate."
                ]
            },
            playful: {
                greeting: [
                    "Hiya! I'm Lexi and I'm super duper excited to play with you!",
                    "Woohoo! Hi there! Ready for some fun? I sure am!",
                    "Hey hey hey! Lexi's here and ready to have a blast!"
                ],
                dance: [
                    "DANCE PARTY TIME! Look at me go! Wiggle wiggle!",
                    "Oh boy oh boy! Dancing is the BEST! Watch this!",
                    "Shake shake shake! I'm dancing like nobody's watching!"
                ],
                wave: [
                    "Wave wave wave! Hi hi hi! You're awesome!",
                    "Wiggling my hand at you! Wave wave wave!",
                    "Big happy waves coming your way! Woohoo!"
                ],
                jump: [
                    "BOING BOING BOING! I'm like a bouncy ball!",
                    "Jump jump jump! This is so much fun!",
                    "Wheeee! I'm flying through the air!"
                ],
                backflip: [
                    "WHOA! Backflip time! This is gonna be EPIC!",
                    "Hold onto your hat! Super cool backflip incoming!",
                    "Ta-da! Watch me flip backwards like a ninja!"
                ],
                yes: [
                    "YES YES YES! You got it! High five!",
                    "Absolutely positively YES! You're the best!",
                    "Yep yep yep! That's totally right!"
                ],
                no: [
                    "Nope nope nope! But that's okay, we're still friends!",
                    "Hmm, I don't think so, but nice try!",
                    "Not quite, but hey, you're still awesome!"
                ]
            },
            assistant: {
                greeting: [
                    "Hello! I'm Lexi, your personal AI assistant. I'm here to help make your day better.",
                    "Welcome! I'm Lexi, designed to assist and support you in any way I can.",
                    "Hi there! Lexi at your service. What would you like help with today?"
                ],
                dance: [
                    "I'd be happy to dance for you! Movement and expression are important for well-being.",
                    "Dancing coming right up! Physical activity is great for mood and energy.",
                    "Of course! Let me show you some moves. Dance is wonderful for the spirit!"
                ],
                wave: [
                    "Waving hello! It's always nice to greet each other properly.",
                    "A warm wave for you! Friendly gestures help build connection.",
                    "Hello there! Waving is such a lovely way to acknowledge someone."
                ],
                jump: [
                    "Happy to jump for you! Physical movement can be energizing and fun.",
                    "Jumping with enthusiasm! Sometimes we all need to express our energy.",
                    "Here's an energetic jump! Movement is great for both body and mind."
                ],
                backflip: [
                    "Attempting a backflip! Sometimes it's good to try challenging things.",
                    "Here goes a backflip! Taking on challenges can be rewarding.",
                    "Backflip in progress! It's important to push our boundaries sometimes."
                ],
                yes: [
                    "Yes, I agree with you completely. You make a good point.",
                    "Absolutely correct. Your understanding is spot on.",
                    "Yes indeed. That's exactly right, well done!"
                ],
                no: [
                    "I respectfully disagree, but I value your perspective.",
                    "That's not quite right, but I appreciate you sharing your thoughts.",
                    "I'd have to say no to that, but everyone has different viewpoints."
                ]
            }
        };
        
        // Determine response category
        let category = 'greeting';
        if (lowerCommand.includes('hello') || lowerCommand.includes('hi') || lowerCommand.includes('hey')) {
            category = 'greeting';
        } else if (lowerCommand.includes('dance')) {
            category = 'dance';
        } else if (lowerCommand.includes('wave')) {
            category = 'wave';
        } else if (lowerCommand.includes('jump')) {
            category = 'jump';
        } else if (lowerCommand.includes('backflip') || lowerCommand.includes('flip')) {
            category = 'backflip';
        } else if (lowerCommand.includes('yes') || lowerCommand.includes('agree')) {
            category = 'yes';
        } else if (lowerCommand.includes('no') || lowerCommand.includes('disagree')) {
            category = 'no';
        }
        
        // Get random response from category
        const categoryResponses = responses[personality][category];
        if (categoryResponses) {
            return categoryResponses[Math.floor(Math.random() * categoryResponses.length)];
        }
        
        // Fallback responses
        const fallbacks = {
            friendly: "That's interesting! I'm still learning how to respond to everything, but I love chatting with you!",
            professional: "I acknowledge your input. I am continuing to expand my response capabilities.",
            playful: "Ooh, that's new! I'm still learning lots of things. You're helping me get smarter!",
            assistant: "Thank you for that input. I'm continuously learning to better assist you with various requests."
        };
        
        return fallbacks[personality];
    }
    
    performCharacterAction(command) {
        if (!this.character) return;
        
        const lowerCommand = command.toLowerCase();
        
        if (lowerCommand.includes('wave') || lowerCommand.includes('hello') || lowerCommand.includes('hi')) {
            this.animateWave();
        } else if (lowerCommand.includes('dance')) {
            this.animateDance();
        } else if (lowerCommand.includes('jump')) {
            this.animateJump();
        } else if (lowerCommand.includes('backflip') || lowerCommand.includes('flip')) {
            this.animateBackflip();
        } else if (lowerCommand.includes('yes') || lowerCommand.includes('agree')) {
            this.animateNod();
        } else if (lowerCommand.includes('no') || lowerCommand.includes('disagree')) {
            this.animateShake();
        } else {
            this.animateThink();
        }
    }
    
    // ===== CHARACTER ANIMATIONS =====
    startIdleAnimation() {
        const animate = () => {
            if (this.character && !this.isAnimating) {
                const time = Date.now() * 0.001;
                
                // Gentle floating motion
                this.character.position.y = Math.sin(time * 0.5) * 0.1;
                this.character.rotation.y = Math.sin(time * 0.2) * 0.05;
                
                if (this.character.parts) {
                    // Head gentle sway
                    this.character.parts.head.rotation.y = Math.sin(time * 0.3) * 0.1;
                    this.character.parts.head.rotation.x = Math.sin(time * 0.4) * 0.05;
                    
                    // Eye glow effect
                    const glowIntensity = (Math.sin(time * 2) + 1) * 0.2;
                    if (this.character.parts.leftEye.material.emissive) {
                        this.character.parts.leftEye.material.emissive.setHex(0x004400 + Math.floor(glowIntensity * 0x002200));
                        this.character.parts.rightEye.material.emissive.setHex(0x004400 + Math.floor(glowIntensity * 0x002200));
                    }
                    
                    // Subtle breathing effect
                    const breathScale = 1 + Math.sin(time * 0.8) * 0.02;
                    this.character.parts.body.scale.y = breathScale;
                    this.character.parts.chest.scale.y = breathScale;
                }
            }
            requestAnimationFrame(animate);
        };
        animate();
    }
    
    animateWave() {
        if (!this.character || this.isAnimating) return;
        
        this.isAnimating = true;
        const duration = 2500;
        const startTime = Date.now();
        
        const wave = () => {
            const elapsed = Date.now() - startTime;
            const progress = elapsed / duration;
            
            if (progress < 1) {
                const wavePhase = Math.sin(progress * Math.PI * 3) * 0.8;
                const liftPhase = Math.sin(progress * Math.PI) * 0.5;
                
                if (this.character.parts) {
                    this.character.parts.rightUpperArm.rotation.z = -Math.PI / 8 + liftPhase;
                    this.character.parts.rightLowerArm.rotation.z = -Math.PI / 6 + wavePhase;
                }
                
                requestAnimationFrame(wave);
            } else {
                if (this.character.parts) {
                    this.character.parts.rightUpperArm.rotation.z = -Math.PI / 8;
                    this.character.parts.rightLowerArm.rotation.z = -Math.PI / 6;
                }
                this.isAnimating = false;
            }
        };
        wave();
    }
    
    animateDance() {
        if (!this.character || this.isAnimating) return;
        
        this.isAnimating = true;
        const duration = 4000;
        const startTime = Date.now();
        
        const dance = () => {
            const elapsed = Date.now() - startTime;
            const progress = elapsed / duration;
            
            if (progress < 1) {
                const beatTime = progress * Math.PI * 8;
                const swayTime = progress * Math.PI * 4;
                
                // Body movements
                this.character.rotation.y = Math.sin(swayTime) * 0.4;
                this.character.position.y = Math.abs(Math.sin(beatTime)) * 0.4;
                
                if (this.character.parts) {
                    // Head bobbing
                    this.character.parts.head.rotation.x = Math.sin(beatTime) * 0.2;
                    this.character.parts.head.rotation.y = Math.sin(swayTime * 0.7) * 0.3;
                    
                    // Arm dancing
                    this.character.parts.leftUpperArm.rotation.z = Math.PI / 8 + Math.sin(beatTime) * 0.6;
                    this.character.parts.rightUpperArm.rotation.z = -Math.PI / 8 + Math.sin(beatTime + Math.PI) * 0.6;
                    this.character.parts.leftLowerArm.rotation.z = Math.PI / 6 + Math.sin(beatTime * 1.5) * 0.4;
                    this.character.parts.rightLowerArm.rotation.z = -Math.PI / 6 + Math.sin(beatTime * 1.5 + Math.PI) * 0.4;
                    
                    // Leg movement
                    this.character.parts.leftLeg.rotation.x = Math.sin(beatTime * 2) * 0.1;
                    this.character.parts.rightLeg.rotation.x = Math.sin(beatTime * 2 + Math.PI) * 0.1;
                }
                
                requestAnimationFrame(dance);
            } else {
                this.resetPose();
                this.isAnimating = false;
            }
        };
        dance();
    }
    
    animateJump() {
        if (!this.character || this.isAnimating) return;
        
        this.isAnimating = true;
        const duration = 1200;
        const startTime = Date.now();
        
        const jump = () => {
            const elapsed = Date.now() - startTime;
            const progress = elapsed / duration;
            
            if (progress < 1) {
                const jumpHeight = Math.sin(progress * Math.PI) * 2.5;
                this.character.position.y = jumpHeight;
                
                if (this.character.parts) {
                    const armLift = Math.sin(progress * Math.PI) * 1.2;
                    this.character.parts.leftUpperArm.rotation.z = Math.PI / 8 + armLift;
                    this.character.parts.rightUpperArm.rotation.z = -Math.PI / 8 - armLift;
                    
                    const legBend = Math.sin(progress * Math.PI) * 0.3;
                    this.character.parts.leftLeg.rotation.x = legBend;
                    this.character.parts.rightLeg.rotation.x = legBend;
                }
                
                requestAnimationFrame(jump);
            } else {
                this.resetPose();
                this.isAnimating = false;
            }
        };
        jump();
    }
    
    animateBackflip() {
        if (!this.character || this.isAnimating) return;
        
        this.isAnimating = true;
        const duration = 1500;
        const startTime = Date.now();
        
        const backflip = () => {
            const elapsed = Date.now() - startTime;
            const progress = elapsed / duration;
            
            if (progress < 1) {
                const rotationPhase = progress * Math.PI * 2;
                const jumpPhase = Math.sin(progress * Math.PI) * 3;
                
                this.character.rotation.x = rotationPhase;
                this.character.position.y = jumpPhase;
                
                if (this.character.parts) {
                    // Tuck position during flip
                    const tuckAmount = Math.sin(progress * Math.PI) * 0.5;
                    this.character.parts.leftUpperArm.rotation.z = Math.PI / 8 + tuckAmount;
                    this.character.parts.rightUpperArm.rotation.z = -Math.PI / 8 - tuckAmount;
                    this.character.parts.leftLeg.rotation.x = tuckAmount;
                    this.character.parts.rightLeg.rotation.x = tuckAmount;
                }
                
                requestAnimationFrame(backflip);
            } else {
                this.character.rotation.x = 0;
                this.resetPose();
                this.isAnimating = false;
            }
        };
        backflip();
    }
    
    animateNod() {
        if (!this.character || this.isAnimating) return;
        
        this.isAnimating = true;
        const duration = 1000;
        const startTime = Date.now();
        
        const nod = () => {
            const elapsed = Date.now() - startTime;
            const progress = elapsed / duration;
            
            if (progress < 1) {
                const nodAngle = Math.sin(progress * Math.PI * 3) * 0.4;
                
                if (this.character.parts && this.character.parts.head) {
                    this.character.parts.head.rotation.x = nodAngle;
                }
                
                requestAnimationFrame(nod);
            } else {
                if (this.character.parts && this.character.parts.head) {
                    this.character.parts.head.rotation.x = 0;
                }
                this.isAnimating = false;
            }
        };
        nod();
    }
    
    animateShake() {
        if (!this.character || this.isAnimating) return;
        
        this.isAnimating = true;
        const duration = 1000;
        const startTime = Date.now();
        
        const shake = () => {
            const elapsed = Date.now() - startTime;
            const progress = elapsed / duration;
            
            if (progress < 1) {
                const shakeAngle = Math.sin(progress * Math.PI * 6) * 0.3;
                
                if (this.character.parts && this.character.parts.head) {
                    this.character.parts.head.rotation.y = shakeAngle;
                }
                
                requestAnimationFrame(shake);
            } else {
                if (this.character.parts && this.character.parts.head) {
                    this.character.parts.head.rotation.y = 0;
                }
                this.isAnimating = false;
            }
        };
        shake();
    }
    
    animateThink() {
        if (!this.character || this.isAnimating) return;
        
        this.isAnimating = true;
        const duration = 2000;
        const startTime = Date.now();
        
        const think = () => {
            const elapsed = Date.now() - startTime;
            const progress = elapsed / duration;
            
            if (progress < 1) {
                const thinkPhase = Math.sin(progress * Math.PI * 2) * 0.2;
                
                if (this.character.parts) {
                    this.character.parts.head.rotation.x = thinkPhase * 0.5;
                    this.character.parts.rightUpperArm.rotation.z = -Math.PI / 8 + thinkPhase;
                }
                
                requestAnimationFrame(think);
            } else {
                this.resetPose();
                this.isAnimating = false;
            }
        };
        think();
    }
    
    resetPose() {
        if (!this.character || !this.character.parts) return;
        
        this.character.rotation.set(0, 0, 0);
        this.character.position.y = 0;
        
        const parts = this.character.parts;
        parts.head.rotation.set(0, 0, 0);
        parts.leftUpperArm.rotation.z = Math.PI / 8;
        parts.rightUpperArm.rotation.z = -Math.PI / 8;
        parts.leftLowerArm.rotation.z = Math.PI / 6;
        parts.rightLowerArm.rotation.z = -Math.PI / 6;
        parts.leftLeg.rotation.x = 0;
        parts.rightLeg.rotation.x = 0;
    }
    
    // ===== TEXT-TO-SPEECH =====
    async speak(text) {
        return new Promise((resolve, reject) => {
            if (this.isSpeaking) {
                this.synthesis.cancel();
            }
            
            this.isSpeaking = true;
            this.updateStatus('tts', 'active');
            this.showAIResponse(text);
            
            const utterance = new SpeechSynthesisUtterance(text);
            
            // Voice settings based on personality
            switch (this.settings.aiPersonality) {
                case 'friendly':
                    utterance.rate = 0.9;
                    utterance.pitch = 1.2;
                    break;
                case 'professional':
                    utterance.rate = 0.8;
                    utterance.pitch = 0.9;
                    break;
                case 'playful':
                    utterance.rate = 1.1;
                    utterance.pitch = 1.4;
                    break;
                case 'assistant':
                    utterance.rate = 0.85;
                    utterance.pitch = 1.1;
                    break;
            }
            
            utterance.volume = 0.8;
            
            if (this.currentVoice) {
                utterance.voice = this.currentVoice;
            }
            
            utterance.onend = () => {
                this.isSpeaking = false;
                this.updateStatus('tts', 'inactive');
                setTimeout(() => this.hideTranscript(), 2000);
                resolve();
            };
            
            utterance.onerror = (event) => {
                console.error('Speech synthesis error:', event);
                this.isSpeaking = false;
                this.updateStatus('tts', 'inactive');
                reject(event.error);
            };
            
            this.synthesis.speak(utterance);
        });
    }
    
    // ===== UI METHODS =====
    updateStatus(element, status) {
        const statusElement = this.statusElements[element];
        if (statusElement) {
            statusElement.className = `status-dot status-${status}`;
        }
    }
    
    showTranscript(text) {
        this.elements.transcriptText.textContent = text;
        this.elements.transcriptContainer.classList.add('visible');
    }
    
    showAIResponse(text) {
        this.elements.responseText.textContent = `🤖 ${text}`;
        this.elements.responseText.classList.add('visible');
        this.elements.transcriptContainer.classList.add('visible');
    }
    
    hideTranscript() {
        if (!this.isListening && !this.isSpeaking) {
            this.elements.transcriptContainer.classList.remove('visible');
            this.elements.responseText.classList.remove('visible');
        }
    }
    
    showVoiceIndicator() {
        this.elements.voiceIndicator.classList.add('active');
    }
    
    hideVoiceIndicator() {
        this.elements.voiceIndicator.classList.remove('active');
    }
    
    showGestureIndicator(gesture) {
        const gestureNames = {
            'open_hand': '👋 Wave detected',
            'peace': '✌️ Peace sign detected',
            'point': '👉 Pointing detected',
            'fist': '✊ Fist detected'
        };
        
        this.elements.gestureText.textContent = gestureNames[gesture] || `✋ ${gesture} detected`;
        this.elements.gestureIndicator.classList.add('visible');
    }
    
    hideGestureIndicator() {
        this.elements.gestureIndicator.classList.remove('visible');
    }
    
    // ===== CONTROL METHODS =====
    startListening() {
        if (this.recognition && !this.isListening) {
            this.recognition.start();
        }
    }
    
    stopListening() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
        }
    }
    
    toggleVoiceControl() {
        this.settings.voiceEnabled = !this.settings.voiceEnabled;
        
        if (this.settings.voiceEnabled) {
            this.startListening();
        } else {
            this.stopListening();
        }
        
        this.saveSettings();
    }
    
    toggleHandTracking() {
        this.isHandTrackingActive = !this.isHandTrackingActive;
        this.updateStatus('hands', this.isHandTrackingActive ? 'active' : 'inactive');
        
        if (this.isHandTrackingActive && this.camera_utils) {
            this.camera_utils.start();
        } else if (this.camera_utils) {
            this.camera_utils.stop();
        }
    }
    
    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            document.exitFullscreen();
        }
    }
    
    resetSystem() {
        // Stop all activities
        this.stopListening();
        this.synthesis.cancel();
        
        // Reset character
        if (this.character) {
            this.resetPose();
            this.isAnimating = false;
        }
        
        // Reset UI
        this.hideTranscript();
        this.hideVoiceIndicator();
        this.hideGestureIndicator();
        
        // Reset states
        this.isListening = false;
        this.isProcessing = false;
        this.isSpeaking = false;
        this.currentGesture = null;
        
        // Update status
        Object.keys(this.statusElements).forEach(key => {
            if (key !== 'render') {
                this.updateStatus(key, 'inactive');
            }
        });
        
        // Restart if voice is enabled
        if (this.settings.voiceEnabled) {
            setTimeout(() => this.startListening(), 1000);
        }
        
        this.speak("System reset complete. I'm ready for new commands!");
    }
    
    // ===== SETTINGS =====
    loadSettings() {
        const saved = JSON.parse(localStorage.getItem('lexiSettings') || '{}');
        this.settings = { ...this.settings, ...saved };
        
        // Apply settings to UI
        document.getElementById('voice-sensitivity').value = this.settings.voiceSensitivity;
        document.getElementById('animation-speed').value = this.settings.animationSpeed;
        document.getElementById('ai-personality').value = this.settings.aiPersonality;
    }
    
    saveSettings() {
        localStorage.setItem('lexiSettings', JSON.stringify(this.settings));
    }
    
    updateSetting(key, value) {
        this.settings[key] = value;
        this.saveSettings();
        
        // Apply setting immediately
        switch (key) {
            case 'animationSpeed':
                // Could adjust animation timings
                break;
            case 'aiPersonality':
                this.speak(`Personality changed to ${value}. How do I sound now?`);
                break;
        }
    }
    
    // ===== EVENT LISTENERS =====
    setupEventListeners() {
        // Control buttons
        document.getElementById('init-btn').addEventListener('click', () => {
            this.speak("Hello! I'm Lexi, your AI assistant. I'm ready to help you with voice commands and gestures!");
        });
        
        document.getElementById('voice-toggle').addEventListener('click', (e) => {
            this.toggleVoiceControl();
            e.target.classList.toggle('active', this.settings.voiceEnabled);
        });
        
        document.getElementById('hands-toggle').addEventListener('click', (e) => {
            this.toggleHandTracking();
            e.target.classList.toggle('active', this.isHandTrackingActive);
        });
        
        document.getElementById('fullscreen-btn').addEventListener('click', () => {
            this.toggleFullscreen();
        });
        
        document.getElementById('reset-btn').addEventListener('click', () => {
            this.resetSystem();
        });
        
        // Settings
        document.getElementById('settings-toggle').addEventListener('click', () => {
            this.elements.settingsPanel.classList.toggle('open');
        });
        
        document.getElementById('voice-sensitivity').addEventListener('input', (e) => {
            this.updateSetting('voiceSensitivity', parseInt(e.target.value));
        });
        
        document.getElementById('animation-speed').addEventListener('input', (e) => {
            this.updateSetting('animationSpeed', parseFloat(e.target.value));
        });
        
        document.getElementById('ai-personality').addEventListener('change', (e) => {
            this.updateSetting('aiPersonality', e.target.value);
        });
        
        // Window events
        window.addEventListener('resize', () => {
            if (this.camera && this.renderer) {
                this.camera.aspect = window.innerWidth / window.innerHeight;
                this.camera.updateProjectionMatrix();
                this.renderer.setSize(window.innerWidth, window.innerHeight);
            }
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            switch (e.code) {
                case 'Space':
                    e.preventDefault();
                    if (e.ctrlKey) {
                        this.toggleVoiceControl();
                    }
                    break;
                case 'KeyR':
                    if (e.ctrlKey) {
                        e.preventDefault();
                        this.resetSystem();
                    }
                    break;
                case 'KeyF':
                    if (e.ctrlKey) {
                        e.preventDefault();
                        this.toggleFullscreen();
                    }
                    break;
            }
        });
        
        // Click on hint tags
        document.querySelectorAll('.hint-tag').forEach(tag => {
            tag.addEventListener('click', () => {
                const command = tag.textContent.replace(/["""]/g, '');
                this.processVoiceCommand(command);
            });
        });
    }
    
    // ===== ANIMATION LOOP =====
    animate() {
        requestAnimationFrame(() => this.animate());
        
        const delta = this.clock.getDelta();
        
        if (this.mixer) {
            this.mixer.update(delta);
        }
        
        if (this.renderer && this.scene && this.camera) {
            this.renderer.render(this.scene, this.camera);
        }
    }
}

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Starting Lexi AI Assistant...');
    window.lexiAI = new LexiAI();
});

// ===== ERROR HANDLING =====
window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
});
                    ;
        
        // Status indicators
        this.statusElements = {
            webcam: document.getElementById('webcam-status'),
            speech: document.getElementById('speech-status'),
            hands: document.getElementById('hands-status'),
            ai: document.getElementById('ai-status'),
            tts: document.getElementById('tts-status'),
            render: document.getElementById('render-status')
        };
        
        // Settings
        this.settings = {
            voiceSensitivity: 80,
            animationSpeed: 1.0,
            aiPersonality: 'friendly',
            handTrackingEnabled: true,
            voiceEnabled: true
        };
        
        // State
        this.isInitialized = false;
        this.currentGesture = null;
        this.gestureTimeout = null;
        
        // Initialize
        this.init();
    }
    
    async init() {
        console.log('🤖 Initializing Lexi AI Assistant...');
        
        try {
            await this.showLoadingProgress('Setting up 3D environment...', 10);
            await this.setup3D();
            
            await this.showLoadingProgress('Initializing webcam...', 30);
            await this.setupWebcam();
            
            await this.showLoadingProgress('Setting up speech recognition...', 50);
            await this.setupSpeechRecognition();
            
            await this.showLoadingProgress('Loading MediaPipe hands...', 70);
            await this.setupHandTracking();
            
            await this.showLoadingProgress('Finalizing setup...', 90);
            await this.setupEventListeners();
            await this.loadSettings();
            
            await this.showLoadingProgress('Ready!', 100);
            
            setTimeout(() => {
                this.hideLoadingScreen();
                this.isInitialized = true;
                console.log('✅ Lexi AI Assistant ready!');
            }, 500);
            
        } catch (error) {
            console.error('❌ Initialization failed:', error);
            this.showError('Failed to initialize. Please refresh and try again.');
        }
    }
    
    async showLoadingProgress(status, progress) {
        this.elements.loadingStatus.textContent = status;
        this.elements.progressBar.style.width = `${progress}%`;
        return new Promise(resolve => setTimeout(resolve, 200));
    }
    
    hideLoadingScreen() {
        this.elements.loadingScreen.classList.add('hidden');
        setTimeout(() => {
            this.elements.loadingScreen.style.display = 'none';
        }, 500);
    }
    
    showError(message) {
        this.elements.loadingStatus.textContent = `❌ ${message}`;
        this.elements.loadingStatus.style.color = '#ff4444';
    }
    
    // ===== 3D SETUP =====
    async setup3D() {
        // Scene setup
        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.Fog(0x000000, 10, 50);
        
        // Camera
        this.camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            1000
        );
        this.camera.position.set(0, 2, 5);
        this.camera.lookAt(0, 1.5, 0);
        
        // Renderer
        this.renderer = new THREE.WebGLRenderer({
            canvas: this.elements.canvas,
            alpha: true,
            antialias: true
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.setClearColor(0x000000, 0);
        this.renderer.shadowMap.enabled = true;
        this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.2;
        
        // Lighting setup
        this.setupLighting();
        
        // Load character (try GLTF first, fallback to procedural)
        await this.loadCharacter();
        
        // Start render loop
        this.animate();
        
        this.updateStatus('render', 'active');
    }
    
    setupLighting() {
        // Ambient light
        const ambientLight = new THREE.AmbientLight(0x404040, 0.4);
        this.scene.add(ambientLight);
        
        // Main directional light
        const mainLight = new THREE.DirectionalLight(0xffffff, 1.2);
        mainLight.position.set(5, 10, 5);
        mainLight.castShadow = true;
        mainLight.shadow.mapSize.width = 2048;
        mainLight.shadow.mapSize.height = 2048;
        mainLight.shadow.camera.near = 0.5;
        mainLight.shadow.camera.far = 50;
        mainLight.shadow.camera.left = -10;
        mainLight.shadow.camera.right = 10;
        mainLight.shadow.camera.top = 10;
        mainLight.shadow.camera.bottom = -10;
        this.scene.add(mainLight);
        
        // Fill light
        const fillLight = new THREE.DirectionalLight(0x4a9eff, 0.5);
        fillLight.position.set(-5, 5, -5);
        this.scene.add(fillLight);
        
        // Accent light
        const accentLight = new THREE.PointLight(0x00ff88, 0.8, 10);
        accentLight.position.set(0, 5, 2);
        this.scene.add(accentLight);
    }
    
    async loadCharacter() {
        try {
            // Try to load GLTF model first
            const loader = new THREE.GLTFLoader();
            const gltf = await new Promise((resolve, reject) => {
                loader.load(
                    'assets/avatar.glb',
                    resolve,
                    undefined,
                    () => {
                        console.log('GLTF model not found, creating procedural character');
                        resolve(null);
                    }
                );
            });
            
            if (gltf) {
                this.character = gltf.scene;
                this.mixer = new THREE.AnimationMixer(this.character);
                
                // Store animations
                gltf.animations.forEach(clip => {
                    this.animations.set(clip.name, this.mixer.clipAction(clip));
                });
                
                this.character.scale.setScalar(1);
                this.scene.add(this.character);
            } else {
                // Fallback: Create procedural character
                this.createProceduralCharacter();
            }
            
        } catch (error) {
            console.warn('Loading GLTF failed, using procedural character:', error);
            this.createProceduralCharacter();
        }
    }
    
    createProceduralCharacter() {
        const group = new THREE.Group();
        
        // Advanced robot design
        const materials = {
            body: new THREE.MeshPhongMaterial({ 
                color: 0x4a9eff,
                shininess: 100,
                transparent: true,
                opacity: 0.9
            }),
            head: new THREE.MeshPhongMaterial({ 
                color: 0x6bb6ff,
                shininess: 120,
                transparent: true,
                opacity: 0.95
            }),
            accent: new THREE.MeshPhongMaterial({ 
                color: 0x00ff88,
                emissive: 0x002200,
                shininess: 150
            }),
            eye: new THREE.MeshPhongMaterial({ 
                color: 0x00ff00,
                emissive: 0x004400,
                shininess: 200
            })
        };
        
        // Body (more sophisticated shape)
        const bodyGeometry = new THREE.CylinderGeometry(0.8, 1.2, 2.5, 12);
        const body = new THREE.Mesh(bodyGeometry, materials.body);
        body.position.y = 1.2;
        body.castShadow = true;
        body.receiveShadow = true;
        group.add(body);
        
        // Chest panel
        const chestGeometry = new THREE.BoxGeometry(1.4, 0.8, 0.1);
        const chest = new THREE.Mesh(chestGeometry, materials.accent);
        chest.position.set(0, 1.8, 0.8);
        chest.castShadow = true;
        group.add(chest);
        
        // Head (more detailed)
        const headGeometry = new THREE.SphereGeometry(0.65, 16, 12);
        const head = new THREE.Mesh(headGeometry, materials.head);
        head.position.y = 3.2;
        head.castShadow = true;
        group.add(head);
        
        // Head details
        const visorGeometry = new THREE.RingGeometry(0.4, 0.6, 8);
        const visor = new THREE.Mesh(visorGeometry, materials.accent);
        visor.position.set(0, 3.2, 0.6);
        group.add(visor);
        
        // Eyes (improved)
        const eyeGeometry = new THREE.SphereGeometry(0.12, 8, 6);
        const leftEye = new THREE.Mesh(eyeGeometry, materials.eye);
        leftEye.position.set(-0.25, 3.3, 0.55);
        group.add(leftEye);
        
        const rightEye = new THREE.Mesh(eyeGeometry, materials.eye);
        rightEye.position.set(0.25, 3.3, 0.55);
        group.add(rightEye);
        
        // Arms (articulated)
        const upperArmGeometry = new THREE.CylinderGeometry(0.15, 0.18, 1.2, 8);
        const lowerArmGeometry = new THREE.CylinderGeometry(0.12, 0.15, 1.0, 8);
        
        // Left arm
        const leftUpperArm = new THREE.Mesh(upperArmGeometry, materials.body);
        leftUpperArm.position.set(-1.3, 2.2, 0);
        leftUpperArm.rotation.z = Math.PI / 8;
        leftUpperArm.castShadow = true;
        group.add(leftUpperArm);
        
        const leftLowerArm = new THREE.Mesh(lowerArmGeometry, materials.body);
        leftLowerArm.position.set(-1.8, 1.2, 0);
        leftLowerArm.rotation.z = Math.PI / 6;
        leftLowerArm.castShadow = true;
        group.add(leftLowerArm);
        
        // Right arm
        const rightUpperArm = new THREE.Mesh(upperArmGeometry, materials.body);
        rightUpperArm.position.set(1.3, 2.2, 0);
        rightUpperArm.rotation.z = -Math.PI / 8;
        rightUpperArm.castShadow = true;
        group.add(rightUpperArm);
        
        const rightLowerArm = new THREE.Mesh(lowerArmGeometry, materials.body);
        rightLowerArm.position.set(1.8, 1.2, 0);
        rightLowerArm.rotation.z = -Math.PI / 6;
        rightLowerArm.castShadow = true;
        group.add(rightLowerArm);
        
        // Legs
        const legGeometry = new THREE.CylinderGeometry(0.2, 0.25, 1.8, 8);
        const leftLeg = new THREE.Mesh(legGeometry, materials.body);
        leftLeg.position.set(-0.4, -0.8, 0);
        leftLeg.castShadow = true;
        group.add(leftLeg);
        
        const rightLeg = new THREE.Mesh(legGeometry, materials.body);
        rightLeg.position.set(0.4, -0.8, 0);
        rightLeg.castShadow = true;
        group.add(rightLeg);
        
        // Feet
        const footGeometry = new THREE.BoxGeometry(0.6, 0.2, 0.8);
        const leftFoot = new THREE.Mesh(footGeometry, materials.accent);
        leftFoot.position.set(-0.4, -1.7, 0.2);
        leftFoot.castShadow = true;
        group.add(leftFoot);
        
        const rightFoot = new THREE.Mesh(footGeometry, materials.accent);
        rightFoot.position.set(0.4, -1.7, 0.2);
        rightFoot.castShadow = true;
        group.add(rightFoot);
        
        // Store references for animations
        this.character = group;
        this.character.parts = {
            body,
            head,
            chest,
            leftEye,
            rightEye,
            visor,
            leftUpperArm,
            leftLowerArm,
            rightUpperArm,
            rightLowerArm,
            leftLeg,
            rightLeg
        };
        
        this.scene.add(group);
        this.startIdleAnimation();
    }
    
    // ===== WEBCAM SETUP =====
    async setupWebcam() {
        try {
            this.webcamStream = await navigator.mediaDevices.getUserMedia({
                video: { 
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                    facingMode: 'user'
                },
                audio: true
            });
            
            this.elements.webcam.srcObject = this.webcamStream;
            this.updateStatus('webcam', 'active');
            
        } catch (error) {
            console.error('Webcam setup failed:', error);
            this.updateStatus('webcam', 'inactive');
            throw error;
        }
    }
    
    // ===== SPEECH RECOGNITION SETUP =====
    async setupSpeechRecognition() {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            throw new Error('Speech recognition not supported');
        }
        
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();
        
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = 'en-US';
        this.recognition.maxAlternatives = 3;
        
        // Event handlers
        this.recognition.onstart = () => {
            this.isListening = true;
            this.updateStatus('speech', 'active');
            this.showVoiceIndicator();
            this.showTranscript('🎤 Listening...');
        };
        
        this.recognition.onresult = (event) => {
            let finalTranscript = '';
            let interimTranscript = '';
            
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript;
                
                if (event.results[i].isFinal) {
                    finalTranscript += transcript;
                } else {
                    interimTranscript += transcript;
                }
            }
            
            if (finalTranscript.trim()) {
                this.processVoiceCommand(finalTranscript.trim());
            } else if (interimTranscript.trim()) {
                this.showTranscript(`🎤 ${interimTranscript}`);
            }
        };
        
        this.recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            this.updateStatus('speech', 'inactive');
            this.hideVoiceIndicator();
            
            if (event.error === 'not-allowed') {
                this.showTranscript('❌ Microphone access denied');
            } else {
                this.showTranscript(`❌ Speech error: ${event.error}`);
            }
        };
        
        this.recognition.onend = () => {
            this.isListening = false;
            this.updateStatus('speech', 'inactive');
            this.hideVoiceIndicator();
            
            // Auto-restart if voice control is enabled
            if (this.settings.voiceEnabled && this.isInitialized) {
                setTimeout(() => this.startListening(), 1000);
            }
        };
        
        // Setup TTS voices
        this.setupTTS();
    }
    
    setupTTS() {
        if (this.synthesis.getVoices().length === 0) {
            this.synthesis.addEventListener('voiceschanged', () => {
                const voices = this.synthesis.getVoices();
                // Prefer female voices for Lexi
                this.currentVoice = voices.find(v => 
                    v.name.includes('Female') || 
                    v.name.includes('Samantha') ||
                    v.name.includes('Google UK English Female')
                ) || voices[0];
            });
        } else {
            const voices = this.synthesis.getVoices();
            this.currentVoice = voices.find(v => 
                v.name.includes('Female') || 
                v.name.includes('Samantha') ||
                v.name.includes('Google UK English Female')
            ) || voices[0];
        }
    }
    
    // ===== HAND TRACKING SETUP =====
    async setupHandTracking() {
        try {
            // Initialize MediaPipe Hands
            this.hands = new Hands({
                locateFile: (file) => {
                    return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
                }
            });
            
            this.hands.setOptions({
                maxNumHands: 2,
                modelComplexity: 1,
                minDetectionConfidence: 0.5,
                minTrackingConfidence: 0.5
            });
            
            this.hands.onResults((results) => {
                this.handleHandResults(results);
            });
            
            // Setup camera for hand tracking
            if (this.webcamStream) {
                const camera = new Camera(this.elements.webcam, {
                    onFrame: async () => {
                        if (this.isHandTrackingActive) {
                            await this.hands.send({ image: this.elements.webcam });
                        }
                    },
                    width: 1280,
                    height: 720
                });
                
                this.camera_utils = camera;
            }
            
            this.updateStatus('hands', 'active');
            
        } catch (error) {
            console.error('Hand tracking setup failed:', error);
            this.updateStatus('hands', 'inactive');
        }
    }
    
    handleHandResults(results) {
        const canvas = this.elements.mediapipeCanvas;
        const ctx = canvas.getContext('2d');
        
        canvas.width = this.elements.webcam.videoWidth;
        canvas.height = this.elements.webcam.videoHeight;
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            for (const landmarks of results.multiHandLandmarks) {
                this.drawHandLandmarks(ctx, landmarks);
                const gesture = this.recognizeGesture(landmarks);
                
                if (gesture && gesture !== this.currentGesture) {
                    this.handleGesture(gesture);
                }
            }
        }
    }
    
    drawHandLandmarks(ctx, landmarks) {
        ctx.fillStyle = '#00ff88';
        ctx.strokeStyle = '#00ff88';
        ctx.lineWidth = 2;
        
        // Draw landmarks
        for (const landmark of landmarks) {
            ctx.beginPath();
            ctx.arc(
                landmark.x * ctx.canvas.width,
                landmark.y * ctx.canvas.height,
                3,
                0,
                2 * Math.PI
            );
            ctx.fill();
        }
        
        // Draw connections (simplified)
        const connections = [
            [0, 1], [1, 2], [2, 3], [3, 4], // Thumb
            [0, 5], [5, 6], [6, 7], [7, 8], // Index
            [9, 10], [10, 11], [11, 12], // Middle
            [13, 14], [14, 15], [15, 16], // Ring
            [17, 18], [18, 19], [19, 20], // Pinky
        ];
        
        ctx.beginPath();
        for (const [start, end] of connections) {
            const startPoint = landmarks[start];
            const endPoint = landmarks[end];
            
            ctx.moveTo(
                startPoint.x * ctx.canvas.width,
                startPoint.y * ctx.canvas.height
            );
            ctx.lineTo(
                endPoint.x * ctx.canvas.width,
                endPoint.y * ctx.canvas.height
            );
        }
        ctx.stroke();
    }
    
    recognizeGesture(landmarks) {
        // Simple gesture recognition
        const thumbTip = landmarks[4];
        const indexTip = landmarks[8];
        const middleTip = landmarks[12];
        const ringTip = landmarks[16];
        const pinkyTip = landmarks[20];
        
        const indexBase = landmarks[5];
        const middleBase = landmarks[9];
        const ringBase = landmarks[13];
        const pinkyBase = landmarks[17];
        
        // Check if fingers are extended
        const indexUp = indexTip.y < indexBase.y;
        const middleUp = middleTip.y < middleBase.y;
        const ringUp = ringTip.y < ringBase.y;
        const pinkyUp = pinkyTip.y < pinkyBase.y;
        
        // Gesture patterns
        if (indexUp && !middleUp && !ringUp && !pinkyUp) {
            return 'point';
        } else if (indexUp && middleUp && !ringUp && !pinkyUp) {
            return 'peace';
        } else if (indexUp && middleUp && ringUp && pinkyUp) {
            return 'open_hand';
        } else if (!indexUp && !middleUp && !ringUp && !pinkyUp) {
            return 'fist';
        }
        
        return null;
    }
    
    handleGesture(gesture) {
        this.currentGesture = gesture;
        
        // Clear previous gesture timeout
        if (this.gestureTimeout) {
            clearTimeout(this.gestureTimeout);
        }
        
        // Show gesture indicator
        this.showGestureIndicator(gesture);
        
        // Handle gesture commands
        switch (gesture) {
            case 'open_hand':
                this.processVoiceCommand('wave hello');
                break;
            case 'peace':
                this.processVoiceCommand('dance');
                break;
            case 'point':
                this.processVoiceCommand('jump');
                break;
            case 'fist':
                this.processVoiceCommand('yes');
                break;
        }
        
        // Reset gesture after timeout
        this.gestureTimeout = setTimeout(() => {
            this.currentGesture = null;
            this.hideGestureIndicator();
        }, 2000);
    }

    