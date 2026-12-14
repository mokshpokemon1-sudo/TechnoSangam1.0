import { FormEvent, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Send, Sparkles, X } from 'lucide-react';
import TechnoSangamCompanion, { type CompanionMood } from '../brand/TechnoSangamCompanion';

type Audience = 'operations' | 'visitor';

interface ChatMessage {
  id: number;
  sender: 'assistant' | 'user';
  text: string;
  link?: { label: string; href: string };
}

const facilitiesUrl = 'https://simhasthamahakumbh.maharashtra.gov.in/facilities-near-me';
const updatesUrl = 'https://simhasthamahakumbh.maharashtra.gov.in/live-updates';

function getReply(question: string, audience: Audience): Omit<ChatMessage, 'id' | 'sender'> {
  const normalized = question.toLowerCase();

  if (/emergency|ambulance|urgent|injur|medical|doctor|first aid|clinic|hospital/.test(normalized)) {
    return {
      text: 'For urgent help, contact local emergency services or event staff now. The map lists temporary clinics at Ramtirth and Nashik Road Railway Station; confirm the nearest open service with on-site staff.',
      link: { label: 'Open official facilities map', href: facilitiesUrl },
    };
  }

  if (/park|parking|car park/.test(normalized)) {
    return {
      text: 'Parking locations are marked on the Nashik map when zoomed in. Follow event-day traffic signs and official directions, since access and availability can change.',
      link: { label: 'View official facilities', href: facilitiesUrl },
    };
  }

  if (/gps|location|privacy|share|tracking/.test(normalized)) {
    return {
      text: 'Location sharing is opt-in. When enabled, the app uses an approximate location for crowd activity; it is not a full headcount and does not represent people who are not sharing. You can stop sharing from the location control on the visitor dashboard.',
    };
  }

  if (/crowd|busy|density|people|flow|live/.test(normalized)) {
    return audience === 'operations'
      ? { text: 'Use Campus flow to review mapped area activity, or Area monitor to connect a camera, video, or image for a local people-detection estimate. Demo readings are labelled; only connected feeds or opted-in sessions can provide live signals.' }
      : { text: 'The map’s crowd signal combines available opted-in app sessions and local detector readings. Demo markers and readings are illustrative, not a live total; check the timestamp and data note before relying on them.' };
  }

  if (/route|direction|travel|bus|train|taxi|car/.test(normalized)) {
    return audience === 'visitor'
      ? { text: 'Build a trip in “Customize your visit”: enter your starting point, choose one of the listed destinations, then select bus, train + local transfer, car/taxi, or your own vehicle. Open directions or current service links from the pass.' }
      : { text: 'The visitor dashboard contains the trip planner for routes and travel options. Use the Operations views here to monitor area flow, camera detections, and connected feeds.' };
  }

  if (/hotel|stay|accommodation|room/.test(normalized)) {
    return {
      text: 'The visitor planner can search stays near the selected destination and link to official accommodation information where available. Availability is not checked or reserved by this demo, so confirm directly before travelling.',
    };
  }

  if (/date|calendar|event|snan|schedule|update/.test(normalized)) {
    return {
      text: 'Event dates, access, and schedules may change. Please confirm details with official Kumbh updates before travelling.',
      link: { label: 'Open official live updates', href: updatesUrl },
    };
  }

  if (audience === 'operations' && /camera|feed|detector|model|analy/.test(normalized)) {
    return { text: 'Open Area monitor to upload a video/image, use a connected camera, or configure a network stream. The detector estimates people in the selected media; it does not identify individuals.' };
  }

  return {
    text: 'I can help with crowd signals, GPS sharing, routes, hotels, parking, first aid, and event updates. Try one of the suggested questions below.',
  };
}

interface CrowdSenseChatbotProps {
  audience: Audience;
}

export default function CrowdSenseChatbot({ audience }: CrowdSenseChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isGreeting, setIsGreeting] = useState(false);
  const [isSmiling, setIsSmiling] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 0,
      sender: 'assistant',
      text: audience === 'operations'
        ? 'Hi! I can help explain the operations dashboard, crowd signals, and detector setup.'
        : 'Hi! Ask me about crowd levels, routes, stays, parking, first aid, or location sharing.',
    },
  ]);
  const nextId = useRef(1);
  const messageListRef = useRef<HTMLDivElement>(null);
  const replyTimerRef = useRef<number | null>(null);
  const smileTimerRef = useRef<number | null>(null);
  const isTypingRef = useRef(false);

  useEffect(() => {
    messageListRef.current?.scrollTo({ top: messageListRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, isOpen, isTyping]);

  useEffect(() => () => {
    if (replyTimerRef.current !== null) window.clearTimeout(replyTimerRef.current);
    if (smileTimerRef.current !== null) window.clearTimeout(smileTimerRef.current);
    isTypingRef.current = false;
  }, []);

  const mascotMood: CompanionMood = isTyping ? 'thinking' : isSmiling ? 'happy' : isGreeting ? 'greeting' : 'idle';

  const sendQuestion = (rawQuestion: string) => {
    const trimmedQuestion = rawQuestion.trim();
    if (!trimmedQuestion || isTypingRef.current) return;

    const questionId = nextId.current++;
    const replyId = nextId.current++;
    isTypingRef.current = true;
    setIsTyping(true);
    setMessages((current) => [...current, { id: questionId, sender: 'user', text: trimmedQuestion }]);
    setQuestion('');
    replyTimerRef.current = window.setTimeout(() => {
      setMessages((current) => [...current, { id: replyId, sender: 'assistant', ...getReply(trimmedQuestion, audience) }]);
      isTypingRef.current = false;
      setIsTyping(false);
      setIsSmiling(true);
      if (smileTimerRef.current !== null) window.clearTimeout(smileTimerRef.current);
      smileTimerRef.current = window.setTimeout(() => {
        setIsSmiling(false);
        smileTimerRef.current = null;
      }, 2200);
      replyTimerRef.current = null;
    }, 760);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sendQuestion(question);
  };

  const suggestions = audience === 'operations'
    ? ['How do I check a camera feed?', 'How is crowd data collected?', 'Where is first aid?']
    : ['Is this crowd level live?', 'How do I share GPS?', 'Where is parking?'];

  return (
    <div className={`cs-chatbot cs-chatbot-${audience}${isOpen ? ' is-open' : ''}`}>
      {isOpen && (
        <section className="cs-chat-panel" role="dialog" aria-label={`TechnoSangam ${audience} assistant`}>
          <div className="cs-chat-panel-glow" aria-hidden="true" />
          <header className="cs-chat-header">
            <span className="cs-chat-avatar">
              <TechnoSangamCompanion
                mood={mascotMood}
                size="header"
                onPointerEnter={() => setIsGreeting(true)}
                onPointerLeave={() => setIsGreeting(false)}
              />
              <i aria-hidden="true" />
            </span>
            <span className="cs-chat-heading">
              <strong>TechnoSangam Assistant</strong>
              <small>{audience === 'operations' ? 'Operations sidekick' : 'Your journey sidekick'}</small>
            </span>
            <span className="cs-chat-online"><i /> Online</span>
            <button type="button" className="cs-chat-close" onClick={() => setIsOpen(false)} aria-label="Close assistant"><X size={17} /></button>
          </header>

          <div className="cs-chat-messages" ref={messageListRef} aria-live="polite">
            {messages.map((message) => (
              <article key={message.id} className={`cs-chat-message cs-chat-message-${message.sender}`}>
                <p>{message.text}</p>
                {message.link && <a href={message.link.href} target="_blank" rel="noreferrer">{message.link.label}<ArrowUpRight size={12} /></a>}
              </article>
            ))}
            {isTyping && (
              <div className="cs-chat-typing" role="status" aria-label="TechnoSangam is typing">
                <span /><span /><span /><small>TechnoSangam is thinking</small>
              </div>
            )}
            {messages.length === 1 && (
              <div className="cs-chat-suggestions">
                <span><Sparkles size={11} /> Try asking</span>
                {suggestions.map((suggestion) => (
                  <button key={suggestion} type="button" onClick={() => sendQuestion(suggestion)} disabled={isTyping}>{suggestion}<ArrowUpRight size={12} /></button>
                ))}
              </div>
            )}
          </div>

          <form className="cs-chat-form" onSubmit={handleSubmit}>
            <input value={question} onChange={(event) => setQuestion(event.currentTarget.value)} placeholder="Ask me anything…" aria-label="Ask TechnoSangam" />
            <button type="submit" disabled={!question.trim() || isTyping} aria-label="Send message"><Send size={16} /></button>
          </form>
          <div className="cs-chat-disclaimer"><Sparkles size={11} /> Quick guidance · verify urgent and event-day details</div>
        </section>
      )}

      <button
        type="button"
        className={`cs-chat-launcher${isOpen ? ' is-open' : ''}`}
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={isOpen ? 'Close TechnoSangam assistant' : 'Open TechnoSangam assistant'}
      >
        {isOpen ? <X className="cs-chat-launcher-close-icon" size={19} /> : (
          <>
            <TechnoSangamCompanion
              mood={mascotMood}
              size="launcher"
              onPointerEnter={() => setIsGreeting(true)}
              onPointerLeave={() => setIsGreeting(false)}
            />
            <span className="cs-chat-launcher-label">Ask TechnoSangam<small>Your AI guide</small></span>
            <i className="cs-chat-launcher-spark"><Sparkles size={13} /></i>
          </>
        )}
      </button>
    </div>
  );
}
