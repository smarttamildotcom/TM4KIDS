"use client";
import { Languages, Sparkles, Volume2, VolumeX } from "lucide-react";
import { useExperience, type Locale } from "@/lib/experience/ExperienceProvider";

export function ExperienceControls() {
  const { locale, setLocale, t, motionPreference, systemReduced, setMotionEnabled, soundEnabled, setSoundEnabled } = useExperience();
  return <div className="flex flex-wrap items-center gap-2" aria-label="Experience settings">
    <label className="inline-flex items-center gap-1 rounded-full border border-detective-blue-100 bg-white px-2 py-1 text-sm text-detective-blue-900">
      <Languages className="h-4 w-4" aria-hidden="true"/>
      <span className="sr-only">{t.language}</span>
      <select aria-label={t.language} value={locale} onChange={e=>setLocale(e.target.value as Locale)} className="max-w-32 bg-transparent px-1 py-1 text-sm font-semibold focus:outline-none">
        <option value="en">English</option><option value="ta">தமிழ்</option><option value="hi">हिन्दी</option><option value="ms">Bahasa Melayu</option>
      </select>
    </label>
    <button type="button" aria-label="Sound effects" title={soundEnabled ? "Mute sound effects" : "Enable sound effects"} aria-pressed={soundEnabled} onClick={() => setSoundEnabled(!soundEnabled)} className={`grid h-9 w-9 place-items-center rounded-full border transition-colors ${soundEnabled ? "border-detective-yellow-400 bg-detective-yellow-100 text-detective-orange-600" : "border-detective-blue-100 bg-white text-detective-blue-700"}`}>{soundEnabled ? <Volume2 className="h-4 w-4" aria-hidden="true"/> : <VolumeX className="h-4 w-4" aria-hidden="true"/>}</button>
    <button type="button" aria-label={t.motion} title={t.motion} aria-pressed={motionPreference && !systemReduced} disabled={systemReduced} onClick={() => setMotionEnabled(!motionPreference)} className={`grid h-9 w-9 place-items-center rounded-full border transition-colors disabled:opacity-50 ${motionPreference && !systemReduced ? "border-detective-yellow-400 bg-detective-yellow-100 text-detective-orange-600" : "border-detective-blue-100 bg-white text-detective-blue-700"}`}><Sparkles className="h-4 w-4" aria-hidden="true"/></button>
  </div>;
}
