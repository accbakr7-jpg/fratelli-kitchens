"use strict";
globalThis.Renovation = {
  style: [
    ["مودرن", "Modern"],
    ["كلاسيك", "Classic"],
    ["نيو كلاسيك", "Neoclassical"],
  ],
  color: [
    ["عاجي", "Ivory", "#ede3ce"],
    ["كشمير", "Cashmere", "#c2ac9d"],
    ["أخضر مريمي", "Sage", "#87947c"],
    ["أزرق ليلي", "Midnight blue", "#243950"],
    ["رمادي فحمي", "Charcoal", "#45474b"],
    ["جوز طبيعي", "Natural walnut", "#845333"],
    ["بلوط فاتح", "Light oak", "#cda979"],
    ["أبيض دافئ", "Warm white", "#f7f5ef"],
    ["بترولي", "Petrol blue", "#245354"],
    ["طوبي", "Terracotta", "#ac5e47"],
    ["رمادي ضبابي", "Mist grey", "#b8bdc1"],
    ["أسود مطفي", "Matte black", "#292827"],
  ],
  finish: [
    ["لامينيت HPL مطفي", "Matte HPL"],
    ["أكريليك لامع", "Gloss acrylic"],
    ["قشرة خشب", "Wood veneer"],
    ["دهان لاكيه", "Lacquered fronts"],
  ],
  stone: [
    ["كوارتز أبيض", "White quartz"],
    ["جرانيت أسود", "Black granite"],
    ["رخام بيج", "Beige marble"],
    ["بورسلين بعروق رمادية", "Grey-veined porcelain"],
  ],
  pull: [
    ["مقابض نحاسية", "Brass handles"],
    ["مقابض سوداء", "Black handles"],
    ["ستانلس ستيل", "Stainless steel pulls"],
    ["بدون مقابض ظاهرة", "Handleless"],
  ],
  light: [
    ["إضاءة طبيعية", "Natural lighting"],
    ["إضاءة LED أسفل الوحدات", "Under-cabinet LED strips"],
  ],
  extra: [
    ["بدون إضافات", "No extras"],
    ["رف توابل", "Spice rack"],
    ["رفوف مفتوحة", "Open shelving"],
    ["وحدة زجاج مضيئة", "Illuminated glass cabinet"],
  ],
};
globalThis.renewChoice = (code, lang) => {
  if (typeof code !== "string" || !/^\d{1,2}(?:-\d{1,2}){6}$/.test(code))
    return null;
  const a = code.split("-").map(Number);
  const labels = Object.values(Renovation).map((v, i) => v[a[i]]?.[lang]);
  return labels.every(Boolean) ? labels.join(" · ") : null;
};
