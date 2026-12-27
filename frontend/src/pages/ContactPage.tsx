import React, { useState } from "react";
import { Mail, MapPin, Send } from "lucide-react";
import { useApp } from "../context/AppContext";

export function ContactPage() {
  const { notify } = useApp();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nameRegex = /^[A-Za-z\u0900-\u097F][A-Za-z\u0900-\u097F\s.'-]{1,}$/;
    const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;
    if (!nameRegex.test(name.trim())) {
      notify("Please enter a valid name (letters only, at least 2 characters).", "error");
      return;
    }
    if (!gmailRegex.test(email.trim())) {
      notify("Please enter a valid @gmail.com email address.", "error");
      return;
    }
    if (message.trim().length < 5) {
      notify("Please complete all fields accurately.", "error");
      return;
    }
    setSent(true);
    notify("Message sent! We'll get back to you shortly.", "success");
    setName("");
    setEmail("");
    setMessage("");
  };

  return (
    <div className="mx-auto max-w-4xl px-5 pt-8 pb-12">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <div className="md:col-span-2 space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#22D3EE]/15 border border-[#22D3EE]/35 px-3 py-1 text-xs font-semibold text-cyan-200">
            Contact Us
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight">Let’s build together.</h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Questions about jobs, sharing an opportunity, or feedback for NeoTech Career
            Opportunities? Send us a quick note.
          </p>

          <div className="glass rounded-2xl p-4 space-y-3 text-sm text-slate-300">
            <div className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-[#22D3EE]" /> hello@neotechcareers.app
            </div>
            <div className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 text-[#EC4899]" /> Bengaluru, India · Remote First
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="glass md:col-span-3 rounded-3xl p-6 sm:p-7 space-y-4">
          <div>
            <label className="block text-xs text-slate-300 mb-1.5">Your Name</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-white/12 bg-[#080B16]/75 px-3.5 py-2.5 text-sm focus:border-[#22D3EE]/60 focus:outline-none" placeholder="Ayush Sharma" />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1.5">Email Address</label>
            <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl border border-white/12 bg-[#080B16]/75 px-3.5 py-2.5 text-sm focus:border-[#22D3EE]/60 focus:outline-none" placeholder="yourname@gmail.com" />
          </div>
          <div>
            <label className="block text-xs text-slate-300 mb-1.5">Message</label>
            <textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className="w-full rounded-xl border border-white/12 bg-[#080B16]/75 px-3.5 py-2.5 text-sm focus:border-[#22D3EE]/60 focus:outline-none" placeholder="How can we help?" />
          </div>
          <button type="submit" className="gradient-bg neon-glow-purple inline-flex w-full items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold text-white">
            <Send className="h-4 w-4" /> Send Message
          </button>
          {sent && <p className="text-center text-xs text-[#22D3EE]">Thanks! Your message has been received.</p>}
        </form>
      </div>
    </div>
  );
}
