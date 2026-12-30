/*! syke-snow-load-card 2.1.0 | MIT License */
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i5 = decorators.length - 1, decorator; i5 >= 0; i5--)
    if (decorator = decorators[i5])
      result = (kind ? decorator(target, key, result) : decorator(result)) || result;
  if (kind && result) __defProp(target, key, result);
  return result;
};

// node_modules/@lit/reactive-element/css-tag.js
var t = globalThis;
var e = t.ShadowRoot && (void 0 === t.ShadyCSS || t.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype;
var s = /* @__PURE__ */ Symbol();
var o = /* @__PURE__ */ new WeakMap();
var n = class {
  constructor(t3, e5, o6) {
    if (this._$cssResult$ = true, o6 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t3, this.t = e5;
  }
  get styleSheet() {
    let t3 = this.o;
    const s4 = this.t;
    if (e && void 0 === t3) {
      const e5 = void 0 !== s4 && 1 === s4.length;
      e5 && (t3 = o.get(s4)), void 0 === t3 && ((this.o = t3 = new CSSStyleSheet()).replaceSync(this.cssText), e5 && o.set(s4, t3));
    }
    return t3;
  }
  toString() {
    return this.cssText;
  }
};
var r = (t3) => new n("string" == typeof t3 ? t3 : t3 + "", void 0, s);
var i = (t3, ...e5) => {
  const o6 = 1 === t3.length ? t3[0] : e5.reduce((e6, s4, o7) => e6 + ((t4) => {
    if (true === t4._$cssResult$) return t4.cssText;
    if ("number" == typeof t4) return t4;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t4 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s4) + t3[o7 + 1], t3[0]);
  return new n(o6, t3, s);
};
var S = (s4, o6) => {
  if (e) s4.adoptedStyleSheets = o6.map((t3) => t3 instanceof CSSStyleSheet ? t3 : t3.styleSheet);
  else for (const e5 of o6) {
    const o7 = document.createElement("style"), n5 = t.litNonce;
    void 0 !== n5 && o7.setAttribute("nonce", n5), o7.textContent = e5.cssText, s4.appendChild(o7);
  }
};
var c = e ? (t3) => t3 : (t3) => t3 instanceof CSSStyleSheet ? ((t4) => {
  let e5 = "";
  for (const s4 of t4.cssRules) e5 += s4.cssText;
  return r(e5);
})(t3) : t3;

// node_modules/@lit/reactive-element/reactive-element.js
var { is: i2, defineProperty: e2, getOwnPropertyDescriptor: h, getOwnPropertyNames: r2, getOwnPropertySymbols: o2, getPrototypeOf: n2 } = Object;
var a = globalThis;
var c2 = a.trustedTypes;
var l = c2 ? c2.emptyScript : "";
var p = a.reactiveElementPolyfillSupport;
var d = (t3, s4) => t3;
var u = { toAttribute(t3, s4) {
  switch (s4) {
    case Boolean:
      t3 = t3 ? l : null;
      break;
    case Object:
    case Array:
      t3 = null == t3 ? t3 : JSON.stringify(t3);
  }
  return t3;
}, fromAttribute(t3, s4) {
  let i5 = t3;
  switch (s4) {
    case Boolean:
      i5 = null !== t3;
      break;
    case Number:
      i5 = null === t3 ? null : Number(t3);
      break;
    case Object:
    case Array:
      try {
        i5 = JSON.parse(t3);
      } catch (t4) {
        i5 = null;
      }
  }
  return i5;
} };
var f = (t3, s4) => !i2(t3, s4);
var b = { attribute: true, type: String, converter: u, reflect: false, useDefault: false, hasChanged: f };
Symbol.metadata ?? (Symbol.metadata = /* @__PURE__ */ Symbol("metadata")), a.litPropertyMetadata ?? (a.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
var y = class extends HTMLElement {
  static addInitializer(t3) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t3);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t3, s4 = b) {
    if (s4.state && (s4.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t3) && ((s4 = Object.create(s4)).wrapped = true), this.elementProperties.set(t3, s4), !s4.noAccessor) {
      const i5 = /* @__PURE__ */ Symbol(), h3 = this.getPropertyDescriptor(t3, i5, s4);
      void 0 !== h3 && e2(this.prototype, t3, h3);
    }
  }
  static getPropertyDescriptor(t3, s4, i5) {
    const { get: e5, set: r6 } = h(this.prototype, t3) ?? { get() {
      return this[s4];
    }, set(t4) {
      this[s4] = t4;
    } };
    return { get: e5, set(s5) {
      const h3 = e5?.call(this);
      r6?.call(this, s5), this.requestUpdate(t3, h3, i5);
    }, configurable: true, enumerable: true };
  }
  static getPropertyOptions(t3) {
    return this.elementProperties.get(t3) ?? b;
  }
  static _$Ei() {
    if (this.hasOwnProperty(d("elementProperties"))) return;
    const t3 = n2(this);
    t3.finalize(), void 0 !== t3.l && (this.l = [...t3.l]), this.elementProperties = new Map(t3.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(d("finalized"))) return;
    if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d("properties"))) {
      const t4 = this.properties, s4 = [...r2(t4), ...o2(t4)];
      for (const i5 of s4) this.createProperty(i5, t4[i5]);
    }
    const t3 = this[Symbol.metadata];
    if (null !== t3) {
      const s4 = litPropertyMetadata.get(t3);
      if (void 0 !== s4) for (const [t4, i5] of s4) this.elementProperties.set(t4, i5);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t4, s4] of this.elementProperties) {
      const i5 = this._$Eu(t4, s4);
      void 0 !== i5 && this._$Eh.set(i5, t4);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(s4) {
    const i5 = [];
    if (Array.isArray(s4)) {
      const e5 = new Set(s4.flat(1 / 0).reverse());
      for (const s5 of e5) i5.unshift(c(s5));
    } else void 0 !== s4 && i5.push(c(s4));
    return i5;
  }
  static _$Eu(t3, s4) {
    const i5 = s4.attribute;
    return false === i5 ? void 0 : "string" == typeof i5 ? i5 : "string" == typeof t3 ? t3.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t3) => this.enableUpdating = t3), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t3) => t3(this));
  }
  addController(t3) {
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t3), void 0 !== this.renderRoot && this.isConnected && t3.hostConnected?.();
  }
  removeController(t3) {
    this._$EO?.delete(t3);
  }
  _$E_() {
    const t3 = /* @__PURE__ */ new Map(), s4 = this.constructor.elementProperties;
    for (const i5 of s4.keys()) this.hasOwnProperty(i5) && (t3.set(i5, this[i5]), delete this[i5]);
    t3.size > 0 && (this._$Ep = t3);
  }
  createRenderRoot() {
    const t3 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return S(t3, this.constructor.elementStyles), t3;
  }
  connectedCallback() {
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(true), this._$EO?.forEach((t3) => t3.hostConnected?.());
  }
  enableUpdating(t3) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t3) => t3.hostDisconnected?.());
  }
  attributeChangedCallback(t3, s4, i5) {
    this._$AK(t3, i5);
  }
  _$ET(t3, s4) {
    const i5 = this.constructor.elementProperties.get(t3), e5 = this.constructor._$Eu(t3, i5);
    if (void 0 !== e5 && true === i5.reflect) {
      const h3 = (void 0 !== i5.converter?.toAttribute ? i5.converter : u).toAttribute(s4, i5.type);
      this._$Em = t3, null == h3 ? this.removeAttribute(e5) : this.setAttribute(e5, h3), this._$Em = null;
    }
  }
  _$AK(t3, s4) {
    const i5 = this.constructor, e5 = i5._$Eh.get(t3);
    if (void 0 !== e5 && this._$Em !== e5) {
      const t4 = i5.getPropertyOptions(e5), h3 = "function" == typeof t4.converter ? { fromAttribute: t4.converter } : void 0 !== t4.converter?.fromAttribute ? t4.converter : u;
      this._$Em = e5;
      const r6 = h3.fromAttribute(s4, t4.type);
      this[e5] = r6 ?? this._$Ej?.get(e5) ?? r6, this._$Em = null;
    }
  }
  requestUpdate(t3, s4, i5, e5 = false, h3) {
    if (void 0 !== t3) {
      const r6 = this.constructor;
      if (false === e5 && (h3 = this[t3]), i5 ?? (i5 = r6.getPropertyOptions(t3)), !((i5.hasChanged ?? f)(h3, s4) || i5.useDefault && i5.reflect && h3 === this._$Ej?.get(t3) && !this.hasAttribute(r6._$Eu(t3, i5)))) return;
      this.C(t3, s4, i5);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(t3, s4, { useDefault: i5, reflect: e5, wrapped: h3 }, r6) {
    i5 && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t3) && (this._$Ej.set(t3, r6 ?? s4 ?? this[t3]), true !== h3 || void 0 !== r6) || (this._$AL.has(t3) || (this.hasUpdated || i5 || (s4 = void 0), this._$AL.set(t3, s4)), true === e5 && this._$Em !== t3 && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t3));
  }
  async _$EP() {
    this.isUpdatePending = true;
    try {
      await this._$ES;
    } catch (t4) {
      Promise.reject(t4);
    }
    const t3 = this.scheduleUpdate();
    return null != t3 && await t3, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [t5, s5] of this._$Ep) this[t5] = s5;
        this._$Ep = void 0;
      }
      const t4 = this.constructor.elementProperties;
      if (t4.size > 0) for (const [s5, i5] of t4) {
        const { wrapped: t5 } = i5, e5 = this[s5];
        true !== t5 || this._$AL.has(s5) || void 0 === e5 || this.C(s5, void 0, i5, e5);
      }
    }
    let t3 = false;
    const s4 = this._$AL;
    try {
      t3 = this.shouldUpdate(s4), t3 ? (this.willUpdate(s4), this._$EO?.forEach((t4) => t4.hostUpdate?.()), this.update(s4)) : this._$EM();
    } catch (s5) {
      throw t3 = false, this._$EM(), s5;
    }
    t3 && this._$AE(s4);
  }
  willUpdate(t3) {
  }
  _$AE(t3) {
    this._$EO?.forEach((t4) => t4.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t3)), this.updated(t3);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = false;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t3) {
    return true;
  }
  update(t3) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t4) => this._$ET(t4, this[t4]))), this._$EM();
  }
  updated(t3) {
  }
  firstUpdated(t3) {
  }
};
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[d("elementProperties")] = /* @__PURE__ */ new Map(), y[d("finalized")] = /* @__PURE__ */ new Map(), p?.({ ReactiveElement: y }), (a.reactiveElementVersions ?? (a.reactiveElementVersions = [])).push("2.1.2");

// node_modules/lit-html/lit-html.js
var t2 = globalThis;
var i3 = (t3) => t3;
var s2 = t2.trustedTypes;
var e3 = s2 ? s2.createPolicy("lit-html", { createHTML: (t3) => t3 }) : void 0;
var h2 = "$lit$";
var o3 = `lit$${Math.random().toFixed(9).slice(2)}$`;
var n3 = "?" + o3;
var r3 = `<${n3}>`;
var l2 = document;
var c3 = () => l2.createComment("");
var a2 = (t3) => null === t3 || "object" != typeof t3 && "function" != typeof t3;
var u2 = Array.isArray;
var d2 = (t3) => u2(t3) || "function" == typeof t3?.[Symbol.iterator];
var f2 = "[ 	\n\f\r]";
var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var _ = /-->/g;
var m = />/g;
var p2 = RegExp(`>|${f2}(?:([^\\s"'>=/]+)(${f2}*=${f2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var g = /'/g;
var $ = /"/g;
var y2 = /^(?:script|style|textarea|title)$/i;
var x = (t3) => (i5, ...s4) => ({ _$litType$: t3, strings: i5, values: s4 });
var b2 = x(1);
var w = x(2);
var T = x(3);
var E = /* @__PURE__ */ Symbol.for("lit-noChange");
var A = /* @__PURE__ */ Symbol.for("lit-nothing");
var C = /* @__PURE__ */ new WeakMap();
var P = l2.createTreeWalker(l2, 129);
function V(t3, i5) {
  if (!u2(t3) || !t3.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e3 ? e3.createHTML(i5) : i5;
}
var N = (t3, i5) => {
  const s4 = t3.length - 1, e5 = [];
  let n5, l3 = 2 === i5 ? "<svg>" : 3 === i5 ? "<math>" : "", c4 = v;
  for (let i6 = 0; i6 < s4; i6++) {
    const s5 = t3[i6];
    let a3, u3, d3 = -1, f3 = 0;
    for (; f3 < s5.length && (c4.lastIndex = f3, u3 = c4.exec(s5), null !== u3); ) f3 = c4.lastIndex, c4 === v ? "!--" === u3[1] ? c4 = _ : void 0 !== u3[1] ? c4 = m : void 0 !== u3[2] ? (y2.test(u3[2]) && (n5 = RegExp("</" + u3[2], "g")), c4 = p2) : void 0 !== u3[3] && (c4 = p2) : c4 === p2 ? ">" === u3[0] ? (c4 = n5 ?? v, d3 = -1) : void 0 === u3[1] ? d3 = -2 : (d3 = c4.lastIndex - u3[2].length, a3 = u3[1], c4 = void 0 === u3[3] ? p2 : '"' === u3[3] ? $ : g) : c4 === $ || c4 === g ? c4 = p2 : c4 === _ || c4 === m ? c4 = v : (c4 = p2, n5 = void 0);
    const x2 = c4 === p2 && t3[i6 + 1].startsWith("/>") ? " " : "";
    l3 += c4 === v ? s5 + r3 : d3 >= 0 ? (e5.push(a3), s5.slice(0, d3) + h2 + s5.slice(d3) + o3 + x2) : s5 + o3 + (-2 === d3 ? i6 : x2);
  }
  return [V(t3, l3 + (t3[s4] || "<?>") + (2 === i5 ? "</svg>" : 3 === i5 ? "</math>" : "")), e5];
};
var S2 = class _S {
  constructor({ strings: t3, _$litType$: i5 }, e5) {
    let r6;
    this.parts = [];
    let l3 = 0, a3 = 0;
    const u3 = t3.length - 1, d3 = this.parts, [f3, v2] = N(t3, i5);
    if (this.el = _S.createElement(f3, e5), P.currentNode = this.el.content, 2 === i5 || 3 === i5) {
      const t4 = this.el.content.firstChild;
      t4.replaceWith(...t4.childNodes);
    }
    for (; null !== (r6 = P.nextNode()) && d3.length < u3; ) {
      if (1 === r6.nodeType) {
        if (r6.hasAttributes()) for (const t4 of r6.getAttributeNames()) if (t4.endsWith(h2)) {
          const i6 = v2[a3++], s4 = r6.getAttribute(t4).split(o3), e6 = /([.?@])?(.*)/.exec(i6);
          d3.push({ type: 1, index: l3, name: e6[2], strings: s4, ctor: "." === e6[1] ? I : "?" === e6[1] ? L : "@" === e6[1] ? z : H }), r6.removeAttribute(t4);
        } else t4.startsWith(o3) && (d3.push({ type: 6, index: l3 }), r6.removeAttribute(t4));
        if (y2.test(r6.tagName)) {
          const t4 = r6.textContent.split(o3), i6 = t4.length - 1;
          if (i6 > 0) {
            r6.textContent = s2 ? s2.emptyScript : "";
            for (let s4 = 0; s4 < i6; s4++) r6.append(t4[s4], c3()), P.nextNode(), d3.push({ type: 2, index: ++l3 });
            r6.append(t4[i6], c3());
          }
        }
      } else if (8 === r6.nodeType) if (r6.data === n3) d3.push({ type: 2, index: l3 });
      else {
        let t4 = -1;
        for (; -1 !== (t4 = r6.data.indexOf(o3, t4 + 1)); ) d3.push({ type: 7, index: l3 }), t4 += o3.length - 1;
      }
      l3++;
    }
  }
  static createElement(t3, i5) {
    const s4 = l2.createElement("template");
    return s4.innerHTML = t3, s4;
  }
};
function M(t3, i5, s4 = t3, e5) {
  if (i5 === E) return i5;
  let h3 = void 0 !== e5 ? s4._$Co?.[e5] : s4._$Cl;
  const o6 = a2(i5) ? void 0 : i5._$litDirective$;
  return h3?.constructor !== o6 && (h3?._$AO?.(false), void 0 === o6 ? h3 = void 0 : (h3 = new o6(t3), h3._$AT(t3, s4, e5)), void 0 !== e5 ? (s4._$Co ?? (s4._$Co = []))[e5] = h3 : s4._$Cl = h3), void 0 !== h3 && (i5 = M(t3, h3._$AS(t3, i5.values), h3, e5)), i5;
}
var R = class {
  constructor(t3, i5) {
    this._$AV = [], this._$AN = void 0, this._$AD = t3, this._$AM = i5;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t3) {
    const { el: { content: i5 }, parts: s4 } = this._$AD, e5 = (t3?.creationScope ?? l2).importNode(i5, true);
    P.currentNode = e5;
    let h3 = P.nextNode(), o6 = 0, n5 = 0, r6 = s4[0];
    for (; void 0 !== r6; ) {
      if (o6 === r6.index) {
        let i6;
        2 === r6.type ? i6 = new k(h3, h3.nextSibling, this, t3) : 1 === r6.type ? i6 = new r6.ctor(h3, r6.name, r6.strings, this, t3) : 6 === r6.type && (i6 = new Z(h3, this, t3)), this._$AV.push(i6), r6 = s4[++n5];
      }
      o6 !== r6?.index && (h3 = P.nextNode(), o6++);
    }
    return P.currentNode = l2, e5;
  }
  p(t3) {
    let i5 = 0;
    for (const s4 of this._$AV) void 0 !== s4 && (void 0 !== s4.strings ? (s4._$AI(t3, s4, i5), i5 += s4.strings.length - 2) : s4._$AI(t3[i5])), i5++;
  }
};
var k = class _k {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t3, i5, s4, e5) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t3, this._$AB = i5, this._$AM = s4, this.options = e5, this._$Cv = e5?.isConnected ?? true;
  }
  get parentNode() {
    let t3 = this._$AA.parentNode;
    const i5 = this._$AM;
    return void 0 !== i5 && 11 === t3?.nodeType && (t3 = i5.parentNode), t3;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t3, i5 = this) {
    t3 = M(this, t3, i5), a2(t3) ? t3 === A || null == t3 || "" === t3 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t3 !== this._$AH && t3 !== E && this._(t3) : void 0 !== t3._$litType$ ? this.$(t3) : void 0 !== t3.nodeType ? this.T(t3) : d2(t3) ? this.k(t3) : this._(t3);
  }
  O(t3) {
    return this._$AA.parentNode.insertBefore(t3, this._$AB);
  }
  T(t3) {
    this._$AH !== t3 && (this._$AR(), this._$AH = this.O(t3));
  }
  _(t3) {
    this._$AH !== A && a2(this._$AH) ? this._$AA.nextSibling.data = t3 : this.T(l2.createTextNode(t3)), this._$AH = t3;
  }
  $(t3) {
    const { values: i5, _$litType$: s4 } = t3, e5 = "number" == typeof s4 ? this._$AC(t3) : (void 0 === s4.el && (s4.el = S2.createElement(V(s4.h, s4.h[0]), this.options)), s4);
    if (this._$AH?._$AD === e5) this._$AH.p(i5);
    else {
      const t4 = new R(e5, this), s5 = t4.u(this.options);
      t4.p(i5), this.T(s5), this._$AH = t4;
    }
  }
  _$AC(t3) {
    let i5 = C.get(t3.strings);
    return void 0 === i5 && C.set(t3.strings, i5 = new S2(t3)), i5;
  }
  k(t3) {
    u2(this._$AH) || (this._$AH = [], this._$AR());
    const i5 = this._$AH;
    let s4, e5 = 0;
    for (const h3 of t3) e5 === i5.length ? i5.push(s4 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s4 = i5[e5], s4._$AI(h3), e5++;
    e5 < i5.length && (this._$AR(s4 && s4._$AB.nextSibling, e5), i5.length = e5);
  }
  _$AR(t3 = this._$AA.nextSibling, s4) {
    for (this._$AP?.(false, true, s4); t3 !== this._$AB; ) {
      const s5 = i3(t3).nextSibling;
      i3(t3).remove(), t3 = s5;
    }
  }
  setConnected(t3) {
    void 0 === this._$AM && (this._$Cv = t3, this._$AP?.(t3));
  }
};
var H = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t3, i5, s4, e5, h3) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t3, this.name = i5, this._$AM = e5, this.options = h3, s4.length > 2 || "" !== s4[0] || "" !== s4[1] ? (this._$AH = Array(s4.length - 1).fill(new String()), this.strings = s4) : this._$AH = A;
  }
  _$AI(t3, i5 = this, s4, e5) {
    const h3 = this.strings;
    let o6 = false;
    if (void 0 === h3) t3 = M(this, t3, i5, 0), o6 = !a2(t3) || t3 !== this._$AH && t3 !== E, o6 && (this._$AH = t3);
    else {
      const e6 = t3;
      let n5, r6;
      for (t3 = h3[0], n5 = 0; n5 < h3.length - 1; n5++) r6 = M(this, e6[s4 + n5], i5, n5), r6 === E && (r6 = this._$AH[n5]), o6 || (o6 = !a2(r6) || r6 !== this._$AH[n5]), r6 === A ? t3 = A : t3 !== A && (t3 += (r6 ?? "") + h3[n5 + 1]), this._$AH[n5] = r6;
    }
    o6 && !e5 && this.j(t3);
  }
  j(t3) {
    t3 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t3 ?? "");
  }
};
var I = class extends H {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t3) {
    this.element[this.name] = t3 === A ? void 0 : t3;
  }
};
var L = class extends H {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t3) {
    this.element.toggleAttribute(this.name, !!t3 && t3 !== A);
  }
};
var z = class extends H {
  constructor(t3, i5, s4, e5, h3) {
    super(t3, i5, s4, e5, h3), this.type = 5;
  }
  _$AI(t3, i5 = this) {
    if ((t3 = M(this, t3, i5, 0) ?? A) === E) return;
    const s4 = this._$AH, e5 = t3 === A && s4 !== A || t3.capture !== s4.capture || t3.once !== s4.once || t3.passive !== s4.passive, h3 = t3 !== A && (s4 === A || e5);
    e5 && this.element.removeEventListener(this.name, this, s4), h3 && this.element.addEventListener(this.name, this, t3), this._$AH = t3;
  }
  handleEvent(t3) {
    "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t3) : this._$AH.handleEvent(t3);
  }
};
var Z = class {
  constructor(t3, i5, s4) {
    this.element = t3, this.type = 6, this._$AN = void 0, this._$AM = i5, this.options = s4;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t3) {
    M(this, t3);
  }
};
var B = t2.litHtmlPolyfillSupport;
B?.(S2, k), (t2.litHtmlVersions ?? (t2.litHtmlVersions = [])).push("3.3.3");
var D = (t3, i5, s4) => {
  const e5 = s4?.renderBefore ?? i5;
  let h3 = e5._$litPart$;
  if (void 0 === h3) {
    const t4 = s4?.renderBefore ?? null;
    e5._$litPart$ = h3 = new k(i5.insertBefore(c3(), t4), t4, void 0, s4 ?? {});
  }
  return h3._$AI(t3), h3;
};

// node_modules/lit-element/lit-element.js
var s3 = globalThis;
var i4 = class extends y {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var _a;
    const t3 = super.createRenderRoot();
    return (_a = this.renderOptions).renderBefore ?? (_a.renderBefore = t3.firstChild), t3;
  }
  update(t3) {
    const r6 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t3), this._$Do = D(r6, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(true);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(false);
  }
  render() {
    return E;
  }
};
i4._$litElement$ = true, i4["finalized"] = true, s3.litElementHydrateSupport?.({ LitElement: i4 });
var o4 = s3.litElementPolyfillSupport;
o4?.({ LitElement: i4 });
(s3.litElementVersions ?? (s3.litElementVersions = [])).push("4.2.2");

// node_modules/@lit/reactive-element/decorators/property.js
var o5 = { attribute: true, type: String, converter: u, reflect: false, hasChanged: f };
var r4 = (t3 = o5, e5, r6) => {
  const { kind: n5, metadata: i5 } = r6;
  let s4 = globalThis.litPropertyMetadata.get(i5);
  if (void 0 === s4 && globalThis.litPropertyMetadata.set(i5, s4 = /* @__PURE__ */ new Map()), "setter" === n5 && ((t3 = Object.create(t3)).wrapped = true), s4.set(r6.name, t3), "accessor" === n5) {
    const { name: o6 } = r6;
    return { set(r7) {
      const n6 = e5.get.call(this);
      e5.set.call(this, r7), this.requestUpdate(o6, n6, t3, true, r7);
    }, init(e6) {
      return void 0 !== e6 && this.C(o6, void 0, t3, e6), e6;
    } };
  }
  if ("setter" === n5) {
    const { name: o6 } = r6;
    return function(r7) {
      const n6 = this[o6];
      e5.call(this, r7), this.requestUpdate(o6, n6, t3, true, r7);
    };
  }
  throw Error("Unsupported decorator location: " + n5);
};
function n4(t3) {
  return (e5, o6) => "object" == typeof o6 ? r4(t3, e5, o6) : ((t4, e6, o7) => {
    const r6 = e6.hasOwnProperty(o7);
    return e6.constructor.createProperty(o7, t4), r6 ? Object.getOwnPropertyDescriptor(e6, o7) : void 0;
  })(t3, e5, o6);
}

// node_modules/@lit/reactive-element/decorators/state.js
function r5(r6) {
  return n4({ ...r6, state: true, attribute: false });
}

// src/const.ts
var CARD_VERSION = "2.1.0";

// src/data.ts
var DAY_MS = 864e5;
var WINTER_STARTS = 7;
function daysBetween(from, to) {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);
}
var zones = /* @__PURE__ */ new Map();
function today(hass, now = /* @__PURE__ */ new Date()) {
  const zone = hass?.config?.time_zone;
  let format = zones.get(zone);
  if (!format) {
    format = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" });
    zones.set(zone, format);
  }
  return format.format(now);
}
function winterOf(day) {
  const year = Number(day.slice(0, 4));
  return Number(day.slice(5, 7)) >= WINTER_STARTS ? year : year - 1;
}
function steps(low, high, most) {
  const raw = (high - low) / Math.max(most, 1) || 1;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 5, 10].find((nice) => nice * magnitude >= raw - 1e-12) ?? 10) * magnitude;
  const values = [];
  for (let index = Math.ceil(low / step - 1e-9); index <= high / step + 1e-9; index++) {
    values.push(Number((index * step).toFixed(10)) || 0);
  }
  return { values, decimals: Math.max(0, -Math.floor(Math.log10(step) + 1e-9)) };
}

// src/localize/languages/en.json
var en_default = {
  common: {
    name: "SYKE hydrology",
    description: "A station's measurement against its long-term average, or the station's ice",
    choose_entity: "Select a SYKE hydrology sensor in the card's settings",
    no_entity: "Sensor not found",
    wrong_entity: "The selected sensor is not a SYKE hydrology sensor",
    unavailable: "The station's data is not available right now"
  },
  card: {
    today: "today",
    close: "Close",
    measured: "measured {day}",
    legend_measured: "Measured",
    legend_average: "Avg. {years}",
    legend_average_plain: "Avg.",
    last_winter: "Last winter",
    difference_legend: "Difference from the average, {unit}",
    at_average: "at the average",
    above: "{value} above avg.",
    below: "{value} below avg."
  },
  tile: {
    average: "Average",
    week: "Past week",
    year_ago: "A year ago",
    previous: "Previous",
    peak: "Peak {day}",
    peak_long: "Peak of the average year {day}"
  },
  ice: {
    title: "Ice",
    dates_only: "Freeze-up and break-up",
    no_ice: "No ice",
    never: "no ice measurements",
    class: {
      does_not_bear: "Doesn't bear",
      walking: "Bears a person",
      snowmobile: "Bears a snowmobile",
      car: "Bears a car"
    },
    class_old: {
      does_not_bear: "Didn't bear",
      walking: "Bore a person",
      snowmobile: "Bore a snowmobile",
      car: "Bore a car"
    },
    weak: "Weak ice",
    weak_old: "Was weak ice",
    may_have_weakened: "Measured {age}, may have weakened",
    days_ago: "{days} days ago",
    days_ago_one: "{days} day ago",
    in_days: "in {days} days",
    in_days_one: "in {days} day",
    snow: "Snow",
    snow_ice: "Snow ice",
    clear_ice: "Clear ice",
    legend_bearing: "Bearing",
    froze: "Froze",
    froze_average: "Freezes avg.",
    thawed: "Ice went",
    thawed_average: "Ice goes avg.",
    on_time: "at the average time",
    late: "{days} days late",
    late_one: "{days} day late",
    early: "{days} days early",
    early_one: "{days} day early",
    last_time: "last {day}",
    freezes_short: "freezes avg. {day}"
  },
  snow_load: {
    name: "SYKE snow load",
    description: "The weight of the snow on the ground at a place, this winter and the earlier ones, with its forecast",
    invalid_configuration: "Invalid configuration. Choose a snow load sensor of SYKE hydrology.",
    invalid_show_earlier_winters: "Invalid show_earlier_winters. It must be true or false.",
    title: "Snow load",
    no_entity: "Select a snow load sensor in the card's settings",
    not_found: "Snow load sensor not found",
    wrong_entity: "The selected sensor is not a snow load sensor",
    unavailable: "The snow load is not available right now",
    unavailable_now: "the snow load is not available right now",
    forecast_most: "forecast at most {load} kg/m\xB2 {date}",
    forecast_end: "forecast {load} kg/m\xB2 {date}",
    forecast_none: "no snow in sight until {date}",
    line_most: "At most {load} kg/m\xB2 {date}",
    line_end: "{load} kg/m\xB2 {date}",
    line_none: "No snow in sight until {date}",
    winters: "The snow load by winter",
    winter: "Winter {winter}",
    last_winter: "Last winter",
    chart_empty: "The winter is drawn here from November",
    forecast: "Forecast",
    highest_year: "Highest {year}",
    highest: "{course} at its highest {load} kg/m\xB2 {date}",
    tip_load: "Snow {load} kg/m\xB2",
    tip_forecast: "Forecast {load} kg/m\xB2",
    tip_course: "{course} {load} kg/m\xB2",
    course_measured: "{course} {load} kg/m\xB2 {date}",
    course_none: "{course}, no measurements yet",
    course_unknown: "{course}, no information",
    course_not_found: "Snow course's sensor not found",
    snow_map: "Syke's snow map",
    editor: {
      title_helper: "Left empty, the title shown is {title}. If a space is set as its content, the title is hidden.",
      icon: "Icon",
      entity: "Snow load sensor",
      entity_helper: "A place's snow load is added with Add entry on the integration's page",
      name: "Place's name",
      name_helper: "Left empty, the name of the sensor's device is shown",
      snow_course_entity: "Snow course's sensor",
      snow_course_entity_helper: "The snow water equivalent of a snow course nearby, whose measurements are shown beside the snow load. Left empty, no measurements are shown.",
      show_earlier_winters: "Show earlier winters",
      show_earlier_winters_helper: "The five winters before this one, and the last winter's line until this one has snow"
    }
  },
  error: {
    invalid_configuration: "Invalid configuration",
    removed_options: "These options are no longer used, {options}. Remove them. The README's upgrade section has more.",
    invalid_layout: "layout is either full or line",
    invalid_icon_mode: "icon_mode is either auto or custom",
    invalid_icon_color: "icon_color is either true or false",
    invalid_chart: "chart is either average or difference",
    invalid_days_back: "days_back is a whole number from 7 to 365",
    invalid_days_ahead: "days_ahead is a whole number from 0 to 365",
    invalid_chart_rows: "chart_rows is a whole number from 1 to 8",
    invalid_height: "height is the card's height in pixels, a number above zero"
  },
  editor: {
    layout: "Layout",
    layout_full: "Full",
    layout_line: "Line",
    layout_helper: "The line shows the reading, and a tap on it opens the whole card",
    title: "Title",
    title_helper: "Left empty, the title shown is the measurement's name, or for the ice what it bears. If a space is set as its content, the title is hidden.",
    icon_mode: "Icon",
    icon_mode_auto: "Automatic",
    icon_mode_custom: "Custom",
    icon: "Custom icon",
    icon_helper: "Left empty, no icon is shown",
    icon_color: "Colour the icon by state",
    entity: "Sensor",
    entity_helper: "A measurement's sensor or its average, or any of the station's ice sensors",
    chart: "Chart",
    chart_average: "Against the average year",
    chart_difference: "Difference from the average",
    days_back: "Days back",
    days_ahead: "Days ahead",
    snow_days_helper: "With neither number of days set, the chart follows the winter",
    chart_rows: "Height of the chart, in rows",
    chart_rows_helper: "Rows mean the rows of a sections view",
    show_tiles: "Show the figures to compare with",
    show_layers: "Show the ice's layers",
    show_season: "Show the freeze-up and the break-up"
  },
  tooltip: {
    chart: "Chart. The arrow keys move the day, Escape closes.",
    measured: "Measured {value}",
    average: "Average {value}",
    difference: "Difference from the average {value}",
    bearing: "Bearing thickness {value} cm",
    last_winter: "Last winter {day}"
  }
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    name: "SYKE-hydrologia",
    description: "Aseman mittaus pitk\xE4n aikav\xE4lin keskiarvoa vasten, tai aseman j\xE4\xE4tilanne",
    choose_entity: "Valitse SYKE-hydrologian anturi kortin asetuksista",
    no_entity: "Anturia ei l\xF6ydy",
    wrong_entity: "Valittu anturi ei ole SYKE-hydrologian anturi",
    unavailable: "Aseman tiedot eiv\xE4t ole juuri nyt saatavilla"
  },
  card: {
    today: "t\xE4n\xE4\xE4n",
    close: "Sulje",
    measured: "mitattu {day}",
    legend_measured: "Mitattu",
    legend_average: "Ka. {years}",
    legend_average_plain: "Ka.",
    last_winter: "Viime talvi",
    difference_legend: "Ero keskiarvoon, {unit}",
    at_average: "keskiarvossa",
    above: "{value} yli ka.",
    below: "{value} alle ka."
  },
  tile: {
    average: "Keskiarvo",
    week: "Muutos 7 vrk",
    year_ago: "Vuosi sitten",
    previous: "Ed. mittaus",
    peak: "Huippu {day}",
    peak_long: "Keskim\xE4\xE4r\xE4isen vuoden huippu {day}"
  },
  ice: {
    title: "J\xE4\xE4",
    dates_only: "J\xE4\xE4tyminen ja j\xE4\xE4nl\xE4ht\xF6",
    no_ice: "Ei j\xE4\xE4t\xE4",
    never: "ei j\xE4\xE4mittauksia",
    class: {
      does_not_bear: "Ei kanna",
      walking: "Kantaa jalankulkijan",
      snowmobile: "Kantaa moottorikelkan",
      car: "Kantaa auton"
    },
    class_old: {
      does_not_bear: "Ei kantanut",
      walking: "Kantoi jalankulkijan",
      snowmobile: "Kantoi moottorikelkan",
      car: "Kantoi auton"
    },
    weak: "Heikkoa j\xE4\xE4t\xE4",
    weak_old: "Oli heikkoa j\xE4\xE4t\xE4",
    may_have_weakened: "Mitattu {age}, voi olla heikentynyt",
    days_ago: "{days} vrk sitten",
    days_ago_one: "{days} vrk sitten",
    in_days: "{days} vrk p\xE4\xE4st\xE4",
    in_days_one: "{days} vrk p\xE4\xE4st\xE4",
    snow: "Lunta",
    snow_ice: "Kohvaa",
    clear_ice: "Ter\xE4sj\xE4\xE4t\xE4",
    legend_bearing: "Kantavuus",
    froze: "J\xE4\xE4tyi",
    froze_average: "J\xE4\xE4tyy ka.",
    thawed: "J\xE4\xE4t l\xE4htiv\xE4t",
    thawed_average: "J\xE4\xE4t l\xE4htev\xE4t ka.",
    on_time: "keskim\xE4\xE4r\xE4iseen aikaan",
    late: "{days} vrk my\xF6h\xE4ss\xE4",
    late_one: "{days} vrk my\xF6h\xE4ss\xE4",
    early: "{days} vrk etuajassa",
    early_one: "{days} vrk etuajassa",
    last_time: "viimeksi {day}",
    freezes_short: "j\xE4\xE4tyy ka. {day}"
  },
  snow_load: {
    name: "SYKE-lumikuorma",
    description: "Maassa olevan lumen paino valitussa paikassa t\xE4n\xE4 talvena ja aiempina, sek\xE4 sen ennuste",
    invalid_configuration: "Virheellinen konfiguraatio. Valitse SYKE-hydrologian lumikuorman anturi.",
    invalid_show_earlier_winters: "Virheellinen show_earlier_winters. Sen on oltava true tai false.",
    title: "Lumikuorma",
    no_entity: "Valitse lumikuorman anturi kortin asetuksista",
    not_found: "Lumikuorman anturia ei l\xF6ydy",
    wrong_entity: "Valittu anturi ei ole lumikuorman anturi",
    unavailable: "Lumikuormaa ei saada juuri nyt",
    unavailable_now: "lumikuormaa ei saada juuri nyt",
    forecast_most: "ennuste enint\xE4\xE4n {load} kg/m\xB2 {date}",
    forecast_end: "ennuste {load} kg/m\xB2 {date}",
    forecast_none: "ei lunta tiedossa {date} asti",
    line_most: "Enint\xE4\xE4n {load} kg/m\xB2 {date}",
    line_end: "{load} kg/m\xB2 {date}",
    line_none: "Ei lunta tiedossa {date} asti",
    winters: "Lumikuorma talvittain",
    winter: "Talvi {winter}",
    last_winter: "Viime talvi",
    chart_empty: "Talvi piirtyy t\xE4h\xE4n marraskuusta alkaen",
    forecast: "Ennuste",
    highest_year: "Huippu {year}",
    highest: "{course} enimmill\xE4\xE4n {load} kg/m\xB2 {date}",
    tip_load: "Lunta {load} kg/m\xB2",
    tip_forecast: "Ennuste {load} kg/m\xB2",
    tip_course: "{course} {load} kg/m\xB2",
    course_measured: "{course} {load} kg/m\xB2 {date}",
    course_none: "{course}, ei viel\xE4 mittauksia",
    course_unknown: "{course}, ei tietoa",
    course_not_found: "Lumilinjan anturia ei l\xF6ydy",
    snow_map: "Syken lumikartta",
    editor: {
      title_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 otsikkona n\xE4ytet\xE4\xE4n {title}. Jos sis\xE4ll\xF6ksi asetetaan v\xE4lily\xF6nti, otsikko piilotetaan.",
      icon: "Kuvake",
      entity: "Lumikuorman anturi",
      entity_helper: "Paikan lumikuorma lis\xE4t\xE4\xE4n integraation sivulta kohdasta Lis\xE4\xE4 merkint\xE4",
      name: "Paikan nimi",
      name_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 n\xE4ytet\xE4\xE4n anturin laitteen nimi",
      snow_course_entity: "Lumilinjan anturi",
      snow_course_entity_helper: "L\xE4hell\xE4 olevan lumilinjan lumen vesiarvo, jonka mittaukset n\xE4ytet\xE4\xE4n lumikuorman rinnalla. Tyhj\xE4ksi j\xE4tettyn\xE4 mittauksia ei n\xE4ytet\xE4.",
      show_earlier_winters: "N\xE4yt\xE4 aiemmat talvet",
      show_earlier_winters_helper: "Viisi edellist\xE4 talvea sek\xE4 viime talven viiva, kunnes t\xE4n\xE4 talvena on lunta"
    }
  },
  error: {
    invalid_configuration: "Virheellinen konfiguraatio",
    removed_options: "N\xE4m\xE4 asetukset eiv\xE4t ole en\xE4\xE4 k\xE4yt\xF6ss\xE4, {options}. Poista ne. Lis\xE4tietoja README:n p\xE4ivitysosiosta.",
    invalid_layout: "layout on joko full tai line",
    invalid_icon_mode: "icon_mode on joko auto tai custom",
    invalid_icon_color: "icon_color on joko true tai false",
    invalid_chart: "chart on joko average tai difference",
    invalid_days_back: "days_back on kokonaisluku v\xE4lilt\xE4 7\u2013365",
    invalid_days_ahead: "days_ahead on kokonaisluku v\xE4lilt\xE4 0\u2013365",
    invalid_chart_rows: "chart_rows on kokonaisluku v\xE4lilt\xE4 1\u20138",
    invalid_height: "height on kortin korkeus pikselein\xE4, nollaa suurempi luku"
  },
  editor: {
    layout: "Asettelu",
    layout_full: "T\xE4ysi",
    layout_line: "Rivi",
    layout_helper: "Rivi n\xE4ytt\xE4\xE4 lukeman, ja sen napautus avaa koko kortin",
    title: "Otsikko",
    title_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 otsikkona n\xE4ytet\xE4\xE4n mittauksen nimi, tai j\xE4\xE4n kohdalla sen kantavuus. Jos sis\xE4ll\xF6ksi asetetaan v\xE4lily\xF6nti, otsikko piilotetaan.",
    icon_mode: "Kuvake",
    icon_mode_auto: "Automaattinen",
    icon_mode_custom: "Oma",
    icon: "Oma kuvake",
    icon_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 kuvaketta ei n\xE4ytet\xE4",
    icon_color: "V\xE4rit\xE4 kuvake tilan mukaan",
    entity: "Anturi",
    entity_helper: "Mittauksen anturi tai sen keskiarvo, tai jokin aseman j\xE4\xE4antureista",
    chart: "Kaavio",
    chart_average: "Keskiarvok\xE4yr\xE4",
    chart_difference: "Ero keskiarvoon",
    days_back: "P\xE4ivi\xE4 taaksep\xE4in",
    days_ahead: "P\xE4ivi\xE4 eteenp\xE4in",
    snow_days_helper: "Jos p\xE4ivi\xE4 ei aseteta, kaavio seuraa talvea",
    chart_rows: "Kaavion korkeus rivein\xE4",
    chart_rows_helper: "Riveill\xE4 tarkoitetaan osiot-n\xE4kym\xE4n rivej\xE4",
    show_tiles: "N\xE4yt\xE4 vertailuluvut",
    show_layers: "N\xE4yt\xE4 j\xE4\xE4n kerrokset",
    show_season: "N\xE4yt\xE4 j\xE4\xE4tyminen ja j\xE4\xE4nl\xE4ht\xF6"
  },
  tooltip: {
    chart: "Kaavio. Nuolin\xE4pp\xE4imet siirt\xE4v\xE4t p\xE4iv\xE4\xE4, Esc sulkee.",
    measured: "Mitattu {value}",
    average: "Keskiarvo {value}",
    difference: "Ero keskiarvoon {value}",
    bearing: "Kantava paksuus {value} cm",
    last_winter: "Viime talvi {day}"
  }
};

// src/localize/localize.ts
var FILES = { "./languages/en.json": en_default, "./languages/fi.json": fi_default };
var LANGUAGES = Object.fromEntries(
  Object.entries(FILES).map(([path, table]) => [path.replace(/^.*\/|\.json$/g, "").toLowerCase(), table])
);
var LANGUAGE_CODES = Object.keys(LANGUAGES).sort();
function translate(language, key, replacements = {}) {
  const own = languageCodes(language).map((code) => read(LANGUAGES[code], key)).find((text2) => text2 !== void 0);
  let text = own ?? read(LANGUAGES.en, key) ?? key;
  for (const [name, value] of Object.entries(replacements)) {
    text = text.replace(`{${name}}`, value);
  }
  return text;
}
function languageCodes(language) {
  const tag = (language ?? "en").trim().toLowerCase().replace(/_/g, "-");
  const base = tag.split("-")[0];
  return tag === base ? [base] : [tag, base];
}
function read(table, key) {
  let value = table;
  for (const part of key.split(".")) {
    if (value === null || typeof value !== "object") {
      return void 0;
    }
    value = value[part];
  }
  return typeof value === "string" ? value : void 0;
}
function browserLanguage() {
  return document.documentElement.lang || navigator.language || "en";
}

// src/format.ts
function languageOf(hass) {
  return hass?.locale?.language ?? hass?.language ?? browserLanguage();
}
function numberLocale(format, language) {
  switch (format) {
    case "comma_decimal":
      return ["en-US", "en"];
    case "decimal_comma":
      return ["de", "es", "it"];
    case "space_comma":
      return ["fr", "sv", "cs"];
    case "quote_decimal":
      return ["de-CH"];
    case "none":
      return "en-US";
    case "system":
      return void 0;
    default:
      return language;
  }
}
var made = /* @__PURE__ */ new Map();
function once(key, make) {
  const known = made.get(key) ?? make();
  made.set(key, known);
  return known;
}
function formatNumber(hass, value, digits, signed = false) {
  const language = languageOf(hass);
  const format = hass?.locale?.number_format;
  return once(
    `${language}|${format}|${digits}|${signed}`,
    () => new Intl.NumberFormat(numberLocale(format, language), {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
      useGrouping: format === "none" ? false : void 0,
      signDisplay: signed ? "exceptZero" : "auto"
    })
  ).format(value);
}
function formatDate(hass, day, kind, options) {
  const language = languageOf(hass);
  return once(`${language}|${kind}`, () => new Intl.DateTimeFormat(language, { ...options, timeZone: "UTC" })).format(
    Date.parse(`${day}T12:00:00Z`)
  );
}
function formatDay(hass, day) {
  return formatDate(hass, day, "day", { day: "numeric", month: "numeric" });
}
function formatFullDay(hass, day) {
  return formatDate(hass, day, "full", { day: "numeric", month: "numeric", year: "numeric" });
}

// src/look.ts
var lookHeader = /* @__PURE__ */ (() => i`
    .look-header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        height: 32px;
        min-width: 0;
    }

    .look-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 20px;
        line-height: 24px;
        font-weight: 400;
        color: var(--primary-text-color);
    }

    /* Flex boxes without a line height: an inline icon's line box sits it below the disc's centre. */
    .look-disc {
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: color-mix(in srgb, var(--look-state, var(--secondary-text-color)) 16%, transparent);
        color: var(--look-state, var(--state-icon-color, var(--secondary-text-color)));
        --mdc-icon-size: 20px;
    }

    .look-disc ha-icon {
        display: flex;
    }

    /* The title's 24 px line ends 4 px above the row's end, so this line starts 2 px under it. */
    .look-sub {
        flex: none;
        min-width: 0;
        margin-top: -2px;
        font-size: 12px;
        line-height: 16px;
        color: var(--secondary-text-color);
    }

    /* Indented to the title: the disc and the gap. */
    .look-header:has(.look-disc) + .look-sub {
        padding-inline-start: 40px;
    }
`)();
var lookLine = /* @__PURE__ */ (() => i`
    .look-line {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 10px;
        box-sizing: border-box;
        height: 56px;
        padding: 12px;
    }

    /* A line inside a card of 56 px, rather than the card itself, has what the card's border leaves, or it runs past the
       card's inside and its content sits below the middle. A panel view and some themes set the border's width to a 0
       without a unit, which makes the sum invalid, so the least height fills the card where a line has no disc. */
    .look-line.look-line-inset {
        height: calc(56px - 2 * var(--ha-card-border-width, 1px));
        min-height: min(56px, 100%);
    }

    .look-line-main {
        flex: 0 1 auto;
        min-width: 0;
        font-size: 16px;
        line-height: 24px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    /* Its basis is 0, so the main text has the first claim on the room. The words and the icons lie in one cell, the
       hidden one keeping its width, so each can be measured whichever is shown. */
    .look-line-rest {
        flex: 1 1 0;
        min-width: 0;
        display: grid;
        justify-items: end;
        font-size: 13px;
        line-height: 20px;
        color: var(--secondary-text-color);
    }

    .look-rest-long,
    .look-rest-short {
        grid-area: 1 / 1;
        max-width: 100%;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .look-rest-short {
        display: flex;
        align-items: center;
        gap: 10px;
        visibility: hidden;
    }

    .look-fit-icons .look-rest-long,
    .look-fit-none .look-rest-long {
        visibility: hidden;
    }

    .look-fit-icons .look-rest-short {
        visibility: visible;
    }

    .look-rest-item {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        --mdc-icon-size: 16px;
    }

    .look-rest-item ha-icon {
        display: flex;
    }

    /* A part that is only an icon, in the words before the rest. */
    .look-rest-icon {
        display: inline-flex;
        vertical-align: -3px;
        margin-inline-end: 6px;
        --mdc-icon-size: 16px;
    }

    .look-rest-short .look-rest-icon {
        margin-inline-end: 0;
    }

    /* Hidden but still laid out, out of the flow at the row's end, so measureLine() can read the room it needs. */
    .look-line-iconic .look-line-label {
        position: absolute;
        inset-inline-end: 0;
        visibility: hidden;
        white-space: nowrap;
        pointer-events: none;
    }
`)();
function lineRest(parts, fit) {
  const icon = (part) => {
    const title = part.title ?? part.long ?? "";
    return b2`<ha-icon
            class="look-rest-icon ${part.tone ?? ""}"
            icon=${part.icon ?? ""}
            title=${title}
            aria-label=${title}
        ></ha-icon>`;
  };
  const worded = parts.filter((part) => part.long);
  return b2`<span class="look-line-rest">
        <span class="look-rest-long" aria-hidden=${fit.rest === "words" ? "false" : "true"}
            >${parts.filter((part) => !part.long && part.icon).map(icon)}${worded.map(
    (part, index) => b2`${index ? " \xB7 " : ""}<span class=${part.tone ?? ""} title=${part.title ?? A}>${part.long}</span>`
  )}</span
        >
        <span class="look-rest-short" aria-hidden=${fit.rest === "icons" ? "false" : "true"}>
            ${parts.filter((part) => part.icon && !part.minor).map(
    (part) => part.long || part.short !== void 0 ? b2`<span
                              class="look-rest-item ${part.tone ?? ""}"
                              title=${part.title ?? part.long ?? ""}
                              aria-label=${part.title ?? part.long ?? ""}
                              ><ha-icon icon=${part.icon}></ha-icon>${part.short ?? A}</span
                          >` : icon(part)
  )}
        </span>
    </span>`;
}
var SLACK_PX = 0.01;
var LABEL_ROOM_PX = 24;
function measureLine(root, drawn) {
  const cut = (part) => !!part && part.scrollWidth > part.clientWidth + SLACK_PX;
  const empty = (part) => !part || !part.textContent?.trim() && !part.childElementCount;
  const main = root.querySelector(".look-line-main");
  const text = root.querySelector(".look-line-label");
  let label = true;
  if (text && main) {
    if (drawn.label) {
      label = !cut(main);
    } else {
      const free = root.querySelector(".look-line-rest")?.clientWidth ?? 0;
      label = !cut(main) && free >= text.offsetWidth + LABEL_ROOM_PX;
    }
  }
  const long = root.querySelector(".look-rest-long");
  const short = root.querySelector(".look-rest-short");
  const rest = empty(long) || !cut(long) ? "words" : !empty(short) && !cut(short) ? "icons" : "none";
  return { rest, label };
}
var lookPlot = /* @__PURE__ */ (() => i`
    .look-plot {
        position: relative;
        box-sizing: border-box;
        overflow: hidden;
        border: 1px solid var(--plot-border, color-mix(in srgb, var(--secondary-text-color) 22%, transparent));
        border-radius: var(--plot-radius, 7px);
        background: var(--plot-ground, color-mix(in srgb, var(--secondary-text-color) 6%, transparent));
    }

    .look-plate {
        position: absolute;
        padding: 0 3px;
        border-radius: 3px;
        font-size: 10.5px;
        line-height: 15px;
        white-space: nowrap;
        color: var(--secondary-text-color);
        background: color-mix(in srgb, var(--card-background-color, #fff) 85%, transparent);
        pointer-events: none;
    }

    .look-plate.look-legend {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 0 5px;
        font-size: 11px;
        line-height: 18px;
    }

    .look-axis-in {
        position: absolute;
        inset: auto 3px 3px;
        height: 15px;
        pointer-events: none;
    }

    .look-axis-in > .look-plate {
        bottom: 0;
        transform: translateX(-50%);
    }

    .look-axis-in > .look-plate:first-child {
        transform: none;
    }

    .look-axis-in > .look-plate:last-child {
        transform: translateX(-100%);
    }
`)();
var lookTip = /* @__PURE__ */ (() => i`
    .look-tip {
        position: absolute;
        z-index: 2;
        box-sizing: border-box;
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        white-space: nowrap;
        pointer-events: none;
    }

    .look-tip[hidden] {
        display: none;
    }
`)();
var PROBLEM_ICONS = {
  /** Nothing has been chosen in the card's settings yet. */
  setup: "mdi:cog-outline",
  /** What is chosen doesn't exist, or the card can't draw it. */
  missing: "mdi:help-circle-outline",
  /** It exists, but has no data right now. */
  unavailable: "mdi:cloud-off-outline"
};
var IDS_GAP_PX = 6;
var IDS_EDGE_PX = 8;
var lookMessage = /* @__PURE__ */ (() => i`
    .look-message {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        font-size: 13px;
        line-height: 18px;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }

    .look-message > ha-icon {
        flex: none;
        display: flex;
    }

    .look-message-text {
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .look-header + .look-message:not(.look-middle) {
        margin-top: 8px;
    }

    .look-message.look-middle {
        flex: 1 1 auto;
        box-sizing: border-box;
        justify-content: center;
        text-align: center;
    }

    .look-message.look-middle:not(.look-beside) {
        flex-direction: column;
        gap: 6px;
        --mdc-icon-size: 24px;
    }

    .look-plot > .look-message.look-middle {
        position: absolute;
        inset: 0;
        padding: 0 12px;
    }

    /* Beside its icon the text has one line, and the button after it stays whole. */
    .look-message.look-beside .look-message-text {
        display: flex;
        align-items: center;
        gap: 4px;
    }

    .look-message.look-beside .look-message-words {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* A 24 px target that leaves the line 18 px high. */
    .look-ids-button {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: 24px;
        height: 24px;
        margin: -3px 0;
        padding: 0;
        border: 0;
        border-radius: 50%;
        vertical-align: middle;
        line-height: 0;
        background: none;
        color: inherit;
        cursor: pointer;
        --mdc-icon-size: 16px;
    }

    .look-ids-button ha-icon {
        display: flex;
    }

    .look-ids-button.look-pinned {
        background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
    }

    .look-ids-button:focus-visible {
        outline: 2px solid var(--primary-color);
    }

    @media (hover: hover) {
        .look-ids-button:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
        }
    }

    /* The tooltip's box, in the top layer, where no card clips it. */
    .look-ids {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        max-width: calc(100vw - 16px);
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        text-align: start;
        overflow-wrap: anywhere;
        user-select: text;
    }
`)();
var shownIds;
function hideIds() {
  shownIds?.togglePopover(false);
}
function showIds(button) {
  const popup = button.nextElementSibling;
  popup.togglePopover(true);
  const at = button.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = popup;
  const left = Math.min(at.left + at.width / 2 - width / 2, window.innerWidth - width - IDS_EDGE_PX);
  const above = at.top - IDS_GAP_PX - height;
  popup.style.left = `${Math.max(left, IDS_EDGE_PX)}px`;
  popup.style.top = `${above >= IDS_EDGE_PX ? above : at.bottom + IDS_GAP_PX}px`;
  shownIds = popup;
  window.addEventListener("scroll", hideIds, true);
}
function enterIds(event) {
  const button = event.currentTarget;
  button.popoverTargetElement = button.nextElementSibling;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) showIds(button);
}
function leaveIds(event) {
  const button = event.currentTarget;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) {
    button.nextElementSibling.togglePopover(false);
  }
}
function pinIds(event) {
  event.preventDefault();
  event.stopPropagation();
  const button = event.currentTarget;
  if (button.classList.toggle("look-pinned")) showIds(button);
  else button.nextElementSibling.togglePopover(false);
}
function closingIds(event) {
  if (event.newState !== "closed") return;
  const popup = event.currentTarget;
  popup.previousElementSibling?.classList.remove("look-pinned");
  if (shownIds === popup) {
    shownIds = void 0;
    window.removeEventListener("scroll", hideIds, true);
  }
}
function idsInfo(ids) {
  return b2`<button
            class="look-ids-button"
            type="button"
            aria-label=${ids.join(", ")}
            @pointerenter=${enterIds}
            @pointerleave=${leaveIds}
            @click=${pinIds}
        >
            <ha-icon icon="mdi:information-outline"></ha-icon>
        </button>
        <div class="look-ids" popover="auto" @beforetoggle=${closingIds} @click=${(event) => event.stopPropagation()}>
            ${ids.map((id) => b2`<div>${id}</div>`)}
        </div>`;
}
function message(classes, icon, text, ids) {
  return b2`<div class="look-message ${classes}">
        <ha-icon icon=${icon}></ha-icon>
        <div class="look-message-text">
            <span class="look-message-words" title=${classes.includes("look-beside") ? text : A}>${text}</span>
            ${ids.length ? idsInfo(ids) : A}
        </div>
    </div>`;
}
function problem(kind, text, { ids = [], beside = false } = {}) {
  return message(beside ? "look-middle look-beside" : "look-middle", PROBLEM_ICONS[kind], text, ids);
}
function nothingToShow(icon, text, { middle = false, beside = false } = {}) {
  return message(`${middle ? "look-middle" : ""} ${middle && beside ? "look-beside" : ""}`.trim(), icon, text, []);
}
var DIALOG_MIN_PX = 320;
var DIALOG_EDGE_PX = 8;
var lookDialog = /* @__PURE__ */ (() => i`
    .look-dialog {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        flex-direction: column;
        /* The browser's own limit leaves a dialog narrower than its card in a narrow window. */
        max-width: none;
        max-height: min(70vh, 480px);
        border: 1px solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
        border-radius: var(--ha-card-border-radius, 12px);
        background:
            linear-gradient(
                var(--ha-card-background, var(--card-background-color, #fff)),
                var(--ha-card-background, var(--card-background-color, #fff))
            ),
            var(--primary-background-color, #fff);
        color: var(--primary-text-color);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
        /* The dialog itself takes the focus after a press on nothing in it, and a key then outlines all of it. */
        outline: none;
        animation: look-dialog-in var(--ha-animation-duration-normal, 250ms) ease;
    }

    .look-dialog[open] {
        display: flex;
    }

    .look-dialog::backdrop {
        background: rgba(0, 0, 0, 0.2);
    }

    /* A dialog over a whole card dims that card alone. The backdrop stays, clear, as it takes the clicks beside it. */
    .look-dims {
        position: relative;
    }

    .look-dims dialog::backdrop {
        background: none;
    }

    .look-dims:has(dialog:modal)::after {
        content: "";
        position: absolute;
        inset: 0;
        z-index: 10;
        border-radius: inherit;
        background: rgba(0, 0, 0, 0.6);
        animation: look-dim-in var(--ha-animation-duration-normal, 250ms) ease;
    }

    @keyframes look-dim-in {
        from {
            opacity: 0;
        }
    }

    @keyframes look-dialog-in {
        from {
            opacity: 0;
            transform: scale(0.97);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .look-dialog,
        .look-dims:has(dialog:modal)::after {
            animation: none;
        }
    }
`)();
function placeDialog(dialog, line) {
  const box = line.getBoundingClientRect();
  const width = Math.min(Math.max(box.width, DIALOG_MIN_PX), window.innerWidth - 2 * DIALOG_EDGE_PX);
  dialog.style.width = `${width}px`;
  dialog.style.left = `${Math.min(Math.max(box.left, DIALOG_EDGE_PX), window.innerWidth - width - DIALOG_EDGE_PX)}px`;
  const lowest = window.innerHeight - dialog.offsetHeight - DIALOG_EDGE_PX;
  dialog.style.top = `${Math.max(Math.min(box.top, lowest), DIALOG_EDGE_PX)}px`;
}
var pressedBeside = /* @__PURE__ */ new WeakSet();
function closeBeside(event) {
  const dialog = event.currentTarget;
  const { clientX: x2, clientY: y3 } = event;
  const box = dialog.getBoundingClientRect();
  const beside = event.target === dialog && (x2 < box.left || x2 > box.right || y3 < box.top || y3 > box.bottom);
  if (event.type === "pointerdown") {
    pressedBeside[beside ? "add" : "delete"](dialog);
  } else if (beside && pressedBeside.has(dialog)) {
    dialog.close();
  }
}

// src/charts.ts
function winterSpan(winter) {
  return [`${winter}-11-01`, `${winter + 1}-05-15`];
}

// src/snow-load.ts
var DEFAULT_ICON = "mdi:snowflake-alert";
var EARLIER_WINTERS = 5;
function showsEarlier(config) {
  return config.show_earlier_winters !== false;
}
function rowsOf(config) {
  return config.layout === "line" ? 1 : showsEarlier(config) ? 7 : 5;
}
function sensorsOf(hass, key) {
  return Object.values(hass.entities ?? {}).filter((entry) => entry?.platform === "syke_hydrology" && entry.translation_key === key).map((entry) => entry.entity_id).sort();
}
function snowLoadSensors(hass) {
  return sensorsOf(hass, "snow_load");
}
function snowCourseSensors(hass) {
  return sensorsOf(hass, "snow_water_equivalent");
}
function deviceName(hass, entityId) {
  const state = hass.states[entityId];
  return state ? hass.formatEntityName?.(state, [{ type: "device" }]) || String(state.attributes.friendly_name ?? "") : "";
}
function isSnow(load) {
  return Math.round(load) > 0;
}
function winterIn({ days, readings }, winter, today2) {
  const [from, to] = winterSpan(winter);
  const inside = (all) => all.filter(([day]) => day >= from && day <= to);
  const drawn = inside(days);
  return {
    winter,
    loads: drawn.filter(([day]) => day <= today2),
    ahead: drawn.filter(([day]) => day > today2),
    readings: inside(readings ?? [])
  };
}
function lineOf({ loads, readings }) {
  return loads.length ? loads : readings;
}
function peakOf({ loads, ahead, readings }) {
  const all = [...loads, ...ahead, ...readings].map(([, load]) => load);
  return all.length ? Math.max(...all) : void 0;
}
function daysOf({ loads, ahead, readings }) {
  return [...new Set([...loads, ...ahead, ...readings].map(([day]) => day))].sort();
}
function shareOf(winter, day) {
  const [from, to] = winterSpan(winter);
  return daysBetween(from, day) / daysBetween(from, to);
}
function nearestTo(days, winter, share) {
  const gap = (index) => Math.abs(shareOf(winter, days[index]) - share);
  return days.reduce((best, _2, index) => gap(index) < gap(best) ? index : best, 0);
}
function monthsOf(winter) {
  return [`${winter}-12-01`, ...[1, 2, 3, 4, 5].map((month) => `${winter + 1}-0${month}-01`)];
}
function winterName(winter) {
  return [winter, winter + 1].map((year) => String(year % 100).padStart(2, "0")).join("\u2013");
}
var GROWS = 3;
function forecastOf(days, load, today2) {
  const ahead = days.filter(([day]) => day > today2);
  const last = ahead.at(-1);
  if (!last) {
    return void 0;
  }
  const most = ahead.reduce((highest, each) => each[1] > highest[1] ? each : highest);
  if (most[1] - load >= GROWS) {
    return { kind: "most", day: most[0], load: most[1] };
  }
  return { kind: isSnow(load) || isSnow(most[1]) ? "end" : "none", day: last[0], load: last[1] };
}
function latestReading({ readings }, today2) {
  return readings?.filter(([day]) => winterOf(day) === winterOf(today2) && day <= today2).at(-1);
}

// src/editor-parts.ts
function helperOf(text, name, title = "") {
  const key = `editor.${name}_helper`;
  const helper = text(key);
  return helper === key ? void 0 : helper.replace("{title}", () => title);
}
function dropdown(name, values, text) {
  return {
    name,
    required: true,
    selector: { select: { mode: "dropdown", options: values.map((value) => ({ value, label: text(`editor.${name}_${value}`) })) } }
  };
}
function layoutField(layouts, text) {
  return dropdown("layout", layouts, text);
}
var TYPING_MS = 350;
function typedOnly(after, before, texts) {
  const a3 = after ?? {};
  const b3 = before ?? {};
  const changed = [.../* @__PURE__ */ new Set([...Object.keys(a3), ...Object.keys(b3)])].filter((key) => JSON.stringify(a3[key]) !== JSON.stringify(b3[key]));
  return changed.length > 0 && changed.every((key) => texts.includes(key));
}
var Typing = class {
  constructor(host, send) {
    this.send = send;
    host.addEventListener("focusout", () => {
      if (this.pending !== void 0) this.now();
    });
  }
  /** A change made: a typed one waits, any other goes now. */
  changed(typed) {
    window.clearTimeout(this.pending);
    if (typed) this.pending = window.setTimeout(() => this.now(), TYPING_MS);
    else this.now();
  }
  now() {
    window.clearTimeout(this.pending);
    this.pending = void 0;
    this.send();
  }
};

// src/types.ts
var LAYOUTS = ["full", "line"];

// src/snow-load-editor.ts
var DEFAULTS = { layout: "full", icon: DEFAULT_ICON, show_earlier_winters: true };
var SykeSnowLoadCardEditor = class extends i4 {
  constructor() {
    super(...arguments);
    this.config = { type: "custom:syke-snow-load-card", entity: "" };
    this.typing = new Typing(this, () => this.send());
  }
  setConfig(config) {
    this.config = { ...config };
  }
  render() {
    const { hass } = this;
    if (!hass) {
      return A;
    }
    const text = (key) => this.text(key);
    const sensor = (name, include_entities) => ({ name, selector: { entity: { include_entities } } });
    return b2`<ha-form
            .hass=${hass}
            .data=${{ ...DEFAULTS, ...this.config }}
            .schema=${[
      layoutField(LAYOUTS, text),
      { name: "title", selector: { text: {} } },
      { name: "icon", selector: { icon: {} } },
      { ...sensor("entity", snowLoadSensors(hass)), required: true },
      { name: "name", selector: { text: {} } },
      sensor("snow_course_entity", snowCourseSensors(hass)),
      { name: "show_earlier_winters", selector: { boolean: {} } }
    ]}
            .computeLabel=${(entry) => text(`editor.${entry.name}`)}
            .computeHelper=${(entry) => helperOf(text, entry.name, text("title"))}
            @value-changed=${this.valueChanged}
        ></ha-form>`;
  }
  valueChanged(event) {
    event.stopPropagation();
    const { value } = event.detail;
    const order = [...Object.keys(this.config).filter((key) => key in value), ...Object.keys(value)];
    const config = Object.fromEntries(order.map((key) => [key, value[key]]));
    config.icon ?? (config.icon = "");
    for (const [key, set] of Object.entries(config)) {
      if (set === void 0 || set === null || set === "" && key !== "icon" || set === DEFAULTS[key]) {
        delete config[key];
      }
    }
    const waits = typedOnly(config, this.config, ["title", "name"]);
    this.config = config;
    this.typing.changed(waits);
  }
  send() {
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
  }
  /** The card's own text, or the one it shares with the hydrology card's editor. */
  text(key) {
    const own = translate(languageOf(this.hass), `snow_load.${key}`);
    return own === `snow_load.${key}` ? translate(languageOf(this.hass), key) : own;
  }
};
__decorateClass([
  n4({ attribute: false })
], SykeSnowLoadCardEditor.prototype, "hass", 2);
__decorateClass([
  r5()
], SykeSnowLoadCardEditor.prototype, "config", 2);
if (!customElements.get("syke-snow-load-card-editor")) {
  customElements.define("syke-snow-load-card-editor", SykeSnowLoadCardEditor);
}

// src/snow-load-styles.ts
var styles = [
  lookHeader,
  lookMessage,
  lookPlot,
  lookTip,
  lookLine,
  lookDialog,
  i`
        :host {
            display: block;
            height: 100%;
            container-type: inline-size;
            --load: var(--blue-color, #2196f3);
            --forecast: var(--purple-color, #926bc7);
            --course: var(--syke-measured-color, var(--orange-color, #ff9800));
            --quiet: var(--secondary-text-color);
        }

        ha-card {
            box-sizing: border-box;
            display: flex;
            flex-direction: column;
            overflow: hidden;
            color: var(--primary-text-color);
            transition: none;
        }

        .whole {
            padding: 16px;
        }

        @container (max-width: 399px) {
            .whole {
                padding: 12px;
            }
        }

        button {
            margin: 0;
            border: 0;
            font: inherit;
            cursor: pointer;
        }

        .reading {
            flex: none;
            padding: 0;
            border-radius: 4px;
            background: none;
            color: var(--primary-text-color);
            font-size: 24px;
            line-height: 30px;
            white-space: nowrap;
        }

        .unit {
            font-size: 14px;
            color: var(--quiet);
        }

        .close {
            flex: none;
            display: grid;
            place-items: center;
            width: 40px;
            height: 40px;
            margin: -4px -8px -4px 0;
            padding: 0;
            border-radius: 50%;
            background: none;
            color: var(--quiet);
            --mdc-icon-size: 20px;
        }

        .close ha-icon {
            display: flex;
        }

        /* In two parts, so a long name is cut before the forecast after it. */
        .look-sub {
            display: flex;
        }

        .cut {
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: pre;
        }

        /* The forecast is cut only when it has no room even alone. */
        .kept {
            flex-shrink: 0;
            max-width: 100%;
        }

        /* A problem on the line fills its row, and keeps off the card's edges when its text is cut. */
        ha-card:not(.whole) > .look-message {
            height: 100%;
            box-sizing: border-box;
            padding: 0 12px;
        }

        /* ---- The winters ---- */

        .winters {
            flex: 1 1 0;
            min-height: 0;
            display: flex;
            flex-direction: column;
            gap: 4px;
            margin-top: 10px;
            border-radius: 7px;
            touch-action: pan-y;
            user-select: none;
            -webkit-user-select: none;
        }

        .chart {
            position: relative;
            flex: none;
        }

        .chart:first-child {
            flex: 1 1 0;
            min-height: 0;
        }

        .now {
            height: 100%;
        }

        .lane {
            height: 24px;
        }

        svg {
            position: absolute;
            top: 0;
            left: 0;
        }

        .axis {
            flex: none;
            position: relative;
            height: 18px;
            margin-top: -4px;
            font-size: 10.5px;
            line-height: 18px;
            color: var(--quiet);
        }

        .axis span {
            position: absolute;
            transform: translateX(-50%);
        }

        .grid {
            stroke: color-mix(in srgb, var(--quiet) 14%, transparent);
        }

        .highest {
            stroke: var(--course);
            stroke-dasharray: 4 3;
            opacity: 0.8;
        }

        .today {
            stroke: var(--quiet);
            stroke-dasharray: 2 3;
        }

        .hover {
            stroke: var(--quiet);
            opacity: 0.6;
        }

        path {
            fill: none;
            stroke-width: 2;
            stroke-linejoin: round;
        }

        path.load {
            stroke: var(--load);
        }

        path.ahead {
            stroke: var(--forecast);
            stroke-dasharray: 5 3;
        }

        path.ghost {
            stroke: var(--quiet);
            stroke-dasharray: 2 2;
            opacity: 0.8;
        }

        path.earlier {
            stroke: color-mix(in srgb, var(--quiet) 90%, transparent);
            stroke-width: 1.5;
        }

        path.area {
            fill: color-mix(in srgb, var(--quiet) 35%, transparent);
            stroke: none;
        }

        .measured {
            fill: var(--course);
        }

        .now .measured {
            stroke: var(--card-background-color, #fff);
            stroke-width: 1.5;
        }

        .hovered {
            fill: var(--primary-text-color);
            stroke: var(--card-background-color, #fff);
            stroke-width: 1.5;
        }

        .number {
            left: 3px;
        }

        .record {
            left: 32px;
        }

        .look-legend {
            top: 3px;
            right: 3px;
        }

        .key {
            display: inline-block;
            width: 14px;
            margin-inline-end: 4px;
            vertical-align: middle;
            border-top: 2px solid var(--load);
        }

        .key.ahead {
            border-top: 2px dashed var(--forecast);
        }

        .key.ghost {
            border-top: 2px dotted var(--quiet);
        }

        .name,
        .peak {
            top: 3px;
            font-size: 11px;
            line-height: 16px;
        }

        .name {
            left: 3px;
        }

        .peak {
            right: 3px;
        }

        .look-tip {
            top: 4px;
        }

        .look-tip b {
            font-weight: 600;
        }

        .look-tip.beside {
            top: 50%;
            transform: translateY(-50%);
        }

        /* ---- The footer ---- */

        .footer {
            flex: none;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            height: 18px;
            margin-top: 10px;
        }

        .pill {
            box-sizing: border-box;
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            padding: 0 8px;
            border-radius: 99px;
            font-size: 12px;
            line-height: 18px;
            color: var(--quiet);
            background: color-mix(in srgb, var(--quiet) 12%, transparent);
        }

        .dot {
            display: inline-block;
            width: 7px;
            height: 7px;
            margin-inline-end: 5px;
            vertical-align: 1px;
            border-radius: 50%;
            background: var(--course);
        }

        .missing {
            min-width: 0;
            display: flex;
            align-items: center;
            gap: 4px;
            color: var(--quiet);
        }

        .link {
            flex: none;
            margin-inline-start: auto;
            display: flex;
            align-items: center;
            gap: 4px;
            border-radius: 4px;
            font-size: 12px;
            line-height: 18px;
            color: var(--quiet);
            text-decoration: none;
            --mdc-icon-size: 16px;
        }

        .link ha-icon {
            display: flex;
        }

        /* ---- The line and the whole card over it ---- */

        .look-line {
            cursor: pointer;
        }

        .metered {
            flex: 1 1 0;
            min-width: 0;
        }

        .top {
            display: flex;
            align-items: baseline;
            gap: 8px;
        }

        .top .look-line-main {
            line-height: 20px;
        }

        .top .unit {
            font-size: 12px;
        }

        .meter {
            position: relative;
            height: 8px;
            margin-top: 4px;
            border-radius: 4px;
            background: color-mix(in srgb, var(--quiet) 14%, transparent);
        }

        .fill,
        .mark {
            position: absolute;
            top: 0;
            bottom: 0;
        }

        .fill {
            left: 0;
            border-radius: 4px;
            background: var(--load);
            transition:
                left 0.6s ease-out,
                width 0.6s ease-out;
        }

        .fill.ahead {
            background: color-mix(in srgb, var(--forecast) 75%, transparent);
        }

        .mark {
            top: -2px;
            bottom: -2px;
            width: 2px;
            border-radius: 1px;
            background: var(--quiet);
            transition: left 0.6s ease-out;
        }

        .mark.latest {
            background: var(--course);
        }

        @media (prefers-reduced-motion: reduce) {
            .fill,
            .mark {
                transition: none;
            }
        }

        /* In the top layer, placed in the window by the pointer. */
        .line-tip {
            position: fixed;
            inset: auto;
            margin: 0;
        }

        .tip-row {
            display: flex;
            align-items: center;
            gap: 6px;
        }

        .tip-row b {
            margin-inline-start: auto;
            padding-inline-start: 10px;
            font-variant-numeric: tabular-nums;
        }

        /* A square for what fills the meter, and a line for a mark on it. */
        .swatch {
            flex: none;
            width: 8px;
            height: 8px;
            border-radius: 2px;
            background: var(--load);
        }

        .swatch.ahead {
            background: color-mix(in srgb, var(--forecast) 75%, transparent);
        }

        .swatch.latest,
        .swatch.most {
            width: 2px;
            height: 10px;
            margin: 0 3px;
            border-radius: 1px;
            background: var(--course);
        }

        .swatch.most {
            background: var(--quiet);
        }

        /* As wide as the card and as high as the window lets it be. */
        .look-dialog {
            padding: 0;
            max-height: calc(100dvh - 16px);
            overflow: auto;
        }

        .look-dialog > * {
            flex: none;
            width: 100%;
            height: auto;
        }

        /* The dialog is its card's frame. Set on the card, as the dialog's own background reads the same variable. */
        :host([in-dialog]) ha-card {
            --ha-card-border-width: 0;
            --ha-card-box-shadow: none;
            --ha-card-background: transparent;
        }

        .winters:focus-visible,
        .reading:focus-visible,
        .close:focus-visible,
        .pill:focus-visible,
        .link:focus-visible,
        .look-line:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: 1px;
        }

        .winters:focus-visible {
            outline-offset: -2px;
        }

        .look-line:focus-visible {
            outline-offset: -2px;
            border-radius: var(--ha-card-border-radius, 12px);
        }

        @media (hover: hover) {
            .link:hover {
                color: var(--primary-text-color);
            }

            button.pill:hover {
                color: var(--primary-text-color);
            }

            .reading:hover .unit {
                color: var(--primary-text-color);
            }

            .close:hover {
                color: var(--primary-text-color);
                background: color-mix(in srgb, var(--quiet) 12%, transparent);
            }

            .look-line:hover {
                background: color-mix(in srgb, var(--quiet) 12%, transparent);
            }
        }
    `
];

// src/syke-snow-load-card.ts
var RETRY_MS = 6e4;
var LINE_OPTIONS = ["layout", "grid_options", "layout_options", "visibility"];
var SNOW_MAP = "https://www.vesi.fi/lumitilanne/";
var LANE = 22;
var TOP = 26;
var LANE_TOP = 3;
var FOOT = 4;
var LEAST_TOP = 60;
var LEAST_LANE_TOP = 80;
var LINE_GAP = 30;
var METER = 250;
var MARKED_DAYS = 60;
var TIP_GAP = 6;
var TIP_EDGE = 8;
var SykeSnowLoadCard = class extends i4 {
  constructor() {
    super(...arguments);
    this.size = { width: 0, height: 0 };
    this.lineFit = { rest: "words", label: true };
    this.day = "";
    this.winters = /* @__PURE__ */ new Map();
    this.resizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(() => this.measure());
    this.pointAt = (event) => {
      const target = event.target.closest("[data-winter]");
      if (target) {
        const box = target.getBoundingClientRect();
        this.point(this.nearestOn(Number(target.dataset.winter), (event.clientX - box.left) / box.width));
      }
    };
    this.leave = (event) => {
      if (event.pointerType !== "touch") {
        this.pointed = void 0;
      }
    };
    /** Left and right go through a winter's days, up and down through the winters. */
    this.moveAlong = (event) => {
      if (event.key === "Escape" && this.pointed) {
        event.preventDefault();
        this.pointed = void 0;
      }
      const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -1, ArrowDown: 1 }[event.key];
      if (!step) {
        return;
      }
      event.preventDefault();
      const { pointed } = this;
      if (!pointed) {
        this.pointed = this.nearestOn(this.winter, shareOf(this.winter, this.day));
        return;
      }
      const drawn = this.drawnOn(pointed.chart);
      const days = daysOf(drawn);
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        const index = pointed.index + step;
        if (days[index]) {
          this.pointed = { chart: pointed.chart, index };
        }
        return;
      }
      const charts = [this.winter, ...this.earlier].filter((chart2) => daysOf(this.drawnOn(chart2)).length);
      const chart = charts[charts.indexOf(pointed.chart) + step];
      if (chart !== void 0) {
        this.pointed = this.nearestOn(chart, shareOf(drawn.winter, days[pointed.index]));
      }
    };
    /**
     * Over the line, or under it where there is no room above, and along it with a mouse's pointer. It is in the top layer,
     * where no card clips it. A touch opens the whole card instead.
     */
    this.showLineTip = (event) => {
      const tip = this.renderRoot.querySelector(".line-tip");
      if (!tip || event.pointerType !== "mouse") {
        return;
      }
      tip.togglePopover(true);
      const { offsetWidth: width, offsetHeight: height } = tip;
      const line = event.currentTarget.getBoundingClientRect();
      const left = Math.min(event.clientX - width / 2, window.innerWidth - width - TIP_EDGE);
      const above = line.top - TIP_GAP - height;
      tip.style.left = `${Math.max(left, TIP_EDGE)}px`;
      tip.style.top = `${above >= TIP_EDGE ? above : line.bottom + TIP_GAP}px`;
    };
    this.hideLineTip = () => {
      this.renderRoot.querySelector(".line-tip")?.togglePopover(false);
    };
    this.openWhole = () => {
      const dialog = this.renderRoot.querySelector(".look-dialog");
      if (!dialog || dialog.open || !this.config) {
        return;
      }
      this.hideLineTip();
      const inner = document.createElement("syke-snow-load-card");
      inner.toggleAttribute("in-dialog", true);
      inner.setConfig(
        Object.fromEntries(Object.entries(this.config).filter(([key]) => !LINE_OPTIONS.includes(key)))
      );
      inner.hass = this.hass;
      this.inner = inner;
      dialog.replaceChildren(inner);
      dialog.showModal();
      this.place();
      this.dialogResizes?.observe(dialog);
      window.addEventListener("resize", this.place);
      window.addEventListener("scroll", this.place, true);
      void inner.updateComplete.then(this.place);
    };
    /** Over the card, where it stays through scrolls and resizes. */
    this.place = () => {
      const dialog = this.renderRoot.querySelector("dialog[open]");
      const card = this.renderRoot.querySelector("ha-card");
      if (dialog && card) {
        placeDialog(dialog, card);
      }
    };
    this.dialogResizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(this.place);
    this.wholeClosed = () => {
      this.stopFollowing();
      this.renderRoot.querySelector(".look-dialog")?.replaceChildren();
      this.inner = void 0;
      this.renderRoot.querySelector(".look-line")?.focus();
    };
  }
  static getConfigElement() {
    return document.createElement("syke-snow-load-card-editor");
  }
  /** Offers the first snow load there is when the card is added from the picker. */
  static getStubConfig(hass) {
    return { entity: hass ? snowLoadSensors(hass)[0] ?? "" : "" };
  }
  setConfig(config) {
    const fail = (key) => {
      throw new Error(translate(browserLanguage(), key));
    };
    if ([config.entity, config.snow_course_entity].some((entity) => entity != null && typeof entity !== "string")) {
      fail("snow_load.invalid_configuration");
    }
    if (!LAYOUTS.includes(config.layout ?? "full")) {
      fail("error.invalid_layout");
    }
    if (config.show_earlier_winters != null && typeof config.show_earlier_winters !== "boolean") {
      fail("snow_load.invalid_show_earlier_winters");
    }
    if (this.config && config.entity !== this.config.entity) {
      this.data = void 0;
    }
    this.failed = void 0;
    this.pointed = void 0;
    this.readAgain();
    const written = (value) => value == null ? void 0 : String(value);
    this.config = {
      ...config,
      entity: config.entity ?? "",
      title: written(config.title),
      name: written(config.name),
      icon: typeof config.icon === "string" ? config.icon : void 0
    };
  }
  // ---- The height ----
  get height() {
    return (this.config ? rowsOf(this.config) : 7) * 64 - 8;
  }
  /** In units of 50 px, for a masonry view. */
  getCardSize() {
    return Math.ceil(this.height / 50);
  }
  /** The height follows from what the card shows, so its rows can't be changed. A wider card has a longer chart. */
  getGridOptions() {
    const rows = this.config ? rowsOf(this.config) : 7;
    return { columns: 12, min_columns: this.isLine() ? 6 : 12, rows, min_rows: rows, max_rows: rows };
  }
  isLine() {
    return this.config?.layout === "line";
  }
  // ---- The card's life ----
  connectedCallback() {
    super.connectedCallback();
    this.requestUpdate();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.resizes?.disconnect();
    this.observed = void 0;
    this.readAgain();
    this.stopFollowing();
    this.renderRoot.querySelector("dialog[open]")?.close();
  }
  shouldUpdate(changed) {
    const before = changed.get("hass");
    const { config, hass } = this;
    if (changed.size !== 1 || !before || !hass || !config) {
      return true;
    }
    return [config.entity, config.snow_course_entity ?? ""].some((id) => before.states[id] !== hass.states[id]) || today(hass) !== this.day || // The names come from the registry, by a function the frontend builds a moment after it.
    before.entities !== hass.entities || before.formatEntityName !== hass.formatEntityName || before.locale !== hass.locale || before.language !== hass.language;
  }
  willUpdate(changed) {
    if (changed.size === 1 && changed.has("pointed")) {
      return;
    }
    this.day = today(this.hass);
    const data = this.data ?? { days: [], readings: null, highest: null };
    const known = this.load === void 0 ? { ...data, days: data.days.filter(([day]) => day <= this.day) } : data;
    this.winters = new Map([this.winter, ...this.earlier].map((winter) => [winter, winterIn(known, winter, this.day)]));
  }
  updated(changed) {
    if (this.inner && changed.has("hass")) {
      this.inner.hass = this.hass;
    }
    void this.read();
    const part = this.renderRoot.querySelector(this.isLine() ? ".look-line" : ".now") ?? void 0;
    if (part !== this.observed) {
      this.resizes?.disconnect();
      if (part) {
        this.resizes?.observe(part);
      }
      this.observed = part;
    }
    this.measure();
  }
  measure() {
    if (this.isLine()) {
      const fit = measureLine(this.renderRoot, this.lineFit);
      if (fit.rest !== this.lineFit.rest) {
        this.lineFit = fit;
      }
      return;
    }
    const plot = this.renderRoot.querySelector(".now");
    if (plot && (plot.clientWidth !== this.size.width || plot.clientHeight !== this.size.height)) {
      this.size = { width: plot.clientWidth, height: plot.clientHeight };
    }
  }
  /** Reads the winters when a sensor, the day or the settings have changed. What the card has stays when a read fails. */
  async read() {
    const { config, hass } = this;
    const place = hass?.states[config?.entity ?? ""];
    if (!this.isConnected || !config || !hass?.callWS || !place || this.retry !== void 0) {
      return;
    }
    const course = config.snow_course_entity;
    const winters = !this.isLine() && showsEarlier(config) ? EARLIER_WINTERS : 0;
    const key = [config.entity, course, winters, this.day, place.last_updated, hass.states[course ?? ""]?.last_updated].join("|");
    if (key === this.readFor) {
      return;
    }
    this.readFor = key;
    try {
      const data = await hass.callWS({
        type: "syke_hydrology/snow_load",
        entity_id: config.entity,
        earlier_winters: winters,
        ...course ? { snow_course_entity: course } : {}
      });
      if (key === this.readFor) {
        this.data = data;
        this.failed = void 0;
      }
    } catch (error) {
      if (key !== this.readFor) {
        return;
      }
      this.failed = error?.code === "not_supported" ? "wrong" : "unavailable";
      this.retry = window.setTimeout(() => {
        this.readAgain();
        this.requestUpdate();
      }, RETRY_MS);
    }
  }
  readAgain() {
    window.clearTimeout(this.retry);
    this.retry = void 0;
    this.readFor = void 0;
  }
  // ---- What is drawn ----
  /** Today's load, which the sensor has as long as the model has been read lately. */
  get load() {
    const value = Number.parseFloat(this.hass?.states[this.config?.entity ?? ""]?.state ?? "");
    return Number.isFinite(value) ? value : void 0;
  }
  get winter() {
    return winterOf(this.day);
  }
  /** The winters on the lanes, the newest first, whether read yet or not. */
  get earlier() {
    return this.config && !this.isLine() && showsEarlier(this.config) ? Array.from({ length: EARLIER_WINTERS }, (_2, back) => this.winter - 1 - back) : [];
  }
  /** The winter a chart draws: its own, but on this winter's chart the last one until this one has snow. */
  drawnOn(chart) {
    const own = this.winters.get(chart);
    const last = this.winters.get(chart - 1);
    return chart === this.winter && last && lineOf(last).length && !isSnow(peakOf(own) ?? 0) ? last : own;
  }
  forecast(load) {
    return this.data && forecastOf(this.data.days, load, this.day);
  }
  // ---- Texts ----
  /** A text of the card's in the viewer's language. */
  text(key, replacements) {
    return translate(languageOf(this.hass), `snow_load.${key}`, replacements);
  }
  number(load) {
    return formatNumber(this.hass, Math.round(load), 0);
  }
  /** What the forecast comes to, `forecast_` in the header and `line_` on the line. */
  told(where, { kind, day, load }) {
    return this.text(`${where}_${kind}`, { load: this.number(load), date: formatDay(this.hass, day) });
  }
  get placeName() {
    return this.config?.name?.trim() || (this.hass ? deviceName(this.hass, this.config?.entity ?? "") : "");
  }
  get courseName() {
    return this.hass ? deviceName(this.hass, this.config?.snow_course_entity ?? "") : "";
  }
  courseText() {
    const course = this.courseName;
    if (!this.data?.readings) {
      return this.text("course_unknown", { course });
    }
    const latest = latestReading(this.data, this.day);
    return latest ? this.text("course_measured", { course, load: this.number(latest[1]), date: formatDay(this.hass, latest[0]) }) : this.text("course_none", { course });
  }
  // ---- Pointing ----
  /** Changes what is pointed at only when it is something else, as each change draws the card again. */
  point(to) {
    if (to?.chart !== this.pointed?.chart || to?.index !== this.pointed?.index) {
      this.pointed = to;
    }
  }
  nearestOn(chart, share) {
    const drawn = this.drawnOn(chart);
    const days = daysOf(drawn);
    return days.length ? { chart, index: nearestTo(days, drawn.winter, share) } : void 0;
  }
  moreInfo(entityId) {
    this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
  }
  // ---- The card ----
  render() {
    const { config, hass } = this;
    if (!config || !hass) {
      return A;
    }
    const line = this.isLine();
    const height = this.layout === "grid" ? "100%" : `${this.height}px`;
    const trouble = this.trouble(config, hass);
    const card = (content) => b2`<ha-card class=${line ? "" : "whole"} style="height: ${height}">${content}</ha-card>`;
    if (!line) {
      return card(trouble ? b2`${this.renderOwnHeader(config)}${trouble}` : this.renderWhole(config, hass));
    }
    const { load } = this;
    return b2`${card(trouble ?? (this.data && load !== void 0 ? this.renderLine(load) : A))}
            <dialog
                class="look-dialog"
                aria-label=${config.title?.trim() || this.text("title")}
                @close=${this.wholeClosed}
                @pointerdown=${closeBeside}
                @click=${closeBeside}
            ></dialog>`;
  }
  /** Why there is nothing to draw, if there isn't. The line has only today's load, the whole card the days before it too. */
  trouble(config, hass) {
    const beside = this.isLine();
    if (!config.entity) {
      return problem("setup", this.text("no_entity"), { beside });
    }
    if (!hass.states[config.entity]) {
      return problem("missing", this.text("not_found"), { ids: [config.entity], beside });
    }
    if (this.failed === "wrong") {
      return problem("missing", this.text("wrong_entity"), { ids: [config.entity], beside });
    }
    return this.failed && !this.data || beside && this.load === void 0 ? problem("unavailable", this.text("unavailable"), { beside }) : void 0;
  }
  renderDisc(icon) {
    return icon?.trim() ? b2`<span class="look-disc"><ha-icon .icon=${icon}></ha-icon></span>` : A;
  }
  /** The header over a problem, with only the title and the icon that the settings have, and a dialog's button. */
  renderOwnHeader(config) {
    const title = config.title?.trim();
    const [disc, close] = [this.renderDisc(config.icon), this.renderClose()];
    return title || disc !== A || close !== A ? b2`<div class="look-header">${disc}<span class="look-title" title=${title ?? A}>${title}</span>${close}</div>` : A;
  }
  /** The close button of the dialog that a line has opened this card in. */
  renderClose() {
    const close = translate(languageOf(this.hass), "card.close");
    return this.hasAttribute("in-dialog") ? b2`<button class="close" title=${close} aria-label=${close} @click=${() => this.closest("dialog")?.close()}>
                  <ha-icon icon="mdi:close"></ha-icon>
              </button>` : A;
  }
  renderWhole(config, hass) {
    const { load } = this;
    const title = config.title?.trim() ?? this.text("title");
    const forecast = load === void 0 ? void 0 : this.forecast(load);
    const told = load === void 0 ? this.text("unavailable_now") : forecast && this.told("forecast", forecast);
    const place = this.placeName;
    const sub = [place, told].filter(Boolean).join(" \xB7 ");
    return b2`<div class="look-header">
                ${this.renderDisc(config.icon ?? DEFAULT_ICON)}
                <span class="look-title" title=${title}>${title}</span>
                ${load === void 0 ? A : b2`<button class="reading" @click=${() => this.moreInfo(config.entity)}>
                              ${this.number(load)}<span class="unit"> kg/m²</span>
                          </button>`}
                ${this.renderClose()}
            </div>
            <div class="look-sub" title=${sub}>
                <span class="cut">${place}</span><span class="cut kept">${place && told ? " \xB7 " : ""}${told}</span>
            </div>
            ${this.renderWinters()}${this.renderFooter(config, hass)}`;
  }
  renderWinters() {
    const { winter } = this;
    return b2`<div
            class="winters"
            tabindex="0"
            role="img"
            aria-label=${this.text("winters")}
            @pointerdown=${this.pointAt}
            @pointermove=${this.pointAt}
            @pointerleave=${this.leave}
            @keydown=${this.moveAlong}
            @blur=${() => this.pointed = void 0}
        >
            <div class="chart" data-winter=${winter}>
                <div class="now look-plot">${this.size.width ? this.renderNow() : A}</div>
                ${this.renderTip(winter)}
            </div>
            <div class="axis">
                ${monthsOf(winter).map((day) => b2`<span style="left: ${shareOf(winter, day) * 100}%">${formatDay(this.hass, day)}</span>`)}
            </div>
            ${this.earlier.map((year) => this.renderLane(year))}
        </div>`;
  }
  path(points, winter, y3) {
    const x2 = (day) => shareOf(winter, day) * this.size.width;
    return points.map(([day, load], index) => `${index ? "L" : "M"}${x2(day).toFixed(1)},${y3(load).toFixed(1)}`).join("");
  }
  renderNow() {
    const { width, height } = this.size;
    const drawn = this.drawnOn(this.winter);
    const { winter, loads, ahead, readings } = drawn;
    if (!daysOf(drawn).length) {
      return this.data ? nothingToShow("mdi:snowflake-off", this.text("chart_empty"), { middle: true }) : b2``;
    }
    const ghost = winter !== this.winter;
    const top = Math.max(LEAST_TOP, peakOf(drawn) ?? 0);
    const y3 = (load) => height - FOOT - load / top * (height - FOOT - TOP);
    const lines = steps(0, top, (height - FOOT - TOP) / LINE_GAP).values.filter((load) => load > 0);
    const now = shareOf(this.winter, this.day) * width;
    const highest = !ghost && this.data?.highest && this.data.highest[1] <= top ? this.data.highest : void 0;
    const line = this.path(ghost ? lineOf(drawn) : loads, winter, y3);
    return b2`<svg width=${width} height=${height} aria-hidden="true">
                ${lines.map((load) => w`<line class="grid" x1="0" x2=${width} y1=${y3(load)} y2=${y3(load)}></line>`)}
                ${highest ? w`<line class="highest" x1="0" x2=${width} y1=${y3(highest[1])} y2=${y3(highest[1])}></line>` : A}
                ${now >= 0 && now <= width ? w`<line class="today" x1=${now} x2=${now} y1="0" y2=${height}></line>` : A}
                ${line ? w`<path class=${ghost ? "ghost" : "load"} d=${line}></path>` : A}
                ${ahead.length ? w`<path class="ahead" d=${this.path([...loads.slice(-1), ...ahead], winter, y3)}></path>` : A}
                ${ghost ? A : readings.map(
      ([day, load]) => w`<circle class="measured" cx=${shareOf(winter, day) * width} cy=${y3(load)} r="4"></circle>`
    )}
                ${this.renderMark(this.winter, y3, height)}
            </svg>
            ${lines.map((load) => b2`<span class="look-plate number" style="top: ${y3(load) - 7.5}px">${this.number(load)}</span>`)}
            ${highest ? b2`<span class="look-plate record" style="top: ${y3(highest[1]) - 7.5}px"
                          >${this.text("highest_year", { year: highest[0].slice(0, 4) })}</span
                      >` : A}
            ${line || ahead.length ? b2`<span class="look-plate look-legend"
                          ><span
                              ><i class="key ${ghost ? "ghost" : ""}"></i>${ghost ? this.text("last_winter") : this.text("winter", { winter: winterName(winter) })}</span
                          >${ahead.length ? b2`<span><i class="key ahead"></i>${this.text("forecast")}</span>` : A}</span
                      >` : A}`;
  }
  renderLane(winter) {
    const { width } = this.size;
    const drawn = this.winters.get(winter);
    const top = Math.max(LEAST_LANE_TOP, ...this.earlier.map((year) => peakOf(this.winters.get(year)) ?? 0));
    const y3 = (load) => LANE - load / top * (LANE - LANE_TOP);
    const points = lineOf(drawn);
    const line = this.path(points, winter, y3);
    const [first, last] = [points[0], points.at(-1)].map((end) => end ? (shareOf(winter, end[0]) * width).toFixed(1) : "");
    const peak = peakOf(drawn);
    return b2`<div class="chart" data-winter=${winter}>
            <div class="lane look-plot">
                <svg width=${width} height=${LANE} aria-hidden="true">
                    ${line ? w`<path class="area" d="${line}L${last},${LANE}L${first},${LANE}Z"></path><path class="earlier" d=${line}></path>` : A}
                    ${drawn.readings.map(
      ([day, load]) => w`<circle class="measured" cx=${shareOf(winter, day) * width} cy=${y3(load)} r="2"></circle>`
    )}
                    ${this.renderMark(winter, y3, LANE)}
                </svg>
                <span class="look-plate name">${winterName(winter)}</span>
                <span class="look-plate peak">${peak === void 0 ? "\u2013" : `${this.number(peak)} kg/m\xB2`}</span>
            </div>
            ${this.renderTip(winter)}
        </div>`;
  }
  /** The day pointed at on the chart, with what is known of it. */
  pointedOn(chart) {
    if (this.pointed?.chart !== chart) {
      return void 0;
    }
    const drawn = this.drawnOn(chart);
    const day = daysOf(drawn)[this.pointed.index];
    const on = (points) => points.find(([each]) => each === day)?.[1];
    return day === void 0 ? void 0 : { winter: drawn.winter, day, load: on(drawn.loads), ahead: on(drawn.ahead), reading: on(drawn.readings) };
  }
  renderMark(chart, y3, height) {
    const pointed = this.pointedOn(chart);
    if (!pointed) {
      return A;
    }
    const x2 = shareOf(pointed.winter, pointed.day) * this.size.width;
    const load = pointed.load ?? pointed.ahead ?? pointed.reading ?? 0;
    return w`<line class="hover" x1=${x2} x2=${x2} y1="0" y2=${height}></line>
            <circle class="hovered" cx=${x2} cy=${y3(load)} r=${height === LANE ? 3 : 4.5}></circle>`;
  }
  /** The popup beside the day pointed at on the chart. */
  renderTip(chart) {
    const pointed = this.pointedOn(chart);
    if (!pointed) {
      return A;
    }
    const { winter, day, load, ahead, reading } = pointed;
    const share = shareOf(winter, day);
    const side = share < 0.5 ? `left: calc(${share * 100}% + 10px)` : `right: calc(${(1 - share) * 100}% + 10px)`;
    const lines = [
      load === void 0 ? void 0 : this.text("tip_load", { load: this.number(load) }),
      ahead === void 0 ? void 0 : this.text("tip_forecast", { load: this.number(ahead) }),
      reading === void 0 ? void 0 : this.text("tip_course", { course: this.courseName, load: this.number(reading) })
    ];
    return b2`<div class="look-tip ${chart === this.winter ? "" : "beside"}" style=${side}>
            <b>${formatFullDay(this.hass, day)}</b>${lines.filter(Boolean).map((line) => b2`<div>${line}</div>`)}
        </div>`;
  }
  // ---- The footer ----
  renderFooter(config, hass) {
    const { snow_course_entity: course } = config;
    return b2`<div class="footer">
            ${course && this.data ? this.renderCourse(hass, course) : A}
            <a class="link" href=${SNOW_MAP} target="_blank" rel="noreferrer"
                ><ha-icon icon="mdi:map-outline"></ha-icon><span>${this.text("snow_map")}</span></a
            >
        </div>`;
  }
  renderCourse(hass, entityId) {
    if (!hass.states[entityId]) {
      const text2 = this.text("course_not_found");
      return b2`<span class="missing"><span class="pill" title=${text2}>${text2}</span>${idsInfo([entityId])}</span>`;
    }
    const text = this.courseText();
    return b2`<button class="pill" title=${text} @click=${() => this.moreInfo(entityId)}><i class="dot"></i>${text}</button>`;
  }
  // ---- The line ----
  renderLine(load) {
    const { config, data } = this;
    const forecast = this.forecast(load);
    const course = config?.snow_course_entity && this.hass?.states[config.snow_course_entity] ? this.courseText() : void 0;
    const highest = data?.highest;
    const label = [
      config?.title?.trim() || this.text("title"),
      `${this.number(load)} kg/m\xB2`,
      forecast && this.told("line", forecast),
      course,
      highest && this.text("highest", {
        course: this.courseName,
        load: this.number(highest[1]),
        date: formatFullDay(this.hass, highest[0])
      })
    ].filter(Boolean).join(", ");
    const change = forecast ? Math.sign(Math.round(forecast.load) - Math.round(load)) : 0;
    const arrow = { "-1": "mdi:arrow-down-thin", "0": "mdi:arrow-right-thin", "1": "mdi:arrow-up-thin" }[String(change)];
    const rest = forecast && {
      long: this.told("line", forecast),
      ...forecast.kind === "none" ? {} : { short: `${this.number(forecast.load)} ${formatDay(this.hass, forecast.day)}`, icon: arrow }
    };
    return b2`<div
                class="look-line look-line-inset look-fit-${this.lineFit.rest}"
                role="button"
                tabindex="0"
                aria-haspopup="dialog"
                aria-label=${label}
                @click=${this.openWhole}
                @pointerenter=${this.showLineTip}
                @pointermove=${this.showLineTip}
                @pointerleave=${this.hideLineTip}
                @keydown=${(event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        this.openWhole();
      }
    }}
            >
                ${this.renderDisc(config?.icon ?? DEFAULT_ICON)}
                <div class="metered">
                    <div class="top">
                        <span class="look-line-main">${this.number(load)}<span class="unit"> kg/m²</span></span>
                        ${lineRest(rest ? [rest] : [], this.lineFit)}
                    </div>
                    ${this.renderMeter(load, forecast)}
                </div>
            </div>
            ${this.renderLineTip(load, forecast)}`;
  }
  /** The popup of the line: what each part of its meter is, in the part's own colour. */
  renderLineTip(load, forecast) {
    const { data } = this;
    const latest = data && latestReading(data, this.day);
    const row = (kind, name, value) => b2`<div class="tip-row">
                <i class="swatch ${kind}"></i
                ><span>${name}</span>${value === void 0 ? A : b2`<b>${this.number(value)} kg/m²</b>`}
            </div>`;
    const place = this.placeName;
    return b2`<div class="look-tip line-tip" popover="manual" role="tooltip">
            ${place ? b2`<div><b>${place}</b></div>` : A} ${row("load", this.text("title"), load)}
            ${forecast ? row("ahead", `${this.text("forecast")} ${formatDay(this.hass, forecast.day)}`, forecast.load) : A}
            ${latest ? row("latest", `${this.courseName} ${formatDay(this.hass, latest[0])}`, latest[1]) : this.courseName ? row("latest", this.courseText()) : A}
            ${data?.highest ? row("most", this.text("highest_year", { year: data.highest[0].slice(0, 4) }), data.highest[1]) : A}
        </div>`;
  }
  /** The load and what it is forecast to grow to or melt to, with the course's newest and highest measurements as marks. */
  renderMeter(load, forecast) {
    const { data } = this;
    const next = forecast?.load ?? load;
    const latest = data && latestReading(data, this.day);
    const marked = latest && daysBetween(latest[0], this.day) <= MARKED_DAYS ? latest[1] : void 0;
    const highest = data?.highest?.[1];
    const most = Math.max(METER, load, next, marked ?? 0, highest ?? 0);
    const at = (value) => `${(value / most * 100).toFixed(1)}%`;
    const [low, high] = [Math.min(load, next), Math.max(load, next)];
    const mark = (kind, value) => value === void 0 ? A : b2`<i class="mark ${kind}" style="left: calc(${at(value)} - 1px)"></i>`;
    return b2`<div class="meter">
            <i class="fill" style="width: ${at(low)}"></i>
            ${high - low >= 1 ? b2`<i class="fill ahead" style="left: ${at(low)}; width: ${at(high - low)}"></i>` : A}
            ${mark("most", highest)}${mark("latest", marked)}
        </div>`;
  }
  stopFollowing() {
    this.dialogResizes?.disconnect();
    window.removeEventListener("resize", this.place);
    window.removeEventListener("scroll", this.place, true);
  }
};
SykeSnowLoadCard.styles = styles;
__decorateClass([
  n4({ attribute: false })
], SykeSnowLoadCard.prototype, "hass", 2);
__decorateClass([
  n4({ attribute: false })
], SykeSnowLoadCard.prototype, "layout", 2);
__decorateClass([
  r5()
], SykeSnowLoadCard.prototype, "config", 2);
__decorateClass([
  r5()
], SykeSnowLoadCard.prototype, "data", 2);
__decorateClass([
  r5()
], SykeSnowLoadCard.prototype, "failed", 2);
__decorateClass([
  r5()
], SykeSnowLoadCard.prototype, "size", 2);
__decorateClass([
  r5()
], SykeSnowLoadCard.prototype, "pointed", 2);
__decorateClass([
  r5()
], SykeSnowLoadCard.prototype, "lineFit", 2);
if (!customElements.get("syke-snow-load-card")) {
  console.info(
    `%c  SYKE-SNOW-LOAD-CARD 
%c  ${CARD_VERSION}    `,
    "color: orange; font-weight: bold; background: black",
    "color: white; font-weight: bold; background: dimgray"
  );
  const registry = window;
  registry.customCards = registry.customCards ?? [];
  registry.customCards.push({
    type: "syke-snow-load-card",
    name: translate(browserLanguage(), "snow_load.name"),
    description: translate(browserLanguage(), "snow_load.description"),
    documentationURL: "https://github.com/jesmak/syke_hydrology#snow-load-card",
    preview: true
  });
  customElements.define("syke-snow-load-card", SykeSnowLoadCard);
}
export {
  SykeSnowLoadCard
};
