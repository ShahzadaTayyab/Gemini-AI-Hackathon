import React, { useState, useEffect, useRef } from "react";
import KanjiBg from "./components/KanjiBg";
import ProgressRing from "./components/ProgressRing";
import XPBar from "./components/XPBar";
import StepBar from "./components/StepBar";
import AchievementBurst from "./components/AchievementBurst";
import { Module, DailyLesson, MiniAgent, TimeTheme } from "./types";
import {
  BookOpen,
  HelpCircle,
  Trophy,
  Sparkles,
  Send,
  RefreshCw,
  Flame,
  Volume2,
  VolumeX,
  MessageSquare,
  Loader2,
  Brain,
  Network,
  Cpu,
  UserCheck,
  CheckCircle,
  Clock,
  ArrowRight,
  Shield,
  Activity,
  Trash2,
  Download
} from "lucide-react";

function getTimeTheme(): TimeTheme {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) {
    return { label: "朝", en: "Morning", accent: "#c084fc", glow: "rgba(192,132,252,0.15)" };
  }
  if (h >= 12 && h < 18) {
    return { label: "昼", en: "Afternoon", accent: "#818cf8", glow: "rgba(129,140,248,0.15)" };
  }
  return { label: "夜", en: "Night", accent: "#f472b6", glow: "rgba(244,114,182,0.15)" };
}

function renderBeautifulText(text: string, accentColor: string) {
  if (!text) return "";
  
  // Split by newlines to render multi-line markdown elegantly
  const lines = text.split("\n");
  
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, width: "100%" }}>
      {lines.map((line, lineIdx) => {
        const isBullet = line.trim().startsWith("•") || line.trim().startsWith("-") || line.trim().startsWith("*");
        const cleanLine = isBullet ? line.trim().replace(/^[•\-\*]\s*/, "") : line;
        
        const parts: React.ReactNode[] = [];
        let lastIndex = 0;
        const regex = /(\*\*.*?\*\*|`.*?`)/g;
        let match;
        
        while ((match = regex.exec(cleanLine)) !== null) {
          const matchIndex = match.index;
          const matchText = match[0];
          
          if (matchIndex > lastIndex) {
            parts.push(cleanLine.substring(lastIndex, matchIndex));
          }
          
          if (matchText.startsWith("**") && matchText.endsWith("**")) {
            const boldVal = matchText.substring(2, matchText.length - 2);
            parts.push(
              <strong key={`${lineIdx}-${matchIndex}`} style={{ color: "#ffffff", fontWeight: 800, borderBottom: `1px dashed ${accentColor}55`, paddingBottom: 1 }}>
                {boldVal}
              </strong>
            );
          } else if (matchText.startsWith("`") && matchText.endsWith("`")) {
            const codeVal = matchText.substring(1, matchText.length - 1);
            parts.push(
              <code key={`${lineIdx}-${matchIndex}`} style={{ fontFamily: "monospace", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 6, padding: "2px 5px", fontSize: "0.85em", color: "#eab308" }}>
                {codeVal}
              </code>
            );
          }
          
          lastIndex = regex.lastIndex;
        }
        
        if (lastIndex < cleanLine.length) {
          parts.push(cleanLine.substring(lastIndex));
        }

        const renderedContent = parts.length > 0 ? <>{parts}</> : <span>{cleanLine}</span>;

        if (isBullet) {
          return (
            <div key={lineIdx} style={{ display: "flex", alignItems: "flex-start", gap: 8, paddingLeft: 4 }}>
              <span style={{ color: accentColor, fontWeight: "bold", fontSize: 13, marginTop: -1 }}>•</span>
              <span style={{ fontSize: "12px", color: "#cbd5e1" }}>{renderedContent}</span>
            </div>
          );
        }

        return (
          <div key={lineIdx} style={{ minHeight: "1.2em" }}>
            {renderedContent}
          </div>
        );
      })}
    </div>
  );
}

function CodeIDE({ code, language, caption, mockOutput }: { code: string; language: string; caption?: string; mockOutput?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const escapeHtml = (text: string) => {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  };

  const highlightLine = (line: string) => {
    // If it's a comment line (starts with # or // after optional whitespace), highlight the whole thing
    const commentMatch = line.match(/^(\s*)(#|\/\/)(.*)$/);
    if (commentMatch) {
      const [_, spaces, symbol, text] = commentMatch;
      return `${spaces}<span style="color: #64748b; font-style: italic;">${symbol}${escapeHtml(text)}</span>`;
    }

    const keywords = ["def", "class", "return", "import", "from", "print", "const", "let", "var", "function", "if", "else", "for", "in", "while", "select", "where"];
    
    // Match either: string, comment, word, number, non-word symbols, or whitespace
    const tokenRegex = /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|#.*|\/\/.*|[a-zA-Z_][a-zA-Z0-9_]*|\b\d+\b|[^\w\s]+|\s+)/g;
    const tokens = line.match(tokenRegex) || [line];
    
    return tokens.map(token => {
      if (token.startsWith('"') || token.startsWith("'")) {
        return `<span style="color: #a7f3d0;">${escapeHtml(token)}</span>`;
      }
      if (token.startsWith('#') || token.startsWith('//')) {
        return `<span style="color: #64748b; font-style: italic;">${escapeHtml(token)}</span>`;
      }
      if (/^\d+$/.test(token)) {
        return `<span style="color: #c084fc;">${token}</span>`;
      }
      if (keywords.includes(token)) {
        return `<span style="color: #f472b6; font-weight: bold;">${token}</span>`;
      }
      return escapeHtml(token);
    }).join("");
  };

  const lines = code.split("\n");

  const isLanguageLearning = language === "japanese" || language === "linguistics";

  return (
    <div style={{
      marginTop: 18,
      marginBottom: 18,
      borderRadius: 14,
      overflow: "hidden",
      border: isLanguageLearning ? "1px solid rgba(234, 179, 8, 0.15)" : "1px solid rgba(255,255,255,0.08)",
      background: isLanguageLearning ? "rgba(15, 23, 42, 0.45)" : "#090a10",
      boxShadow: isLanguageLearning ? "0 4px 20px rgba(0,0,0,0.25)" : "none"
    }}>
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: isLanguageLearning ? "rgba(234, 179, 8, 0.05)" : "#11121d",
        padding: "10px 16px",
        borderBottom: "1px solid rgba(255,255,255,0.04)"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          {isLanguageLearning ? (
            <>
              <span style={{ fontSize: 14 }}>🗣️</span>
              <span style={{ fontSize: 12, fontWeight: 800, color: "#eab308", letterSpacing: "0.03em" }}>
                PRACTICE BOARD · 会話・表現練習
              </span>
            </>
          ) : (
            <>
              <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#ef4444", display: "inline-block" }} />
              <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#eab308", display: "inline-block" }} />
              <span style={{ width: 10, height: 10, borderRadius: "50%", background: "#22c55e", display: "inline-block" }} />
              <span style={{ marginLeft: 10, fontSize: 11, fontWeight: 700, color: "#94a3b8", fontFamily: "monospace", letterSpacing: "0.02em" }}>
                {language ? `practice_workbook.${language === "python" ? "py" : language === "javascript" ? "js" : language === "sql" ? "sql" : "txt"}` : "practice_workbook.txt"}
              </span>
            </>
          )}
        </div>
        <button
          onClick={handleCopy}
          style={{
            background: "transparent",
            border: "none",
            color: copied ? "#22c55e" : "#64748b",
            fontSize: 11,
            fontWeight: 800,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 4
          }}
        >
          {copied ? "✓ Copied" : isLanguageLearning ? "Copy Vocabulary" : "Copy Source"}
        </button>
      </div>

      <div style={{
        padding: 20,
        overflowX: "auto",
        fontFamily: isLanguageLearning ? "inherit" : "monospace",
        fontSize: isLanguageLearning ? 15 : 13,
        lineHeight: 1.65,
        color: isLanguageLearning ? "#f8fafc" : "#f1f5f9"
      }}>
        {lines.map((line, idx) => (
          <div key={idx} style={{ display: "flex", alignItems: "flex-start", marginBottom: isLanguageLearning ? 8 : 0 }}>
            {!isLanguageLearning && (
              <span style={{ width: 24, userSelect: "none", color: "#475569", textAlign: "right", paddingRight: 12, fontSize: 11, fontFamily: "monospace" }}>
                {idx + 1}
              </span>
            )}
            {isLanguageLearning && (
              <span style={{ color: "#eab308", marginRight: 10, fontSize: 12, marginTop: 4, userSelect: "none" }}>
                ◆
              </span>
            )}
            <pre style={{
              margin: 0,
              whiteSpace: "pre-wrap",
              wordBreak: "break-all",
              fontFamily: "inherit",
              fontWeight: isLanguageLearning ? 500 : "normal"
            }} dangerouslySetInnerHTML={{ __html: highlightLine(line) }} />
          </div>
        ))}
      </div>

      {caption && (
        <div style={{
          padding: "10px 16px",
          background: "rgba(255,255,255,0.01)",
          borderTop: "1px solid rgba(255,255,255,0.03)",
          fontSize: 12,
          color: "#94a3b8",
          lineHeight: 1.5
        }}>
          💡 {caption}
        </div>
      )}

      {mockOutput && (
        <div style={{ borderTop: "1px solid rgba(255,255,255,0.06)", background: "#05060b" }}>
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: isLanguageLearning ? "rgba(234,179,8,0.03)" : "#080910",
            padding: "8px 16px",
            borderBottom: "1px solid rgba(255,255,255,0.03)"
          }}>
            <span style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: "#eab308", boxShadow: "0 0 6px #eab308" }} />
            <span style={{ fontSize: 10, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: isLanguageLearning ? "#eab308" : "#64748b" }}>
              {isLanguageLearning ? "🔊 Translation & Pronunciation Breakdown" : "🖥️ Active Output Console"}
            </span>
          </div>
          <div style={{
            padding: "14px 16px",
            fontFamily: isLanguageLearning ? "inherit" : "monospace",
            fontSize: isLanguageLearning ? 13 : 12,
            color: isLanguageLearning ? "#cbd5e1" : "#34d399",
            background: "rgba(16, 185, 129, 0.01)",
            lineHeight: 1.5
          }}>
            {!isLanguageLearning && <span style={{ color: "#10b981", marginRight: 8, userSelect: "none" }}>&gt;</span>}
            {mockOutput}
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState<"onboard" | "negotiate" | "loading" | "roadmap" | "lesson" | "quiz" | "result">("onboard");
  
  // Negotiation states
  const [isFeasible, setIsFeasible] = useState<boolean>(true);
  const [coordinatorsAssessment, setCoordinatorsAssessment] = useState("");
  const [suggestedAdjustments, setSuggestedAdjustments] = useState("");
  const [negotiationChatMessages, setNegotiationChatMessages] = useState<Array<{ role: "user" | "model"; text: string }>>([]);
  const [negotiationChatInput, setNegotiationChatInput] = useState("");
  const [isNegotiatingLoading, setIsNegotiatingLoading] = useState(false);
  const [isRoadmapSynthesized, setIsRoadmapSynthesized] = useState(false);
  const [isSynthesizing, setIsSynthesizing] = useState(false);

  // User profile metrics
  const [goal, setGoal] = useState("");
  const [timeline, setTimeline] = useState("");
  const [hours, setHours] = useState("");
  const [moduleCount, setModuleCount] = useState<number>(3);
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(1);
  const [burst, setBurst] = useState(false);
  const [err, setErr] = useState("");

  // Roadmap & Multi-Agent system states
  const [resource, setResource] = useState("");
  const [resourceWhy, setResourceWhy] = useState("");
  const [resourceUrl, setResourceUrl] = useState("");
  const [modules, setModules] = useState<Module[]>([]);
  const [currentModuleIndex, setCurrentModuleIndex] = useState(0);
  const [currentDayIndex, setCurrentDayIndex] = useState(0);
  const [expandedModuleIndices, setExpandedModuleIndices] = useState<Record<number, boolean>>({ 0: true });
  
  // Daily Lesson & Agent Lifecycle
  const [activeLesson, setActiveLesson] = useState<DailyLesson | null>(null);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [isDeployingAgent, setIsDeployingAgent] = useState(false);
  const [dayAgentStatus, setDayAgentStatus] = useState<"awaiting" | "active" | "reporting" | "destroyed">("awaiting");

  // On-demand mini-agents list (Active/Destroyed logs)
  const [miniAgents, setMiniAgents] = useState<MiniAgent[]>([]);
  const [miniAgentAlert, setMiniAgentAlert] = useState<string | null>(null);

  // Chat conversation
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<Array<{ role: "user" | "model"; text: string; agentName?: string }>>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Quiz state
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [score, setScore] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");

  // System status / "Hive Mind" logs
  const [systemLogs, setSystemLogs] = useState<string[]>([]);
  const [loadMsg, setLoadMsg] = useState("Activating Central Coordinator...");
  const [hovered, setHovered] = useState<string | null>(null);

  // Speech TTS state
  const [isPlayingTts, setIsPlayingTts] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const theme = getTimeTheme();
  const loadRef = useRef<NodeJS.Timeout | null>(null);

  const normalizedPages = React.useMemo(() => {
    if (activeLesson?.pages && activeLesson.pages.length > 0) {
      return activeLesson.pages;
    }
    // Fallback: build visual page structure out of basic list content
    const pg1 = {
      title: "Core Concepts",
      explanation: activeLesson?.content || [],
    };
    if (activeLesson?.examples && activeLesson.examples.length > 0) {
      const pg2 = {
        title: "Practical Benchmarks",
        explanation: [
          "Let's review these curated reference codes to see the concept in action:"
        ],
        codeSnippet: {
          code: activeLesson.examples.join("\n"),
          language: goal.toLowerCase().includes("python") ? "python" : goal.toLowerCase().includes("japan") ? "text" : "javascript",
          caption: "CURATED DEMONSTRATION"
        }
      };
      return [pg1, pg2];
    }
    return [pg1];
  }, [activeLesson, goal]);

  const LOAD_MSGS = [
    "Establishing Central Agent: 'Sensei Core'...",
    "Sensei Core: Querying internet consensus for standard learning paths...",
    "Sensei Core: Synthesizing top free resources & verification indices...",
    "Spawning Module Agent to map modular day-by-day objectives...",
    "Creating persistent roadmap state in cognitive registers...",
  ];

  useEffect(() => {
    if (screen === "loading") {
      let i = 0;
      setLoadMsg(LOAD_MSGS[0]);
      loadRef.current = setInterval(() => {
        i = (i + 1) % LOAD_MSGS.length;
        setLoadMsg(LOAD_MSGS[i]);
      }, 2000);
    } else {
      if (loadRef.current) clearInterval(loadRef.current);
    }
    return () => {
      if (loadRef.current) clearInterval(loadRef.current);
    };
  }, [screen]);

  // 0. Start Feasibility Negotiation
  async function handleStartNegotiation() {
    if (!goal.trim() || !timeline.trim() || !hours.trim()) {
      setErr("Please specify your ultimate learning goal, target timeline, and daily focus hours.");
      return;
    }
    setErr("");
    setScreen("loading");
    setLoadMsg("Establishing Connection with Sensei Core for Feasibility Diagnostics...");

    try {
      const res = await fetch("/api/negotiate_roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal, timeline, hours, moduleCount }),
      });

      if (!res.ok) {
        throw new Error("Unable to contact Central Coordinator.");
      }

      const data = await res.json();
      setIsFeasible(data.isFeasible);
      setCoordinatorsAssessment(data.coordinatorsAssessment);
      setSuggestedAdjustments(data.suggestedAdjustments);
      setResource(data.resource);
      setResourceUrl(data.resource_url);
      setResourceWhy(data.resourceWhy);
      setModules(data.modules);
      setSystemLogs(data.systemLogs || [
        "[Central Agent: Sensei Core] Initial feasibility assessment indexed.",
        "[Central Agent: Sensei Core] Proposed customizable modular pathway."
      ]);
      setNegotiationChatMessages([
        { role: "model", text: data.coordinatorsAssessment }
      ]);
      setIsRoadmapSynthesized(false);
      setIsSynthesizing(false);
      setScreen("negotiate");
    } catch (e: any) {
      setErr(e.message || "Feasibility handshake failed. Let's try again.");
      setScreen("onboard");
    }
  }

  // 0.1 Send message to shape curriculum with Sensei Core
  async function handleSendNegotiationChat() {
    if (!negotiationChatInput.trim() || isNegotiatingLoading) return;
    const studentMessage = negotiationChatInput;
    setNegotiationChatInput("");
    setIsNegotiatingLoading(true);

    const updatedHistory = [
      ...negotiationChatMessages,
      { role: "user" as const, text: studentMessage }
    ];
    setNegotiationChatMessages(updatedHistory);

    try {
      const res = await fetch("/api/negotiate_roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal,
          timeline,
          hours,
          chatHistory: updatedHistory,
          message: studentMessage
        })
      });

      if (!res.ok) {
        throw new Error("Curriculum reshaping failed.");
      }

      const data = await res.json();
      setIsFeasible(data.isFeasible);
      setCoordinatorsAssessment(data.coordinatorsAssessment);
      setSuggestedAdjustments(data.suggestedAdjustments);
      setResource(data.resource);
      setResourceUrl(data.resource_url);
      setResourceWhy(data.resourceWhy);
      setModules(data.modules);
      setSystemLogs(prev => [
        `[Central Agent: Sensei Core] Reshaping curriculum: "${studentMessage}"`,
        ...(data.systemLogs || [])
      ]);
      setNegotiationChatMessages(prev => [
        ...prev,
        { role: "model", text: data.coordinatorsAssessment }
      ]);
    } catch (e: any) {
      setNegotiationChatMessages(prev => [
        ...prev,
        { role: "model", text: "Sensei Core experienced a momentary cognitive desync. Let us retake our position on the active learning goals." }
      ]);
    } finally {
      setIsNegotiatingLoading(false);
    }
  }

  // 0.15 Synthesize final customized day-by-day roadmap
  async function handleSynthesizeRoadmap() {
    setIsSynthesizing(true);
    setSystemLogs(prev => [
      "[Central Agent: Sensei Core] Compiling student profile preferences into curriculum nodes...",
      ...prev
    ]);

    try {
      const res = await fetch("/api/synthesize_roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal,
          timeline,
          hours,
          moduleCount,
          chatHistory: negotiationChatMessages
        })
      });

      if (!res.ok) {
        throw new Error("Syllabus compilation failed.");
      }

      const data = await res.json();
      setResource(data.resource);
      setResourceUrl(data.resource_url);
      setResourceWhy(data.resourceWhy);
      setModules(data.modules);
      setSystemLogs(prev => [
        "[Central Agent: Sensei Core] Curriculum synthesis complete. Dynamic modules locked in.",
        ...(data.systemLogs || []),
        ...prev
      ]);
      setXp(prev => prev + 25); // Synthesis success bonus!
      setIsRoadmapSynthesized(true);
    } catch (e: any) {
      setErr("Failed to synthesize. Using optimized curriculum fallback.");
      // Fallback
      setIsRoadmapSynthesized(true);
    } finally {
      setIsSynthesizing(false);
    }
  }

  // 0.2 Confirm negotiated plan and deploy Hive
  function handleConfirmPlan() {
    setScreen("loading");
    setLoadMsg("Syncing negotiated modules to Study Hive nodes...");
    setTimeout(() => {
      setCurrentModuleIndex(0);
      setCurrentDayIndex(0);
      setScreen("roadmap");
      setXp(50); // Welcome bonus for deployment
    }, 1500);
  }

  // 0.3 Export current daily lesson to a structured printable vector PDF study guide
  const handleDownloadPdf = () => {
    if (!activeLesson) return;
    const activeModule = modules[currentModuleIndex] || { title: "Custom Module" };
    
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      alert("Please allow pop-ups to open the PDF study guide.");
      return;
    }

    const pagesHtml = normalizedPages.map((page, pIdx) => `
      <div class="page-container">
        <div class="page-header">
          <span>SECTION ${pIdx + 1} OF ${normalizedPages.length}</span>
          <span>SUBTOPIC: ${page.title}</span>
        </div>
        
        <h2 style="font-size: 22px; color: #0f172a; border-bottom: 2px solid #f1f5f9; padding-bottom: 8px; margin-top: 0;">
          ${page.title}
        </h2>
        
        <div class="explanation-section" style="margin-top: 14px;">
          ${page.explanation.map(para => `<p style="font-size: 14px; color: #334155; line-height: 1.6; margin-bottom: 12px; text-align: justify;">${para}</p>`).join("")}
        </div>

        ${page.codeSnippet ? `
          <div class="snippet-box ${page.codeSnippet.language === "japanese" ? "lang-japanese" : ""}" style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; margin: 20px 0; padding: 16px;">
            <div class="snippet-title" style="font-weight: 800; font-size: 11px; text-transform: uppercase; color: #475569; border-bottom: 1px solid #cbd5e1; padding-bottom: 6px; margin-bottom: 10px; letter-spacing: 0.05em;">
              ${page.codeSnippet.language === "japanese" ? "🗣️ PRACTICE DIALOGUE & EXPRESSIONS BREAKDOWN" : `💻 MASTERCLASS IMPLEMENTATION GUIDE (.${page.codeSnippet.language})`}
            </div>
            <pre class="code-lines" style="font-family: monospace; white-space: pre-wrap; font-size: 14px; font-weight: 500; color: #0f172a; margin: 0; line-height: 1.5;">${page.codeSnippet.code}</pre>
            ${page.codeSnippet.caption ? `<div class="caption" style="font-size: 12px; color: #64748b; margin-top: 10px; font-style: italic;">💡 ${page.codeSnippet.caption}</div>` : ""}
            ${page.codeSnippet.mockOutput ? `
              <div class="output-box" style="margin-top: 12px; background: #e2e8f0; border-radius: 6px; padding: 12px;">
                <div class="output-title" style="font-size: 10px; font-weight: 800; color: #475569; text-transform: uppercase; margin-bottom: 4px; letter-spacing: 0.05em;">
                  ${page.codeSnippet.language === "japanese" ? "🔊 Translation / Meaning Breakdown:" : "Expected Terminal Output:"}
                </div>
                <div class="output-content" style="font-weight: 600; color: #0f172a; font-size: 13px;">${page.codeSnippet.mockOutput}</div>
              </div>
            ` : ""}
          </div>
        ` : ""}
      </div>
    `).join("");

    const quizHtml = activeLesson.quiz.map((q, qi) => `
      <div class="quiz-item" style="margin-bottom: 20px; background: #f8fafc; padding: 16px; border-radius: 8px; border: 1px solid #e2e8f0;">
        <p class="quiz-question" style="margin: 0 0 10px 0; font-size: 14px; font-weight: 700; color: #0f172a;">Q${qi + 1}: ${q.q}</p>
        <ul class="quiz-options" style="list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: 1fr; gap: 8px;">
          ${q.options.map((opt, oi) => `
            <li style="font-size: 13px; color: #475569; padding: 8px 12px; background: #fff; border: 1px solid #cbd5e1; border-radius: 4px; display: flex; align-items: center; gap: 8px;">
              <span style="font-family: monospace; font-weight: bold; color: ${oi === q.answer ? "#16a34a" : "#94a3b8"}">${oi === q.answer ? "✓ [ CORRECT ]" : "  [   ]    "}</span> ${opt}
            </li>
          `).join("")}
        </ul>
      </div>
    `).join("");

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${activeLesson.title} - Textbook Study Guide</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
            body {
              font-family: 'Inter', sans-serif;
              color: #1e293b;
              background: #fff;
              margin: 0;
              padding: 40px;
              line-height: 1.6;
            }
            .header {
              border-bottom: 3px solid #0f172a;
              padding-bottom: 18px;
              margin-bottom: 30px;
            }
            .meta-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 12px;
              font-size: 13px;
              margin-top: 14px;
              color: #475569;
              background: #f8fafc;
              padding: 12px 16px;
              border-radius: 6px;
              border: 1px solid #e2e8f0;
            }
            .page-container {
              page-break-after: always;
              margin-bottom: 40px;
              border-bottom: 1px solid #cbd5e1;
              padding-bottom: 30px;
            }
            .page-header {
              display: flex;
              justify-content: space-between;
              font-size: 10px;
              font-weight: 700;
              color: #94a3b8;
              border-bottom: 1px solid #f1f5f9;
              padding-bottom: 6px;
              margin-bottom: 16px;
              text-transform: uppercase;
              letter-spacing: 0.05em;
            }
            .lang-japanese {
              border-left: 4px solid #eab308 !important;
              background: #fffdf5 !important;
            }
            .quiz-section {
              page-break-before: always;
              margin-top: 40px;
            }
            @media print {
              body { padding: 0; }
              .page-container { page-break-after: always; }
              .quiz-section { page-break-before: always; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div style="display: flex; justify-content: space-between; font-size: 11px; font-weight: 800; color: #64748b; letter-spacing: 0.1em; text-transform: uppercase;">
              <span>SENSEI CORE · ACADEMIC HIVE</span>
              <span>DAY ${activeLesson.dayNumber} TEXTBOOK EXPORT</span>
            </div>
            <h1 style="font-size: 30px; font-weight: 800; color: #0f172a; margin: 10px 0 0 0;">${activeLesson.title}</h1>
            <div class="meta-grid">
              <div><strong>Core Learning Goal:</strong> ${goal}</div>
              <div><strong>Assigned Module:</strong> ${activeModule.title}</div>
              <div><strong>Time Allocation:</strong> ${hours} Hours/Day</div>
              <div><strong>Recommended Consensus Resource:</strong> ${resource || 'Vetted Platform Materials'}</div>
            </div>
          </div>

          ${pagesHtml}

          <div class="quiz-section">
            <h2 style="font-size: 20px; font-weight: 800; color: #0f172a; border-bottom: 2px solid #0f172a; padding-bottom: 8px; margin-bottom: 14px;">
              Assessments & Dialogue Diagnostics
            </h2>
            <p style="font-size: 13px; color: #64748b; margin-bottom: 20px;">Use the diagnostic multiple choice questions below to verify content retention. Correct answers are highlighted with a checkmark.</p>
            ${quizHtml}
          </div>

          <div style="margin-top: 40px; border-top: 1px solid #cbd5e1; padding-top: 12px; text-align: center; font-size: 11px; color: #94a3b8; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase;">
            Generated via Sensei Core Intelligent Mentor · Study Hive Deployed
          </div>

          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
              }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // 1. Core initialization - spawn Central Agent & build roadmap
  async function handleInitializeRoadmap() {
    if (!goal.trim() || !timeline.trim() || !hours.trim()) {
      setErr("Please specify your ultimate learning goal, target timeline, and daily focus hours.");
      return;
    }
    setErr("");
    setScreen("loading");

    try {
      const res = await fetch("/api/initialize_roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ goal, timeline, hours }),
      });

      if (!res.ok) {
        throw new Error("Failed to contact Central Coordinator.");
      }

      const data = await res.json();
      setResource(data.resource);
      setResourceUrl(data.resource_url);
      setResourceWhy(data.resourceWhy);
      setModules(data.modules);
      setSystemLogs(data.systemLogs || [
        "[Central Agent: Sensei Core] Learning Matrix established.",
        "[Central Agent: Sensei Core] Global consensus indexed successfully."
      ]);
      setCurrentModuleIndex(0);
      setCurrentDayIndex(0);
      setScreen("roadmap");
      setXp(50); // Welcome bonus for starting
    } catch (e: any) {
      setErr(e.message || "Central Agent connection failed. Try starting again.");
      setScreen("onboard");
    }
  }

  // 2. Spawn Daily Teaching Agent for current Day
  async function handleDeployDayAgent() {
    if (modules.length === 0) return;
    setIsDeployingAgent(true);
    setDayAgentStatus("awaiting");
    
    const activeModule = modules[currentModuleIndex];
    
    // Add real logs showing agent instantiation
    const spawnLogs = [
      `[Module Agent: '${activeModule.title}'] Spawning Daily Instructor Agent...`,
      `[Daily Agent: Day ${currentDayIndex + 1}] Instantiated. Hydrating teaching components...`
    ];
    setSystemLogs(prev => [...spawnLogs, ...prev]);

    try {
      const res = await fetch("/api/generate_day", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal,
          activeModule,
          dayIndex: currentDayIndex,
          resourceInfo: {
            resource,
            resource_url: resourceUrl,
            resourceWhy
          }
        })
      });

      if (!res.ok) {
        throw new Error("Unable to synthesize day curriculum.");
      }

      const data = await res.json();
      setActiveLesson(data);
      setCurrentPageIndex(0);
      setChatMessages([]);
      setMiniAgents([]);
      setAnswers({});
      setScore(null);
      setFeedback("");

      setTimeout(() => {
        setIsDeployingAgent(false);
        setDayAgentStatus("active");
        setSystemLogs(prev => [
          `[Daily Agent: Day ${currentDayIndex + 1}] Online and fully deployed. Interactive lessons ready.`,
          ...prev
        ]);
        setScreen("lesson");
      }, 1200);

    } catch (err: any) {
      console.error(err);
      setIsDeployingAgent(false);
    }
  }

  // 3. Send message to Day Agent (supporting specialized on-demand explainer mini-agents)
  async function handleSendChatMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!chatInput.trim() || isChatLoading || !activeLesson) return;

    const userText = chatInput.trim();
    setChatInput("");
    setChatMessages(prev => [...prev, { role: "user", text: userText }]);
    setIsChatLoading(true);

    try {
      const res = await fetch("/api/chat_daily", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userText,
          history: chatMessages,
          lessonContext: {
            dayNumber: activeLesson.dayNumber,
            title: activeLesson.title,
            content: activeLesson.content
          },
          goal
        })
      });

      if (res.ok) {
        const data = await res.json();
        
        if (data.spawnedMiniAgent) {
          // A mini-agent was dynamically spawned on-demand for deep concepts!
          const mini = data.spawnedMiniAgent;
          setMiniAgents(prev => [mini, ...prev]);
          setMiniAgentAlert(mini.name);
          
          setSystemLogs(prev => [
            `[ALERT] Spawning temporary 30-Min Micro Agent: '${mini.name}' to address complex inquiry: "${userText}"`,
            ...prev
          ]);

          // Push model reply under the mini agent name
          setChatMessages(prev => [
            ...prev,
            { role: "model", text: data.reply, agentName: mini.name }
          ]);

          // Transition micro agent to active standby monitoring
          setTimeout(() => {
            setMiniAgents(prev => prev.map(m => m.id === mini.id ? { ...m, active: true } : m));
            setSystemLogs(prev => [
              `[CLASSROOM] Specialist Agent '${mini.name}' has integrated into your active Study Hive and remains online for persistent support.`,
              ...prev
            ]);
            setMiniAgentAlert(null);
          }, 3000);

        } else {
          // Regular response from standard Day Agent
          setChatMessages(prev => [
            ...prev,
            { role: "model", text: data.reply }
          ]);
        }

      } else {
        setChatMessages(prev => [
          ...prev,
          { role: "model", text: "Sensei is currently synchronizing logs. Practice active recall!" }
        ]);
      }
    } catch (err) {
      setChatMessages(prev => [
        ...prev,
        { role: "model", text: "Sensei is currently offline meditating. Practice recall!" }
      ]);
    } finally {
      setIsChatLoading(false);
    }
  }

  // 4. Submit daily quiz and report metrics back to Module Agent
  async function handleSubmitQuiz() {
    if (!activeLesson) return;
    
    let currentScore = 0;
    activeLesson.quiz.forEach((q, i) => {
      if (answers[i] === q.answer) currentScore++;
    });

    setScore(currentScore);
    setXp(p => p + currentScore * 20 + 15); // reward XP for corrections & bonus
    setScreen("result");
    setBurst(true);
    setTimeout(() => setBurst(false), 2400);

    setDayAgentStatus("reporting");
    const activeModule = modules[currentModuleIndex];
    
    setSystemLogs(prev => [
      `[Daily Agent: Day ${currentDayIndex + 1}] Logging exam score ${currentScore}/3...`,
      `[Daily Agent: Day ${currentDayIndex + 1}] Reporting retention analytics to Module Agent...`,
      ...prev
    ]);

    try {
      const res = await fetch("/api/report_day", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          score: currentScore,
          goal,
          activeModule,
          dayNumber: currentDayIndex + 1
        })
      });

      if (res.ok) {
        const data = await res.json();
        setFeedback(data.feedback);
      } else {
        setFeedback("Metrics logged. Keep working consistently, you are doing incredible work!");
      }
    } catch {
      setFeedback("Metrics logged. Keep working consistently, you are doing incredible work!");
    } finally {
      // Auto-retire the Day Agent after reporting is finished!
      setTimeout(() => {
        setDayAgentStatus("destroyed");
        setSystemLogs(prev => [
          `[DESTROY] Daily Agent Day ${currentDayIndex + 1} has delivered performance telemetry to Module Agent and has been destroyed.`,
          ...prev
        ]);
      }, 1500);
    }
  }

  // 5. Progress to next day or next module in state
  function handleAdvanceToNextDay() {
    setStreak(s => s + 1);
    
    const activeModule = modules[currentModuleIndex];
    const totalModuleDays = activeModule.estimatedDays;
    const nextDay = currentDayIndex + 1;

    setSystemLogs(prev => [
      `[Central Agent: Sensei Core] Recalibrating learning schedule...`,
      ...prev
    ]);

    if (nextDay >= totalModuleDays) {
      // Complete current module!
      const updatedModules = modules.map((m, idx) => {
        if (idx === currentModuleIndex) return { ...m, status: "completed" as const };
        if (idx === currentModuleIndex + 1) return { ...m, status: "active" as const };
        return m;
      });

      setModules(updatedModules);
      
      setSystemLogs(prev => [
        `[Module Agent: '${activeModule.title}'] Reporting complete resolution to Central Agent!`,
        `[Central Agent: Sensei Core] Module '${activeModule.title}' completely cleared! Spawning next Module Agent...`,
        ...prev
      ]);

      if (currentModuleIndex + 1 < modules.length) {
        setCurrentModuleIndex(currentModuleIndex + 1);
        setCurrentDayIndex(0);
      } else {
        // Complete roadmap!
        setSystemLogs(prev => [
          `[🏆 Central Agent: Sensei Core] Ultimate Goal accomplished. Full matrix fully mastered!`,
          ...prev
        ]);
      }
    } else {
      // Progress to next day in same module
      setCurrentDayIndex(nextDay);
    }

    setActiveLesson(null);
    setAnswers({});
    setScore(null);
    setFeedback("");
    setChatMessages([]);
    setMiniAgents([]);
    setDayAgentStatus("awaiting");
    setScreen("roadmap");
  }

  // TTS Lesson Reader
  const toggleTts = () => {
    if (typeof window === "undefined" || !window.speechSynthesis) {
      alert("TTS not supported.");
      return;
    }

    if (isPlayingTts) {
      window.speechSynthesis.cancel();
      setIsPlayingTts(false);
      return;
    }

    const currentPg = normalizedPages[currentPageIndex];
    if (!currentPg) return;

    const points = currentPg.explanation.join(". ");
    const textToSpeak = `Step ${currentPageIndex + 1}: ${currentPg.title}. ${points}. Please study the demonstration below, then proceed to the next step.`;
    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.rate = 0.95;

    utterance.onend = () => setIsPlayingTts(false);
    utterance.onerror = () => setIsPlayingTts(false);

    utteranceRef.current = utterance;
    setIsPlayingTts(true);
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingTts(false);
  }, [screen]);

  // Common styles
  const rootStyle: React.CSSProperties = {
    minHeight: "100vh",
    background: "linear-gradient(160deg, #07070d 0%, #0b0b14 60%, #0d0812 100%)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    padding: "0 16px 64px",
    fontFamily: "'Inter', sans-serif",
    position: "relative",
    color: "#f1f5f9",
    overflow: "hidden",
  };

  const wrapperStyle: React.CSSProperties = {
    width: "100%",
    maxWidth: 620,
    paddingTop: 36,
    position: "relative",
    zIndex: 1,
  };

  const topbarStyle: React.CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  };

  const pillStyle: React.CSSProperties = {
    fontSize: 11,
    fontWeight: 700,
    border: `1px solid ${theme.accent}55`,
    borderRadius: 20,
    padding: "4px 12px",
    color: theme.accent,
    letterSpacing: "0.06em",
    display: "flex",
    alignItems: "center",
    gap: 6,
    background: `${theme.accent}10`,
  };

  const cardStyle: React.CSSProperties = {
    background: "rgba(15, 15, 27, 0.55)",
    border: "1px solid rgba(255,255,255,0.06)",
    borderRadius: 18,
    padding: "26px 24px",
    backdropFilter: "blur(20px)",
    boxShadow: "0 8px 32px rgba(0,0,0,0.4)"
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    color: "#94a3b8",
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    marginBottom: 8,
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "13px 15px",
    background: "rgba(255,255,255,0.03)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 10,
    color: "#f1f5f9",
    fontSize: 14,
    outline: "none",
    boxSizing: "border-box",
    transition: "border-color 0.2s, box-shadow 0.2s",
  };

  const ctaStyle: React.CSSProperties = {
    width: "100%",
    padding: "15px",
    border: "none",
    borderRadius: 12,
    color: "#fff",
    fontSize: 14,
    fontWeight: 800,
    cursor: "pointer",
    background: `linear-gradient(135deg, #7c3aed, ${theme.accent})`,
    marginTop: 8,
    letterSpacing: "0.02em",
    boxShadow: `0 0 24px ${theme.glow}`,
    transition: "all 0.15s ease",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  };

  const eyebrowStyle: React.CSSProperties = {
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: "0.1em",
    textTransform: "uppercase",
    color: theme.accent,
    marginBottom: 6,
    display: "flex",
    alignItems: "center",
    gap: 6,
  };

  return (
    <div style={rootStyle}>
      <KanjiBg />
      <AchievementBurst show={burst} score={score ?? 0} />

      <div style={wrapperStyle}>
        
        {/* TOP STATUS BAR */}
        <div style={topbarStyle}>
          <span style={pillStyle}>
            <span style={{ display: "inline-block", width: 6, height: 6, borderRadius: "50%", background: theme.accent }} />
            {theme.label} · {theme.en}
          </span>
          <span style={{ fontSize: 13, color: "#f97316", fontWeight: 700, display: "flex", alignItems: "center", gap: 4 }}>
            <Flame size={15} /> {streak}d streak
          </span>
        </div>

        {/* STEP PROGRESS TRACKER */}
        <StepBar step={screen === "onboard" ? 0 : screen === "loading" ? 1 : screen === "roadmap" ? 2 : screen === "lesson" ? 3 : 4} />

        {/* SCREEN 1: ONBOARDING GOALS INPUT */}
        {screen === "onboard" && (
          <div>
            <div style={{ marginBottom: 28, textAlign: "center" }}>
              <p style={{ ...eyebrowStyle, justifyContent: "center" }}>
                <Brain size={13} /> SENSEI CORE SYSTEM · MULTI-AGENT ADAPTIVE ACADEMY
              </p>
              <h1 style={{ fontSize: "2.5rem", fontWeight: 900, lineHeight: 1.1, margin: "12px 0", letterSpacing: "-1px" }}>
                Destroy tutorial-hell.<br />
                <span style={{ color: theme.accent, textShadow: `0 0 32px ${theme.glow}` }}>Deploy the Agent Hive.</span>
              </h1>
              <p style={{ color: "#94a3b8", fontSize: 14, lineHeight: 1.6, maxWidth: 520, margin: "0 auto" }}>
                Specify your personal goal. Sensei Core searches the web consensus to establish the best free resource, configures dedicated Module Agents, and deploys high-impact Daily Teachers.
              </p>
            </div>

            <div style={{ ...cardStyle, marginBottom: 24 }}>
              <div style={{ marginBottom: 18 }}>
                <label style={labelStyle}>学習目標 · YOUR ULTIMATE LEARNING GOAL</label>
                <input
                  style={inputStyle}
                  placeholder="e.g. Master Go Concurrency Channels, Learn Japanese N4 Particles, Python Scraper Setup"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                />
              </div>

              <div style={{ display: "flex", gap: 14, marginBottom: 18 }}>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>期限 · TIME LIMIT</label>
                  <input
                    style={inputStyle}
                    placeholder="e.g. 2 weeks"
                    value={timeline}
                    onChange={(e) => setTimeline(e.target.value)}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={labelStyle}>学習時間 · FOCUS HOURS/DAY</label>
                  <input
                    style={inputStyle}
                    placeholder="e.g. 2 hours"
                    value={hours}
                    onChange={(e) => setHours(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={labelStyle}>目標モジュール数 · TARGET MODULES (2 - 6)</label>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {[2, 3, 4, 5, 6].map((num) => (
                    <button
                      key={num}
                      type="button"
                      style={{
                        flex: "1 1 80px",
                        padding: "10px 12px",
                        borderRadius: 8,
                        background: moduleCount === num ? `${theme.accent}20` : "rgba(255,255,255,0.02)",
                        color: moduleCount === num ? theme.accent : "#94a3b8",
                        border: `1px solid ${moduleCount === num ? theme.accent : "rgba(255,255,255,0.06)"}`,
                        boxShadow: moduleCount === num ? `0 0 12px ${theme.accent}22` : "none",
                        fontWeight: 600,
                        cursor: "pointer",
                        fontSize: 12,
                        transition: "all 0.2s ease"
                      }}
                      onClick={() => setModuleCount(num)}
                    >
                      {num} {num === 3 ? "🎯 Default" : "Modules"}
                    </button>
                  ))}
                </div>
              </div>

              {err && <p style={{ color: "#f87171", fontSize: 13, marginBottom: 14, fontWeight: 500 }}>{err}</p>}

              <button style={ctaStyle} onClick={handleStartNegotiation}>
                Analyze Feasibility & Customize Curriculum <Network size={16} />
              </button>
            </div>

            <XPBar xp={xp} accent={theme.accent} />
          </div>
        )}

        {/* SCREEN: NEGO & RESHAPE CURRICULUM */}
        {screen === "negotiate" && (
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            {/* Header */}
            <div style={{ textAlign: "center" }}>
              <p style={{ ...eyebrowStyle, justifyContent: "center" }}>
                <Brain size={13} /> SENSEI CORE · ACADEMIC DIAGNOSTICS & TUNING
              </p>
              <h2 style={{ fontSize: "2rem", fontWeight: 800, margin: "8px 0" }}>
                Syllabus Consultation Phase
              </h2>
              <p style={{ color: "#94a3b8", fontSize: 13 }}>
                Review Sensei Core's objective feasibility report and negotiate details to custom-shape your modules.
              </p>
            </div>

            {/* Bento Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 20, alignItems: "start" }}>
              
              {/* Left Column: Diagnostics & Chat */}
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                
                {/* Feasibility Assessment Box */}
                <div style={{ ...cardStyle, background: "rgba(10, 11, 22, 0.55)", border: "1px solid rgba(255,255,255,0.06)", position: "relative" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                    <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.05em", color: "#64748b", textTransform: "uppercase" }}>
                      Sensei Core Evaluation
                    </span>
                    <span style={{
                      fontSize: 10,
                      fontWeight: 800,
                      padding: "4px 10px",
                      borderRadius: 100,
                      background: isFeasible ? "rgba(34, 197, 94, 0.1)" : "rgba(245, 158, 11, 0.1)",
                      color: isFeasible ? "#22c55e" : "#f59e0b",
                      border: `1px solid ${isFeasible ? "rgba(34,197,94,0.2)" : "rgba(245,158,11,0.2)"}`
                    }}>
                      {isFeasible ? "✓ OPTIMAL CALIBRATION" : "⚠ CRITICAL CALIBRATION ADVISORY"}
                    </span>
                  </div>

                  <p style={{ fontSize: 13, color: "#cbd5e1", lineHeight: 1.6, marginBottom: 16 }}>
                    "{coordinatorsAssessment}"
                  </p>

                  <div style={{ borderTop: "1px solid rgba(255,255,255,0.05)", paddingTop: 14 }}>
                    <strong style={{ display: "block", fontSize: 11, color: theme.accent, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 6 }}>
                      Suggested Adjustments:
                    </strong>
                    <div style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.5 }}>
                      {suggestedAdjustments}
                    </div>
                  </div>
                </div>

                {/* Interactive Negotiator Chat Box */}
                <div style={{ ...cardStyle, background: "rgba(15, 23, 42, 0.4)", display: "flex", flexDirection: "column", height: 350 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, paddingBottom: 12, borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                    <MessageSquare size={14} style={{ color: theme.accent }} />
                    <strong style={{ fontSize: 12, color: "#fff" }}>Reshape Curriculum Dialogue</strong>
                    <span style={{ fontSize: 10, color: "#64748b", marginLeft: "auto" }}>Core Engine Live</span>
                  </div>

                  {/* Chat Messages scroll area */}
                  <div style={{ flex: 1, overflowY: "auto", padding: "12px 0", display: "flex", flexDirection: "column", gap: 12 }}>
                    {negotiationChatMessages.map((msg, i) => (
                      <div key={i} style={{ display: "flex", justifyContent: msg.role === "user" ? "flex-end" : "flex-start" }}>
                        <div style={{
                          maxWidth: "85%",
                          padding: "10px 14px",
                          borderRadius: 12,
                          fontSize: 12,
                          lineHeight: 1.5,
                          background: msg.role === "user" ? "rgba(255,255,255,0.06)" : "rgba(56, 189, 248, 0.05)",
                          color: msg.role === "user" ? "#f1f5f9" : "#bae6fd",
                          border: msg.role === "user" ? "1px solid rgba(255,255,255,0.05)" : "1px solid rgba(56, 189, 248, 0.15)",
                          borderBottomLeftRadius: msg.role === "user" ? 12 : 2,
                          borderBottomRightRadius: msg.role === "user" ? 2 : 12,
                        }}>
                          {renderBeautifulText(msg.text, theme.accent)}
                        </div>
                      </div>
                    ))}
                    {isNegotiatingLoading && (
                      <div style={{ display: "flex", gap: 6, alignItems: "center", color: "#64748b", fontSize: 11, padding: "4px 8px" }}>
                        <Loader2 size={12} style={{ animation: "spin 1s linear infinite" }} />
                        <span>Sensei Core is adjusting modular parameters...</span>
                      </div>
                    )}
                  </div>

                  {/* Input Form */}
                  <div style={{ display: "flex", gap: 8, borderTop: "1px solid rgba(255,255,255,0.04)", paddingTop: 12 }}>
                    <input
                      style={{ ...inputStyle, fontSize: 12, padding: "8px 12px" }}
                      placeholder="e.g. 'focus more on conversation', 'actually make it 3 weeks'"
                      value={negotiationChatInput}
                      onChange={(e) => setNegotiationChatInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSendNegotiationChat()}
                      disabled={isNegotiatingLoading}
                    />
                    <button
                      onClick={handleSendNegotiationChat}
                      disabled={isNegotiatingLoading || !negotiationChatInput.trim()}
                      style={{
                        background: theme.accent,
                        color: "#000",
                        border: "none",
                        borderRadius: 8,
                        width: 38,
                        height: 38,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        opacity: (!negotiationChatInput.trim() || isNegotiatingLoading) ? 0.5 : 1,
                        transition: "0.2s"
                      }}
                    >
                      <Send size={14} />
                    </button>
                  </div>
                </div>

              </div>

              {/* Right Column: Dynamic Modular Syllabus & Resource consensus */}
              <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                
                {!isRoadmapSynthesized ? (
                  // Step 1: Info Gathering & Preparation Welcome Board
                  <div style={{ ...cardStyle, background: "rgba(10, 11, 22, 0.45)", border: `1px dashed ${theme.accent}33`, padding: "26px 24px", minHeight: 380, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center" }}>
                    {isSynthesizing ? (
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
                        <div style={{ position: "relative", display: "flex", justifyContent: "center", alignItems: "center" }}>
                          <Loader2 size={44} className="animate-spin" style={{ color: theme.accent }} />
                          <Cpu size={20} style={{ position: "absolute", color: theme.accent }} />
                        </div>
                        <h4 style={{ fontSize: 15, fontWeight: 800, color: "#fff", margin: 0, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                          Synthesizing Curriculum Nodes...
                        </h4>
                        <p style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.6, maxWidth: 300, margin: 0 }}>
                          Sensei Core is parsing our conversation history, evaluating total hourly thresholds, and crafting three progressive tailored learning modules.
                        </p>
                      </div>
                    ) : (
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
                        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", width: 48, height: 48, borderRadius: "50%", background: `rgba(56, 189, 248, 0.1)`, border: `1px solid rgba(56, 189, 248, 0.2)` }}>
                          <Brain size={24} style={{ color: "#38bdf8" }} />
                        </div>
                        <h4 style={{ fontSize: 16, fontWeight: 800, color: "#fff", margin: 0, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                          1. Consultation & Info Gathering
                        </h4>
                        <p style={{ fontSize: 12, color: "#94a3b8", lineHeight: 1.6, margin: 0, maxWidth: 340 }}>
                          Welcome to your consultation! You are paired with the world's best expert mentor in <strong>"{goal}"</strong>.
                        </p>
                        <p style={{ fontSize: 12, color: "#64748b", lineHeight: 1.5, margin: 0, maxWidth: 340 }}>
                          Use the chat on the left to negotiate your starting point. If you already know basics or want a specific focus, tell Sensei. Once you're ready, trigger synthesis below!
                        </p>
                        
                        <button
                          onClick={handleSynthesizeRoadmap}
                          style={{
                            ...ctaStyle,
                            marginTop: 14,
                            background: `linear-gradient(135deg, ${theme.accent} 0%, rgba(255,255,255,0.05) 200%)`,
                            color: "#fff",
                            fontWeight: 800,
                            boxShadow: `0 0 15px ${theme.glow}`,
                            width: "auto",
                            padding: "12px 24px"
                          }}
                        >
                          Synthesize Customized Roadmap <Sparkles size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  // Step 2: Roadmap Synthesized & Ready to Deploy
                  <>
                    {/* Proposed Modules Preview */}
                    <div style={{ ...cardStyle, background: "rgba(10, 11, 22, 0.45)" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                        <h3 style={{ fontSize: 13, fontWeight: 700, color: "#fff", margin: 0, textTransform: "uppercase", letterSpacing: "0.05em", display: "flex", alignItems: "center", gap: 8 }}>
                          <Sparkles size={13} style={{ color: theme.accent }} /> Proposed Learning Modules
                        </h3>
                        <button
                          onClick={() => setIsRoadmapSynthesized(false)}
                          style={{
                            background: "transparent",
                            border: "none",
                            color: "#64748b",
                            fontSize: 10,
                            fontWeight: 700,
                            cursor: "pointer",
                            textDecoration: "underline"
                          }}
                        >
                          &larr; Readjust Consultation
                        </button>
                      </div>

                      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        {modules.map((m) => (
                          <div key={m.id} style={{
                            background: "rgba(255,255,255,0.01)",
                            border: "1px solid rgba(255,255,255,0.03)",
                            borderRadius: 10,
                            padding: 12,
                            transition: "all 0.2s"
                          }}>
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                              <strong style={{ fontSize: 12, color: "#f8fafc" }}>{m.title}</strong>
                              <span style={{ fontSize: 10, color: theme.accent, background: `${theme.accent}12`, padding: "2px 6px", borderRadius: 4, fontWeight: 700, marginLeft: "auto" }}>
                                {m.estimatedDays} Days
                              </span>
                            </div>
                            <div style={{ fontSize: 11, color: "#94a3b8", lineHeight: 1.4, marginBottom: 8 }}>
                              {renderBeautifulText(m.description, theme.accent)}
                            </div>
                            <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                              {m.concepts.map((concept, cIdx) => (
                                <span key={cIdx} style={{ fontSize: 9, color: "#38bdf8", background: "rgba(56,189,248,0.05)", padding: "2px 6px", borderRadius: 4, border: "1px solid rgba(56,189,248,0.1)" }}>
                                  {concept}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Vetted Consensus Resource Box */}
                    {resource && (
                      <div style={{ ...cardStyle, background: "rgba(244,114,182,0.02)", border: "1px solid rgba(244,114,182,0.12)" }}>
                        <strong style={{ display: "block", fontSize: 11, color: "#f472b6", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>
                          Top Vetted Resource (Web Consensus):
                        </strong>
                        <div style={{ fontSize: 13, fontWeight: 700, color: "#fff", display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                          {resource}
                        </div>
                        <p style={{ fontSize: 11, color: "#94a3b8", lineHeight: 1.4 }}>
                          {resourceWhy}
                        </p>
                        {resourceUrl && (
                          <a href={resourceUrl} target="_blank" rel="noopener noreferrer" style={{ display: "inline-block", marginTop: 8, fontSize: 10, color: theme.accent, fontWeight: 700, textDecoration: "none" }}>
                            Visit Resource Portal →
                          </a>
                        )}
                      </div>
                    )}

                    {/* Final Deployment Master Button */}
                    <button
                      onClick={handleConfirmPlan}
                      style={{
                        ...ctaStyle,
                        background: "linear-gradient(135deg, #22c55e 0%, #16a34a 100%)",
                        color: "#fff",
                        boxShadow: "0 0 20px rgba(34, 197, 94, 0.2)",
                        fontWeight: 800,
                        fontSize: 14,
                        padding: "12px 18px"
                      }}
                    >
                      Deploy Customized Study Hive & Start <CheckCircle size={16} />
                    </button>
                  </>
                )}

              </div>

            </div>
          </div>
        )}

        {/* SCREEN 2: COGNITIVE SEARCH LOADING */}
        {screen === "loading" && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24, padding: "40px 0" }}>
            <div style={{ position: "relative", width: 80, height: 80, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  border: `3px solid ${theme.accent}22`,
                  borderTopColor: theme.accent,
                  borderRadius: "50%",
                  animation: "spin 0.8s linear infinite",
                }}
              />
              <span style={{ fontSize: 26, fontWeight: 900, color: theme.accent }}>
                極
              </span>
            </div>
            <div style={{ textAlign: "center" }}>
              <p style={{ fontSize: 16, fontWeight: 700, color: "#f1f5f9", marginBottom: 6 }}>
                {loadMsg}
              </p>
              <p style={{ color: "#64748b", fontSize: 13 }}>
                Goal Context: 「{goal}」
              </p>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: theme.accent,
                    animation: `pulse 1.2s ${i * 0.2}s ease-in-out infinite`,
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* SCREEN 3: ROADMAP & HIVE MIND MASTER CONTROLLER */}
        {screen === "roadmap" && modules.length > 0 && (
          <div>
            {/* Live Agent Grid Dashboard */}
            <div style={{ ...cardStyle, marginBottom: 20, border: `1px solid ${theme.accent}44`, position: "relative", overflow: "hidden" }}>
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  right: 0,
                  width: 150,
                  height: 150,
                  background: `radial-gradient(circle, ${theme.accent}15, transparent 70%)`,
                  pointerEvents: "none"
                }}
              />
              <p style={{ ...eyebrowStyle, marginBottom: 12 }}>
                <Cpu size={12} /> HIVE MIND ACTIVE AGENT DIRECTORY
              </p>
              
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {/* Central Coordinator */}
                <div style={{ display: "flex", alignItems: "center", justifyBetween: "space-between", background: "rgba(255,255,255,0.02)", padding: "10px 14px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.04)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 10px #22c55e" }} />
                    <div>
                      <strong style={{ fontSize: 12, color: "#fff", display: "block" }}>[Central Coordinator] Sensei Core</strong>
                      <span style={{ fontSize: 11, color: "#64748b" }}>Status: Active · Monitoring Roadmap Progress</span>
                    </div>
                  </div>
                  <span style={{ fontSize: 10, color: "#22c55e", marginLeft: "auto", background: "rgba(34,197,94,0.1)", padding: "2px 6px", borderRadius: 4, fontWeight: 700 }}>LIVE</span>
                </div>

                {/* Module Specialist */}
                <div style={{ display: "flex", alignItems: "center", justifyBetween: "space-between", background: "rgba(255,255,255,0.02)", padding: "10px 14px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.04)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: theme.accent, boxShadow: `0 0 10px ${theme.accent}` }} />
                    <div>
                      <strong style={{ fontSize: 12, color: "#fff", display: "block" }}>[Module {currentModuleIndex + 1} Agent] Coordinator</strong>
                      <span style={{ fontSize: 11, color: "#64748b" }}>Status: Tracking Day {currentDayIndex + 1} of {modules[currentModuleIndex].estimatedDays}</span>
                    </div>
                  </div>
                  <span style={{ fontSize: 10, color: theme.accent, marginLeft: "auto", background: `${theme.accent}20`, padding: "2px 6px", borderRadius: 4, fontWeight: 700 }}>ACTIVE</span>
                </div>

                {/* Day-by-Day Teaching Agent */}
                <div style={{ display: "flex", alignItems: "center", justifyBetween: "space-between", background: "rgba(255,255,255,0.02)", padding: "10px 14px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.04)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: "50%",
                        background: "#eab308",
                        boxShadow: "0 0 10px #eab308"
                      }}
                    />
                    <div>
                      <strong style={{ fontSize: 12, color: "#fff", display: "block" }}>[Day {currentDayIndex + 1} Classroom Instructor]</strong>
                      <span style={{ fontSize: 11, color: "#64748b" }}>
                        Status: Active Classroom Guru · Monitoring
                      </span>
                    </div>
                  </div>
                  <span style={{ fontSize: 10, color: "#eab308", marginLeft: "auto", background: "rgba(234,179,8,0.1)", padding: "2px 6px", borderRadius: 4, fontWeight: 700 }}>
                    ONLINE
                  </span>
                </div>

                {/* On-Demand Explainer Mini Agent status */}
                {miniAgents.length === 0 ? (
                  <div style={{ display: "flex", alignItems: "center", justifyBetween: "space-between", background: "rgba(255,255,255,0.02)", padding: "10px 14px", borderRadius: 10, border: "1px solid rgba(255,255,255,0.04)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#475569" }} />
                      <div>
                        <strong style={{ fontSize: 12, color: "#94a3b8", display: "block" }}>[Specialist Support Network]</strong>
                        <span style={{ fontSize: 11, color: "#64748b" }}>
                          Status: Standby (Spawns on complex questions)
                        </span>
                      </div>
                    </div>
                    <span style={{ fontSize: 10, color: "#64748b", marginLeft: "auto", background: "rgba(255,255,255,0.04)", padding: "2px 6px", borderRadius: 4, fontWeight: 700 }}>STANDBY</span>
                  </div>
                ) : (
                  miniAgents.map((mini) => (
                    <div key={mini.id} style={{ display: "flex", alignItems: "center", justifyBetween: "space-between", background: "rgba(56,189,248,0.03)", padding: "10px 14px", borderRadius: 10, border: "1px solid rgba(56,189,248,0.15)" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#38bdf8", boxShadow: "0 0 10px #38bdf8" }} />
                        <div>
                          <strong style={{ fontSize: 12, color: "#fff", display: "block" }}>[{mini.name}]</strong>
                          <span style={{ fontSize: 11, color: "#64748b" }}>
                            Specialty: {mini.specialty}
                          </span>
                        </div>
                      </div>
                      <span style={{ fontSize: 10, color: "#38bdf8", marginLeft: "auto", background: "rgba(56,189,248,0.1)", padding: "2px 6px", borderRadius: 4, fontWeight: 700 }}>ONLINE</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Curated Resource consensus details */}
            <div
              style={{
                border: "1px solid rgba(255,255,255,0.05)",
                borderRadius: 16,
                padding: "18px 20px",
                marginBottom: 20,
                background: "rgba(255,255,255,0.015)"
              }}
            >
              <p style={{ ...eyebrowStyle, color: "#fbbf24" }}>
                <BookOpen size={12} /> WEB CONSENSUS FREE RECOMMENDED RESOURCE
              </p>
              <h3 style={{ color: "#fff", fontSize: 15, fontWeight: 800, margin: "6px 0" }}>
                {resource}
              </h3>
              <p style={{ color: "#94a3b8", fontSize: 12, lineHeight: 1.5, margin: "0 0 12px 0" }}>
                {resourceWhy}
              </p>
              {resourceUrl && (
                <a
                  href={resourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    color: theme.accent,
                    fontSize: 12,
                    fontWeight: 700,
                    textDecoration: "none",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4
                  }}
                >
                  Inspect Syllabus Source &rarr;
                </a>
              )}
            </div>

            {/* Current Day deployment card */}
            <div style={{ ...cardStyle, marginBottom: 20, padding: "20px 22px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <span style={{ color: theme.accent, fontSize: 11, fontWeight: 800, textTransform: "uppercase" }}>MODULE {currentModuleIndex + 1} OF 3</span>
                  <h3 style={{ color: "#fff", fontSize: 18, fontWeight: 800, margin: "4px 0" }}>
                    Day {currentDayIndex + 1} Teaching Protocol
                  </h3>
                  <p style={{ color: "#94a3b8", fontSize: 12, margin: 0 }}>
                    Instructor Agent ready to explain the topics and evaluate memory retention.
                  </p>
                </div>
                <button
                  disabled={isDeployingAgent}
                  onClick={handleDeployDayAgent}
                  style={{
                    background: theme.accent,
                    color: "#fff",
                    border: "none",
                    borderRadius: 12,
                    padding: "12px 18px",
                    fontWeight: 800,
                    fontSize: 13,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    boxShadow: `0 0 15px ${theme.glow}`
                  }}
                >
                  {isDeployingAgent ? (
                    <>
                      <Loader2 size={14} className="animate-spin" /> Deploying...
                    </>
                  ) : (
                    <>
                      Deploy Teacher <ArrowRight size={14} />
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Modules Expansion List */}
            <div style={{ marginBottom: 24 }}>
              <h3 style={{ ...eyebrowStyle, color: "#94a3b8", marginBottom: 14 }}>
                <Network size={12} /> CENTRAL ROADMAP ARCHITECTURE · CLICK TO INSPECT
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {modules.map((m, idx) => {
                  const isActive = idx === currentModuleIndex;
                  const isCompleted = m.status === "completed";
                  const isExpanded = !!expandedModuleIndices[idx];
                  const totalEstHours = m.estimatedDays * Number(hours || 2);

                  return (
                    <div
                      key={m.id}
                      onClick={() => {
                        setExpandedModuleIndices(prev => ({
                          ...prev,
                          [idx]: !prev[idx]
                        }));
                      }}
                      style={{
                        background: isActive ? "rgba(124, 58, 237, 0.05)" : "rgba(255,255,255,0.01)",
                        border: `1px solid ${isActive ? theme.accent : isCompleted ? "rgba(34,197,94,0.2)" : "rgba(255,255,255,0.04)"}`,
                        borderRadius: 14,
                        padding: "16px 20px",
                        cursor: "pointer",
                        transition: "all 0.25s ease",
                        opacity: isCompleted || isActive ? 1 : 0.75,
                        boxShadow: isActive && isExpanded ? `0 4px 20px ${theme.glow}15` : "none"
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <h4 style={{ color: isActive ? "#fff" : "#cbd5e1", fontSize: 14, fontWeight: 700, margin: 0, display: "flex", alignItems: "center", gap: 10 }}>
                          {isCompleted ? (
                            <CheckCircle size={15} color="#22c55e" />
                          ) : (
                            <div style={{
                              width: 8,
                              height: 8,
                              borderRadius: "50%",
                              background: isActive ? theme.accent : "#475569",
                              boxShadow: isActive ? `0 0 8px ${theme.accent}` : "none"
                            }} />
                          )}
                          {m.title}
                        </h4>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: "auto" }}>
                          <span style={{
                            fontSize: 10,
                            fontWeight: 800,
                            color: isCompleted ? "#22c55e" : isActive ? theme.accent : "#64748b",
                            background: isCompleted ? "rgba(34,197,94,0.08)" : isActive ? `${theme.accent}15` : "rgba(255,255,255,0.02)",
                            padding: "3px 8px",
                            borderRadius: 6,
                            letterSpacing: "0.03em"
                          }}>
                            {isCompleted ? "COMPLETED" : isActive ? "ACTIVE MODULE" : "LOCKED"}
                          </span>
                          <span style={{ color: "#64748b", fontSize: 11 }}>
                            {isExpanded ? "▲" : "▼"}
                          </span>
                        </div>
                      </div>

                      {/* Expanded Section Details */}
                      {isExpanded ? (
                        <div style={{ marginTop: 14, borderTop: "1px solid rgba(255,255,255,0.04)", paddingTop: 12 }}>
                          <div style={{ color: "#cbd5e1", fontSize: 12, lineHeight: 1.5, marginBottom: 12 }}>
                            {renderBeautifulText(m.description, theme.accent)}
                          </div>

                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12, background: "rgba(255,255,255,0.01)", padding: 10, borderRadius: 8 }}>
                            <div>
                              <span style={{ display: "block", fontSize: 10, color: "#64748b", fontWeight: 700, textTransform: "uppercase" }}>Duration</span>
                              <strong style={{ fontSize: 12, color: "#cbd5e1" }}>📅 {m.estimatedDays} Scheduled Days</strong>
                            </div>
                            <div>
                              <span style={{ display: "block", fontSize: 10, color: "#64748b", fontWeight: 700, textTransform: "uppercase" }}>Total Study Volume</span>
                              <strong style={{ fontSize: 12, color: "#cbd5e1" }}>⏱️ {totalEstHours} Hours Commitment</strong>
                            </div>
                          </div>

                          <span style={{ display: "block", fontSize: 10, color: "#64748b", fontWeight: 700, textTransform: "uppercase", marginBottom: 6 }}>
                            Day-by-Day Core Concepts & Curriculum
                          </span>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                            {m.concepts.map((concept, ci) => (
                              <span
                                key={ci}
                                style={{
                                  fontSize: 10,
                                  background: isActive ? `${theme.accent}0a` : "rgba(255,255,255,0.03)",
                                  border: isActive ? `1px solid ${theme.accent}1a` : "1px solid rgba(255,255,255,0.04)",
                                  padding: "3px 8px",
                                  borderRadius: 6,
                                  color: isActive ? "#cbd5e1" : "#94a3b8"
                                }}
                              >
                                Day {ci + 1}: {concept}
                              </span>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div style={{ color: "#475569", fontSize: 12, margin: "6px 0 0 0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                          {m.description.replace(/\n/g, " ")}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Diagnostic system logs */}
            <div style={{ ...cardStyle, padding: 16, background: "rgba(0,0,0,0.25)" }}>
              <p style={{ ...eyebrowStyle, color: "#475569", marginBottom: 10 }}>
                <Activity size={12} /> COGNITIVE DECISION TELEMETRY LOGS
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 110, overflowY: "auto", fontFamily: "monospace", fontSize: 11 }}>
                {systemLogs.map((log, li) => (
                  <div key={li} style={{ color: log.includes("DESTROY") ? "#f87171" : log.includes("ALERT") ? "#fbbf24" : log.includes("Sensei Core") ? "#38bdf8" : "#64748b" }}>
                    &gt; {log}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SCREEN 4: INTERACTIVE LESSON CLASSROOM */}
        {screen === "lesson" && activeLesson && (
          <div>
            {/* Live active agent alert banner */}
            <div
              style={{
                border: `1px solid ${theme.accent}33`,
                borderRadius: 16,
                padding: "16px 20px",
                marginBottom: 20,
                background: `linear-gradient(135deg, ${theme.accent}0a, transparent)`,
                display: "flex",
                alignItems: "center",
                gap: 12
              }}
            >
              <div style={{ position: "relative", display: "flex" }}>
                <span style={{ display: "block", width: 10, height: 10, borderRadius: "50%", background: "#eab308", animation: "pulse 1.5s infinite" }} />
              </div>
              <div>
                <strong style={{ color: "#f8fafc", fontSize: 13, display: "block" }}>
                  Day {currentDayIndex + 1} Teaching Agent: Online
                </strong>
                <span style={{ color: "#64748b", fontSize: 11 }}>
                  Instructing core principles · Standby for on-demand inquiries
                </span>
              </div>
            </div>

            {/* Interactive explanatory lesson content */}
            <div style={{ ...cardStyle, marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, flexWrap: "wrap", gap: 10 }}>
                <p style={eyebrowStyle}>
                  <BookOpen size={13} /> 今日の講義 · STEP {currentPageIndex + 1} OF {normalizedPages.length}
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <button
                    onClick={handleDownloadPdf}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      background: "rgba(34, 197, 94, 0.12)",
                      border: "1px solid rgba(34, 197, 94, 0.25)",
                      borderRadius: 20,
                      padding: "4px 12px",
                      fontSize: 11,
                      fontWeight: 700,
                      color: "#4ade80",
                      cursor: "pointer"
                    }}
                  >
                    <Download size={12} />
                    Download PDF Guide
                  </button>
                  <button
                    onClick={toggleTts}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      background: isPlayingTts ? "rgba(239, 68, 68, 0.15)" : "rgba(255,255,255,0.05)",
                      border: `1px solid ${isPlayingTts ? "rgba(239, 68, 68, 0.3)" : "rgba(255,255,255,0.08)"}`,
                      borderRadius: 20,
                      padding: "4px 12px",
                      fontSize: 11,
                      fontWeight: 700,
                      color: isPlayingTts ? "#f87171" : "#94a3b8",
                      cursor: "pointer"
                    }}
                  >
                    {isPlayingTts ? <VolumeX size={12} /> : <Volume2 size={12} />}
                    {isPlayingTts ? "Stop Audio" : "Listen to Audio"}
                  </button>
                </div>
              </div>

              {/* Progress bar of current lesson pages */}
              <div style={{ display: "flex", gap: 6, marginBottom: 20 }}>
                {normalizedPages.map((_, pIdx) => (
                  <div
                    key={pIdx}
                    style={{
                      flex: 1,
                      height: 4,
                      borderRadius: 2,
                      background: pIdx <= currentPageIndex ? theme.accent : "rgba(255,255,255,0.05)",
                      boxShadow: pIdx === currentPageIndex ? `0 0 6px ${theme.accent}` : "none",
                      transition: "all 0.3s ease"
                    }}
                  />
                ))}
              </div>

              <h2 style={{ color: "#fff", fontSize: 20, fontWeight: 900, marginBottom: 16, lineHeight: 1.4 }}>
                {normalizedPages[currentPageIndex]?.title || activeLesson.title}
              </h2>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {(normalizedPages[currentPageIndex]?.explanation || []).map((point, i) => {
                  const cleanPoint = point.replace(/^[•\s\-\*]+/g, "");
                  return (
                    <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                      <div
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: "50%",
                          background: theme.accent,
                          marginTop: 7,
                          flexShrink: 0,
                          boxShadow: `0 0 8px ${theme.accent}`
                        }}
                      />
                      <span style={{ color: "#cbd5e1", fontSize: 14, lineHeight: 1.65 }}>
                        {renderBeautifulText(cleanPoint, theme.accent)}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Interactive Code snippets inside current page */}
              {normalizedPages[currentPageIndex]?.codeSnippet && (
                <CodeIDE
                  code={normalizedPages[currentPageIndex].codeSnippet.code}
                  language={normalizedPages[currentPageIndex].codeSnippet.language}
                  caption={normalizedPages[currentPageIndex].codeSnippet.caption}
                  mockOutput={normalizedPages[currentPageIndex].codeSnippet.mockOutput}
                />
              )}

              {/* Lesson Step Navigation Controls */}
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginTop: 24, borderTop: "1px solid rgba(255,255,255,0.05)", paddingTop: 18 }}>
                <button
                  disabled={currentPageIndex === 0}
                  onClick={() => {
                    setCurrentPageIndex(p => p - 1);
                    if (isPlayingTts) window.speechSynthesis.cancel();
                  }}
                  style={{
                    background: currentPageIndex === 0 ? "rgba(255,255,255,0.02)" : "rgba(255,255,255,0.05)",
                    color: currentPageIndex === 0 ? "#475569" : "#cbd5e1",
                    border: "none",
                    borderRadius: 10,
                    padding: "10px 16px",
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: currentPageIndex === 0 ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    transition: "all 0.15s ease"
                  }}
                >
                  &larr; Back
                </button>

                {currentPageIndex < normalizedPages.length - 1 ? (
                  <button
                    onClick={() => {
                      setCurrentPageIndex(p => p + 1);
                      if (isPlayingTts) window.speechSynthesis.cancel();
                    }}
                    style={{
                      background: theme.accent,
                      color: "#fff",
                      border: "none",
                      borderRadius: 10,
                      padding: "10px 18px",
                      fontSize: 12,
                      fontWeight: 800,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      boxShadow: `0 0 12px ${theme.glow}`,
                      transition: "all 0.15s ease"
                    }}
                  >
                    Next Step &rarr;
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setScreen("quiz");
                      if (isPlayingTts) window.speechSynthesis.cancel();
                    }}
                    style={{
                      background: "linear-gradient(135deg, #10b981, #059669)",
                      color: "#fff",
                      border: "none",
                      borderRadius: 10,
                      padding: "10px 18px",
                      fontSize: 12,
                      fontWeight: 800,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      boxShadow: "0 0 15px rgba(16,185,129,0.2)",
                      transition: "all 0.15s ease"
                    }}
                  >
                    Unlock Quiz <HelpCircle size={14} />
                  </button>
                )}
              </div>
            </div>

            {/* On-demand mini agent warning indicator */}
            {miniAgentAlert && (
              <div
                style={{
                  background: "rgba(56, 189, 248, 0.08)",
                  border: "1px solid rgba(56, 189, 248, 0.25)",
                  borderRadius: 12,
                  padding: "10px 14px",
                  marginBottom: 16,
                  fontSize: 12,
                  color: "#38bdf8",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  animation: "pulse 1.5s infinite"
                }}
              >
                <Cpu size={14} />
                <span>
                  <strong>Alert:</strong> Dynamically spawned specialized 30-min Explainer Agent <strong>{miniAgentAlert}</strong> to answer your inquiry!
                </span>
              </div>
            )}

            {/* Ask Sensei Interactive Classroom Chat */}
            <div style={{ ...cardStyle, marginBottom: 24, padding: "20px 22px" }}>
              <p style={{ ...eyebrowStyle, marginBottom: 4 }}>
                <MessageSquare size={13} /> リアルタイム質問 · DEBATE & DEEP DIVE WITH SENSEI
              </p>
              <p style={{ color: "#64748b", fontSize: 12, margin: "0 0 16px 0", lineHeight: 1.4 }}>
                Unsure about today's concepts? Type any detail or ask for examples. Asking deep/complex questions triggers an on-demand specialized mini-agent which answers and self-destructs!
              </p>

              {chatMessages.length > 0 && (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                    maxHeight: 220,
                    overflowY: "auto",
                    marginBottom: 16,
                    paddingRight: 6
                  }}
                >
                  {chatMessages.map((msg, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: msg.role === "user" ? "flex-end" : "flex-start",
                        gap: 4
                      }}
                    >
                      <div
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          color: msg.role === "user" ? theme.accent : msg.agentName ? "#38bdf8" : "#fbbf24",
                          textTransform: "uppercase",
                          display: "flex",
                          alignItems: "center",
                          gap: 4
                        }}
                      >
                        {msg.role === "user" ? "You" : msg.agentName ? `[30-MIN SPEC] ${msg.agentName}` : "Sensei Day Agent"}
                      </div>
                      <div
                        style={{
                          background: msg.role === "user" ? "rgba(124, 58, 237, 0.1)" : msg.agentName ? "rgba(56, 189, 248, 0.05)" : "rgba(255,255,255,0.02)",
                          border: `1px solid ${msg.role === "user" ? `${theme.accent}33` : msg.agentName ? "rgba(56, 189, 248, 0.2)" : "rgba(255,255,255,0.06)"}`,
                          borderRadius: 12,
                          padding: "10px 14px",
                          maxWidth: "88%",
                          color: "#cbd5e1",
                          fontSize: 13,
                          lineHeight: 1.5
                        }}
                      >
                        {renderBeautifulText(msg.text, theme.accent)}
                      </div>
                    </div>
                  ))}
                  {isChatLoading && (
                    <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#64748b", fontSize: 12, paddingLeft: 4 }}>
                      <Loader2 className="animate-spin" size={13} /> Devising explanation...
                    </div>
                  )}
                </div>
              )}

              {/* Chat Send Form */}
              <form onSubmit={handleSendChatMessage} style={{ display: "flex", gap: 8 }}>
                <input
                  type="text"
                  placeholder="e.g. Why is this critical? Explain under the hood details."
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  style={{
                    ...inputStyle,
                    padding: "10px 14px",
                    fontSize: 13,
                    flex: 1
                  }}
                  disabled={isChatLoading}
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim() || isChatLoading}
                  style={{
                    background: chatInput.trim() && !isChatLoading ? theme.accent : "rgba(255,255,255,0.04)",
                    color: chatInput.trim() && !isChatLoading ? "#fff" : "#475569",
                    border: "none",
                    borderRadius: 10,
                    width: 38,
                    height: 38,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: chatInput.trim() && !isChatLoading ? "pointer" : "not-allowed",
                    transition: "all 0.15s ease"
                  }}
                >
                  <Send size={15} />
                </button>
              </form>
            </div>
          </div>
        )}

        {/* SCREEN 5: MASTERY QUIZ EXAM */}
        {screen === "quiz" && activeLesson && (
          <div>
            <div style={{ marginBottom: 24 }}>
              <p style={eyebrowStyle}>
                <HelpCircle size={13} /> 復習テスト · DAILY COMPREHENSIVE QUIZ
              </p>
              <h2 style={{ color: "#f1f5f9", fontSize: 22, fontWeight: 900, marginBottom: 4 }}>
                Prove Your Mastery.
              </h2>
              <p style={{ color: "#94a3b8", fontSize: 13, margin: 0 }}>
                Answer these 3 conceptual assessments. The Daily Agent is evaluating your response telemetry to compile its report.
              </p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 20, marginBottom: 28 }}>
              {activeLesson.quiz.map((q, qi) => (
                <div key={qi} style={{ background: "rgba(255,255,255,0.015)", border: "1px solid rgba(255,255,255,0.04)", borderRadius: 14, padding: 18 }}>
                  <p style={{ color: "#e2e8f0", fontSize: 14, fontWeight: 700, marginBottom: 14, lineHeight: 1.5 }}>
                    <span style={{ color: theme.accent, marginRight: 6 }}>{qi + 1}.</span>
                    {q.q}
                  </p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    {q.options.map((opt, oi) => {
                      const isSelected = answers[qi] === oi;
                      const isHovered = hovered === `${qi}-${oi}`;
                      return (
                        <button
                          key={oi}
                          onMouseEnter={() => setHovered(`${qi}-${oi}`)}
                          onMouseLeave={() => setHovered(null)}
                          onClick={() => setAnswers((p) => ({ ...p, [qi]: oi }))}
                          style={{
                            padding: "12px 14px",
                            background: isSelected
                              ? `${theme.accent}15`
                              : isHovered
                              ? "rgba(255,255,255,0.04)"
                              : "rgba(255,255,255,0.01)",
                            border: `1px solid ${
                              isSelected ? theme.accent : isHovered ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.05)"
                            }`,
                            borderRadius: 10,
                            color: isSelected ? "#fff" : isHovered ? "#cbd5e1" : "#94a3b8",
                            fontSize: 13,
                            cursor: "pointer",
                            textAlign: "left",
                            display: "flex",
                            alignItems: "center",
                            gap: 12,
                            transition: "all 0.1s ease",
                            fontWeight: isSelected ? 600 : 400
                          }}
                        >
                          <span
                            style={{
                              width: 22,
                              height: 22,
                              borderRadius: "50%",
                              flexShrink: 0,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: 11,
                              fontWeight: 800,
                              color: isSelected ? "#fff" : "#64748b",
                              background: isSelected ? theme.accent : "rgba(255,255,255,0.05)",
                            }}
                          >
                            {["A", "B", "C", "D"][oi]}
                          </span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <button
              style={{
                ...ctaStyle,
                opacity: Object.keys(answers).length < activeLesson.quiz.length ? 0.35 : 1,
                cursor: Object.keys(answers).length < activeLesson.quiz.length ? "not-allowed" : "pointer",
                background: Object.keys(answers).length < activeLesson.quiz.length ? "rgba(255,255,255,0.04)" : `linear-gradient(135deg, #7c3aed, ${theme.accent})`,
                boxShadow: Object.keys(answers).length < activeLesson.quiz.length ? "none" : `0 0 24px ${theme.glow}`,
              }}
              onClick={handleSubmitQuiz}
              disabled={Object.keys(answers).length < activeLesson.quiz.length}
            >
              Submit Quiz & Retrench Daily Agent <Trophy size={14} />
            </button>
          </div>
        )}

        {/* SCREEN 6: RESULTS & DAILY AGENT DISPOSAL REPORT */}
        {screen === "result" && activeLesson && (
          <div>
            {/* Score display */}
            <div style={{ textAlign: "center", paddingTop: 12, marginBottom: 24 }}>
              <div style={{ fontSize: 60, marginBottom: 10, lineHeight: 1 }}>
                {score === 3 ? "🏆" : score === 2 ? "🎯" : "🔥"}
              </div>
              <h1 style={{ fontSize: 60, fontWeight: 900, lineHeight: 1, margin: "0 0 8px 0", color: "#f8fafc", letterSpacing: "-2px" }}>
                {score}<span style={{ color: "#334155", fontSize: 28 }}>/3</span>
              </h1>
              <div
                style={{
                  display: "inline-block",
                  border: "1px solid rgba(34,197,94,0.3)",
                  borderRadius: 20,
                  padding: "4px 16px",
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#22c55e",
                  background: "rgba(34, 197, 94, 0.05)"
                }}
              >
                +{score ? score * 20 + 15 : 15} XP Secured
              </div>
            </div>

            {/* Live destruction alert of Daily Agent */}
            <div
              style={{
                background: "rgba(239, 68, 68, 0.08)",
                border: "1px solid rgba(239, 68, 68, 0.25)",
                borderRadius: 14,
                padding: "16px 20px",
                marginBottom: 20,
                display: "flex",
                alignItems: "center",
                gap: 12
              }}
            >
              <Trash2 size={16} color="#ef4444" />
              <div>
                <strong style={{ color: "#fca5a5", fontSize: 13, display: "block" }}>
                  Daily Agent Successfully Retired & Recycled
                </strong>
                <span style={{ color: "#ef4444", fontSize: 11, fontWeight: 600 }}>
                  [System status: Offline] - Telemetry delivered to Module Coordinator
                </span>
              </div>
            </div>

            {/* Appraisal report from Module Agent */}
            <div style={{ ...cardStyle, marginBottom: 20 }}>
              <p style={eyebrowStyle}>
                <Shield size={13} /> MODULE COORDINATOR APPRAISAL
              </p>
              <p style={{ color: "#e2e8f0", fontSize: 14, lineHeight: 1.65, margin: 0, fontWeight: 500 }}>
                {feedback || "Loading Module appraisal report..."}
              </p>
            </div>

            {/* Tomorrow preview */}
            <div
              style={{
                border: "1px solid rgba(255,255,255,0.05)",
                borderRadius: 14,
                padding: "18px 20px",
                marginBottom: 20,
                background: "rgba(255,255,255,0.015)"
              }}
            >
              <p style={{ ...eyebrowStyle, color: "#a78bfa" }}>
                <BookOpen size={13} /> NEXT STEP OUTLINE
              </p>
              <p style={{ color: "#cbd5e1", fontSize: 13, lineHeight: 1.5, margin: 0 }}>
                {activeLesson.tomorrowPreview}
              </p>
            </div>

            {/* Streak validation */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                background: "rgba(249,115,22,0.04)",
                border: "1px solid rgba(249,115,22,0.12)",
                borderRadius: 14,
                padding: "14px 18px",
                marginBottom: 24,
              }}
            >
              <span style={{ fontSize: 30 }}>🔥</span>
              <div>
                <p style={{ color: "#f97316", fontWeight: 800, fontSize: 14, margin: "0 0 2px 0" }}>
                  {streak} Day Learning Streak Sustained
                </p>
                <p style={{ color: "#64748b", fontSize: 11, margin: 0 }}>
                  Active daily recollection secures long-term master proficiency.
                </p>
              </div>
            </div>

            <button style={ctaStyle} onClick={handleAdvanceToNextDay}>
              Update Roadmap & Load Next Day <ArrowRight size={14} />
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
