// src/components/comm/SmsTemplates.tsx
import React from "react";

export default function SmsTemplates({
  en,
  es,
  onSelect,
}: {
  en: string[];
  es: string[];
  onSelect: (t: string) => void;
}) {
  return (
    <aside className="w-full md:w-[280px] shrink-0">
      <div className="text-base font-semibold mb-2">Templates</div>

      <div className="space-y-4">
        <section>
          <div className="text-xs font-medium text-slate-500 mb-2">English</div>
          <div className="space-y-2 max-h-[28vh] overflow-y-auto pr-1">
            {en.map((t, i) => (
              <button
                key={`en-${i}`}
                onClick={() => onSelect(t)}
                className="block w-full text-left text-xs p-2 border rounded-lg hover:bg-slate-50 whitespace-normal break-words"
              >
                {t}
              </button>
            ))}
          </div>
        </section>

        <section>
          <div className="text-xs font-medium text-slate-500 mb-2">Español</div>
          <div className="space-y-2 max-h-[28vh] overflow-y-auto pr-1">
            {es.map((t, i) => (
              <button
                key={`es-${i}`}
                onClick={() => onSelect(t)}
                className="block w-full text-left text-xs p-2 border rounded-lg hover:bg-slate-50 whitespace-normal break-words"
              >
                {t}
              </button>
            ))}
          </div>
        </section>
      </div>
    </aside>
  );
}
