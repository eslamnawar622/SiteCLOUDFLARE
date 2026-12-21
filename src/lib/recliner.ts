export const reclinerSlug = "lazy-boy-recliner";
export const extras = ["حامل جوال", "كشّاف قراءة", "منفذ USB"] as const;
export const extraPrice = 100;
export const suggestions = [
  {name:"للقراءة", ids:[1]},
  {name:"للجوال", ids:[0,2]},
  {name:"كل الإضافات", ids:[0,1,2]},
];
export function models(base: number) {
  return [
    {name:"يدوي", price:base},
    {name:"كهربائي", price:base + 300},
    {name:"مساج", price:base + 600},
  ];
}

export function quote(base: number, index: number, ids: number[], request = "") {
  const model = models(base)[index];
  const selected = extras.filter((_, i) => ids.includes(i));
  const total = model.price + selected.length * extraPrice;
  const custom = request.trim().slice(0, 200);
  const message = [
    model.name + " بسعر " + model.price + " ريال",
    selected.length ? "الإضافات المطلوبة " + selected.join("، ") : "بدون إضافات",
    ...(custom ? ["طلب خاص للتسعير منفصلًا", custom, "إجمالي الكرسي والإضافات المحددة فقط " + total + " ريال", "كم سعر الطلب الخاص؟"] : ["الإجمالي قبل التغليف والشحن " + total + " ريال"]),
    "كم تكلفة التغليف والشحن؟",
  ].join("\n");
  return {model, selected, total, message, custom};
}
