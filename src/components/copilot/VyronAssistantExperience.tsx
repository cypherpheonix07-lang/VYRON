import { useCallback, useEffect, useRef, useState } from "react";
import {
  Camera, CameraOff, CheckCircle2, Copy, Mic, MicOff, Radio,
  ShieldCheck, Smartphone, Sparkles, Volume2, VolumeX, Zap,
} from "lucide-react";
import { CopilotFullScreenStudio } from "./CopilotFullScreenStudio";
import { useAppMode } from "@/state/mode/useAppMode";
import { copilotStore } from "@/state/copilot/copilotStore";
import { copilotActionEngine } from "@/services/copilot/copilotActionEngine";

type PersonaId = "jarvis" | "friday" | "edith" | "karen" | "veronica";
type GestureName = "OPEN_PALM" | "THUMBS_UP" | "INDEX_UP" | "INDEX_DOWN" | "PEACE" | "CALL_ME" | "FIST";
interface Landmark { x: number; y: number; z?: number }
interface HandResult { landmarks?: Landmark[][]; handedness?: Array<Array<{ score?: number }>> }
interface HandLandmarkerInstance {
  detectForVideo(video: HTMLVideoElement, timestampMs: number): HandResult;
  close?: () => void;
}
interface MediaPipeVisionModule {
  FilesetResolver: { forVisionTasks(path: string): Promise<unknown> };
  HandLandmarker: {
    createFromOptions(fileset: unknown, options: Record<string, unknown>): Promise<HandLandmarkerInstance>;
  };
}
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

const PERSONAS = [
  { id: "jarvis", name: "J.A.R.V.I.S.", title: "Primary intelligence", description: "Coordinates analysis and system architecture", specialist: "ARCHITECTURE_ANALYST", glyph: "01" },
  { id: "friday", name: "F.R.I.D.A.Y.", title: "Operational intelligence", description: "Monitors platform health and operational signals", specialist: "SYSTEM_DIAGNOSTICS", glyph: "02" },
  { id: "edith", name: "E.D.I.T.H.", title: "Security and permissions", description: "Focuses on security boundaries and governed tools", specialist: "SECURITY_ANALYST", glyph: "03" },
  { id: "karen", name: "K.A.R.E.N.", title: "Guided intelligence", description: "Structures requirements and guided workflows", specialist: "REQUIREMENTS_ANALYST", glyph: "04" },
  { id: "veronica", name: "V.E.R.O.N.I.C.A.", title: "Engineering systems", description: "Produces engineering reports and system deliverables", specialist: "REPORT_GENERATOR", glyph: "05" },
] as const;

const MEDIAPIPE_MODULE_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/vision_bundle.mjs";
const MEDIAPIPE_WASM_URL = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm";
const HAND_MODEL_URL = "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";
const distance = (a: Landmark, b: Landmark) => Math.hypot(a.x - b.x, a.y - b.y, (a.z || 0) - (b.z || 0));

function classifyHand(points: Landmark[]): GestureName | null {
  if (points.length < 21) return null;
  const up = (tip: number, pip: number, mcp: number): boolean => {
    const tipPoint = points[tip];
    const pipPoint = points[pip];
    const mcpPoint = points[mcp];
    return Boolean(tipPoint && pipPoint && mcpPoint &&
      tipPoint.y < pipPoint.y - 0.025 && tipPoint.y < mcpPoint.y - 0.06);
  };
  const down = (tip: number, pip: number, mcp: number): boolean => {
    const tipPoint = points[tip];
    const pipPoint = points[pip];
    const mcpPoint = points[mcp];
    return Boolean(tipPoint && pipPoint && mcpPoint &&
      tipPoint.y > pipPoint.y + 0.025 && tipPoint.y > mcpPoint.y + 0.04);
  };
  const thumbTip = points[4];
  const thumbIp = points[3];
  const thumbMcp = points[5];
  if (!thumbTip || !thumbIp || !thumbMcp) return null;
  const index = up(8, 6, 5);
  const middle = up(12, 10, 9);
  const ring = up(16, 14, 13);
  const pinky = up(20, 18, 17);
  const thumbExtended = distance(thumbTip, thumbMcp) > distance(thumbIp, thumbMcp) * 1.2;
  const thumbUp = thumbTip.y < thumbIp.y - 0.1;
  if (thumbUp && !index && !middle && !ring && !pinky) return "THUMBS_UP";
  if (index && middle && ring && pinky && thumbExtended) return "OPEN_PALM";
  if (index && middle && !ring && !pinky) return "PEACE";
  if (thumbExtended && pinky && !index && !middle && !ring) return "CALL_ME";
  if (index && !middle && !ring && !pinky) return "INDEX_UP";
  if (down(8, 6, 5) && !middle && !ring && !pinky) return "INDEX_DOWN";
  if (!index && !middle && !ring && !pinky && !thumbExtended) return "FIST";
  return null;
}

function personaForSpecialist(specialist?: string): PersonaId {
  return PERSONAS.find((persona) => persona.specialist === specialist)?.id || "jarvis";
}

function speechRecognitionConstructor(): SpeechRecognitionConstructor | undefined {
  const w = window as typeof window & {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition;
}

export function VyronAssistantExperience() {
  const { mode } = useAppMode();
  const [selectedPersona, setSelectedPersona] = useState<PersonaId>(() =>
    personaForSpecialist(copilotStore.getSession(mode).activeSpecialist),
  );
  const [introVisible, setIntroVisible] = useState(true);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraBusy, setCameraBusy] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [locked, setLocked] = useState(false);
  const [feedback, setFeedback] = useState("Controls are idle. Enable the camera only when you want gesture control.");
  const [lastGesture, setLastGesture] = useState("");
  const [phoneUrl, setPhoneUrl] = useState("");
  const [copyState, setCopyState] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const landmarkerRef = useRef<HandLandmarkerInstance | null>(null);
  const animationRef = useRef<number | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const candidateRef = useRef<{ name: GestureName | null; count: number }>({ name: null, count: 0 });
  const activeGestureRef = useRef<GestureName | null>(null);
  const neutralFramesRef = useRef(0);
  const lastGestureAtRef = useRef(0);
  const lastVideoTimeRef = useRef(-1);

  useEffect(() => {
    const session = copilotStore.getSession(mode);
    const matchingPersona = PERSONAS.find((persona) => persona.specialist === session.activeSpecialist);
    if (matchingPersona) {
      setSelectedPersona(matchingPersona.id);
    } else {
      setSelectedPersona("jarvis");
      copilotStore.setActiveSpecialist(mode, PERSONAS[0].specialist);
    }
  }, [mode]);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("vyron.reactor.intro.seen.v1") === "true") {
        setIntroVisible(false);
        return;
      }
    } catch {
      // Continue with the intro when session storage is unavailable.
    }
    const timer = window.setTimeout(() => {
      try { sessionStorage.setItem("vyron.reactor.intro.seen.v1", "true"); } catch { /* optional */ }
      setIntroVisible(false);
    }, 4200);
    return () => window.clearTimeout(timer);
  }, []);

  const stopVoice = useCallback(() => {
    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    try { recognition?.abort(); } catch { /* Browser may already have ended it. */ }
    setVoiceActive(false);
  }, []);

  const startVoice = useCallback(() => {
    const Recognition = speechRecognitionConstructor();
    if (!Recognition) {
      setFeedback("Speech recognition is unavailable in this browser. Use the on-screen text input.");
      return;
    }
    stopVoice();
    try {
      const recognition = new Recognition();
      recognition.lang = navigator.language || "en-US";
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.onresult = (event) => {
        const transcript = Array.from(event.results).map((item) => item[0]?.transcript || "").join(" ").trim();
        if (transcript) {
          window.dispatchEvent(new CustomEvent("vyron:voice-transcript", { detail: { transcript } }));
          setFeedback("Voice captured. Review the inserted text and press Send when ready.");
        }
      };
      recognition.onerror = (event) => {
        setFeedback("Voice input ended: " + (event.error || "browser speech error"));
        setVoiceActive(false);
      };
      recognition.onend = () => {
        if (recognitionRef.current === recognition) {
          recognitionRef.current = null;
          setVoiceActive(false);
        }
      };
      recognitionRef.current = recognition;
      recognition.start();
      setVoiceActive(true);
      setFeedback("Listening. Review the recognized text before sending it.");
    } catch (error) {
      setVoiceActive(false);
      setFeedback(error instanceof Error ? error.message : "Could not start speech recognition.");
    }
  }, [stopVoice]);

  const stopSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }, []);

  const speakLastResponse = useCallback(() => {
    if (!(typeof window !== "undefined" && "speechSynthesis" in window)) {
      setFeedback("Speech output is unavailable in this browser.");
      return;
    }
    const lastAssistantMessage = [...copilotStore.getSession(mode).messages]
      .reverse()
      .find((message) => message.sender === "ASSISTANT");
    if (!lastAssistantMessage?.text.trim()) {
      setFeedback("There is no assistant response to read yet.");
      return;
    }
    const plainText = lastAssistantMessage.text
      .replace(/```[\s\S]*?```/g, " Code block omitted. ")
      .replace(/[`*_>#]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 4500);
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(plainText);
    utterance.lang = navigator.language || "en-US";
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => {
      setSpeaking(false);
      setFeedback("Speech output stopped or was interrupted by the browser.");
    };
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
    setFeedback("Reading the latest assistant response aloud.");
  }, [mode]);
  const stopCamera = useCallback(() => {
    if (animationRef.current !== null) cancelAnimationFrame(animationRef.current);
    animationRef.current = null;
    landmarkerRef.current?.close?.();
    landmarkerRef.current = null;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    setCameraActive(false);
    candidateRef.current = { name: null, count: 0 };
    activeGestureRef.current = null;
    setFeedback("Gesture camera stopped. Camera tracks have been released.");
  }, []);

  const executeGesture = useCallback(async (gesture: GestureName, confidence: number) => {
    setLastGesture(gesture.replace(/_/g, " ") + " · " + Math.round(confidence * 100) + "%");
    if (gesture === "OPEN_PALM") {
      stopVoice();
      stopSpeech();
      const pending = copilotActionEngine.getPendingApprovals().filter((action) => action.mode === mode);
      const pendingAction = pending.length === 1 ? pending[0] : undefined;
      if (pendingAction) {
        copilotActionEngine.rejectAction(pendingAction.id, "Rejected using the open-palm stop gesture.");
        setFeedback("Stop gesture recognized. Voice stopped and the single pending approval was rejected. A running AI response is not interrupted by this gesture.");
      } else {
        setFeedback("Stop gesture recognized. Voice stopped. No single pending approval was selected.");
      }
      return;
    }
    if (gesture === "THUMBS_UP") {
      const pending = copilotActionEngine.getPendingApprovals().filter((action) => action.mode === mode);
      const pendingAction = pending.length === 1 ? pending[0] : undefined;
      const card = document.getElementById("vyron-pending-approval");
      const visible = Boolean(card && card.getBoundingClientRect().height > 0);
      if (confidence >= 0.9 && pendingAction && visible && card?.innerText.includes(pendingAction.label)) {
        try {
          await copilotActionEngine.approveAction(pendingAction.id);
          setFeedback("Thumbs-up recognized. The single visible pending action was approved and dispatched.");
        } catch (error) {
          setFeedback(error instanceof Error ? error.message : "Approval gesture failed.");
        }
      } else {
        setFeedback("Thumbs-up recognized, but no single visible pending approval met the confirmation checks. Use the on-screen approval card.");
      }
      return;
    }
    if (gesture === "INDEX_UP" || gesture === "INDEX_DOWN") {
      document.getElementById("vyron-copilot-chat-stream")?.scrollBy({
        top: gesture === "INDEX_UP" ? -360 : 360,
        behavior: "smooth",
      });
      setFeedback(gesture === "INDEX_UP" ? "Scrolled conversation upward." : "Scrolled conversation downward.");
      return;
    }
    if (gesture === "PEACE") {
      setDockCollapsed((current) => !current);
      setFeedback("Control dock visibility toggled.");
      return;
    }
    if (gesture === "CALL_ME") {
      startVoice();
      return;
    }
    if (gesture === "FIST") {
      stopVoice();
      stopSpeech();
      stopCamera();
      setLocked(true);
      setFeedback("Sleep lock enabled. Camera and voice input have been stopped. Tap Resume to return to the assistant.");
    }
  }, [mode, startVoice, stopVoice, stopSpeech, stopCamera]);

  const startCamera = useCallback(async () => {
    if (cameraBusy || cameraActive || !videoRef.current) return;
    setCameraBusy(true);
    setFeedback("Requesting camera permission…");
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Camera access requires HTTPS (or localhost) and a supported browser.");
      }
      const video = videoRef.current;
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 24, max: 30 } },
      });
      streamRef.current = stream;
      video.srcObject = stream;
      await video.play();

      setFeedback("Loading the hand-landmark model…");
      const visionModule = (await import(/* @vite-ignore */ MEDIAPIPE_MODULE_URL)) as MediaPipeVisionModule;
      const vision = await visionModule.FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);
      let landmarker: HandLandmarkerInstance;
      try {
        landmarker = await visionModule.HandLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: HAND_MODEL_URL, delegate: "GPU" },
          runningMode: "VIDEO",
          numHands: 1,
          minHandDetectionConfidence: 0.75,
          minHandPresenceConfidence: 0.75,
          minTrackingConfidence: 0.75,
        });
      } catch {
        landmarker = await visionModule.HandLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: HAND_MODEL_URL, delegate: "CPU" },
          runningMode: "VIDEO",
          numHands: 1,
          minHandDetectionConfidence: 0.75,
          minHandPresenceConfidence: 0.75,
          minTrackingConfidence: 0.75,
        });
      }
      landmarkerRef.current = landmarker;
      setCameraActive(true);
      setFeedback("Gesture control active. Hold a gesture steadily to activate it.");
      let lastInferenceAt = 0;

      const processFrame = (now: number) => {
        const currentVideo = videoRef.current;
        const currentLandmarker = landmarkerRef.current;
        if (!currentVideo || !currentLandmarker || !streamRef.current) return;
        if (document.visibilityState === "visible" && currentVideo.readyState >= 2 &&
            currentVideo.currentTime !== lastVideoTimeRef.current && now - lastInferenceAt >= 85) {
          lastVideoTimeRef.current = currentVideo.currentTime;
          lastInferenceAt = now;
          try {
            const result = currentLandmarker.detectForVideo(currentVideo, now);
            const points = result.landmarks?.[0];
            const confidence = result.handedness?.[0]?.[0]?.score ?? 0;
            const gesture = points && confidence >= 0.82 ? classifyHand(points) : null;
            if (!gesture) {
              candidateRef.current = { name: null, count: 0 };
              neutralFramesRef.current += 1;
              if (neutralFramesRef.current >= 3) activeGestureRef.current = null;
            } else {
              neutralFramesRef.current = 0;
              candidateRef.current = candidateRef.current.name === gesture
                ? { name: gesture, count: candidateRef.current.count + 1 }
                : { name: gesture, count: 1 };
              if (candidateRef.current.count >= 4 && activeGestureRef.current !== gesture &&
                  now - lastGestureAtRef.current >= 1300) {
                activeGestureRef.current = gesture;
                lastGestureAtRef.current = now;
                void executeGesture(gesture, confidence);
              }
            }
          } catch {
            setFeedback("Hand tracking paused after a frame error. Stop and restart gesture control.");
          }
        }
        animationRef.current = requestAnimationFrame(processFrame);
      };
      animationRef.current = requestAnimationFrame(processFrame);
    } catch (error) {
      stopCamera();
      setFeedback(error instanceof Error ? error.message : "Unable to initialize hand gesture control.");
    } finally {
      setCameraBusy(false);
    }
  }, [cameraActive, cameraBusy, executeGesture, stopCamera]);

  useEffect(() => () => {
    try { recognitionRef.current?.abort(); } catch { /* optional cleanup */ }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (animationRef.current !== null) cancelAnimationFrame(animationRef.current);
    landmarkerRef.current?.close?.();
    streamRef.current?.getTracks().forEach((track) => track.stop());
  }, []);

  useEffect(() => () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, [mode]);

  useEffect(() => {
    const stopWhenHidden = () => {
      if (document.visibilityState === "hidden" && streamRef.current) stopCamera();
    };
    document.addEventListener("visibilitychange", stopWhenHidden);
    return () => document.removeEventListener("visibilitychange", stopWhenHidden);
  }, [stopCamera]);

  const selectPersona = (persona: (typeof PERSONAS)[number]) => {
    setSelectedPersona(persona.id);
    copilotStore.setActiveSpecialist(mode, persona.specialist);
    setFeedback(persona.name + " selected · " + persona.title);
  };

  const sharePhoneLink = async () => {
    const url = window.location.origin + "/app/chat";
    if (["localhost", "127.0.0.1"].includes(window.location.hostname)) {
      setPhoneUrl("");
      setCopyState("This is a localhost URL and cannot be opened from your phone. Publish the app over HTTPS first.");
      return;
    }
    setPhoneUrl(url);
    try {
      if (navigator.share) {
        await navigator.share({ title: "VYRON Assistant", text: "Open the VYRON command center", url });
        setCopyState("Shared");
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setCopyState("Link copied");
      } else {
        setCopyState("Copy the URL shown below");
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setCopyState("Share unavailable — copy the URL below");
    }
  };

  const replayIntro = () => {
    try { sessionStorage.removeItem("vyron.reactor.intro.seen.v1"); } catch { /* optional */ }
    setIntroVisible(true);
    window.setTimeout(() => {
      try { sessionStorage.setItem("vyron.reactor.intro.seen.v1", "true"); } catch { /* optional */ }
      setIntroVisible(false);
    }, 4200);
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#070C0B] text-slate-100">
      <style>{[
        ".vyron-reactor-stage{perspective:1000px;transform-style:preserve-3d}",
        ".vyron-reactor-core{transform-style:preserve-3d;animation:vyron-core-breathe 2.8s ease-in-out infinite}",
        ".vyron-reactor-ring{position:absolute;inset:12%;border:1px solid rgba(85,220,255,.62);border-radius:50%;box-shadow:0 0 22px rgba(0,195,255,.18),inset 0 0 20px rgba(0,195,255,.1)}",
        ".vyron-reactor-ring-a{transform:rotateX(70deg);animation:vyron-ring-spin 7s linear infinite}",
        ".vyron-reactor-ring-b{transform:rotateY(70deg) rotateZ(25deg);animation:vyron-ring-spin 9s linear infinite reverse}",
        ".vyron-reactor-ring-c{transform:rotateX(28deg) rotateY(54deg);animation:vyron-ring-spin 12s linear infinite}",
        ".vyron-reactor-glow{background:radial-gradient(circle,rgba(26,208,255,.95) 0%,rgba(16,115,220,.35) 28%,transparent 68%);filter:blur(2px)}",
        ".vyron-bootbar{animation:vyron-boot 4s ease-in-out forwards}",
        "@keyframes vyron-core-breathe{0%,100%{transform:scale(.88) rotateY(0deg);opacity:.78}50%{transform:scale(1.08) rotateY(180deg);opacity:1}}",
        "@keyframes vyron-ring-spin{from{rotate:0deg}to{rotate:360deg}}",
        "@keyframes vyron-boot{from{transform:scaleX(0)}to{transform:scaleX(1)}}",
        "@media(prefers-reduced-motion:reduce){.vyron-reactor-core,.vyron-reactor-ring-a,.vyron-reactor-ring-b,.vyron-reactor-ring-c,.vyron-bootbar{animation:none!important}}",
      ].join("\n")}</style>

      {introVisible && (
        <div className="fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-[#020711] px-6">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(10,93,157,.24),transparent_42%)]" />
          <div className="relative flex w-full max-w-xl flex-col items-center text-center">
            <div className="vyron-reactor-stage relative mb-10 h-64 w-64 sm:h-72 sm:w-72">
              <div className="vyron-reactor-core absolute inset-0">
                <div className="vyron-reactor-ring vyron-reactor-ring-a" />
                <div className="vyron-reactor-ring vyron-reactor-ring-b" />
                <div className="vyron-reactor-ring vyron-reactor-ring-c" />
                <div className="vyron-reactor-glow absolute inset-[24%] rounded-full" />
                <div className="absolute inset-[39%] rounded-full border border-cyan-200/80 bg-cyan-300/15 shadow-[0_0_55px_rgba(34,211,238,.85)]" />
              </div>
            </div>
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[.45em] text-cyan-300">VYRON · Cognitive Systems</p>
            <h1 className="text-3xl font-semibold tracking-[.16em] text-white sm:text-4xl">SYSTEM ONLINE</h1>
            <p className="mt-3 max-w-sm text-sm text-slate-400">Synchronizing assistant identities, context and governed execution.</p>
            <div className="mt-8 h-px w-56 overflow-hidden bg-white/10">
              <div className="vyron-bootbar h-full w-full origin-left bg-cyan-300" />
            </div>
            <button
              onClick={() => {
                try { sessionStorage.setItem("vyron.reactor.intro.seen.v1", "true"); } catch { /* optional */ }
                setIntroVisible(false);
              }}
              className="mt-8 rounded-full border border-cyan-300/40 px-5 py-2 text-xs font-semibold text-cyan-100 transition hover:bg-cyan-300/10"
            >
              Skip initialization
            </button>
          </div>
        </div>
      )}

      <div className="border-b border-cyan-300/10 bg-[#101A18]/95 px-3 py-3 backdrop-blur-xl sm:px-5">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid size-10 shrink-0 place-items-center rounded-xl border border-cyan-300/25 bg-cyan-300/10 text-cyan-200">
              <Sparkles className="size-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold tracking-[.18em]">VYRON</span>
                <span className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-2 py-0.5 text-[9px] font-semibold tracking-widest text-emerald-300">ASSISTANT ONLINE</span>
              </div>
              <p className="truncate text-[11px] text-slate-400">Five intelligence identities · Governed Copilot</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={replayIntro} className="rounded-lg border border-white/10 px-3 py-2 text-[11px] text-slate-300 hover:border-cyan-300/40 hover:text-cyan-100">Replay boot</button>
            <button onClick={sharePhoneLink} className="inline-flex items-center gap-2 rounded-lg border border-cyan-300/30 bg-cyan-300/10 px-3 py-2 text-[11px] font-semibold text-cyan-100 hover:bg-cyan-300/15">
              <Smartphone className="size-3.5" /> Phone link
            </button>
          </div>
        </div>

        {!phoneUrl && copyState && (
          <p role="status" className="mx-auto mt-3 max-w-[1600px] rounded-lg border border-amber-300/20 bg-amber-300/5 px-3 py-2 text-[11px] text-amber-100">
            {copyState}
          </p>
        )}

        {phoneUrl && (
          <div className="mx-auto mt-3 flex max-w-[1600px] flex-wrap items-center gap-2 rounded-lg border border-cyan-300/20 bg-cyan-300/5 px-3 py-2 text-[11px]">
            <span className="text-slate-400">Open this assistant on your phone (sign in there):</span>
            <a href={phoneUrl} className="break-all font-mono text-cyan-200 underline underline-offset-2">{phoneUrl}</a>
            <button
              onClick={async () => {
                try { await navigator.clipboard.writeText(phoneUrl); setCopyState("Link copied"); }
                catch { setCopyState("Select and copy the URL"); }
              }}
              className="inline-flex items-center gap-1 rounded-md border border-white/10 px-2 py-1 text-slate-200"
            >
              <Copy className="size-3" /> Copy
            </button>
            {copyState && <span className="text-emerald-300">{copyState}</span>}
          </div>
        )}

        <div className="mx-auto mt-4 max-w-[1600px]">
          <div className="mb-2 flex items-center justify-between gap-2">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[.28em] text-slate-500">Select intelligence profile</p>
              <p className="mt-1 text-[11px] text-slate-400">{PERSONAS.find((persona) => persona.id === selectedPersona)?.description}</p>
            </div>
            <button onClick={() => setDockCollapsed((current) => !current)} className="rounded-lg border border-white/10 px-3 py-1.5 text-[10px] text-slate-300" aria-expanded={!dockCollapsed}>
              {dockCollapsed ? "Show profiles" : "Hide profiles"}
            </button>
          </div>
          {!dockCollapsed && (
            <div className="flex snap-x gap-2 overflow-x-auto pb-1">
              {PERSONAS.map((persona) => {
                const active = persona.id === selectedPersona;
                return (
                  <button
                    key={persona.id}
                    onClick={() => selectPersona(persona)}
                    aria-pressed={active}
                    className={"min-w-[148px] snap-start rounded-xl border px-3 py-2.5 text-left transition sm:min-w-[176px] " +
                      (active ? "border-cyan-300/55 bg-cyan-300/10 shadow-[0_0_22px_rgba(34,211,238,.08)]" : "border-white/10 bg-white/[.025] hover:border-cyan-300/30")}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[9px] text-slate-500">{persona.glyph}</span>
                      {active && <CheckCircle2 className="size-3.5 text-cyan-200" />}
                    </div>
                    <p className={"mt-1 text-xs font-bold tracking-wide " + (active ? "text-cyan-100" : "text-slate-200")}>{persona.name}</p>
                    <p className="mt-1 text-[10px] text-slate-500">{persona.title}</p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="mx-auto mt-3 flex max-w-[1600px] flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={() => cameraActive ? stopCamera() : void startCamera()} disabled={cameraBusy} className="inline-flex items-center gap-2 rounded-lg border border-cyan-300/30 bg-cyan-300/10 px-3 py-2 text-[11px] font-semibold text-cyan-100 disabled:opacity-50">
              {cameraActive ? <CameraOff className="size-3.5" /> : <Camera className="size-3.5" />}
              {cameraBusy ? "Starting camera…" : cameraActive ? "Stop gestures" : "Enable hand gestures"}
            </button>
            <button onClick={() => voiceActive ? stopVoice() : startVoice()} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-[11px] text-slate-200 hover:border-cyan-300/30">
              {voiceActive ? <MicOff className="size-3.5" /> : <Mic className="size-3.5" />}
              {voiceActive ? "Stop voice" : "Voice input"}
            </button>
            <button onClick={() => speaking ? stopSpeech() : speakLastResponse()} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-[11px] text-slate-200 hover:border-cyan-300/30">
              {speaking ? <VolumeX className="size-3.5" /> : <Volume2 className="size-3.5" />}
              {speaking ? "Stop speech" : "Read last answer"}
            </button>
            <button onClick={() => setDockCollapsed((current) => !current)} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-[11px] text-slate-200">
              <Radio className="size-3.5" /> Controls
            </button>
          </div>
          <div className="flex items-center gap-2 text-[10px] text-slate-500">
            <ShieldCheck className="size-3.5 text-emerald-300" /> Camera is opt-in · no video recording or upload
          </div>
        </div>

        <div className={cameraActive ? "mx-auto mt-3 flex max-w-[1600px] flex-wrap items-center gap-3 rounded-xl border border-cyan-300/15 bg-black/20 p-2" : "hidden"}>
          <video ref={videoRef} autoPlay muted playsInline className="h-20 w-28 rounded-lg bg-black object-cover" />
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-bold uppercase tracking-widest text-cyan-200">Hand tracking active</p>
            <p className="mt-1 text-[11px] text-slate-300">{feedback}</p>
            {lastGesture && <p className="mt-1 font-mono text-[10px] text-emerald-300">Last gesture: {lastGesture}</p>}
          </div>
          <button onClick={stopCamera} className="rounded-lg border border-white/10 px-3 py-2 text-[10px] text-slate-300">Turn camera off</button>
        </div>
        {!cameraActive && <p className="mx-auto mt-2 max-w-[1600px] text-[10px] text-slate-500">{feedback}</p>}
      </div>

      <div className="mx-auto max-w-[1600px] px-2 py-3 sm:px-4">
        <CopilotFullScreenStudio />
      </div>

      {locked && (
        <div className="fixed inset-0 z-[120] grid place-items-center bg-[#020711]/95 p-6 backdrop-blur-xl">
          <div className="max-w-sm text-center">
            <div className="mx-auto grid size-16 place-items-center rounded-full border border-cyan-300/30 bg-cyan-300/10 text-cyan-200"><Zap className="size-7" /></div>
            <p className="mt-5 text-xs font-bold uppercase tracking-[.35em] text-cyan-200">VYRON sleeping</p>
            <p className="mt-2 text-sm text-slate-400">The assistant interface is paused. This is a convenience lock, not an authentication boundary.</p>
            <button onClick={() => setLocked(false)} className="mt-6 rounded-full border border-cyan-300/40 bg-cyan-300/10 px-6 py-2.5 text-xs font-semibold text-cyan-100">Resume assistant</button>
          </div>
        </div>
      )}
    </div>
  );
}
