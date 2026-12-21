"use client";

import { useState } from "react";
import { ModelPicture, useRecliner } from "./ReclinerPreview";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import { extras, extraPrice, models, quote, suggestions } from "@/lib/recliner";

const sar = (n: number) => n.toLocaleString("ar-SA") + " ر.س";

export default function ReclinerOptions({base, phone, intro}: {
  base: number; phone: string; intro: string;
}) {
  const {type,setType,ids,setIds}=useRecliner();
  const [request, setRequest] = useState("");
  const order = quote(base, type, ids, request);
  return <div id="recliner-options" className="space-y-5">
    <fieldset>
      <legend className="mb-2 font-semibold">اختر نوع الكرسي</legend>
      <div className="grid grid-cols-3 gap-2">
        {models(base).map((model,i) => (
          <label key={model.name} className={`cursor-pointer rounded-xl border py-3 text-center has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 ${type === i ? "bg-primary text-white border-primary" : "bg-surface-raised border-border hover:border-primary"}`}>
            <input type="radio" className="sr-only" name="model" checked={type === i} onChange={() => setType(i)} />
            <span className="block font-bold">{model.name}</span>
            <ModelPicture index={i} />
            <span className="flex justify-center items-baseline flex-wrap gap-x-1 mt-1 font-extrabold">
              <bdi className="text-[clamp(1.2rem,5.6vw,1.625rem)] leading-tight">{model.price.toLocaleString("ar-SA")}</bdi>
              <span className="text-sm">ر.س</span>
            </span>
          </label>
        ))}
      </div>
      <p className="text-sm mt-2 text-text-secondary">{["التحكّم يدوي بدون محرك.","تحكّم كهربائي بوضعية الكرسي.","كرسي كهربائي بخاصية المساج."][type]}</p>
    </fieldset>
    <fieldset>
      <legend className="font-semibold mb-1">إضافات اختيارية</legend>
      {extras.map((name,i) => (
        <label key={name} className="flex gap-3 items-center cursor-pointer min-h-11 border-b border-border">
          <input type="checkbox" className="size-5 accent-primary" checked={ids.includes(i)}
            onChange={() => setIds(prev => prev.includes(i) ? prev.filter(id => id !== i) : [...prev,i])} />
          <span className="grow">{name}</span>
          <span className="font-bold text-text-primary">+ {sar(extraPrice)}</span>
        </label>
      ))}
    </fieldset>
    <div>
      <p className="font-semibold mb-2">اقتراحات جاهزة</p>
      <div className="flex flex-wrap gap-2">
        {suggestions.map(s => <button type="button" key={s.name}
          aria-pressed={ids.length === s.ids.length && s.ids.every(i=>ids.includes(i))}
          className="border border-border rounded-full bg-surface-raised px-3 py-2 text-sm hover:border-primary aria-pressed:border-primary aria-pressed:text-primary"
          onClick={() => setIds(s.ids)}>{s.name} · {sar(extraPrice * s.ids.length)}</button>)}
        <button type="button" className="text-sm underline px-1 py-2" onClick={() => setIds([])}>بدون إضافات</button>
      </div>
      <p className="mt-2 text-sm text-text-secondary">الاقتراح يحدّد الإضافات أعلاه ويمكنك تعديلها.</p>
    </div>
    <div>
      <label htmlFor="custom-extra" className="font-semibold">تحتاج إضافة أخرى؟ <span className="text-sm font-normal">(اختياري)</span></label>
      <textarea id="custom-extra" value={request} maxLength={200} rows={2}
        onChange={event => setRequest(event.target.value)} aria-describedby="custom-extra-help"
        className="mt-2 block w-full rounded-xl border border-border bg-surface-raised p-3 focus:outline-primary"
        placeholder="اكتب الإضافة التي ترغب فيها هنا" />
      <p id="custom-extra-help" className="mt-1 text-sm text-text-secondary">نؤكد لك إمكانية تنفيذها وسعرها عبر واتساب.</p>
    </div>
    <div aria-live="polite" aria-atomic="true" className="rounded-xl bg-surface-raised border border-border p-4">
      <div className="flex justify-between gap-2">
        <span>كرسي {order.model.name}</span><bdi>{sar(order.model.price)}</bdi>
      </div>
      {order.selected.map(name => <div key={name} className="flex justify-between gap-2 mt-1 text-text-secondary">
        <span>{name}</span><span>+ {sar(extraPrice)}</span>
      </div>)}
      <div className="flex items-center justify-between gap-2 font-bold text-xl border-t border-border pt-3 mt-3">
        <span>الإجمالي</span><strong className="text-2xl sm:text-3xl font-extrabold text-primary">{sar(order.total)}</strong>
      </div>
      <p className="text-sm text-text-secondary mt-1">{order.custom ? "الإجمالي لا يشمل الطلب الخاص أو التغليف أو الشحن." : "السعر لا يشمل التغليف والشحن."}</p>
    </div>
    <a className="block bg-primary text-white text-center rounded-full py-3 font-semibold hover:bg-primary-dark"
       href={buildWhatsAppLink(phone, intro + "\n" + order.message)} target="_blank" rel="noopener noreferrer">
      استفسر عن اختيارك عبر واتساب
    </a>
  </div>;
}
