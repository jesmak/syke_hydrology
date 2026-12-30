/*! syke-hydrology-card 2.1.0 | MIT License */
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

// src/data.ts
var DAY_MS = 864e5;
var WINTER_STARTS = 7;
function addDays(day, days) {
  return new Date(Date.parse(`${day}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);
}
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
function averageOn(average, day, back = 0) {
  for (let offset = 0; offset <= back; offset++) {
    const value = average[addDays(day, -offset).slice(5)];
    if (value !== void 0) {
      return value;
    }
  }
  return void 0;
}
var JOINED_GAP = 31;
function averageLine(data, from, to) {
  const days = [];
  for (let day = addDays(from, -JOINED_GAP); day <= addDays(to, JOINED_GAP); day = addDays(day, 1)) {
    days.push([day, averageOn(data.average, day, data.average_back)]);
  }
  let previous = -1;
  for (let index = 0; index < days.length; index++) {
    if (days[index][1] === void 0) {
      continue;
    }
    if (previous >= 0 && index - previous > 1 && index - previous <= JOINED_GAP + 1) {
      const start = days[previous][1];
      const end = days[index][1];
      for (let between = previous + 1; between < index; between++) {
        days[between][1] = start + (end - start) * (between - previous) / (index - previous);
      }
    }
    previous = index;
  }
  return days.filter(([day]) => day >= from && day <= to);
}
function averageAt(data, day) {
  return averageLine(data, day, day)[0][1];
}
function currentPoint(data, day) {
  const last = data.points.at(-1);
  return last && daysBetween(last[0], day) <= data.window ? last : void 0;
}
function difference(data, point) {
  const average = averageAt(data, point[0]);
  return average === void 0 ? void 0 : point[1] - average;
}
function differenceIn(unit, value) {
  return unit === "m" ? { value: value * 100, unit: "cm" } : { value, unit };
}
function winterOf(day) {
  const year = Number(day.slice(0, 4));
  return Number(day.slice(5, 7)) >= WINTER_STARTS ? year : year - 1;
}
function inWinter(day, winter) {
  return winterOf(day) === winter;
}
function averageDay(event, winter) {
  if (event.average === null) {
    return void 0;
  }
  const year = event.season_start >= WINTER_STARTS ? winter : winter + 1;
  return addDays(`${year}-${String(event.season_start).padStart(2, "0")}-01`, event.average);
}
function bearingClass(thickness, limits) {
  if (thickness >= limits.car) {
    return "car";
  }
  if (thickness >= limits.snowmobile) {
    return "snowmobile";
  }
  return thickness >= limits.walking ? "walking" : "does_not_bear";
}
function iceOn(data, day) {
  const measurement = data.measurements.filter((m2) => m2.day <= day).at(-1);
  if (!measurement || measurement.bearing === null || daysBetween(measurement.day, day) > data.window) {
    return void 0;
  }
  const age = daysBetween(measurement.day, day);
  return {
    measurement,
    age,
    old: age > data.max_age,
    bearing: measurement.bearing,
    bearingClass: bearingClass(measurement.bearing, data.limits)
  };
}
function winterBearings(data, winter) {
  return data.measurements.filter((m2) => m2.bearing !== null && inWinter(m2.day, winter)).map((m2) => [m2.day, m2.bearing]);
}
function lastWinter(data, winter, day) {
  if (data.measurements.some((m2) => m2.day <= day && inWinter(m2.day, winter))) {
    return /* @__PURE__ */ new Map();
  }
  return new Map(data.measurements.filter((m2) => m2.bearing !== null && inWinter(m2.day, winter - 1)).map((m2) => [aYearOn(m2.day), m2]));
}
function aYearOn(day) {
  const moved = `${Number(day.slice(0, 4)) + 1}${day.slice(4)}`;
  return moved.endsWith("-02-29") ? moved.replace(/29$/, "28") : moved;
}
function eventIn(event, winter) {
  return event?.day && inWinter(event.day, winter) ? event.day : void 0;
}
var SNOW_COURSE = "snow_water_equivalent";
function snowSpan(day) {
  const year = Number(day.slice(0, 4));
  const between = (from, to, share2) => addDays(from, Math.round(share2 * daysBetween(from, to)));
  const november = `${year - 1}-11-01`;
  const autumn = `${year}-10-01`;
  if (day < `${year}-03-01`) {
    const january = Math.min(1, daysBetween(`${year}-01-01`, day) / 31);
    return [between(`${year - 1}-01-15`, november, january), addDays(day, 60)];
  }
  if (day < autumn) {
    const soon = addDays(day, 10);
    const may = `${year}-05-15`;
    return [november, soon > may ? soon : may];
  }
  const share = daysBetween(autumn, day) / daysBetween(autumn, `${year + 1}-01-01`);
  return [between(november, `${year}-01-15`, share), addDays(day, 10 + Math.round(50 * share))];
}
var DAILY = ["water_level", "discharge", "surface_temperature", "areal_snow_water_equivalent"];
function isDaily(data) {
  return DAILY.includes(data.measurement);
}
var NEAR_DAYS = 3;
function valueNear(data, day) {
  let best;
  for (const [measured, value] of data.points) {
    const away = Math.abs(daysBetween(measured, day));
    if (away <= NEAR_DAYS && (!best || away < best.away)) {
      best = { value, away };
    }
  }
  return best?.value;
}
function weekChange(data, point) {
  const day = addDays(point[0], -7);
  const before = data.points.find(([measured]) => measured === day);
  return before && point[1] - before[1];
}
function previousPoint(data, shown) {
  return shown ? data.points.filter(([day]) => day < shown[0]).at(-1) : data.points.at(-1);
}
function averagePeak(data) {
  const days = Object.entries(data.average);
  return days.length ? days.reduce((best, each) => each[1] > best[1] ? each : best) : void 0;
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

// src/charts.ts
function dayAt(frame, x2) {
  return addDays(frame.from, Math.round(Math.min(1, Math.max(0, x2 / (frame.width || 1))) * frame.days));
}
function xOf(frame, day) {
  return daysBetween(frame.from, day) / frame.days * frame.width;
}
var CLASS_COLORS = {
  does_not_bear: "var(--syke-does-not-bear-color, var(--error-color, #db4437))",
  walking: "var(--syke-walking-color, var(--amber-color, #ffc107))",
  snowmobile: "var(--syke-snowmobile-color, var(--cyan-color, #00bcd4))",
  car: "var(--syke-car-color, var(--green-color, #4caf50))"
};
var CLASS_ICONS = {
  does_not_bear: "mdi:water-alert",
  walking: "mdi:walk",
  snowmobile: "mdi:snowmobile",
  car: "mdi:car"
};
var TOP = 28;
var BOTTOM = 8;
var LINE_GAP = 45;
var NUMBER_HEIGHT = 15;
var LABEL_GAP = 34;
var LABEL_SIDE = 14;
function scale(values, height) {
  let low = values.length ? Math.min(...values) : 0;
  let high = values.length ? Math.max(...values) : 1;
  if (high - low < 1e-6) {
    low -= 0.5;
    high += 0.5;
  }
  const inner = Math.max(1, height - TOP - BOTTOM);
  return { low, high, y: (value) => TOP + (high - value) / (high - low) * inner };
}
function path(points) {
  let drawn = "";
  let open = false;
  for (const [x2, y3] of points) {
    if (y3 === void 0) {
      open = false;
      continue;
    }
    drawn += `${open ? "L" : "M"}${x2.toFixed(1)},${y3.toFixed(1)}`;
    open = true;
  }
  return drawn;
}
function scaleLines(s4, height) {
  const perPixel = (s4.high - s4.low) / Math.max(1, height - TOP - BOTTOM);
  return steps(s4.low - (BOTTOM - 2) * perPixel, s4.high + (TOP - 2) * perPixel, height / LINE_GAP);
}
function plates(marks, height) {
  const drawn = [];
  let above = -Infinity;
  for (const { y: y3, content } of [...marks].sort((a3, b3) => a3.y - b3.y)) {
    const top = y3 - NUMBER_HEIGHT / 2;
    if (top >= 1 && top + NUMBER_HEIGHT <= height - 1 && top >= above) {
      drawn.push(b2`<span class="look-plate number" style="top: ${top.toFixed(1)}px">${content}</span>`);
      above = top + NUMBER_HEIGHT;
    }
  }
  return drawn;
}
var vertical = (kind, x2, height) => w`<line class=${kind} x1=${x2} x2=${x2} y1="0" y2=${height}></line>`;
function drawing({ width, height }, content, numbers) {
  return b2`<svg width=${width} height=${height} aria-hidden="true">${content}</svg>${numbers}`;
}
var JOINED_DAYS = 100;
function joined(points) {
  return points.flatMap(
    (point, index) => index && daysBetween(points[index - 1][0], point[0]) > JOINED_DAYS ? [[point[0], void 0], point] : [point]
  );
}
function averageChart(data, [from, to], today2, size, number, sparse = false) {
  const { width, height } = size;
  const frame = { from, days: daysBetween(from, to), width };
  const measured = data.points.filter(([day]) => day >= from && day <= today2);
  const average = averageLine(data, from, to);
  const values = [...measured, ...average].map(([, value]) => value).filter((value) => value !== void 0);
  const s4 = scale([...sparse ? [0] : [], ...values], height);
  const lines = scaleLines(s4, height);
  const now = xOf(frame, today2);
  const line = (points) => path(points.map(([day, value]) => [xOf(frame, day), value === void 0 ? void 0 : s4.y(value)]));
  const plot = drawing(
    size,
    w`<rect class="future" x=${now} y="0" width=${width - now} height=${height}></rect>
            ${lines.values.map((value) => w`<line class="grid" x1="0" x2=${width} y1=${s4.y(value)} y2=${s4.y(value)}></line>`)}
            <path class="average" d=${line(average)}></path>
            <path class="measured" d=${line(joined(measured))}></path>
            ${(sparse ? measured : measured.slice(-1)).map(
      ([day, value]) => w`<circle class="last" cx=${xOf(frame, day)} cy=${s4.y(value)} r="3.5"></circle>`
    )}
            ${vertical("today", now, height)}`,
    plates(
      lines.values.map((value) => ({ y: s4.y(value), content: number(value, lines.decimals) })),
      height
    )
  );
  return { frame, plot };
}
function differenceChart(data, back, today2, size, number) {
  const { width, height } = size;
  const from = addDays(today2, -back - 1);
  const frame = { from, days: back + 2, width };
  const averages = new Map(averageLine(data, addDays(from, 1), today2));
  const bars = [];
  for (const [day, value] of data.points) {
    const average = averages.get(day);
    if (average !== void 0) {
      bars.push([day, differenceIn(data.unit, value - average).value]);
    }
  }
  const s4 = scale([0, ...bars.map(([, value]) => value)], height);
  const lines = scaleLines(s4, height);
  const bar = Math.max(width / frame.days * 0.8, 0.8);
  const plot = drawing(
    size,
    w`${lines.values.map(
      (value) => w`<line class=${value === 0 ? "zero" : "grid"} x1="0" x2=${width} y1=${s4.y(value)} y2=${s4.y(value)}></line>`
    )}
            ${bars.map(
      ([day, value]) => w`<rect class=${value > 0 ? "bar-above" : "bar-below"} x=${xOf(frame, day) - bar / 2} width=${bar} y=${Math.min(s4.y(value), s4.y(0))} height=${Math.abs(s4.y(value) - s4.y(0))}></rect>`
    )}`,
    plates(
      lines.values.map((value) => ({ y: s4.y(value), content: number(value, lines.decimals, true) })),
      height
    )
  );
  return { frame, plot };
}
function winterSpan(winter) {
  return [`${winter}-11-01`, `${winter + 1}-05-15`];
}
var ICE_TOP = 35;
function winterChart(input, size, number) {
  const { width, height } = size;
  const [from, to] = winterSpan(input.winter);
  const frame = { from, days: daysBetween(from, to), width };
  const inside = (day) => day !== void 0 && day >= from && day <= to;
  const measured = input.measured.filter(({ day }) => inside(day));
  const ghost = input.ghost.filter(({ day }) => inside(day));
  const given = input.limits;
  const limits = given ? ["walking", "snowmobile", "car"].map((limit) => ({ limit, value: given[limit] })) : [];
  const values = [...limits, ...measured, ...ghost].map(({ value }) => value);
  const s4 = scale([0, ICE_TOP, ...values, ...input.average.map(([, value]) => value)], height);
  const line = (points) => path(points.map(({ day, value }) => [xOf(frame, day), s4.y(value)]));
  const plot = drawing(
    size,
    w`${limits.map(
      ({ limit, value }) => w`<line class="limit" style="stroke: ${CLASS_COLORS[limit]}" x1="0" x2=${width} y1=${s4.y(value)} y2=${s4.y(value)}></line>`
    )}
            ${input.events.map(({ kind, day }) => inside(day) ? vertical(kind, xOf(frame, day), height) : A)}
            <path class="average" d=${path(input.average.map(([day, value]) => [xOf(frame, day), s4.y(value)]))}></path>
            <path class="ghost" d=${line(ghost)}></path>
            <path class="measured" d=${line(measured)}></path>
            ${measured.map(
      ({ day, value, color }) => w`<circle class="point" cx=${xOf(frame, day)} cy=${s4.y(value)} r="4" style="fill: ${color}"></circle>`
    )}
            ${inside(input.today) ? vertical("today", xOf(frame, input.today), height) : A}`,
    plates(
      limits.map(({ limit, value }) => ({
        y: s4.y(value),
        content: b2`<ha-icon .icon=${CLASS_ICONS[limit]} style="color: ${CLASS_COLORS[limit]}"></ha-icon>${number(value, 0)}`
      })),
      height
    )
  );
  return { frame, plot };
}
var SHORT_DAYS = 75;
function axis(frame, today2, texts) {
  const fits = (x2) => x2 >= LABEL_SIDE && x2 <= frame.width - LABEL_SIDE;
  const dayWidth = frame.width / frame.days;
  const short = frame.days <= SHORT_DAYS;
  const step = short ? [1, 2, 7, 14].find((days) => days * dayWidth >= LABEL_GAP) ?? 28 : [1, 2, 3].find((months) => months * 30 * dayWidth >= LABEL_GAP) ?? 6;
  const marked = (day) => short ? daysBetween(today2, day) % step === 0 && day !== today2 : day.endsWith("-01") && (Number(day.slice(5, 7)) - 1) % step === 0;
  const marks = [];
  for (let offset = 0; offset <= frame.days; offset++) {
    const day = addDays(frame.from, offset);
    if (marked(day) && fits(xOf(frame, day))) {
      marks.push({ x: xOf(frame, day), text: texts.day(day) });
    }
  }
  const now = xOf(frame, today2);
  if (fits(now) && marks.every(({ x: x2 }) => Math.abs(x2 - now) >= LABEL_GAP)) {
    marks.push({ x: now, text: texts.today, now: true });
  }
  return marks.map(({ x: x2, text, now: isNow }) => b2`<span class=${isNow ? "now" : ""} style="left: ${x2.toFixed(1)}px">${text}</span>`);
}

// src/const.ts
var CARD_VERSION = "2.1.0";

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
  Object.entries(FILES).map(([path2, table]) => [path2.replace(/^.*\/|\.json$/g, "").toLowerCase(), table])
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

// src/sensors.ts
var PLATFORM = "syke_hydrology";
var ICE_KEYS = [
  "ice_thickness",
  "clear_ice_thickness",
  "snow_ice_thickness",
  "snow_on_ice",
  "ice_bearing",
  "ice_bearing_class",
  "ice_measured",
  "ice_measurement_old",
  "freeze_up",
  "permanent_ice",
  "open_water_clear",
  "break_up"
];
var FIRST = ["water_level", "discharge", "surface_temperature", "ice_bearing_class"];
function cardEntities(hass) {
  const ours = Object.values(hass.entities ?? {}).filter(
    (entry) => entry?.platform === PLATFORM && entry.entity_id.startsWith("sensor.") && hass.states[entry.entity_id]
  );
  const rank = (key) => {
    const index = FIRST.indexOf(key ?? "");
    return index === -1 ? FIRST.length : index;
  };
  return ours.filter((entry) => !entry?.translation_key?.endsWith("_average") && entry?.translation_key !== "snow_load").sort((a3, b3) => rank(a3?.translation_key) - rank(b3?.translation_key)).map((entry) => entry?.entity_id ?? "");
}
function measurementOf(hass, entity) {
  return hass?.entities?.[entity ?? ""]?.translation_key?.replace(/_average$/, "");
}
function isIce(hass, entity) {
  return ICE_KEYS.includes(measurementOf(hass, entity) ?? "");
}
var found = /* @__PURE__ */ new WeakMap();
function stationEntities(hass, entity) {
  const entities = hass?.entities;
  const device = entities?.[entity]?.device_id;
  if (!entities || !device) {
    return [entity];
  }
  const stations = found.get(entities) ?? /* @__PURE__ */ new Map();
  found.set(entities, stations);
  let station = stations.get(entity);
  if (!station) {
    const others = Object.values(entities).flatMap(
      (entry) => entry && entry.device_id === device && entry.entity_id !== entity ? [entry.entity_id] : []
    );
    station = [entity, ...others];
    stations.set(entity, station);
  }
  return station;
}
function stationSensor(hass, entity, key) {
  return stationEntities(hass, entity).find((id) => hass?.entities?.[id]?.translation_key === key);
}
function partsOf(hass, config) {
  const entity = config.entity ?? "";
  if (!isIce(hass, entity)) {
    return { tiles: config.show_tiles !== false, layers: false, season: false, ice: false };
  }
  return {
    ice: true,
    tiles: false,
    layers: config.show_layers !== false && stationSensor(hass, entity, "ice_bearing_class") !== void 0,
    season: config.show_season !== false && ["freeze_up", "break_up"].some((key) => stationSensor(hass, entity, key) !== void 0)
  };
}

// src/types.ts
var LAYOUTS = ["full", "line"];
var CHARTS = ["average", "difference"];
var ICON_MODES = ["auto", "custom"];
var CHART_ROWS = { least: 1, leastIce: 2, most: 8, preferred: 3 };
var DAYS_BACK = { least: 7, most: 365, preferred: 90 };
var DAYS_AHEAD = { least: 0, most: 365, preferred: 60 };
function iconModeOf(config) {
  return config.icon_mode ?? (config.icon ? "custom" : "auto");
}

// src/editor.ts
var DEFAULTS = {
  layout: "full",
  icon_color: true,
  chart: "average",
  chart_rows: CHART_ROWS.preferred,
  show_tiles: true,
  show_layers: true,
  show_season: true
};
var SykeHydrologyCardEditor = class extends i4 {
  constructor() {
    super(...arguments);
    this.config = { type: "custom:syke-hydrology-card", entity: "" };
    this.typing = new Typing(this, () => this.send());
  }
  setConfig(config) {
    this.config = { ...config };
  }
  render() {
    if (!this.hass) {
      return A;
    }
    return b2`<ha-form
            .hass=${this.hass}
            .data=${{ ...this.defaults(), ...this.config, icon_mode: iconModeOf(this.config) }}
            .schema=${this.schema(this.hass)}
            .computeLabel=${(entry) => this.text(`editor.${entry.name}`)}
            .computeHelper=${(entry) => entry.name === "days_back" && this.isSnow() ? this.text("editor.snow_days_helper") : helperOf((key) => this.text(key), entry.name)}
            @value-changed=${this.valueChanged}
        ></ha-form>`;
  }
  schema(hass) {
    const text = (key) => this.text(key);
    const ice = isIce(hass, this.config.entity);
    const snow = this.isSnow();
    const count = (name, { least, most }) => ({
      name,
      selector: { number: { min: least, max: most, step: 1, mode: "box" } }
    });
    const part = (name) => ({ name, selector: { boolean: {} } });
    const custom = iconModeOf(this.config) === "custom";
    return [
      layoutField(LAYOUTS, text),
      { name: "title", selector: { text: {} } },
      dropdown("icon_mode", ICON_MODES, text),
      ...custom ? [{ name: "icon", selector: { icon: {} } }] : [],
      // Only the ice has a state that colours the icon.
      ...ice && (!custom || this.config.icon) ? [part("icon_color")] : [],
      { name: "entity", required: true, selector: { entity: { filter: [{ integration: "syke_hydrology" }] } } },
      // The ice and a snow course are always drawn against the average.
      ...ice || snow ? [] : [dropdown("chart", CHARTS, text)],
      ...ice ? [] : [count("days_back", DAYS_BACK)],
      // The difference has nothing ahead of today.
      ...ice || !snow && this.config.chart === "difference" ? [] : [count("days_ahead", DAYS_AHEAD)],
      count("chart_rows", { least: ice ? CHART_ROWS.leastIce : CHART_ROWS.least, most: CHART_ROWS.most }),
      ...ice ? [part("show_layers"), part("show_season")] : [part("show_tiles")]
    ];
  }
  isSnow() {
    return measurementOf(this.hass, this.config.entity) === SNOW_COURSE;
  }
  /** A snow course's days follow the season until they are set, so it has no default for them. */
  defaults() {
    return this.isSnow() ? DEFAULTS : { ...DEFAULTS, days_back: DAYS_BACK.preferred, days_ahead: DAYS_AHEAD.preferred };
  }
  valueChanged(event) {
    event.stopPropagation();
    const { value } = event.detail;
    const order = [...Object.keys(this.config).filter((key) => key in value), ...Object.keys(value)];
    const config = Object.fromEntries(order.map((key) => [key, value[key]]));
    const defaults = this.defaults();
    if (config.icon_mode === "auto") {
      delete config.icon_mode;
      delete config.icon;
    }
    for (const [key, set] of Object.entries(config)) {
      if (set === void 0 || set === null || set === "" || set === defaults[key]) {
        delete config[key];
      }
    }
    const waits = typedOnly(config, this.config, ["title", "days_back", "days_ahead", "chart_rows"]);
    this.config = config;
    this.typing.changed(waits);
  }
  send() {
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
  }
  text(key) {
    return translate(languageOf(this.hass), key);
  }
};
__decorateClass([
  n4({ attribute: false })
], SykeHydrologyCardEditor.prototype, "hass", 2);
__decorateClass([
  r5()
], SykeHydrologyCardEditor.prototype, "config", 2);
if (!customElements.get("syke-hydrology-card-editor")) {
  customElements.define("syke-hydrology-card-editor", SykeHydrologyCardEditor);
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

// src/size.ts
var ROW = 56;
var ROW_GAP = 8;
var SIDES = 34;
var HEADER = 48;
var CHART_GAP = 10;
var TILES = 68;
var LAYERS = 36;
var SEASON = 56;
function leastHeight(config, parts) {
  return SIDES + HEADER + CHART_GAP + Math.max(config.chart_rows ?? CHART_ROWS.preferred, parts.ice ? CHART_ROWS.leastIce : CHART_ROWS.least) * (ROW + ROW_GAP) - ROW_GAP + (parts.tiles ? TILES : 0) + (parts.layers ? LAYERS : 0) + (parts.season ? SEASON : 0);
}
function rowsOf(config, parts) {
  if (config.layout === "line") {
    return 1;
  }
  return Math.ceil((Math.max(config.height ?? 0, leastHeight(config, parts)) + ROW_GAP) / (ROW + ROW_GAP));
}
function heightPx(config, parts, inSections) {
  return config.height && !inSections && config.layout !== "line" ? Math.max(config.height, leastHeight(config, parts)) : rowsOf(config, parts) * (ROW + ROW_GAP) - ROW_GAP;
}
function validCount(value, { least, most }) {
  return value === void 0 || value === null || Number.isInteger(value) && Number(value) >= least && Number(value) <= most;
}
function validHeight(height) {
  return height === void 0 || height === null || typeof height === "number" && Number.isFinite(height) && height > 0;
}
var REMOVED_OPTIONS = ["height_mode", "max_height", "row_step"];
function removedOptions(config) {
  return REMOVED_OPTIONS.filter((name) => name in config);
}

// src/styles.ts
var styles = [
  lookHeader,
  lookPlot,
  lookTip,
  lookLine,
  lookDialog,
  lookMessage,
  i`
        :host {
            display: block;
            --syke-measured: var(--syke-measured-color, var(--orange-color, #ff9800));
            --syke-average: var(--syke-average-color, var(--info-color, #039be5));
            --syke-freeze: var(--syke-freeze-color, var(--cyan-color, #00bcd4));
            --syke-thaw: var(--syke-thaw-color, var(--green-color, #4caf50));
            --syke-old: var(--syke-old-color, var(--warning-color, #ffa600));
        }

        ha-card {
            /* ha-card's own transition covers every property, so a change in the card's height would slide. */
            transition: none;
            box-sizing: border-box;
            overflow: hidden;
            container: syke / inline-size;
        }

        /* The parts' heights and gaps are what size.ts adds up. */
        .card {
            --pad: 16px;
            position: relative;
            box-sizing: border-box;
            height: 100%;
            padding: var(--pad);
            display: flex;
            flex-direction: column;
        }

        /* A container query measures the card inside its border, so this is a card under 400 px. */
        @container syke (max-width: 397px) {
            .card {
                --pad: 12px;
            }
        }
        @container syke (max-width: 357px) {
            .more {
                display: none;
            }
        }

        .card > * {
            flex: none;
            min-width: 0;
        }

        .cut {
            display: block;
            min-width: 0;
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
        }

        .close {
            font: inherit;
            background: none;
            border: 0;
            padding: 0;
            cursor: pointer;
            flex: none;
            display: grid;
            place-items: center;
            width: 40px;
            height: 40px;
            margin: -4px -8px -4px 0;
            border-radius: 50%;
            color: var(--secondary-text-color);
            --mdc-icon-size: 20px;
            line-height: 0;
        }

        [role="button"] {
            cursor: pointer;
            -webkit-touch-callout: none;
            user-select: none;
        }

        .close:focus-visible,
        [role="button"]:focus-visible,
        .plot:focus-visible {
            outline: 2px solid var(--primary-color);
            outline-offset: 1px;
        }

        /* ---- The header ---- */

        .look-disc ha-state-icon {
            display: flex;
        }

        .reading {
            flex: none;
            font-size: 24px;
            line-height: 30px;
            border-radius: 8px;
            white-space: nowrap;
        }
        .unit {
            font-size: 14px;
            color: var(--secondary-text-color);
        }

        .card > .look-sub {
            display: flex;
            align-items: center;
            gap: 8px;
            height: 18px;
        }
        .told {
            flex: 1 1 auto;
            min-width: 0;
            display: flex;
            white-space: pre;
        }
        /* The part that tells the most is cut only when it has no room even alone. */
        .told > .cut {
            white-space: pre;
            flex: 0 1 auto;
        }
        .told > .kept {
            flex-shrink: 0;
            max-width: 100%;
        }
        .old {
            color: var(--syke-old);
        }

        .pill {
            flex: none;
            padding: 0 8px;
            border-radius: 9px;
            font-size: 12px;
            line-height: 18px;
            white-space: nowrap;
            color: var(--secondary-text-color);
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        }

        /* ---- The chart ---- */

        .card > .chart {
            position: relative;
            flex: 1 1 0;
            min-height: 0;
            display: flex;
            flex-direction: column;
            margin-top: 10px;
        }
        .plot {
            flex: 1 1 0;
            min-height: 0;
            cursor: crosshair;
            /* A finger drawn sideways moves along the chart, up and down it still scrolls the page. */
            touch-action: pan-y;
        }
        .plot svg {
            position: absolute;
            inset: 0;
            display: block;
        }
        .plot .number {
            left: 3px;
            display: flex;
            align-items: center;
            gap: 2px;
            font-variant-numeric: tabular-nums;
            --mdc-icon-size: 12px;
        }
        .number ha-icon {
            display: flex;
            line-height: 0;
        }
        .plot .look-legend {
            top: 3px;
            right: 3px;
        }
        .look-legend > span {
            display: flex;
            align-items: center;
            gap: 4px;
        }

        /* A line as the chart draws it, in the legend, the tooltip and beside the ice's dates. */
        .key {
            display: inline-block;
            flex: none;
            width: 14px;
            border-top: 2px solid var(--syke-measured);
        }
        .key.average {
            border-top: 2px dashed var(--syke-average);
        }
        .key.ghost {
            border-top: 2px dotted var(--secondary-text-color);
        }
        .key.freeze,
        .key.thaw {
            width: 0;
            height: 12px;
            border-top: 0;
            border-inline-start: 2px solid var(--syke-freeze);
        }
        .key.thaw {
            border-inline-start-color: var(--syke-thaw);
        }
        .key.coming {
            border-inline-start-style: dashed;
        }

        .axis {
            flex: none;
            position: relative;
            height: 18px;
            font-size: 10.5px;
            line-height: 18px;
            color: var(--secondary-text-color);
        }
        .axis span {
            position: absolute;
            transform: translateX(-50%);
            white-space: nowrap;
        }
        .axis .now {
            color: var(--primary-text-color);
        }

        .grid {
            stroke: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
        }
        .zero {
            stroke: color-mix(in srgb, var(--secondary-text-color) 45%, transparent);
        }
        .future {
            fill: color-mix(in srgb, var(--syke-average) 7%, transparent);
        }
        path.average {
            fill: none;
            stroke: var(--syke-average);
            stroke-width: 1.5;
            stroke-dasharray: 5 4;
        }
        path.measured {
            fill: none;
            stroke: var(--syke-measured);
            stroke-width: 2;
            stroke-linejoin: round;
        }
        .last {
            fill: var(--syke-measured);
        }
        .today {
            stroke: var(--secondary-text-color);
            stroke-dasharray: 2 3;
        }
        .bar-above {
            fill: var(--syke-measured);
        }
        .bar-below {
            fill: var(--syke-average);
        }
        path.ghost {
            fill: none;
            stroke: var(--secondary-text-color);
            stroke-width: 2;
            stroke-dasharray: 2 2;
            opacity: 0.8;
        }
        .point {
            stroke: var(--card-background-color, #fff);
            stroke-width: 1.5;
        }
        .limit {
            stroke-opacity: 0.55;
            stroke-dasharray: 2 3;
        }
        .freeze,
        .freeze-average {
            stroke: var(--syke-freeze);
            stroke-width: 1.5;
        }
        .thaw,
        .thaw-average {
            stroke: var(--syke-thaw);
            stroke-width: 1.5;
        }
        .freeze-average,
        .thaw-average {
            stroke-dasharray: 4 3;
        }
        .hover {
            stroke: var(--secondary-text-color);
            opacity: 0.6;
        }

        .look-tip b {
            font-weight: 600;
        }
        .look-tip > div {
            display: flex;
            align-items: center;
            gap: 5px;
        }
        .dot {
            width: 8px;
            height: 8px;
            margin: 0 3px;
            border-radius: 50%;
        }

        /* ---- The tiles ---- */

        .tiles {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 8px;
            margin-top: 10px;
        }
        .tile {
            box-sizing: border-box;
            height: 58px;
            min-width: 0;
            padding: 8px 10px;
            border-radius: 12px;
            background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
            font-size: 12px;
            line-height: 16px;
            color: var(--secondary-text-color);
        }
        /* Three beside each other have no room for the 24 px of a tile's value. */
        .tile-value {
            font-size: 20px;
            line-height: 26px;
            color: var(--primary-text-color);
        }
        .tile-value .unit {
            font-size: 13px;
        }

        /* ---- The ice's layers and dates ---- */

        .layers {
            margin-top: 10px;
        }
        .layer-bar {
            display: flex;
            height: 8px;
            border-radius: 4px;
            overflow: hidden;
            background: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
        }
        .layer-names {
            display: flex;
            gap: 12px;
            height: 18px;
            overflow: hidden;
            white-space: nowrap;
            font-size: 11px;
            line-height: 18px;
            color: var(--secondary-text-color);
        }
        .layer-names i {
            display: inline-block;
            width: 8px;
            height: 8px;
            margin-inline-end: 4px;
            border-radius: 2px;
        }
        .snow {
            background: var(--syke-snow-color, #e5e9f0);
        }
        .snow-ice {
            background: var(--syke-snow-ice-color, #9aa5b8);
        }
        .clear-ice {
            background: var(--syke-clear-ice-color, #5e81ac);
        }
        /* The snow is as pale as a light card. */
        .layer-names .snow {
            box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--secondary-text-color) 40%, transparent);
        }

        .season {
            display: grid;
            grid-template-columns: auto minmax(0, 1fr);
            column-gap: 12px;
            row-gap: 2px;
            margin-top: 10px;
            padding-top: 7px;
            border-top: 1px solid var(--divider-color);
            font-size: 13px;
            line-height: 18px;
        }
        .date {
            display: grid;
            grid-template-columns: subgrid;
            grid-column: 1 / -1;
            border-radius: 4px;
        }
        .date-name {
            display: flex;
            align-items: center;
            gap: 6px;
            color: var(--secondary-text-color);
        }

        ha-card > .look-message {
            height: 100%;
            padding: 0 12px;
        }

        /* ---- The line and the whole card over it ---- */

        .look-line:focus-visible {
            outline-offset: -2px;
            border-radius: var(--ha-card-border-radius, 12px);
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
        }
        /* The dialog is its card's frame. Set on the card, as the dialog's own background reads the same variable. */
        :host([in-dialog]) ha-card {
            --ha-card-border-width: 0;
            --ha-card-box-shadow: none;
            --ha-card-background: transparent;
        }

        @media (hover: hover) {
            .close:hover {
                color: var(--primary-text-color);
                background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            }
            .look-line:hover {
                background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            }
            .reading[role="button"]:hover {
                background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                box-shadow: 0 0 0 4px color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            }
            .date[role="button"]:hover {
                background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                box-shadow: 0 0 0 1px color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
            }
        }
    `
];

// src/syke-hydrology-card.ts
var RETRY_MS = 6e4;
var LINE_OPTIONS = ["layout", "height", "grid_options", "layout_options", "visibility"];
var SykeHydrologyCard = class extends i4 {
  constructor() {
    super(...arguments);
    this.size = { width: 0, height: 0 };
    this.lineFit = { rest: "words", label: true };
    this.failures = 0;
    this.resizes = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver(() => this.measure());
    this.pointAt = (event) => {
      if (this.chart) {
        const { frame, stops } = this.chart;
        const box = event.currentTarget.getBoundingClientRect();
        const day = dayAt(frame, (event.clientX - box.left) / box.width * frame.width);
        this.hover = stops ? nearest(stops, day) : day;
      }
    };
    /**
     * The arrow keys move the day pointed at: on a chart of measurements made now and then, such as the winter's ice,
     * from one measurement to the next, and on a daily one by a day. Escape closes the tooltip.
     */
    this.moveAlong = (event) => {
      if (event.key === "Escape") {
        this.hover = void 0;
      } else if (this.chart && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
        event.preventDefault();
        this.hover = stepDay(this.hover, event.key === "ArrowLeft" ? -1 : 1, this.chart.frame, this.chart.stops);
      }
    };
    this.openWhole = () => {
      const dialog = this.renderRoot.querySelector(".look-dialog");
      if (!dialog || dialog.open || !this.config) {
        return;
      }
      const inner = document.createElement("syke-hydrology-card");
      inner.toggleAttribute("in-dialog", true);
      inner.setConfig(Object.fromEntries(Object.entries(this.config).filter(([key]) => !LINE_OPTIONS.includes(key))));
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
    return document.createElement("syke-hydrology-card-editor");
  }
  /** Offers the first measurement of the integration when the card is added from the picker. */
  static getStubConfig(hass) {
    return { entity: (hass ? cardEntities(hass)[0] : void 0) ?? "" };
  }
  setConfig(config) {
    const fail = (key, replacements) => {
      throw new Error(translate(browserLanguage(), `error.${key}`, replacements));
    };
    if (config.entity != null && typeof config.entity !== "string") {
      fail("invalid_configuration");
    }
    if (config.icon_color != null && typeof config.icon_color !== "boolean") {
      fail("invalid_icon_color");
    }
    const removed = removedOptions(config);
    if (removed.length) {
      fail("removed_options", { options: removed.join(", ") });
    }
    if (!LAYOUTS.includes(config.layout ?? "full")) {
      fail("invalid_layout");
    }
    if (config.icon_mode !== void 0 && !ICON_MODES.includes(config.icon_mode)) {
      fail("invalid_icon_mode");
    }
    if (!CHARTS.includes(config.chart ?? "average")) {
      fail("invalid_chart");
    }
    if (!validCount(config.days_back, DAYS_BACK)) {
      fail("invalid_days_back");
    }
    if (!validCount(config.days_ahead, DAYS_AHEAD)) {
      fail("invalid_days_ahead");
    }
    if (!validCount(config.chart_rows, CHART_ROWS)) {
      fail("invalid_chart_rows");
    }
    if (!validHeight(config.height)) {
      fail("invalid_height");
    }
    if (config.entity !== this.config?.entity) {
      this.data = void 0;
      this.error = void 0;
      this.failures = 0;
      this.fetchedFor = void 0;
      this.stopRetry();
    }
    this.config = { ...config, title: config.title === void 0 || config.title === null ? void 0 : String(config.title) };
  }
  // ---- The height ----
  /** In units of 50 px, for a masonry view. */
  getCardSize() {
    return Math.ceil(heightPx(this.config ?? {}, partsOf(this.hass, this.config ?? {}), false) / 50);
  }
  /** The rows follow from the configuration, so a sections view's layout tab can't change them. */
  getGridOptions() {
    const rows = rowsOf(this.config ?? {}, partsOf(this.hass, this.config ?? {}));
    return { columns: 12, min_columns: this.isLine() ? 6 : 12, max_columns: 12, rows, min_rows: rows, max_rows: rows };
  }
  // ---- The card's life ----
  connectedCallback() {
    super.connectedCallback();
    if (this.hass) {
      this.requestUpdate();
    }
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.resizes?.disconnect();
    this.observed = void 0;
    if (this.retry !== void 0) {
      this.stopRetry();
      this.fetchedFor = void 0;
    }
    this.stopFollowing();
    this.renderRoot.querySelector("dialog[open]")?.close();
  }
  shouldUpdate(changed) {
    if ([...changed.keys()].some((key) => key !== "hass") || !this.config) {
      return true;
    }
    const previous = changed.get("hass");
    return !previous || stationEntities(this.hass, this.config.entity).some((id) => previous.states[id] !== this.hass?.states[id]) || // A new day moves today's line and the measurements' ages, and is when the averages move on.
    today(this.hass) !== this.drawnDay || // The registry names the sensor, and it can come in after the states. The frontend builds the function that
    // reads the name from it a moment later still, so a change of either is drawn.
    previous.entities !== this.hass?.entities || previous.formatEntityName !== this.hass?.formatEntityName || previous.locale !== this.hass?.locale || previous.language !== this.hass?.language;
  }
  willUpdate(changed) {
    if (changed.size === 1 && changed.has("hover")) {
      return;
    }
    this.drawnDay = today(this.hass);
    this.chart = this.data && !this.isLine() && this.size.width && this.size.height ? this.makeChart(this.data) : void 0;
  }
  updated(changed) {
    super.updated(changed);
    if (this.inner && changed.has("hass")) {
      this.inner.hass = this.hass;
    }
    void this.fetch();
    const part = this.renderRoot.querySelector(this.isLine() ? ".look-line" : ".plot") ?? void 0;
    if (part !== this.observed) {
      this.resizes?.disconnect();
      if (part) {
        this.resizes?.observe(part);
      }
      this.observed = part;
    }
    this.measure();
  }
  isLine() {
    return this.config?.layout === "line";
  }
  measure() {
    if (this.isLine()) {
      const fit = measureLine(this.renderRoot, this.lineFit);
      if (fit.rest !== this.lineFit.rest) {
        this.lineFit = fit;
      }
      return;
    }
    const box = this.renderRoot.querySelector(".plot");
    if (box && (box.clientWidth !== this.size.width || box.clientHeight !== this.size.height)) {
      this.size = { width: box.clientWidth, height: box.clientHeight };
    }
  }
  async fetch() {
    const hass = this.hass;
    const entity = this.config?.entity;
    const state = entity ? hass?.states[entity] : void 0;
    if (!hass?.callWS || !entity || !state || this.retry !== void 0) {
      return;
    }
    const key = [entity, today(hass), ...stationEntities(hass, entity).map((id) => hass.states[id]?.last_updated ?? "")].join("|");
    if (key === this.fetchedFor) {
      return;
    }
    this.fetchedFor = key;
    try {
      const data = await hass.callWS({ type: "syke_hydrology/card", entity_id: entity });
      if (key === this.fetchedFor) {
        this.data = data;
        this.error = void 0;
        this.failures = 0;
      }
    } catch (error) {
      if (key !== this.fetchedFor) {
        return;
      }
      this.failures += 1;
      const code = error?.code;
      if (code === "not_supported" || code === "not_found") {
        this.error = "wrong";
        return;
      }
      this.error = "unavailable";
      this.retry = window.setTimeout(() => {
        this.retry = void 0;
        this.fetchedFor = void 0;
        this.requestUpdate();
      }, RETRY_MS);
    }
  }
  stopRetry() {
    window.clearTimeout(this.retry);
    this.retry = void 0;
  }
  // ---- Drawing ----
  render() {
    if (!this.hass || !this.config) {
      return A;
    }
    const { config, data } = this;
    const parts = partsOf(this.hass, config);
    const height = heightPx(config, parts, this.layout === "grid");
    const card = (content) => b2`<ha-card style="height: ${height}px">${content}</ha-card>`;
    const line = this.isLine();
    const trouble = this.trouble(line);
    const reading = trouble || !data ? void 0 : data.kind === "ice" ? this.iceReading(data) : this.measurementReading(data);
    if (line) {
      return b2`${card(trouble ?? (reading ? this.line(reading) : A))}
                <dialog
                    class="look-dialog"
                    aria-label=${reading?.title || reading?.main || A}
                    @close=${this.wholeClosed}
                    @pointerdown=${closeBeside}
                    @click=${closeBeside}
                ></dialog>`;
    }
    if (trouble) {
      return card(b2`<div class="card">${this.ownHeader()} ${trouble}</div>`);
    }
    if (!data || !reading) {
      return card(A);
    }
    return card(
      b2`<div class="card">
                ${this.header(reading)} ${this.chartPart()}
                ${data.kind === "ice" ? b2`${parts.layers ? this.layers(data) : A} ${parts.season ? this.season(data) : A}` : parts.tiles ? this.tiles(data) : A}
            </div>`
    );
  }
  /** Why there is nothing to draw, if there isn't. */
  trouble(beside) {
    const { entity } = this.config;
    if (!entity) {
      return problem("setup", this.text("common.choose_entity"), { beside });
    }
    if (!this.hass?.states[entity]) {
      return problem("missing", this.text("common.no_entity"), { ids: [entity], beside });
    }
    if (!this.error || this.data && (this.data.kind !== "ice" || this.failures < 2)) {
      return void 0;
    }
    return this.error === "wrong" ? problem("missing", this.text("common.wrong_entity"), { ids: [entity], beside }) : problem("unavailable", this.text("common.unavailable"), { beside });
  }
  /** The header over a problem, with only the icon and the title that the configuration itself has, and a dialog's button. */
  ownHeader() {
    const { config } = this;
    const icon = config && iconModeOf(config) === "custom" && config.icon;
    const own = this.heading("");
    return icon || own || this.inDialog() ? b2`<div class="look-header">
                  ${icon ? b2`<div class="look-disc"><ha-icon .icon=${icon}></ha-icon></div>` : A}
                  <span class="look-title" title=${own || A}>${own}</span>
                  ${this.closeButton()}
              </div>` : A;
  }
  /** Whether this is the whole card in a line's dialog, which then has the dialog's close button in its header. */
  inDialog() {
    return this.hasAttribute("in-dialog");
  }
  closeButton() {
    return this.inDialog() ? b2`<button
                  class="close"
                  title=${this.text("card.close")}
                  aria-label=${this.text("card.close")}
                  @click=${() => this.closest("dialog")?.close()}
              >
                  <ha-icon icon="mdi:close"></ha-icon>
              </button>` : A;
  }
  header(reading) {
    return b2`<div class="look-header">
                ${this.disc(reading)}
                <span class="look-title" title=${reading.title}>${reading.title}</span>
                ${this.tappable(reading.entity, "reading", reading.value)} ${this.closeButton()}
            </div>
            <div class="look-sub ${reading.old ? "old" : ""}">
                <div class="told" title=${reading.sub.join(" \xB7 ")}>
                    ${reading.sub.map(
      (text, index) => b2`<span class="cut ${index === reading.kept ? "kept" : ""}">${index ? " \xB7 " : ""}${text}</span>`
    )}
                </div>
                ${reading.pill ? b2`<span class="pill">${reading.pill}</span>` : A}
            </div>`;
  }
  disc(reading) {
    const custom = this.config && iconModeOf(this.config) === "custom";
    if (custom && !this.config?.icon) {
      return A;
    }
    const color = this.config?.icon_color !== false && reading.color;
    return b2`<div class="look-disc" style=${color ? `--look-state: ${color}` : A}>
            ${custom ? b2`<ha-icon .icon=${this.config?.icon}></ha-icon>` : reading.icon}
        </div>`;
  }
  /** A title of only spaces is none. */
  heading(byDefault) {
    return this.config?.title ? this.config.title.trim() : byDefault;
  }
  /** A part that stands for a sensor, which a tap opens. */
  tappable(entity, classes, content) {
    if (!entity) {
      return b2`<div class=${classes}>${content}</div>`;
    }
    const open = () => this.moreInfo(entity);
    return b2`<div
            class=${classes}
            role="button"
            tabindex="0"
            @click=${open}
            @keydown=${(event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        open();
      }
    }}
        >
            ${content}
        </div>`;
  }
  moreInfo(entityId) {
    this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
  }
  // ---- A measurement ----
  measurementReading(data) {
    const day = today(this.hass);
    const point = currentPoint(data, day);
    const last = data.points.at(-1)?.[0];
    const state = data.entity_id ? this.hass?.states[data.entity_id] : void 0;
    const name = state ? this.hass?.formatEntityName?.(state, [{ type: "entity" }]) || String(state.attributes.friendly_name ?? data.measurement) : data.measurement;
    const when = point ? this.day(point[0]) : last ? this.text("card.measured", { day: this.fullDay(last) }) : "";
    const pill = point && this.againstAverage(data, point);
    const rest = pill ? { long: pill, short: this.differenceOf(data, point)?.signed, icon: "mdi:chart-line-variant" } : !point && last ? { long: when, short: this.day(last), icon: "mdi:calendar" } : void 0;
    return {
      icon: b2`<ha-state-icon .hass=${this.hass} .stateObj=${state}></ha-state-icon>`,
      title: this.heading(name),
      main: this.withUnit(data, point?.[1]),
      rest,
      value: this.value(data, point?.[1]),
      sub: [data.station, when].filter(Boolean),
      kept: 1,
      pill,
      entity: data.entity_id ?? void 0
    };
  }
  /** The decimals the measurement's sensor is shown with. */
  decimals(data) {
    const entry = data.entity_id ? this.hass?.entities?.[data.entity_id] : void 0;
    if (typeof entry?.display_precision === "number") {
      return entry.display_precision;
    }
    return data.unit === "m" ? 2 : data.unit === "cm" || data.unit === "mm" ? 0 : 1;
  }
  value(data, value) {
    const unit = data.unit ?? "";
    return b2`${value === void 0 ? "\u2013" : this.number(value, this.decimals(data))} <span class="unit">${unit}</span>`;
  }
  withUnit(data, value) {
    return `${value === void 0 ? "\u2013" : this.number(value, this.decimals(data))} ${data.unit ?? ""}`.trim();
  }
  /** An amount the measurement differs by, in the unit it reads best in, and rounded as it is written. */
  amount(data, value) {
    const shown = differenceIn(data.unit, value);
    const decimals = shown.unit === "cm" || shown.unit === "mm" ? 0 : this.decimals(data);
    return { value: Number(shown.value.toFixed(decimals)), decimals, unit: shown.unit ?? "" };
  }
  differenceOf(data, point) {
    const raw = difference(data, point);
    if (raw === void 0) {
      return void 0;
    }
    const { value, decimals, unit } = this.amount(data, raw);
    return {
      value,
      plain: `${this.number(Math.abs(value), decimals)} ${unit}`.trim(),
      signed: `${this.number(value, decimals, true)} ${unit}`.trim()
    };
  }
  againstAverage(data, point) {
    const found2 = this.differenceOf(data, point);
    if (!found2) {
      return void 0;
    }
    return found2.value === 0 ? this.text("card.at_average") : this.text(found2.value > 0 ? "card.above" : "card.below", { value: found2.plain });
  }
  /**
   * The average of the reading's day, and for a daily measurement its change over a week and the value a year ago. The
   * others are measured too seldom for those, so they have the measurement before and the average year's peak.
   */
  tiles(data) {
    const day = today(this.hass);
    const point = currentPoint(data, day);
    const at = point?.[0] ?? day;
    const tile = (name, value, title = name) => b2`<div class="tile" title=${title}>
                <span class="cut">${name}</span>
                <div class="tile-value cut">${value}</div>
            </div>`;
    const average = averageAt(data, at);
    const tiles = [tile(this.text("tile.average"), this.value(data, average))];
    if (isDaily(data)) {
      const change = point && weekChange(data, point);
      const amount = change === void 0 ? void 0 : this.amount(data, change);
      const unit = amount?.unit ?? this.amount(data, 0).unit;
      tiles.push(
        tile(
          this.text("tile.week"),
          b2`${amount ? this.number(amount.value, amount.decimals, true) : "\u2013"} <span class="unit">${unit}</span>`
        ),
        tile(this.text("tile.year_ago"), this.value(data, valueNear(data, addDays(at, -365))))
      );
    } else {
      const previous = previousPoint(data, point);
      const peak = averagePeak(data);
      const peakDay = peak ? this.day(`2000-${peak[0]}`) : "";
      const name = this.text("tile.previous");
      tiles.push(
        tile(name, this.value(data, previous?.[1]), previous ? `${name} ${this.fullDay(previous[0])}` : name),
        tile(
          this.text("tile.peak", { day: peakDay }).trim(),
          this.value(data, peak?.[1]),
          this.text("tile.peak_long", { day: peakDay }).trim()
        )
      );
    }
    return b2`<div class="tiles">${tiles}</div>`;
  }
  // ---- The ice ----
  iceReading(data) {
    const entity = this.config?.entity ?? "";
    const bearing = stationSensor(this.hass, entity, "ice_bearing") ?? entity;
    const day = today(this.hass);
    const now = iceOn(data, day);
    if (!now) {
      return this.noIce(data, bearing);
    }
    const { measurement, old } = now;
    const name = this.bears(now);
    const age = this.ago(now.age);
    const thickness = `${this.number(now.bearing, 0)} cm`;
    const own = this.config?.title !== void 0 && this.config.title !== "";
    const when = `${this.day(measurement.day)}, ${age}`;
    const sub = old ? [this.text("ice.may_have_weakened", { age }), ...own ? [name] : []] : [own ? name : data.station, when].filter(Boolean);
    return {
      icon: b2`<ha-icon .icon=${CLASS_ICONS[now.bearingClass]}></ha-icon>`,
      color: old ? "var(--syke-old)" : CLASS_COLORS[now.bearingClass],
      title: this.heading(name),
      main: name,
      rest: {
        long: `${thickness} \xB7 ${age}`,
        // Of an old measurement the age tells more than the thickness.
        ...old ? { short: age, icon: "mdi:clock-alert-outline", tone: "old" } : { short: thickness, icon: "mdi:arrow-collapse-down" }
      },
      value: b2`${this.number(now.bearing, 0)} <span class="unit">cm</span>`,
      sub,
      kept: old ? 0 : 1,
      old,
      entity: bearing
    };
  }
  noIce(data, entity) {
    const day = today(this.hass);
    const last = data.measurements.at(-1)?.day;
    const freeze = data.events.freeze_up;
    const average = freeze && averageDay(freeze, winterOf(day));
    const name = this.text(data.measures_ice ? "ice.title" : "ice.dates_only");
    const measured = !data.measures_ice ? "" : last ? this.text("card.measured", { day: this.fullDay(last) }) : this.text("ice.never");
    return {
      icon: b2`<ha-icon icon="mdi:snowflake"></ha-icon>`,
      title: this.heading(name),
      main: data.measures_ice ? this.text("ice.no_ice") : name,
      rest: average && average >= day ? { long: this.text("ice.freezes_short", { day: this.day(average) }), short: this.day(average), icon: "mdi:snowflake" } : void 0,
      value: data.measures_ice ? b2`<span class="pill">${this.text("ice.no_ice")}</span>` : b2``,
      sub: [data.station, measured].filter(Boolean),
      kept: 1,
      entity: data.measures_ice ? entity : void 0
    };
  }
  /** What the ice bears, or bore when the measurement is old. */
  bears(now) {
    if (now.measurement.weak) {
      return this.text(now.old ? "ice.weak_old" : "ice.weak");
    }
    return this.text(`ice.${now.old ? "class_old" : "class"}.${now.bearingClass}`);
  }
  layers(data) {
    const now = iceOn(data, today(this.hass));
    const measured = now && !now.measurement.weak && now.measurement.clear !== null ? now.measurement : void 0;
    const layers = [
      ["snow", "ice.snow", measured?.snow_on_ice ?? 0],
      ["snow-ice", "ice.snow_ice", measured?.snow_ice ?? 0],
      ["clear-ice", "ice.clear_ice", measured?.clear ?? 0]
    ];
    return b2`<div class="layers">
            <div class="layer-bar">
                ${measured ? layers.map(([kind, , value]) => b2`<div class=${kind} style="flex: ${value} 1 0"></div>`) : A}
            </div>
            <div class="layer-names">
                ${layers.map(
      ([kind, key, value]) => b2`<span><i class=${kind}></i>${this.text(key)} ${measured ? `${this.number(value, 0)} cm` : "\u2013"}</span>`
    )}
            </div>
        </div>`;
  }
  /** The winter's freeze-up and break-up, each with its day or the average day it is expected on. */
  season(data) {
    const day = today(this.hass);
    const winter = winterOf(day);
    const { freeze_up: freeze, break_up: breakUp } = data.events;
    const frozen = eventIn(freeze, winter) !== void 0;
    const row = (kind, key, event, waits) => {
      const happened = eventIn(event, winter);
      const average = event && averageDay(event, winter);
      const last = eventIn(event, winter - 1);
      let told = "\u2013";
      let more = "";
      if (happened) {
        const days = average ? daysBetween(average, happened) : void 0;
        const against = days === void 0 ? "" : days === 0 ? this.text("ice.on_time") : this.days(days > 0 ? "ice.late" : "ice.early", Math.abs(days));
        told = [this.day(happened), against].filter(Boolean).join(" \xB7 ");
      } else if (average) {
        const lastTime = last ? this.text("ice.last_time", { day: this.day(last) }) : "";
        told = [this.day(average), waits ? this.until(daysBetween(day, average)) : lastTime].filter(Boolean).join(" \xB7 ");
        more = waits && kind === "freeze" && lastTime ? `, ${lastTime}` : "";
      }
      return this.tappable(
        stationSensor(this.hass, this.config?.entity ?? "", kind === "freeze" ? "freeze_up" : "break_up"),
        "date",
        b2`<span class="date-name"
                        ><i class="key ${kind} ${happened ? "" : "coming"}"></i
                        >${this.text(`ice.${key}${happened ? "" : "_average"}`)}</span
                    ><span class="cut" title=${told + more}>${told}<span class="more">${more}</span></span>`
      );
    };
    return b2`<div class="season">${row("freeze", "froze", freeze, true)} ${row("thaw", "thawed", breakUp, frozen || !freeze)}</div>`;
  }
  // ---- The chart ----
  makeChart(data) {
    const day = today(this.hass);
    if (data.kind === "ice") {
      return this.iceChart(data, day);
    }
    const number = (value, decimals, signed) => this.number(value, decimals, signed);
    const tip = (pointed) => this.measurementTip(data, pointed);
    const snow = data.measurement === SNOW_COURSE;
    const { days_back, days_ahead } = this.config ?? {};
    const back = days_back ?? DAYS_BACK.preferred;
    const ahead = days_ahead ?? DAYS_AHEAD.preferred;
    if (this.config?.chart === "difference" && !snow) {
      const unit = differenceIn(data.unit, 0).unit ?? "";
      return {
        ...differenceChart(data, back, day, this.size, number),
        legend: b2`<span>${this.text("card.difference_legend", { unit })}</span>`,
        tip
      };
    }
    return {
      ...averageChart(
        data,
        // A snow course follows the season until it is given days of its own.
        snow && !days_back && typeof days_ahead !== "number" ? snowSpan(day) : [addDays(day, -back), addDays(day, ahead)],
        day,
        this.size,
        number,
        snow
      ),
      legend: b2`${this.legendKey("", "card.legend_measured")}${this.averageKey(data.years)}`,
      stops: snow ? data.points.map(([measured]) => measured) : void 0,
      tip
    };
  }
  iceChart(data, day) {
    const winter = winterOf(day);
    const ghost = lastWinter(data, winter, day);
    const point = (drawn, bearing) => ({
      day: drawn,
      value: bearing,
      color: CLASS_COLORS[bearingClass(bearing, data.limits)]
    });
    const [from, to] = winterSpan(winter);
    const average = [];
    for (let each = from; each <= to; each = addDays(each, 1)) {
      const value = averageOn(data.average, each);
      if (value !== void 0) {
        average.push([each, value]);
      }
    }
    const { freeze_up: freeze, break_up: breakUp } = data.events;
    const events = partsOf(this.hass, this.config ?? {}).season ? [
      { kind: "freeze-average", day: freeze && averageDay(freeze, winter) },
      { kind: "thaw-average", day: breakUp && averageDay(breakUp, winter) },
      { kind: "freeze", day: eventIn(freeze, winter) },
      { kind: "thaw", day: eventIn(breakUp, winter) }
    ] : [];
    const shown = winterBearings(data, winter).filter(([measured]) => measured <= day).map(([measured, bearing]) => point(measured, bearing));
    return {
      ...winterChart(
        {
          winter,
          today: day,
          average,
          measured: shown,
          ghost: [...ghost].map(([drawn, m2]) => point(drawn, m2.bearing ?? 0)),
          limits: data.measures_ice ? data.limits : void 0,
          events
        },
        this.size,
        (value, decimals) => this.number(value, decimals)
      ),
      legend: data.measures_ice ? b2`${ghost.size ? this.legendKey("ghost", "card.last_winter") : this.legendKey("", "ice.legend_bearing")}${average.length ? this.averageKey(data.years) : A}` : b2``,
      stops: ghost.size ? [...ghost.keys()] : shown.map((m2) => m2.day),
      tip: (pointed) => this.iceTip(data, pointed, ghost.get(pointed)?.day)
    };
  }
  legendKey(kind, key) {
    return b2`<span><i class="key ${kind}"></i>${this.text(key)}</span>`;
  }
  /** The average's years shortened to two digits each: "1996–2025" is 96–25. */
  averageKey(years) {
    return b2`<span
            ><i class="key average"></i>${years ? this.text("card.legend_average", { years: years.replace(/\d{2}(\d{2})/g, "$1") }) : this.text("card.legend_average_plain")}</span
        >`;
  }
  chartPart() {
    const { chart, hover } = this;
    const pointed = chart && hover && hover >= chart.frame.from && hover <= addDays(chart.frame.from, chart.frame.days);
    return b2`<div class="chart">
            <div
                class="plot look-plot"
                tabindex="0"
                role="img"
                aria-label=${this.text("tooltip.chart")}
                @pointerdown=${this.pointAt}
                @pointermove=${this.pointAt}
                @pointerleave=${(event) => {
      if (event.pointerType !== "touch") {
        this.hover = void 0;
      }
    }}
                @keydown=${this.moveAlong}
                @blur=${() => this.hover = void 0}
            >
                ${chart?.plot ?? A}
                ${chart && pointed ? b2`<svg width=${this.size.width} height=${this.size.height} aria-hidden="true">
                              ${w`<line class="hover" x1=${xOf(chart.frame, hover)} x2=${xOf(chart.frame, hover)} y1="0" y2=${this.size.height}></line>`}
                          </svg>` : A}
                ${chart ? b2`<div class="look-plate look-legend">${chart.legend}</div>` : A}
            </div>
            <div class="axis">
                ${chart ? axis(chart.frame, today(this.hass), { day: (day) => this.day(day), today: this.text("card.today") }) : A}
            </div>
            ${chart && pointed ? this.tip(chart, hover) : A}
        </div>`;
  }
  tip(chart, day) {
    const x2 = xOf(chart.frame, day);
    const place = x2 < this.size.width / 2 ? `left: ${(x2 + 12).toFixed(0)}px` : `right: ${(this.size.width - x2 + 12).toFixed(0)}px`;
    return b2`<div class="look-tip" style="${place}; top: 4px" aria-hidden="true">
            <b>${this.fullDay(day)}</b>
            ${chart.tip(day).map((line) => b2`<div>${line}</div>`)}
        </div>`;
  }
  /** The day's values. */
  measurementTip(data, day) {
    const lines = [];
    const point = data.points.find(([measured]) => measured === day);
    const average = averageAt(data, day);
    if (point) {
      lines.push(b2`<i class="key"></i>${this.text("tooltip.measured", { value: this.withUnit(data, point[1]) })}`);
    }
    if (average !== void 0) {
      lines.push(b2`<i class="key average"></i>${this.text("tooltip.average", { value: this.withUnit(data, average) })}`);
    }
    if (point && average !== void 0) {
      const { value, decimals, unit } = this.amount(data, point[1] - average);
      lines.push(b2`${this.text("tooltip.difference", { value: `${this.number(value, decimals, true)} ${unit}`.trim() })}`);
    }
    return lines;
  }
  /** The day's ice. `last` is the day last winter's measurement was made on, when that is what is drawn. */
  iceTip(data, day, last) {
    const lines = [];
    const measurement = data.measurements.find((m2) => m2.day === (last ?? day));
    if (last) {
      lines.push(b2`<i class="key ghost"></i>${this.text("tooltip.last_winter", { day: this.fullDay(last) })}`);
    }
    if (measurement && measurement.bearing !== null) {
      const kind = bearingClass(measurement.bearing, data.limits);
      const old = daysBetween(measurement.day, today(this.hass)) > data.max_age;
      const text = measurement.weak ? this.text(old ? "ice.weak_old" : "ice.weak") : this.text("tooltip.bearing", { value: this.number(measurement.bearing, 0) });
      lines.push(b2`<i class="dot" style="background: ${CLASS_COLORS[kind]}"></i>${text}`);
      lines.push(b2`${this.text(`ice.${old ? "class_old" : "class"}.${kind}`)}`);
    }
    const average = averageOn(data.average, day);
    if (average !== void 0 && average >= 0.5) {
      lines.push(b2`<i class="key average"></i>${this.text("tooltip.average", { value: `${this.number(average, 0)} cm` })}`);
    }
    if (data.events.freeze_up?.day === day) {
      lines.push(b2`<i class="key freeze"></i>${this.text("ice.froze")}`);
    }
    if (data.events.break_up?.day === day) {
      lines.push(b2`<i class="key thaw"></i>${this.text("ice.thawed")}`);
    }
    return lines;
  }
  // ---- The line ----
  line(reading) {
    const label = [reading.title, reading.main, reading.rest?.long, ...reading.sub].filter(Boolean).join(", ");
    return b2`<div
            class="look-line look-line-inset look-fit-${this.lineFit.rest}"
            role="button"
            tabindex="0"
            aria-haspopup="dialog"
            aria-label=${label}
            title=${label}
            @click=${this.openWhole}
            @keydown=${(event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        this.openWhole();
      }
    }}
        >
            ${this.disc(reading)}
            <span class="look-line-main">${reading.main}</span>
            ${lineRest(reading.rest ? [reading.rest] : [], this.lineFit)}
        </div>`;
  }
  stopFollowing() {
    this.dialogResizes?.disconnect();
    window.removeEventListener("resize", this.place);
    window.removeEventListener("scroll", this.place, true);
  }
  // ---- Texts and numbers ----
  ago(days) {
    return days === 0 ? this.text("card.today") : this.days("ice.days_ago", days);
  }
  days(key, days) {
    return this.text(days === 1 ? `${key}_one` : key, { days: String(days) });
  }
  until(days) {
    return days > 0 ? this.days("ice.in_days", days) : this.ago(-days);
  }
  number(value, decimals, signed = false) {
    return formatNumber(this.hass, value, decimals, signed);
  }
  day(day) {
    return formatDay(this.hass, day);
  }
  fullDay(day) {
    return formatFullDay(this.hass, day);
  }
  text(key, replacements) {
    return translate(languageOf(this.hass), key, replacements);
  }
};
SykeHydrologyCard.styles = styles;
__decorateClass([
  n4({ attribute: false })
], SykeHydrologyCard.prototype, "hass", 2);
__decorateClass([
  n4({ attribute: false })
], SykeHydrologyCard.prototype, "layout", 2);
__decorateClass([
  r5()
], SykeHydrologyCard.prototype, "config", 2);
__decorateClass([
  r5()
], SykeHydrologyCard.prototype, "data", 2);
__decorateClass([
  r5()
], SykeHydrologyCard.prototype, "error", 2);
__decorateClass([
  r5()
], SykeHydrologyCard.prototype, "hover", 2);
__decorateClass([
  r5()
], SykeHydrologyCard.prototype, "size", 2);
__decorateClass([
  r5()
], SykeHydrologyCard.prototype, "lineFit", 2);
__decorateClass([
  r5()
], SykeHydrologyCard.prototype, "failures", 2);
function nearest(days, day) {
  const near = days.filter((each) => Math.abs(daysBetween(each, day)) <= 5);
  near.sort((a3, b3) => Math.abs(daysBetween(a3, day)) - Math.abs(daysBetween(b3, day)));
  return near[0] ?? day;
}
function stepDay(pointed, direction, frame, stops) {
  const last = addDays(frame.from, frame.days);
  if (stops) {
    const inFrame = stops.filter((day) => day >= frame.from && day <= last).sort();
    if (!inFrame.length) {
      return pointed;
    }
    if (pointed === void 0) {
      return direction > 0 ? inFrame[0] : inFrame.at(-1);
    }
    const next2 = direction > 0 ? inFrame.find((day) => day > pointed) : inFrame.filter((day) => day < pointed).at(-1);
    return next2 ?? pointed;
  }
  if (pointed === void 0) {
    return direction > 0 ? frame.from : last;
  }
  const next = addDays(pointed, direction);
  return next < frame.from || next > last ? pointed : next;
}
if (!customElements.get("syke-hydrology-card")) {
  console.info(
    `%c  SYKE-HYDROLOGY-CARD 
%c  ${CARD_VERSION}    `,
    "color: orange; font-weight: bold; background: black",
    "color: white; font-weight: bold; background: dimgray"
  );
  const registry = window;
  registry.customCards = registry.customCards ?? [];
  registry.customCards.push({
    type: "syke-hydrology-card",
    name: translate(browserLanguage(), "common.name"),
    description: translate(browserLanguage(), "common.description"),
    documentationURL: "https://github.com/jesmak/syke_hydrology#hydrology-card",
    preview: true
  });
  customElements.define("syke-hydrology-card", SykeHydrologyCard);
}
export {
  SykeHydrologyCard,
  nearest,
  stepDay
};
