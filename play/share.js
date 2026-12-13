"use strict";
// Frozen v1 dictionary, independent of insertion order in the live catalogue.
const DesignLink = ((K) => {
  const ids =
    "base pair sink spice wall glass lift shelf pantry tower corner highcorner drawers deep hob fridge washer hood display coffee island bar bin rack tray twinSink utility doubleWall bridge tall broom blind four dishwasher dryer freezer range laundry door window column beam water drain power gas vent".split(
      " ",
    );
  const fields = [
    "finish",
    "stone",
    "frontStyle",
    "pull",
    "floorType",
    "backsplash",
    "light",
    "led",
  ];
  const limits = [4, 2, 3, 3, 3, 3, 2, 2];
  const validLook = (look) =>
    look &&
    fields.every(
      (key, i) =>
        Number.isInteger(look[key]) && look[key] >= 0 && look[key] < limits[i],
    );
  function encode(s) {
    if (!K.valid(s)) throw Error("Invalid plan");
    let bits = "";
    function put(n, len) {
      if (!Number.isInteger(n) || n < 0 || n >= 2 ** len) throw Error("Range");
      bits += n.toString(2).padStart(len, "0");
    }
    put(1, 4);
    for (const n of [s.w, s.d, s.height]) put(n, 11);
    put(s.poly.length, 6);
    for (const [x, y] of s.poly) {
      put(x, 11);
      put(y, 11);
    }
    put(s.units.length, 8);
    for (const u of s.units) {
      put(ids.indexOf(u.id), 6);
      for (const k of ["x", "y", "w", "d", "z", "h"]) put(u[k], 11);
      put(u.r, 2);
      put(u.color, 3);
      put(+u.flip, 1);
    }
    const looks = validLook(s.looks);
    put(looks ? 1 : 0, 1);
    if (looks) for (const key of fields) put(s.looks[key], 2);
    let data = "",
      crc = 0xffff;
    for (let i = 0; i < bits.length; i += 8) {
      const n = parseInt(bits.slice(i, i + 8).padEnd(8, "0"), 2);
      data += String.fromCharCode(n);
      crc ^= n;
      for (let j = 0; j < 8; j++) crc = (crc >>> 1) ^ (crc & 1 ? 0xa001 : 0);
    }
    return btoa(data + String.fromCharCode(crc >> 8, crc & 255))
      .replaceAll("+", "-")
      .replaceAll("/", "_")
      .replace(/=+$/, "");
  }
  function decode(code) {
    if (!/^[A-Za-z0-9_-]{10,2200}$/.test(code)) throw Error("Length");
    const bits = Array.from(
      atob(code.replaceAll("-", "+").replaceAll("_", "/")),
      (c) => c.charCodeAt(0).toString(2).padStart(8, "0"),
    ).join("");
    let i = 0;
    const get = (len) => {
      if (i + len > bits.length - 16) throw Error("Truncated");
      const n = parseInt(bits.slice(i, i + len), 2);
      i += len;
      return n;
    };
    if (get(4) !== 1) throw Error("Version");
    const s = {
      version: 1,
      w: get(11),
      d: get(11),
      height: get(11),
      poly: [],
      units: [],
    };
    const count = get(6);
    if (count > 32) throw Error("Walls");
    for (let j = 0; j < count; j++) s.poly.push([get(11), get(11)]);
    const units = get(8);
    if (units > 150) throw Error("Units");
    for (let j = 0; j < units; j++) {
      const id = ids[get(6)],
        x = get(11),
        y = get(11),
        w = get(11),
        d = get(11),
        z = get(11),
        h = get(11),
        r = get(2),
        color = get(3),
        flip = !!get(1);
      s.units.push({ id, x, y, r, w, d, h, z, color, flip });
    }
    if (get(1)) s.looks = Object.fromEntries(fields.map((k) => [k, get(2)]));
    if (encode(s) !== code) throw Error("Invalid design");
    return s;
  }
  return { encode, decode, fields, validLook };
})(typeof module === "undefined" ? Kitchen : require("./engine"));
if (typeof module !== "undefined") module.exports = DesignLink;
