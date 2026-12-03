import { Box2 as e, Box3 as t, BufferAttribute as n, Camera as r, Color as i, DynamicDrawUsage as a, Euler as o, FrontSide as s, InstancedBufferAttribute as c, Line3 as l, MathUtils as u, Matrix4 as d, Mesh as f, MeshBasicMaterial as p, MeshDepthMaterial as m, MeshDistanceMaterial as h, MeshPhongMaterial as g, MeshPhysicalMaterial as _, NoToneMapping as v, Object3D as y, OrthographicCamera as b, PerspectiveCamera as ee, Plane as x, PlaneGeometry as S, Quaternion as C, RGBADepthPacking as te, Ray as ne, Raycaster as re, Scene as ie, Sphere as w, SphereGeometry as ae, TextureLoader as oe, Triangle as se, Vector2 as T, Vector3 as E } from "three";
// node_modules/@preact/signals-core/dist/signals-core.module.js
var ce = Symbol.for("preact-signals");
function le() {
	if (A > 1) A--;
	else {
		var e, t = !1;
		for ((function() {
			var e = pe;
			for (pe = void 0; e !== void 0;) {
				var t = e.S;
				if (t.v === e.v) for (var n = t.t; n !== void 0; n = n.x) n.i === e.i && (n.i = t.i);
				e = e.o;
			}
		})(); de !== void 0;) {
			var n = de;
			for (de = void 0, j++; n !== void 0;) {
				var r = n.u;
				if (n.u = void 0, n.f &= -3, !(8 & n.f) && ge(n)) try {
					n.c();
				} catch (n) {
					t ||= (e = n, !0);
				}
				n = r;
			}
		}
		if (j = 0, A--, t) throw e;
	}
}
function D(e) {
	if (A > 0) return e();
	fe = ++M, A++;
	try {
		return e();
	} finally {
		le();
	}
}
var ue, O = void 0;
function k(e) {
	var t = O, n = ue;
	O = void 0, ue = void 0;
	try {
		return e();
	} finally {
		O = t, ue = n;
	}
}
var de = void 0, A = 0, j = 0, M = 0, fe = 0, pe = void 0, me = 0;
function he(e) {
	if (O !== void 0) {
		var t = e.n;
		if (t === void 0 || t.t !== O) return t = {
			i: 0,
			S: e,
			p: O.s,
			n: void 0,
			t: O,
			e: void 0,
			x: void 0,
			r: t
		}, O.s !== void 0 && (O.s.n = t), O.s = t, e.n = t, 32 & O.f && e.S(t), t;
		if (t.i === -1) return t.i = 0, t.n !== void 0 && (t.n.p = t.p, t.p !== void 0 && (t.p.n = t.n), t.p = O.s, t.n = void 0, O.s.n = t, O.s = t), t;
	}
}
function N(e, t) {
	this.v = e, this.i = 0, this.n = void 0, this.t = void 0, this.l = 0, this.W = t?.watched, this.Z = t?.unwatched, this.name = t?.name;
}
N.prototype.brand = ce, N.prototype.h = function() {
	return !0;
}, N.prototype.S = function(e) {
	var t = this, n = this.t;
	n !== e && e.e === void 0 && (e.x = n, this.t = e, n === void 0 ? k(function() {
		var e;
		(e = t.W) == null || e.call(t);
	}) : n.e = e);
}, N.prototype.U = function(e) {
	var t = this;
	if (this.t !== void 0) {
		var n = e.e, r = e.x;
		n !== void 0 && (n.x = r, e.e = void 0), r !== void 0 && (r.e = n, e.x = void 0), e === this.t && (this.t = r, r === void 0 && k(function() {
			var e;
			(e = t.Z) == null || e.call(t);
		}));
	}
}, N.prototype.subscribe = function(e) {
	var t = this;
	return R(function() {
		var n = t.value;
		k(function() {
			return e(n);
		});
	}, { name: "sub" });
}, N.prototype.valueOf = function() {
	return this.value;
}, N.prototype.toString = function() {
	return this.value + "";
}, N.prototype.toJSON = function() {
	return this.value;
}, N.prototype.peek = function() {
	var e = this;
	return k(function() {
		return e.value;
	});
}, Object.defineProperty(N.prototype, "value", {
	get: function() {
		var e = he(this);
		return e !== void 0 && (e.i = this.i), this.v;
	},
	set: function(e) {
		if (e !== this.v) {
			if (j > 100) throw Error("Cycle detected");
			(function(e) {
				A !== 0 && j === 0 && e.l !== fe && (e.l = fe, pe = {
					S: e,
					v: e.v,
					i: e.i,
					o: pe
				});
			})(this), this.v = e, this.i++, me++, A++;
			try {
				for (var t = this.t; t !== void 0; t = t.x) t.t.N();
			} finally {
				le();
			}
		}
	}
});
function P(e, t) {
	return new N(e, t);
}
function ge(e) {
	for (var t = e.s; t !== void 0; t = t.n) if (t.S.i !== t.i || !t.S.h() || t.S.i !== t.i) return !0;
	return !1;
}
function _e(e) {
	for (var t = e.s; t !== void 0; t = t.n) {
		var n = t.S.n;
		if (n !== void 0 && (t.r = n), t.S.n = t, t.i = -1, t.n === void 0) {
			e.s = t;
			break;
		}
	}
}
function F(e) {
	for (var t = e.s, n = void 0; t !== void 0;) {
		var r = t.p;
		t.i === -1 ? (t.S.U(t), r !== void 0 && (r.n = t.n), t.n !== void 0 && (t.n.p = r)) : n = t, t.S.n = t.r, t.r !== void 0 && (t.r = void 0), t = r;
	}
	e.s = n;
}
function I(e, t) {
	N.call(this, void 0, t), this.x = e, this.s = void 0, this.g = me - 1, this.f = 4;
}
I.prototype = new N(), I.prototype.h = function() {
	if (this.f &= -3, 1 & this.f) return !1;
	if ((36 & this.f) == 32 || (this.f &= -5, this.g === me)) return !0;
	if (this.g = me, this.f |= 1, this.i > 0 && !ge(this)) return this.f &= -2, !0;
	var e = O;
	try {
		_e(this), O = this;
		var t = this.x();
		(16 & this.f || this.v !== t || this.i === 0) && (this.v = t, this.f &= -17, this.i++);
	} catch (e) {
		this.v = e, this.f |= 16, this.i++;
	}
	return O = e, F(this), this.f &= -2, !0;
}, I.prototype.S = function(e) {
	if (this.t === void 0) {
		this.f |= 36;
		for (var t = this.s; t !== void 0; t = t.n) t.S.S(t);
	}
	N.prototype.S.call(this, e);
}, I.prototype.U = function(e) {
	if (this.t !== void 0 && (N.prototype.U.call(this, e), this.t === void 0)) {
		this.f &= -33;
		for (var t = this.s; t !== void 0; t = t.n) t.S.U(t);
	}
}, I.prototype.N = function() {
	if (!(2 & this.f)) {
		this.f |= 6;
		for (var e = this.t; e !== void 0; e = e.x) e.t.N();
	}
}, Object.defineProperty(I.prototype, "value", { get: function() {
	if (1 & this.f) throw Error("Cycle detected");
	var e = he(this);
	if (this.h(), e !== void 0 && (e.i = this.i), 16 & this.f) throw this.v;
	return this.v;
} });
function L(e, t) {
	return new I(e, t);
}
function ve(e) {
	var t = e.j;
	if (e.j = void 0, typeof t == "function") {
		A++;
		var n = O;
		O = void 0;
		try {
			t();
		} catch (t) {
			throw e.f &= -2, e.f |= 8, ye(e), t;
		} finally {
			O = n, le();
		}
	}
}
function ye(e) {
	for (var t = e.s; t !== void 0; t = t.n) t.S.U(t);
	e.x = void 0, e.s = void 0, ve(e);
}
function be(e) {
	if (O !== this) throw Error("Out-of-order effect");
	F(this), O = e, this.f &= -2;
	try {
		8 & this.f && ye(this);
	} finally {
		le();
	}
}
function xe(e, t) {
	this.x = e, this.j = void 0, this.s = void 0, this.u = void 0, this.f = 32, this.name = t?.name, ue && ue.push(this);
}
xe.prototype.c = function() {
	var e = this.S();
	try {
		if (8 & this.f || this.x === void 0) return;
		var t = this.x();
		typeof t == "function" && (this.j = t);
	} finally {
		e();
	}
}, xe.prototype.S = function() {
	if (1 & this.f) throw Error("Cycle detected");
	this.f |= 1, this.f &= -9, ve(this), _e(this), A++;
	var e = O;
	return O = this, be.bind(this, e);
}, xe.prototype.N = function() {
	2 & this.f || (this.f |= 2, this.u = de, de = this);
}, xe.prototype.d = function() {
	this.f |= 8, 1 & this.f || ye(this);
}, xe.prototype.dispose = function() {
	this.d();
};
function R(e, t) {
	var n = new xe(e, t);
	try {
		n.c();
	} catch (e) {
		throw n.d(), e;
	}
	var r = n.d.bind(n);
	return r[Symbol.dispose] = r, r;
}
// node_modules/@pmndrs/uikit/dist/active.js
function Se(e, t, n, r, i) {
	if (!i.value && !r.value && t.value.onActiveChange == null) return;
	let a = ({ pointerId: e }) => {
		n.value = n.value.filter((t) => t != e), n.value.length > 0 || t.peek().onActiveChange?.(!1);
	};
	Hi("onPointerDown", e, ({ pointerId: e }) => {
		e != null && (n.value = [e, ...n.value], n.value.length == 1 && t.peek().onActiveChange?.(!0));
	}), Hi("onPointerUp", e, a), Hi("onPointerLeave", e, a);
}
// node_modules/@pmndrs/uikit/dist/hover.js
function Ce(e, t) {
	t.addEventListener("abort", () => Oe(e));
}
function we(e, t, n, r, i) {
	let a = t.value.cursor, o = t.value.onHoverChange;
	!i.value && !r.value && o == null && a == null ? n.value.length = 0 : (Hi("onPointerEnter", e, ({ pointerId: e }) => {
		e != null && (n.value = [e, ...n.value], n.value.length === 1 && o?.(!0), a != null && De(n, a));
	}), Hi("onPointerLeave", e, ({ pointerId: e }) => {
		n.value = n.value.filter((t) => t != e), n.value.length === 0 && o?.(!1), Oe(n);
	}));
}
var Te = [], Ee = [];
function De(e, t) {
	Te.push(e), Ee.push(t), document.body.style.cursor = t;
}
function Oe(e) {
	let t = Te.indexOf(e);
	t != -1 && (Te.splice(t, 1), Ee.splice(t, 1), document.body.style.cursor = Ee[Ee.length - 1] ?? "default");
}
// node_modules/@pmndrs/uikit/dist/panel/geometry.js
function ke() {
	let e = new S(), t = e.getAttribute("position"), r = new Float32Array(4 * t.count), i = [
		1,
		0,
		0,
		1
	];
	for (let e = 0; e < r.length; e++) r[e] = i[e % 4];
	return e.setAttribute("tangent", new n(r, 4)), e;
}
var Ae = ke();
// node_modules/@pmndrs/uikit/dist/panel/interaction/bounds.js
function je(e, t, n, r, i) {
	Z(() => {
		let i = r.value, a = n.value;
		if (i == null || a == null) return;
		e.center.set(0, 0, 0);
		let [o, s] = i;
		e.radius = Math.sqrt(o * o + s * s) * .5 * t.value, e.applyMatrix4(a);
	}, i);
}
// node_modules/@pmndrs/uikit/dist/panel/interaction/clipped-cast.js
var Me = new x(), Ne = new d();
function z(e, t, n, r, i) {
	return (a, o) => {
		let s = o.length, c = t.call(e, a, o);
		if (s === o.length) return c;
		let l = i.peek();
		if (l == null) return c;
		let u = r.peek()?.clippingRect?.peek()?.planes;
		n.peek().component.updateMatrix(), Ji(n.peek(), Ne);
		e: for (let e = o.length - 1; e >= s; e--) {
			let t = o[e];
			if (t.distance -= l.majorIndex * .01 + l.minorIndex * 1e-4 + l.elementType * 1e-5 + l.patchIndex * 1e-7, u != null) {
				for (let n = 0; n < 4; n++) if (Me.copy(u[n]).applyMatrix4(Ne), Me.distanceToPoint(t.point) < 0) {
					o.splice(e, 1);
					continue e;
				}
			}
		}
		return c;
	};
}
// node_modules/@pmndrs/uikit/dist/panel/interaction/spherecast.js
var Pe = new w(), B = new E(), Fe = new d(), V = new d();
function Ie(e, t, n, r) {
	return (n, i) => {
		if (e.peek().component.updateMatrix(), Ji(e.peek(), V), Pe.copy(t).applyMatrix4(V), !Pe.intersectsSphere(n)) return;
		r.updateMatrixWorld(!0), B.copy(n.center).applyMatrix4(Fe.copy(r.matrixWorld).invert()), B.x = u.clamp(B.x, -.5, .5), B.y = u.clamp(B.y, -.5, .5), B.z = 0;
		let a = new T(B.x, B.y);
		B.applyMatrix4(r.matrixWorld);
		let o = n.center.distanceTo(B);
		o > n.radius || i.push({
			distance: o,
			object: r,
			point: B.clone(),
			uv: a,
			normal: new E(0, 0, 1)
		});
	};
}
var Le = {
	glass: class extends _ {
		constructor() {
			super({
				roughness: .1,
				reflectivity: .5,
				iridescence: .001,
				thickness: .05,
				metalness: .3,
				ior: 2
			});
		}
	},
	metal: class extends _ {
		constructor() {
			super({
				iridescence: .001,
				metalness: .8,
				roughness: .1
			});
		}
	},
	plastic: class extends g {
		constructor() {
			super({
				specular: "#111",
				shininess: 100
			});
		}
	}
};
function Re(e) {
	return typeof e == "string" ? Le[e] : e;
}
// node_modules/@pmndrs/uikit/dist/allocation/sorted-buckets.js
function ze(e, t) {
	for (; t >= e.length;) {
		let t = 0, n = 0;
		if (e.length > 0) {
			let r = e[e.length - 1];
			t += r.offset + r.elements.length, n = Math.min(0, r.missingSpace), r.missingSpace -= n;
		}
		e.push({
			add: [],
			missingSpace: n,
			offset: t,
			elements: []
		});
	}
}
function Be(e, t, n) {
	ze(e, 0);
	let r = e[e.length - 1];
	r.missingSpace += t - n;
}
function Ve(e, t, n, r) {
	ze(e, t);
	let i = e[t];
	return i.missingSpace += 1, i.missingSpace <= 0 ? (r(n, i, i.elements.length), i.elements.push(n), !1) : (i.add.push(n), !0);
}
function He(e, t, n, r, i, a, o, s) {
	if (t >= e.length) throw Error(`no bucket at index ${t}`);
	let c = e[t];
	--c.missingSpace;
	let l = c.add.indexOf(n);
	if (l != -1) return c.add.splice(l, 1), !1;
	if (r == null || r >= c.elements.length) throw Error(`no element at index ${r}`);
	if (c.add.length > 0) {
		let e = c.add.shift();
		return c.elements[r] = e, i(e, c, r), !1;
	}
	let u = c.offset, d = c.elements.length - 1;
	if (d != r) {
		let e = u + d;
		s(u + r, e, e + 1);
		let t = c.elements[d];
		c.elements[r] = t, o(t, r);
	}
	if (a(u + d), --c.elements.length, t < e.length - 1) return !0;
	let f = c;
	for (; f.elements.length === 0 && f.add.length == 0 && t > 0;) {
		let n = e[t - 1];
		n.missingSpace += f.missingSpace, f = e[--t];
	}
	return e.length = t + 1, !1;
}
function H(e, t, n) {
	let r = e.length, i = -1;
	for (let t = 0; t < r; t++) {
		let a = e[t];
		a.elements.length + a.add.length > 0 && (i = t);
		let o = t === r - 1;
		if (!o && a.missingSpace === 0) continue;
		let s = a.missingSpace < 0;
		for (let r = t - 1; r >= 0; r--) {
			let i = e[r];
			if (i.missingSpace === 0) continue;
			let c = i.missingSpace < 0;
			if (c && (o || s)) {
				Ue(e, n, r, t, Math.abs(i.missingSpace));
				continue;
			}
			if (!s && !c) continue;
			let l = Math.min(Math.abs(i.missingSpace), Math.abs(a.missingSpace));
			s ? We(e, n, r, t, l) : Ue(e, n, r, t, l);
		}
	}
	let a = e[i];
	for (let t = i + 1; t < r; t++) a.missingSpace += e[t].missingSpace;
	r = e.length = i + 1;
	for (let n = 0; n < r; n++) {
		let r = e[n], { elements: i, add: a } = r, o = a.length;
		for (let e = 0; e < o; e++) {
			let n = a[e];
			t(n, r, i.length), i.push(n);
		}
		a.length = 0;
	}
}
function Ue(e, t, n, r, i) {
	let a = e[r], o = e[n + 1].offset;
	t(o - i, o, a.offset + a.elements.length);
	let s = e[n];
	s.missingSpace += i, a.missingSpace -= i;
	for (let t = n + 1; t <= r; t++) e[t].offset -= i;
}
function We(e, t, n, r, i) {
	let a = e[r], o = e[n + 1].offset;
	t(o + i, o, a.offset + a.elements.length);
	let s = e[n];
	s.missingSpace -= i, a.missingSpace += i;
	for (let t = n + 1; t <= r; t++) e[t].offset += i;
}
// node_modules/@pmndrs/uikit/dist/panel/material/shader.js
function U(e, t) {
	Ge(e, t), e.fragmentShader = e.fragmentShader.replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
    ${Je(t, void 0)}
    `);
}
function Ge(e, t) {
	e.vertexShader = e.vertexShader.replace("#include <common>", ` #include <common>
      out vec4 borderRadius;
      ${t ? "" : "uniform highp mat4 data;"}`), e.vertexShader = e.vertexShader.replace("#include <uv_vertex>", " #include <uv_vertex>\n      highp int packedBorderRadius = int(data[2].x);\n      borderRadius = vec4(\n        float(packedBorderRadius / 125000 % 50),\n        float(packedBorderRadius / 2500 % 50),\n        float(packedBorderRadius / 50 % 50),\n        float(packedBorderRadius % 50)\n      ) * 0.01;"), t && (e.vertexShader = e.vertexShader.replace("#include <common>", " #include <common>\n        attribute highp mat4 aData;\n        attribute mat4 aClipping;\n        out mat4 data;\n        out mat4 clipping;\n        out vec3 localPosition;"), e.vertexShader = e.vertexShader.replace("#include <uv_vertex>", " #include <uv_vertex>\n        data = aData;\n        clipping = aClipping;\n        localPosition = (instanceMatrix * vec4(position, 1.0)).xyz;")), e.fragmentShader = Ke(t) + e.fragmentShader, e.fragmentShader = e.fragmentShader.replace("#include <clipping_planes_fragment>", qe(t));
}
function Ke(e) {
	return `${e ? "in" : "uniform"} highp mat4 data;
    in vec4 borderRadius;
    ${e ? "\n    in vec3 localPosition;\n    in mat4 clipping;" : ""}

    float min4(vec4 v) {
        vec2 tmp = min(v.xy, v.zw);
        return min(tmp.x, tmp.y);
    }
    
    float max4(vec4 v) {
        vec2 tmp = max(v.xy, v.zw);
        return max(tmp.x, tmp.y);
    }
    
    vec2 radiusDistance(float radius, vec2 outside, vec2 border, vec2 borderSize) {
        vec2 outerRadius = vec2(radius);
        vec2 innerRadius = outerRadius - borderSize;
        
        vec2 radiusWeightUnnorm = abs(innerRadius - border);
        float sum = radiusWeightUnnorm.x + radiusWeightUnnorm.y;
        vec2 radiusWeight = sum > 0.0 ? radiusWeightUnnorm / sum : vec2(0.5);
        
        return vec2(
            radius - distance(outside, outerRadius),
            dot(radiusWeight, innerRadius) - distance(border, innerRadius)
        );
    }
    
    vec2 calculateCornerIntersection(float cornerRadius, vec2 borderSizes, float aspectRatio) {
        float tmp1 = cornerRadius - borderSizes.y;
        vec2 xIntersection = vec2(tmp1, tmp1 / aspectRatio);
        
        float tmp2 = cornerRadius - borderSizes.x;
        vec2 yIntersection = vec2(tmp2 * aspectRatio, tmp2);
        
        return min(xIntersection, yIntersection);
    }
    `;
}
function qe(e) {
	return ` ${e ? "\n        vec4 plane;\n        float distanceToPlane, planeDistanceGradient;\n        float clipOpacity = 1.0;\n\n        for(int i = 0; i < 4; i++) {\n          plane = clipping[i];\n          distanceToPlane = dot(localPosition, plane.xyz) + plane.w;\n          planeDistanceGradient = max(fwidth(distanceToPlane) * 0.5, 0.00001);\n          clipOpacity *= smoothstep(-planeDistanceGradient, planeDistanceGradient, distanceToPlane);\n    \n          if (clipOpacity < 0.01) discard;\n        }" : ""}
        
        vec4 absoluteBorderSize = data[0];
        vec3 backgroundColor = data[1].xyz;
        float backgroundOpacity = data[1].w;
        vec3 borderColor = data[2].yzw;
        float borderOpacity = data[3].x;
        float borderBend = data[3].y;
        vec2 dimensions = data[3].zw;
        
        float aspectRatio = dimensions.x / dimensions.y;
        vec4 borderSize = absoluteBorderSize / dimensions.yyyy;
        
        vec2 uvFlipped = vec2(vUv.x, 1.0 - vUv.y);
        vec4 v_outsideDistance = vec4(
            uvFlipped.y,
            (1.0 - uvFlipped.x) * aspectRatio,
            1.0 - uvFlipped.y,
            uvFlipped.x * aspectRatio
        );
        vec4 v_borderDistance = v_outsideDistance - borderSize;
  
        vec2 distance = vec2(min4(v_outsideDistance), min4(v_borderDistance));
        
        vec4 negateBorderDistance = vec4(1.0) - v_borderDistance;
        float maxWeight = max4(negateBorderDistance);
        vec4 borderWeight = step(maxWeight, negateBorderDistance);
  
        vec4 insideBorder = vec4(0.0);
        
        vec2 cornerPos;
        float cornerRadius;
        vec2 cornerBorderSizes;
        
        if (all(lessThan(v_outsideDistance.wx, borderRadius.xx))) {
            cornerPos = v_outsideDistance.wx;
            cornerRadius = borderRadius.x;
            cornerBorderSizes = borderSize.wx;
            distance = radiusDistance(cornerRadius, cornerPos, v_borderDistance.wx, cornerBorderSizes);
            
            vec2 lineIntersection = calculateCornerIntersection(cornerRadius, cornerBorderSizes, aspectRatio);
            insideBorder.wx = max(vec2(0.0), lineIntersection - v_borderDistance.wx);
        }
        else if (all(lessThan(v_outsideDistance.yx, borderRadius.yy))) {
            cornerPos = v_outsideDistance.yx;
            cornerRadius = borderRadius.y;
            cornerBorderSizes = borderSize.yx;
            distance = radiusDistance(cornerRadius, cornerPos, v_borderDistance.yx, cornerBorderSizes);
            
            vec2 lineIntersection = calculateCornerIntersection(cornerRadius, cornerBorderSizes, aspectRatio);
            insideBorder.yx = max(vec2(0.0), lineIntersection - v_borderDistance.yx);
        }
        else if (all(lessThan(v_outsideDistance.yz, borderRadius.zz))) {
            cornerPos = v_outsideDistance.yz;
            cornerRadius = borderRadius.z;
            cornerBorderSizes = borderSize.yz;
            distance = radiusDistance(cornerRadius, cornerPos, v_borderDistance.yz, cornerBorderSizes);
            
            vec2 lineIntersection = calculateCornerIntersection(cornerRadius, cornerBorderSizes, aspectRatio);
            insideBorder.yz = max(vec2(0.0), lineIntersection - v_borderDistance.yz);
        }
        else if (all(lessThan(v_outsideDistance.zw, borderRadius.ww))) {
            cornerPos = v_outsideDistance.zw;
            cornerRadius = borderRadius.w;
            cornerBorderSizes = borderSize.zw;
            distance = radiusDistance(cornerRadius, cornerPos, v_borderDistance.zw, cornerBorderSizes);
            
            vec2 lineIntersection = calculateCornerIntersection(cornerRadius, cornerBorderSizes, aspectRatio);
            insideBorder.zw = max(vec2(0.0), lineIntersection - v_borderDistance.zw);
        }
  
        float insideBorderSum = dot(insideBorder, vec4(1.0));
        if (insideBorderSum > 0.0) {
          borderWeight = insideBorder / insideBorderSum;
        }
  
        #include <clipping_planes_fragment>`;
}
function Je(e, t) {
	return `vec2 distanceGradient = fwidth(distance);
  float outer = smoothstep(-distanceGradient.x, distanceGradient.x, distance.x);
  float inner = smoothstep(-distanceGradient.y, distanceGradient.y, distance.y);

  float transition = 1.0 - step(0.1, outer - inner) * (1.0 - inner);

  float fullBackgroundOpacity = ${t == null ? "" : `${t} * `}backgroundOpacity;
  float fullBorderOpacity = min(1.0, borderOpacity + fullBackgroundOpacity);

  float outOpacity = ${e ? "clipOpacity * " : ""}outer * mix(fullBorderOpacity, fullBackgroundOpacity, transition);

  if (outOpacity < 0.01) {
    discard;
  }`;
}
function Ye(e, t) {
	Ge(e, t), e.fragmentShader = e.fragmentShader.replace("#include <color_fragment>", ` #include <color_fragment>
      ${Je(t, "diffuseColor.a")}
      
      vec3 mainColor = diffuseColor.rgb * backgroundColor;
      float borderMix = borderOpacity / max(fullBorderOpacity, 0.001);
      diffuseColor.rgb = mix(mix(mainColor, borderColor, borderMix), mainColor, transition);
      diffuseColor.a = outOpacity;
      `), e.fragmentShader = e.fragmentShader.replace("#include <normal_fragment_maps>", " #include <normal_fragment_maps>\n      \n      vec3 bitangent = normalize(vBitangent);\n      vec3 tangent = normalize(vTangent);\n      \n      mat4 directions = mat4(\n        vec4(bitangent, 1.0), \n        vec4(tangent, 1.0), \n        vec4(-bitangent, 1.0), \n        vec4(-tangent, 1.0)\n      );\n      \n      float currentBorderSize = distance.x - distance.y;\n      float outsideNormalWeight = currentBorderSize < 1e-5 ? 0.0 : \n        max(0.0, -distance.y / currentBorderSize) * -borderBend;\n      \n      vec3 outsideNormal = (borderWeight * transpose(directions)).xyz;\n      normal = normalize(mix(normal, outsideNormal, outsideNormalWeight));\n    ");
}
// node_modules/@pmndrs/uikit/dist/panel/material/create.js
function Xe(e, t) {
	let n = new e();
	n.defines ??= {}, n.side = s, n.clipShadows = !0, n.transparent = !0, n.toneMapped = !1, n.shadowSide = s, n.defines.USE_UV = "", n.defines.USE_TANGENT = "";
	let r = n.onBeforeCompile;
	return n.onBeforeCompile = (e, i) => {
		r.call(n, e, i), t.type === "normal" && (e.uniforms.data = { value: t.data }), Ye(e, t.type === "instanced");
	}, n;
}
// node_modules/@pmndrs/uikit/dist/panel/material/depth.js
var Ze = class extends h {
	info;
	constructor(e) {
		super(), this.info = e, this.defines ??= {}, this.defines.USE_UV = "", this.clipShadows = !0;
	}
	onBeforeCompile(e, t) {
		super.onBeforeCompile(e, t), this.info.type === "normal" && (e.uniforms.data = { value: this.info.data }), U(e, this.info.type === "instanced");
	}
}, Qe = new class extends m {
	info;
	constructor(e) {
		super({ depthPacking: te }), this.info = e, this.defines ??= {}, this.defines.USE_UV = "", this.clipShadows = !0;
	}
	onBeforeCompile(e, t) {
		super.onBeforeCompile(e, t), this.info.type === "normal" && (e.uniforms.data = { value: this.info.data }), U(e, this.info.type === "instanced");
	}
}({ type: "instanced" }), $e = new Ze({ type: "instanced" }), et = class e extends f {
	root;
	instanceMatrix;
	count = 0;
	isInstancedMesh = !0;
	instanceColor = null;
	morphTexture = null;
	boundingBox = new t();
	boundingSphere = new w();
	customUpdateMatrixWorld = () => Ji(this.root, this.matrixWorld);
	constructor(e, t, n, r) {
		let i = ke();
		super(i), this.root = e, this.instanceMatrix = t, this.pointerEvents = "none", i.attributes.aData = n, i.attributes.aClipping = r, this.customDepthMaterial = Qe, this.customDistanceMaterial = $e, this.frustumCulled = !1, e.onUpdateMatrixWorldSet.add(this.customUpdateMatrixWorld);
	}
	dispose() {
		this.root.onUpdateMatrixWorldSet.delete(this.customUpdateMatrixWorld), this.dispatchEvent({ type: "dispose" }), this.geometry.dispose();
	}
	clone() {
		let t = new e(this.root, this.instanceMatrix, this.geometry.attributes.aData, this.geometry.attributes.aClipping);
		return t.count = this.count, t.material = this.material, t;
	}
	copy() {
		throw Error("InstancedPanelMesh.copy() is not supported. Use clone() instead.");
	}
	computeBoundingBox() {}
	computeBoundingSphere() {}
	updateMorphTargets() {}
	raycast() {}
	spherecast() {}
}, tt = String.raw`[+-]?(?:(?:\d+\.?\d*)|(?:\.\d+))(?:[eE][+-]?\d+)?`, nt = RegExp(`^${tt}$`), rt = RegExp(`^${tt}%$`), it = RegExp(`^${tt}px$`), at = RegExp(`^${tt}(vh|dvh|svh|lvh|vw|dvw|svw|lvw)$`);
function ot(e) {
	return typeof e == "string" && nt.test(e);
}
function st(e) {
	return typeof e == "string" && rt.test(e);
}
function ct(e) {
	return typeof e == "string" && it.test(e);
}
function lt(e) {
	return typeof e == "string" && at.test(e);
}
function ut(e) {
	return lt(e) && e.endsWith("vh");
}
function dt(e) {
	return lt(e) && e.endsWith("vw");
}
function ft(e, t, n, r) {
	if (typeof e == "number") return e;
	if (st(e)) {
		let n = Number.parseFloat(e);
		return t == null ? n : t() * n / 100;
	}
	if (ut(e)) {
		let t = Number.parseFloat(e);
		return r == null ? t : r * t / 100;
	}
	if (dt(e)) {
		let t = Number.parseFloat(e);
		return n == null ? t : n * t / 100;
	}
	if (ot(e)) return Number(e);
	if (ct(e)) return Number(e.slice(0, -2));
	throw Error(`Invalid number: ${e}`);
}
function W(e) {
	return typeof e == "number" ? e : Number(e);
}
function pt(e) {
	return ct(e) ? Number(e.slice(0, -2)) : W(e);
}
function mt(e, t, n) {
	if (e == null || typeof e == "number" || st(e)) return e;
	if (ot(e)) return Number(e);
	if (ct(e)) return Number(e.slice(0, -2));
	if (dt(e)) return t * Number.parseFloat(e) / 100;
	if (ut(e)) return n * Number.parseFloat(e) / 100;
	throw Error(`Invalid Yoga point: ${e}`);
}
// node_modules/@pmndrs/uikit/dist/panel/instance/group.js
var ht = Symbol("nextFrame"), gt = class {
	object;
	root;
	orderInfo;
	panelGroupProperties;
	mesh;
	instanceMatrix;
	instanceData;
	instanceClipping;
	instanceMaterial;
	buckets = [];
	elementCount = 0;
	bufferElementSize = 0;
	instanceDataOnUpdate;
	nextUpdateTime;
	nextUpdateTimeoutRef;
	activateElement = (e, t, n) => {
		let r = t.offset + n;
		this.instanceData.set(e.materialConfig.defaultData, 16 * r), this.instanceData.addUpdateRange(16 * r, 16), this.instanceData.needsUpdate = !0, e.activate(t, n);
	};
	setElementIndex = (e, t) => {
		e.setIndexInBucket(t);
	};
	bufferCopyWithin = (e, t, n) => {
		G(this.instanceMatrix, e, t, n), G(this.instanceData, e, t, n), G(this.instanceClipping, e, t, n);
	};
	clearBufferAt = (e) => {
		let t = e * 16;
		this.instanceMatrix.array.fill(0, t, t + 16), this.instanceMatrix.addUpdateRange(t, 16), this.instanceMatrix.needsUpdate = !0;
	};
	constructor(e, t, n, r) {
		this.object = e, this.root = t, this.orderInfo = n, this.panelGroupProperties = r;
		let i = Re(r.panelMaterialClass);
		this.instanceMaterial = Xe(i, { type: "instanced" }), this.instanceMaterial.depthTest = r.depthTest, this.instanceMaterial.depthWrite = r.depthWrite;
	}
	updateCount() {
		let e = this.buckets[this.buckets.length - 1], t = e.offset + e.elements.length;
		this.mesh != null && (this.mesh.count = t, this.mesh.visible = t > 0, this.root.requestRender?.());
	}
	requestUpdate(e) {
		if (this.nextUpdateTime == ht) return;
		let t = performance.now() + e;
		this.nextUpdateTime != null && this.nextUpdateTime < t || (this.nextUpdateTime = t, clearTimeout(this.nextUpdateTimeoutRef), this.nextUpdateTimeoutRef = setTimeout(this.requestUpdateNextFrame.bind(this), e));
	}
	requestUpdateNextFrame() {
		this.nextUpdateTime = ht, clearTimeout(this.nextUpdateTimeoutRef), this.nextUpdateTimeoutRef = void 0, this.root.requestFrame?.();
	}
	insert(e, t) {
		this.elementCount += 1, Ve(this.buckets, e, t, this.activateElement) ? this.requestUpdateNextFrame() : this.updateCount();
	}
	delete(e, t, n) {
		--this.elementCount, He(this.buckets, e, n, t, this.activateElement, this.clearBufferAt, this.setElementIndex, this.bufferCopyWithin) ? (this.root.requestRender?.(), this.requestUpdate(1e3)) : this.updateCount();
	}
	onFrame() {
		this.nextUpdateTime == ht && (this.nextUpdateTime = void 0, this.update());
	}
	update() {
		this.elementCount === 0 ? this.mesh != null && (this.mesh.visible = !1) : (this.elementCount > this.bufferElementSize ? (this.resize(), H(this.buckets, this.activateElement, this.bufferCopyWithin)) : this.elementCount <= this.bufferElementSize / 3 ? (H(this.buckets, this.activateElement, this.bufferCopyWithin), this.resize()) : H(this.buckets, this.activateElement, this.bufferCopyWithin), this.mesh.count = this.elementCount, this.mesh.visible = !0);
	}
	resize() {
		let e = this.bufferElementSize;
		this.bufferElementSize = Math.ceil(this.elementCount * 1.5), this.mesh != null && (this.mesh.dispose(), this.object.remove(this.mesh)), Be(this.buckets, e, this.bufferElementSize);
		let t = new Float32Array(this.bufferElementSize * 16);
		this.instanceMatrix != null && t.set(this.instanceMatrix.array.subarray(0, t.length)), this.instanceMatrix = new c(t, 16, !1), this.instanceMatrix.setUsage(a);
		let n = new Float32Array(this.bufferElementSize * 16);
		this.instanceData != null && n.set(this.instanceData.array.subarray(0, n.length)), this.instanceData = new c(n, 16, !1), this.instanceDataOnUpdate = (e, t) => {
			this.instanceData.addUpdateRange(e, t), this.instanceData.needsUpdate = !0;
		}, this.instanceData.setUsage(a);
		let r = new Float32Array(this.bufferElementSize * 16);
		this.instanceClipping != null && r.set(this.instanceClipping.array.subarray(0, r.length)), this.instanceClipping = new c(r, 16, !1), this.instanceClipping.setUsage(a), this.mesh = new et(this.root, this.instanceMatrix, this.instanceData, this.instanceClipping), this.mesh.renderOrder = W(this.panelGroupProperties.renderOrder), na(this.mesh, { peek: () => this.root }, { value: this.orderInfo }), this.mesh.material = this.instanceMaterial, this.mesh.receiveShadow = this.panelGroupProperties.receiveShadow, this.mesh.castShadow = this.panelGroupProperties.castShadow, this.object.addUnsafe(this.mesh);
	}
	destroy() {
		clearTimeout(this.nextUpdateTimeoutRef), this.mesh != null && (this.object.remove(this.mesh), this.mesh?.dispose(), this.instanceMaterial.dispose());
	}
};
function G(e, t, n, r) {
	let i = e.itemSize, a = n * i, o = r * i, s = t * i;
	e.array.copyWithin(s, a, o);
	let c = o - a;
	e.addUpdateRange(a, c), e.addUpdateRange(s, c), e.needsUpdate = !0;
}
// node_modules/@pmndrs/uikit/dist/panel/instance/group-manager.js
var _t = class {
	root;
	object;
	map = /* @__PURE__ */ new Map();
	constructor(e, t) {
		this.root = e, this.object = t;
	}
	init(e) {
		let t = () => this.traverse((e) => e.onFrame());
		this.root.onFrameSet.add(t), e.addEventListener("abort", () => {
			this.root.onFrameSet.delete(t), this.traverse((e) => e.destroy());
		});
	}
	traverse(e) {
		for (let t of this.map.values()) for (let n of t.values()) e(n);
	}
	getGroup({ majorIndex: e, minorIndex: t }, n) {
		let r = Re(n.panelMaterialClass), i = this.map.get(r);
		i ?? this.map.set(r, i = /* @__PURE__ */ new Map());
		let a = [
			e,
			t,
			n.renderOrder,
			n.depthTest,
			n.depthWrite,
			n.receiveShadow,
			n.castShadow
		].join(","), o = i.get(a);
		return o ?? i.set(a, o = new gt(this.object, this.root, {
			elementType: Qi.Panel,
			minorIndex: t,
			majorIndex: e,
			patchIndex: 0
		}, n)), o;
	}
}, vt = new d();
function yt(e, t, n, r) {
	return L(() => {
		let i = n.value, a = t.value;
		if (i == null || a == null) return;
		let [o, s] = i, c = W(e.value.pixelSize), l = new d();
		if (l.makeScale(o * c, s * c, 1), r != null) {
			let [e, t] = r.value;
			l.premultiply(vt.makeTranslation(e * c, t * c, 0));
		}
		return l.premultiply(a);
	});
}
// node_modules/yoga-layout/dist/binaries/yoga-wasm-base64-esm.js
var bt = (() => {
	var e = import.meta.url;
	return (function(t) {
		t ||= {};
		var n;
		n ||= t === void 0 ? {} : t;
		var r, i;
		n.ready = new Promise(function(e, t) {
			r = e, i = t;
		});
		var a = Object.assign({}, n), o = "";
		typeof document < "u" && document.currentScript && (o = document.currentScript.src), e && (o = e), o = o.indexOf("blob:") === 0 ? "" : o.substr(0, o.replace(/[?#].*/, "").lastIndexOf("/") + 1);
		var s = n.print || console.log.bind(console), c = n.printErr || console.warn.bind(console);
		Object.assign(n, a), a = null;
		var l;
		n.wasmBinary && (l = n.wasmBinary), n.noExitRuntime, typeof WebAssembly != "object" && oe("no native wasm support detected");
		var u, d = !1;
		function f(e, t, n) {
			n = t + n;
			for (var r = ""; !(t >= n);) {
				var i = e[t++];
				if (!i) break;
				if (i & 128) {
					var a = e[t++] & 63;
					if ((i & 224) == 192) r += String.fromCharCode((i & 31) << 6 | a);
					else {
						var o = e[t++] & 63;
						i = (i & 240) == 224 ? (i & 15) << 12 | a << 6 | o : (i & 7) << 18 | a << 12 | o << 6 | e[t++] & 63, 65536 > i ? r += String.fromCharCode(i) : (i -= 65536, r += String.fromCharCode(55296 | i >> 10, 56320 | i & 1023));
					}
				} else r += String.fromCharCode(i);
			}
			return r;
		}
		var p, m, h, g, _, v, y, b, ee;
		function x() {
			var e = u.buffer;
			p = e, n.HEAP8 = m = new Int8Array(e), n.HEAP16 = g = new Int16Array(e), n.HEAP32 = v = new Int32Array(e), n.HEAPU8 = h = new Uint8Array(e), n.HEAPU16 = _ = new Uint16Array(e), n.HEAPU32 = y = new Uint32Array(e), n.HEAPF32 = b = new Float32Array(e), n.HEAPF64 = ee = new Float64Array(e);
		}
		var S, C = [], te = [], ne = [];
		function re() {
			var e = n.preRun.shift();
			C.unshift(e);
		}
		var ie = 0, w = null, ae = null;
		function oe(e) {
			throw n.onAbort && n.onAbort(e), e = "Aborted(" + e + ")", c(e), d = !0, e = new WebAssembly.RuntimeError(e + ". Build with -sASSERTIONS for more info."), i(e), e;
		}
		function se(e) {
			return e.startsWith("data:application/octet-stream;base64,");
		}
		var T = "data:application/octet-stream;base64,AGFzbQEAAAABugM3YAF/AGACf38AYAF/AX9gA39/fwBgAn98AGACf38Bf2ADf39/AX9gBH9/f30BfWADf398AGAAAGAEf39/fwBgAX8BfGACf38BfGAFf39/f38Bf2AAAX9gA39/fwF9YAZ/f31/fX8AYAV/f39/fwBgAn9/AX1gBX9/f319AX1gAX8BfWADf35/AX5gB39/f39/f38AYAZ/f39/f38AYAR/f39/AX9gBn9/f319fQF9YAR/f31/AGADf399AX1gBn98f39/fwF/YAR/fHx/AGACf30AYAh/f39/f39/fwBgDX9/f39/f39/f39/f38AYAp/f39/f39/f39/AGAFf39/f38BfGAEfHx/fwF9YA1/fX1/f399fX9/f39/AX9gB39/f319f38AYAJ+fwF/YAN/fX0BfWABfAF8YAN/fHwAYAR/f319AGAHf39/fX19fQF9YA1/fX99f31/fX19fX1/AX9gC39/f39/f399fX19AX9gCH9/f39/f319AGAEf39+fgBgB39/f39/f38Bf2ACfH8BfGAFf398fH8AYAN/f38BfGAEf39/fABgA39/fQBgBn9/fX99fwF/ArUBHgFhAWEAHwFhAWIAAwFhAWMACQFhAWQAFgFhAWUAEQFhAWYAIAFhAWcAAAFhAWgAIQFhAWkAAwFhAWoAAAFhAWsAFwFhAWwACgFhAW0ABQFhAW4AAwFhAW8AAQFhAXAAFwFhAXEABgFhAXIAAAFhAXMAIgFhAXQACgFhAXUADQFhAXYAFgFhAXcAAgFhAXgAAwFhAXkAGAFhAXoAAgFhAUEAAQFhAUIAEQFhAUMAAQFhAUQAAAOiAqACAgMSBwcACRkDAAoRBgYKEwAPDxMBBiMTCgcHGgMUASQFJRQHAwMKCgMmAQYYDxobFAAKBw8KBwMDAgkCAAAFGwACBwIHBgIDAQMIDAABKAkHBQURACkZASoAAAIrLAIALQcHBy4HLwkFCgMCMA0xAgMJAgACAQYKAQIBBQEACQIFAQEABQAODQ0GFQIBHBUGAgkCEAAAAAUyDzMMBQYINAUCAwUODg41AgMCAgIDBgICNgIBDAwMAQsLCwsLCx0CAAIAAAABABABBQICAQMCEgMMCwEBAQEBAQsLAQICAwICAgICAgIDAgIICAEICAgEBAQEBAQEBAQABAQABAQEBAAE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GiABQQA2AvADIAFCADcC6AMgAigC7AMiAyACKALoAyIERwRAIAMgBGsiBEEASA0FIAEgBBAeIgM2AuwDIAEgAzYC6AMgASADIARqNgLwAyACKALoAyIEIAIoAuwDIghHBEADQCADIAQoAgA2AgAgA0EEaiEDIARBBGoiBCAIRw0ACwsgASADNgLsAwsgASACKQL0AzcC9AMgASACKAKEBDYChAQgASACKQL8AzcC/AMgAUEANgLkAwsgBSABNgIAIAEgADYC5AMLIAZBAWohBiAFQQRqIgUgB0cNAAsLDwsQAgALUAACQAJAAkACQAJAIAIOBAQAAQIDCyAAIAEgAUEwahBDDwsgACABIAFBMGogAxBEDwsgACABIAFBMGoQQg8LECQACyAAIAEgAUEwaiADEEULcAIBfwF9IwBBEGsiBCQAIARBCGogACABQQJ0QdwlaigCACACEDZDAADAfyEFAkACQAJAIAQtAAxBAWsOAgABAgsgBCoCCCEFDAELIAQqAgggA5RDCtcjPJQhBQsgBEEQaiQAIAVDAAAAACAFIAVbGwt5AgF/AX0jAEEQayIDJAAgA0EIaiAAIAFBAnRB7CVqKAIAIAIQU0MAAMB/IQQCQAJAAkAgAy0ADEEBaw4CAAECCyADKgIIIQQMAQsgAyoCCEMAAAAAlEMK1yM8lCEECyADQRBqJAAgBEMAAAAAl0MAAAAAIAQgBFsbC1QAAkACQAJAAkACQCACDgQEAAECAwsgACABIAFBwgBqEEMPCyAAIAEgAUHCAGogAxBEDwsgACABIAFBwgBqEEIPCxAkAAsgACABIAFBwgBqIAMQRQsvACAAIAJFQQF0IgIgASADEGAgACACIAEQS5IgACACIAEgAxB/IAAgAiABEFKSkgvOAQIDfwJ9IwBBEGsiAyQAQQEhBCADQQhqIABB/ABqIgUgACABQQF0akH2AGoiAS8BABAfAkACQCADKgIIIgcgAioCACIGXARAIAcgB1sEQCACLQAEIQIMAgsgBiAGXCEECyACLQAEIQIgBEUNACADLQAMIAJB/wFxRg0BCyAFIAEgBiACEDkDQCAALQAAIgFBBHENASAAIAFBBHI6AAAgACgCECIBBEAgACABEQAACyAAQYCAgP4HNgKcASAAKALkAyIADQALCyADQRBqJAALzgECA38CfSMAQRBrIgMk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AWsOAgABAgsgBCoCCCEFDAELIAQqAgggA5RDCtcjPJQhBQsgBEEQaiQAIAVDAAAAACAFIAVbGwscACAAIAFBCCACpyACQiCIpyADpyADQiCIpxAVCwUAEFgACzkAIABFBEBBAA8LAn8gAUGAf3FBgL8DRiABQf8ATXJFBEBB/DtBGTYCAEF/DAELIAAgAToAAEEBCwvEAgACQAJAAkACQAJAAkACQAJAAkACQAJAAkACQCABQQlrDhIACgsMCgsCAwQFDAsMDAoLBwgJCyACIAIoAgAiAUEEajYCACAAIAEoAgA2AgAPCwALIAIgAigCACIBQQRqNgIAIAAgATIBADcDAA8LIAIgAigCACIBQQRqNgIAIAAgATMBADcDAA8LIAIgAigCACIBQQRqNgIAIAAgATAAADcDAA8LIAIgAigCACIBQQRqNgIAIAAgATEAADcDAA8LAAsgAiACKAIAQQdqQXhxIgFBCGo2AgAgACABKwMAOQMADwsgACACIAMRAQALDwsgAiACKAIAIgFBBGo2AgAgACABNAIANwMADwsgAiACKAIAIgFBBGo2AgAgACABNQIANwMADwsgAiACKAIAQQdqQXhxIgFBCGo2AgAgACABKQMANwMAC84BAgN/An0jAEEQayIDJABBASEEIANBCGogAEH8AGoiBSAAIAFBAXRqQegAaiIBLwEAEB8CQAJAIAMqAggiByACKgIAIgZcBEAgByAHWwRAIAItAAQhAgwCCyAGIAZcIQQLIAItAAQhAiAERQ0AIAMtAAwgAkH/AXFGDQELIAUgASAGIAIQOQNAIAAtAAAiAUEEcQ0BIAAgAUEEcjoAACAAKAIQIgEEQCAAIAERAAALIABBgICA/gc2ApwBIAAoAuQDIgANAAsLIANBEGokAAtdAQR/IAAoAgAhAgNAIAIsAAAiAxBXBEBBfyEEIAAgAkEBaiICNgIAIAFBzJmz5gBNBH9BfyADQTBrIgMgAUEKbCIEaiADIARB/////wdzShsFIAQLIQEMAQsLIAELrhQCEn8BfiMAQdAAayIIJAAgCCABNgJMIAhBN2ohFyAIQThqIRQCQAJAAkACQANAIAEhDSAHIA5B/////wdzSg0BIAcgDmohDgJAAkACQCANIgctAAAiCQRAA0ACQAJAIAlB/wFxIgFFBEAgByEBDAELIAFBJUcNASAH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IQEgAEIANwIEIAAgATYCACABIAA2AgQgAkEQaiQAIAALGwEBfyAABEAgACgCACIBBEAgARAjCyAAECMLC0kBAn9BBBAeIQFBIBAeIgBBADYCHCAAQoCAgICAgIDAPzcCFCAAQgA3AgwgAEEAOgAIIABBAzYCBCAAQQA2AgAgASAANgIAIAELIAAgAkEFR0EAIAIbRQRAQbgwIAMgBBBJDwsgAyAEEHALIgEBfiABIAKtIAOtQiCGhCAEIAARFQAiBUIgiKckASAFpwuoAQEFfyAAKAJUIgMoAgAhBSADKAIEIgQgACgCFCAAKAIcIgdrIgYgBCAGSRsiBgRAIAUgByAGECsaIAMgAygCACAGaiIFNgIAIAMgAygCBCAGayIENgIECyAEIAIgAiAESxsiBARAIAUgASAEECsaIAMgAygCACAEaiIFNgIAIAMgAygCBCAEazYCBAsgBUEAOgAAIAAgACgCLCIBNgIcIAAgATYCFCACCwQAQgALBABBAAuKBQIGfgJ/IAEgASgCAEEHakF4cSIBQRBqNgIAIAAhCSABKQMAIQMgASkDCCEGIwBBIGsiCCQAAkAgBkL///////////8AgyIEQoCAgICAgMCAPH0gBEKAgICAgIDA/8MAfVQEQCAGQgSGIANCPIiEIQQgA0L//////////w+DIgNCgYCAgICAgIAIWgRAIARCgYCAgICAgIDAAHwhAgwCCyAEQoCAgICAgICAQH0hAiADQoCAgICAgICACFINASACIARCAYN8IQIMAQsgA1AgBEKAgICAgIDA//8AVCAEQoCAgICAgMD//wBRG0UEQCAGQgSGIANCPIiEQv////////8Dg0KAgICAgICA/P8AhCECDAELQoCAgICAgID4/wAhAiAEQv///////7//wwBWDQBCACECIARCMIinIgBBkfcASQ0AIAMhAiAGQv///////z+DQoCAgICAgMAAhCIFIQcCQCAAQYH3AGsiAUHAAHEEQCACIAFBQGqthiEHQgAhAgwBCyABRQ0AIAcgAa0iBIYgAkHAACABa62IhCEHIAIgBIYhAgsgCCACNwMQIAggBzcDGAJAQYH4ACAAayIAQcAAcQRAIAUgAEFAaq2IIQNCACEFDAELIABFDQAgBUHAACAAa62GIAMgAK0iAoiEIQMgBSACiCEFCyAIIAM3AwAgCCAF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ASAAKAIAIQAgASACQQFxBH8gASgCACAAaigCAAUgAAsRCwALYQECfyMAQRBrIgIkACABIAAoAgQiA0EBdWohASAAKAIAIQAgAiABIANBAXEEfyABKAIAIABqKAIABSAACxEBAEEQEB4iACACKQMINwMIIAAgAikDADcDACACQRBqJAAgAAtjAQJ/IwBBEGsiAyQAIAEgACgCBCIEQQF1aiEBIAAoAgAhACADIAEgAiAEQQFxBH8gASgCACAAaigCAAUgAAsRAwBBEBAeIgAgAykDCDcDCCAAIAMpAwA3AwAgA0EQaiQAIAALNwEBfyABIAAoAgQiA0EBdWohASAAKAIAIQAgASACIANBAXEEfyABKAIAIABqKAIABSAACxEEAAs5AQF/IAEgACgCBCIEQQF1aiEBIAAoAgAhACABIAIgAyAEQQFxBH8gASgCACAAaigCAAUgAAsRCAALCQAgASAAEQIACwUAQcM7Cw8AIAEgACgCAGogAjYCAAsNACABIAAoAgBqKAIACxgBAX9BEBAeIgBCADcDCCAAQQA2AgAgAAsYAQF/QRAQHiIAQgA3AwAgAEIANwMIIAALDABBMBAeQQBBMBAqCzcBAX8gASAAKAIEIgNBAXVqIQEgACgCACEAIAEgAiADQQFxBH8gASgCACAAaigCAAUgAAsRHgALBQBBvjsLIQAgACABKAIAIAEgASwAC0EASBtBuzsgAigCABAQNgIACyoBAX9BDBAeIgFBADoABCABIAAoAgA2AgggAEEANgIAIAFB2Cc2AgAgAQsFAEG7OwsFAEG4OwshACAAIAEoAgAgASABLAALQQBIG0GkOyACKAIAEBA2AgAL2AEBBH8jAEEgayIDJAAgASgCACIEQfD///8HSQRAAkACQCAEQQtPBEAgBEEPckEBaiIFEB4hBiADIAVBgICAgHhyNgIQIAMgBjYCCCADIAQ2AgwgBCAGaiEFDAELIAMgBDoAEyADQQhqIgYgBGohBSAERQ0BCyAGIAFBBGogBBArGgsgBUEAOgAAIAMgAjYCACADQRhqIANBCGogAyAAEQMAIAMoAhgQHSADKAIYIgAQBiADKAIAEAYgAywAE0EASARAIAMoAggQIwsgA0EgaiQAIAAPCxACAAsqAQF/QQwQHiIBQQA6AAQgASAAKAIANgIIIABBADYCACABQeAmNgIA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AkEIaiAIIAYQHyACIAcgAC8AABAfQQEhAyACKgIIIgogAioCACILXAR/IAogClsNAyALIAtcBSADC0UNAiACLQAMIAItAARHDQILIABBAmohAEEBIQMgBCEGQQEhBCAGRQ0ACyABLwB6IgBBB3FFBEAgBS0AekEHcUUNAgsgCCAAECAiCiAHIAUvAHoQICILWw0BIAogClsNACALIAtcDQELIAFBFGogBUEUakHoABArGiABQfwAaiAFQfwAahCgAQNAIAEtAAAiAEEEcQ0BIAEgAEEEcjoAACABKAIQIgAEQCABIAARAAALIAFBgICA/gc2ApwBIAEoAuQDIgENAAsLIAJBEGokAAvGAwEEfyMAQaAEayICJAAgACgCBCEBIABBADYCBCABBEAgASABKAIAKAIEEQAACyAAKAIIIQEgAEEANgIIIAEEQCABIAEoAgAoAgQRAAALAkAgACgCACIAKALoAyAAKALsA0YEQCAAKALkAw0BIAAgAkEYaiAAKAL0AxBcIgEpAgA3AgAgACABKAIQNgIQIAAgASkCCDcCCCAAQRRqIAFBFGpB6AAQKxogACABKQKMATcCjAEgACABKQKEATcChAEgACABKQJ8NwJ8IAEoApQBIQQgAUEANgKUASAAKAKUASEDIAAgBDYClAEgAwRAIAMQWwsgAEGYAWogAUGYAWpB0AIQKxogACgC6AMiAwRAIAAgAzYC7AMgAxAjCyAAIAEoAugDNgLoAyAAIAEoAuwDNgLsAyAAIAEoAvADNgLwAyABQQA2AvADIAFCADcC6AMgACABKQL8AzcC/AMgACABKQL0AzcC9AMgACABKAKEBDYChAQgASgClAEhACABQQA2ApQBIAAEQCAAEFsLIAJBoARqJAAPCyACQfAcNgIQIABBBUHYJSACQRBqECwQJAALIAJB5hE2AgAgAEEFQdglIAIQLBAkAAsLAEEMEB4gABCiAQsLAEEMEB5BABCiAQsNACAAKAIALQAIQQFxCwoAIAAoAgAoAhQLGQAgAUH/AXEEQBACAAsgACgCACgCEEEBcQsYACAAKAIAIgAgAC0ACEH+AXEgAXI6AAgLJgAgASAAKAIAIgAoAhRHBEAgACABNgIUIAAgACgCDEEBajYCDAsLkgEBAn8jAEEQayICJAAgACgCACEAIAFDAAAAAGAEQCABIAAqAhhcBEAgACABOAIYIAAgACgCDEEBajYCDAsgAkEQaiQADwsgAkGIFDYCACMAQRBrIgMkACADIAI2AgwCQCAARQRAQbgwQdglIAIQSRoMAQsgAEEAQQVB2CUgAiAAKAIEEQ0AGgsgA0EQaiQAECQACz8AIAFB/wFxRQRAIAIgACgCACIAKAIQIgFBAXFHBEAgACABQX5xIAJyNgIQIAAgACgCDEEBajYCDAsPCxACAAsL4CYjAEGACAuBHk9ubHkgbGVhZiBub2RlcyB3aXRoIGN1c3RvbSBtZWFzdXJlIGZ1bmN0aW9ucyBzaG91bGQgbWFudWFsbHkgbWFyayB0aGVtc2VsdmVzIGFzIGRpcnR5AGlzRGlydHkAbWFya0RpcnR5AGRlc3Ryb3kAc2V0RGlzcGxheQBnZXREaXNwbGF5AHNldEZsZXgALSsgICAwWDB4AC0wWCswWCAwWC0weCsweCAweABzZXRGbGV4R3JvdwBnZXRGbGV4R3JvdwBzZXRPdmVyZmxvdwBnZXRPdmVyZmxvdwBoYXNOZXdMYXlvdXQAY2FsY3VsYXRlTGF5b3V0AGdldENvbXB1dGVkTGF5b3V0AHVuc2lnbmVkIHNob3J0AGdldENoaWxkQ291bnQAdW5zaWduZWQgaW50AHNldEp1c3RpZnlDb250ZW50AGdldEp1c3RpZnlDb250ZW50AGF2YWlsYWJsZUhlaWdodCBpcyBpbmRlZmluaXRlIHNvIGhlaWdodFNpemluZ01vZGUgbXVzdCBiZSBTaXppbmdNb2RlOjpNYXhDb250ZW50AGF2YWlsYWJsZVdpZHRoIGlzIGluZGVmaW5pdGUgc28gd2lkdGhTaXppbmdNb2RlIG11c3QgYmUgU2l6aW5nTW9kZTo6TWF4Q29udGVudABzZXRBbGlnbkNvbnRlbnQAZ2V0QWxpZ25Db250ZW50AGdldFBhcmVudABpbXBsZW1lbnQAc2V0TWF4SGVpZ2h0UGVyY2VudABzZXRIZWlnaHRQZXJjZW50AHNldE1pbkhlaWdodFBlcmNlbnQAc2V0RmxleEJhc2lzUGVyY2VudABzZXRHYXBQZXJjZW50AHNldFBvc2l0aW9uUGVyY2VudABzZXRNYXJnaW5QZXJjZW50AHNldE1heFdpZHRoUGVyY2VudABzZXRXaWR0aFBlcmNlbnQAc2V0TWluV2lkdGhQZXJjZW50AHNldFBhZGRpbmdQZXJjZW50AGhhbmRsZS50eXBlKCkgPT0gU3R5bGVWYWx1ZUhhbmRsZTo6VHlwZTo6UG9pbnQgfHwgaGFuZGxlLnR5cGUoKSA9PSBTdHlsZVZhbHVlSGFuZGxlOjpUeXBlOjpQZXJjZW50AGNyZWF0ZURlZmF1bHQAdW5pdAByaWdodABoZWlnaHQAc2V0TWF4SGVpZ2h0AGdldE1heEhlaWdodABzZXRIZWlnaHQAZ2V0SGVpZ2h0AHNldE1pbkhlaWdodABnZXRNaW5IZWlnaHQAZ2V0Q29tcHV0ZWRIZWlnaHQAZ2V0Q29tcHV0ZWRSaWdodABsZWZ0AGdldENvbXB1dGVkTGVmdAByZXNldABfX2Rlc3RydWN0AGZsb2F0AHVpbnQ2NF90AHVzZVdlYkRlZmF1bHRzAHNldFVzZVdlYkRlZmF1bHRzAHNldEFsaWduSXRlbXMAZ2V0QWxpZ25JdGVtcwBzZXRGbGV4QmFzaXMAZ2V0RmxleEJhc2lzAENhbm5vdCBnZXQgbGF5b3V0IHByb3BlcnRpZXMgb2YgbXVsdGktZWRnZSBzaG9ydGhhbmRzAHNldFBvaW50U2NhbGVGYWN0b3IATWVhc3VyZUNhbGxiYWNrV3JhcHBlcgBEaXJ0aWVkQ2FsbGJhY2tXcmFwcGVyAENhbm5vdCByZXNldCBhIG5vZGUgc3RpbGwgYXR0YWNoZWQgdG8gYSBvd25lcgBzZXRCb3JkZXIAZ2V0Qm9yZGVyAGdldENvbXB1dGVkQm9yZGVyAGdldE51bWJlcgBoYW5kbGUudHlwZSgpID09IFN0eWxlVmFsdWVIYW5kbGU6OlR5cGU6Ok51bWJlcgB1bnNpZ25lZCBjaGFyAHRvcABnZXRDb21wdXRlZFRvcABzZXRGbGV4V3JhcABnZXRGbGV4V3JhcABzZXRHYXAAZ2V0R2FwACVwAHNldEhlaWdodEF1dG8Ac2V0RmxleEJhc2lzQXV0bwBzZXRQb3NpdGlvbkF1dG8Ac2V0TWFyZ2luQXV0bwBzZXRXaWR0aEF1dG8AU2NhbGUgZmFjdG9yIHNob3VsZCBub3QgYmUgbGVzcyB0aGFuIHplcm8Ac2V0QXNwZWN0UmF0aW8AZ2V0QXNwZWN0UmF0aW8Ac2V0UG9zaXRpb24AZ2V0UG9zaXRpb24Abm90aWZ5T25EZXN0cnVjdGlvbgBzZXRGbGV4RGlyZWN0aW9uAGdldEZsZXhEaXJlY3Rpb24Ac2V0RGlyZWN0aW9uAGdldERpcmVjdGlvbgBzZXRNYXJnaW4AZ2V0TWFyZ2luAGdldENvbXB1dGVkTWFyZ2luAG1hcmtMYXlvdXRTZWVuAG5hbgBib3R0b20AZ2V0Q29tcHV0ZWRCb3R0b20AYm9vbABlbXNjcmlwdGVuOjp2YWwAc2V0RmxleFNocmluawBnZXRGbGV4U2hyaW5rAHNldEFsd2F5c0Zvcm1zQ29udGFpbmluZ0Jsb2NrAE1lYXN1cmVDYWxsYmFjawBEaXJ0aWVkQ2FsbGJhY2sAZ2V0TGVuZ3RoAHdpZHRoAHNldE1heFdpZHRoAGdldE1heFdpZHRoAHNldFdpZHRoAGdldFdpZHRoAHNldE1pbldpZHRoAGdldE1pbldpZHRoAGdldENvbXB1dGVkV2lkdGgAcHVzaAAvaG9tZS9ydW5uZXIvd29yay95b2dhL3lvZ2EvamF2YXNjcmlwdC8uLi95b2dhL3N0eWxlL1NtYWxsVmFsdWVCdWZmZXIuaAAvaG9tZS9ydW5uZXIvd29yay95b2dhL3lvZ2EvamF2YXNjcmlwdC8uLi95b2dhL3N0eWxlL1N0eWxlVmFsdWVQb29sLmgAdW5zaWduZWQgbG9uZwBzZXRCb3hTaXppbmcAZ2V0Qm94U2l6aW5nAHN0ZDo6d3N0cmluZwBzdGQ6OnN0cmluZwBzdGQ6OnUxNnN0cmluZwBzdGQ6OnUzMnN0cmluZwBzZXRQYWRkaW5nAGdldFBhZGRpbmcAZ2V0Q29tcHV0ZWRQYWRkaW5nAFRyaWVkIHRvIGNvbnN0cnVjdCBZR05vZGUgd2l0aCBudWxsIGNvbmZpZwBBdHRlbXB0aW5nIHRvIGNvbnN0cnVjdCBOb2RlIHdpdGggbnVsbCBjb25maWcAY3JlYXRlV2l0aENvbmZpZwBpbmYAc2V0QWxpZ25TZWxmAGdldEFsaWduU2VsZgBTaXplAHZhbHVlAFZhbHVlAGNyZWF0ZQBtZWFzdXJlAHNldFBvc2l0aW9uVHlwZQBnZXRQb3NpdGlvblR5cGUAaXNSZWZlcmVuY2VCYXNlbGluZQBzZXRJc1JlZmVyZW5jZUJhc2VsaW5lAGNvcHlTdHlsZQBkb3VibGUATm9kZQBleHRlbmQAaW5zZXJ0Q2hpbGQAZ2V0Q2hpbGQAcmVtb3ZlQ2hpbGQAdm9pZABzZXRFeHBlcmltZW50YWxGZWF0dXJlRW5hYmxlZABpc0V4cGVyaW1lbnRhbEZlYXR1cmVFbmFibGVkAGRpcnRpZWQAQ2Fubm90IHJlc2V0IGEgbm9kZSB3aGljaCBzdGlsbCBoYXMgY2hpbGRyZW4gYXR0YWNoZWQAdW5zZXRNZWFzdXJlRnVuYwB1bnNldERpcnRpZWRGdW5jAHNldEVycmF0YQBnZXRFcnJhdGEATWVhc3VyZSBmdW5jdGlvbiByZXR1cm5lZCBhbiBpbnZhbGlkIGRpbWVuc2lvbiB0byBZb2dhOiBbd2lkdGg9JWYsIGhlaWdodD0lZl0ARXhwZWN0IGN1c3RvbSBiYXNlbGluZSBmdW5jdGlvbiB0byBub3QgcmV0dXJuIE5hTgBOQU4ASU5GAGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PHNob3J0PgBlbXNjcmlwdGVuOjptZW1vcnlfdmlldzx1bnNpZ25lZCBzaG9ydD4AZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8aW50PgBlbXNjcmlwdGVuOjptZW1vcnlfdmlldzx1bnNpZ25lZCBpbnQ+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PGZsb2F0PgBlbXNjcmlwdGVuOjptZW1vcnlfdmlldzx1aW50OF90PgBlbXNjcmlwdGVuOjptZW1vcnlfdmlldzxpbnQ4X3Q+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PHVpbnQxNl90PgBlbXNjcmlwdGVuOjptZW1vcnlfdmlldzxpbnQxNl90PgBlbXNjcmlwdGVuOjptZW1vcnlfdmlldzx1aW50MzJfdD4AZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8aW50MzJfdD4AZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8Y2hhcj4AZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8dW5zaWduZWQgY2hhcj4Ac3RkOjpiYXNpY19zdHJpbmc8dW5zaWduZWQgY2hhcj4AZW1zY3JpcHRlbjo6bWVtb3J5X3ZpZXc8c2lnbmVkIGNoYXI+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PGxvbmc+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PHVuc2lnbmVkIGxvbmc+AGVtc2NyaXB0ZW46Om1lbW9yeV92aWV3PGRvdWJsZT4AQ2hpbGQgYWxyZWFkeSBoYXMgYSBvd25lciwgaXQgbXVzdCBiZSByZW1vdmVkIGZpcnN0LgBDYW5ub3Qgc2V0IG1lYXN1cmUgZnVuY3Rpb246IE5vZGVzIHdpdGggbWVhc3VyZSBmdW5jdGlvbnMgY2Fubm90IGhhdmUgY2hpbGRyZW4uAENhbm5vdCBhZGQgY2hpbGQ6IE5vZGVzIHdpdGggbWVhc3VyZSBmdW5jdGlvbnMgY2Fubm90IGhhdmUgY2hpbGRyZW4uAChudWxsKQBpbmRleCA8IDQwOTYgJiYgIlNtYWxsVmFsdWVCdWZmZXIgY2FuIG9ubHkgaG9sZCB1cCB0byA0MDk2IGNodW5rcyIAJXMKAAEAAAADAAAAAAAAAAIAAAADAAAAAQAAAAIAAAAAAAAAAQAAAAEAQYwmCwdpaQB2AHZpAEGgJgs3ox0AAKEdAADhHQAA2x0AAOEdAADbHQAAaWlpZmlmaQDUHQAApB0AAHZpaQClHQAA6B0AAGlpaQBB4CYLCcQAAADFAAAAxgBB9CYLDsQAAADHAAAAyAAAANQdAEGQJws+ox0AAOEdAADbHQAA4R0AANsdAADoHQAA4x0AAOgdAABpaWlpAAAAANQdAAC5HQAA1B0AALsdAAC8HQAA6B0AQdgnCwnJAAAAygAAAMsAQewnCxbJAAAAzAAAAMgAAAC/HQAA1B0AAL8dAEGQKAuiA9QdAAC/HQAA2x0AANUdAAB2aWlpaQAAANQdAAC/HQAA4R0AAHZpaWYAAAAA1B0AAL8dAADbHQAAdmlpaQAAAADUHQAAvx0AANUdAADVHQAAwB0AANsdAADbHQAAwB0AANUdAADAHQAAaQBkaWkAdmlpZAAAxB0AAMQdAAC/HQAA1B0AAMQdAADUHQAAxB0AAMMdAADUHQAAxB0AANsdAADUHQAAxB0AANsdAADiHQAAdmlpaWQAAADUHQAAxB0AAOIdAADbHQAAxR0AAMIdAADFHQAA2x0AAMIdAADFHQAA4h0AAMUdAADiHQAAxR0AANsdAABkaWlpAAAAAOEdAADEHQAA2x0AAGZpaWkAAAAA1B0AAMQdAADEHQAA3B0AANQdAADEHQAAxB0AANwdAADFHQAAxB0AAMQdAADEHQAAxB0AANwdAADUHQAAxB0AANUdAADVHQAAxB0AANQdAADEHQAAoR0AANQdAADEHQAAuR0AANUdAADFHQAAAAAAANQdAADEHQAA4h0AAOIdAADbHQAAdmlpZGRpAADBHQAAxR0AQcArC0EZAAoAGRkZAAAAAAUAAAAAAAAJAAAAAAsAAAAAAAAAABkAEQoZGRkDCgcAAQAJCxgAAAkGCwAACwAGGQAAABkZGQBBkSwLIQ4AAAAAAAAAABkACg0ZGRkADQAAAgAJDgAAAAkADgAADgBByywLAQwAQdcsCxUTAAAAABMAAAAACQwAAAAAAAwAAAwAQYUtCwEQAEGRLQsVDwAAAAQPAAAAAAkQAAAAAAAQAAAQAEG/LQsBEgBByy0LHhEAAAAAEQAAAAAJEgAAAAAAEgAAEgAAGgAAABoaGgBBgi4LDhoAAAAaGhoAAAAAAAAJAEGzLgsBFABBvy4LFRcAAAAAFwAAAAAJFAAAAAAAFAAAFABB7S4LARYAQfkuCycVAAAAABUAAAAACRYAAAAAABYAABYAADAxMjM0NTY3ODlBQkNERUYAQcQvCwHSAEHsLwsI//////////8AQbAwCwkQIgEAAAAAAAUAQcQwCwHNAEHcMAsKzgAAAM8AAAD8HQBB9DALAQIAQYQxCwj//////////wBByDELAQUAQdQxCwHQAEHsMQsOzgAAANEAAAAIHgAAAAQAQYQyCwEBAEGUMgsF/////woAQdgyCwHT";
		if (!se(T)) {
			var E = T;
			T = n.locateFile ? n.locateFile(E, o) : o + E;
		}
		function ce() {
			var e = T;
			try {
				if (e == T && l) return new Uint8Array(l);
				if (se(e)) try {
					var t = pt(e.slice(37)), n = new Uint8Array(t.length);
					for (e = 0; e < t.length; ++e) n[e] = t.charCodeAt(e);
					var r = n;
				} catch {
					throw Error("Converting base64 string to bytes failed.");
				}
				else r = void 0;
				var i = r;
				if (i) return i;
				throw "both async and sync fetching of the wasm failed";
			} catch (e) {
				oe(e);
			}
		}
		function le() {
			return l || typeof fetch != "function" ? Promise.resolve().then(function() {
				return ce();
			}) : fetch(T, { credentials: "same-origin" }).then(function(e) {
				if (!e.ok) throw "failed to load wasm binary file at '" + T + "'";
				return e.arrayBuffer();
			}).catch(function() {
				return ce();
			});
		}
		function D(e) {
			for (; 0 < e.length;) e.shift()(n);
		}
		function ue(e) {
			if (e === void 0) return "_unknown";
			e = e.replace(/[^a-zA-Z0-9_]/g, "$");
			var t = e.charCodeAt(0);
			return 48 <= t && 57 >= t ? "_" + e : e;
		}
		function O(e, t) {
			return e = ue(e), function() {
				return t.apply(this, arguments);
			};
		}
		var k = [
			{},
			{ value: void 0 },
			{ value: null },
			{ value: !0 },
			{ value: !1 }
		], de = [];
		function A(e) {
			var t = Error, n = O(e, function(t) {
				this.name = e, this.message = t, t = Error(t).stack, t !== void 0 && (this.stack = this.toString() + "\n" + t.replace(/^Error(:[^\n]*)?\n/, ""));
			});
			return n.prototype = Object.create(t.prototype), n.prototype.constructor = n, n.prototype.toString = function() {
				return this.message === void 0 ? this.name : this.name + ": " + this.message;
			}, n;
		}
		var j = void 0;
		function M(e) {
			throw new j(e);
		}
		var fe = (e) => (e || M("Cannot use deleted val. handle = " + e), k[e].value), pe = (e) => {
			switch (e) {
				case void 0: return 1;
				case null: return 2;
				case !0: return 3;
				case !1: return 4;
				default:
					var t = de.length ? de.pop() : k.length;
					return k[t] = {
						ga: 1,
						value: e
					}, t;
			}
		}, me = void 0, he = void 0;
		function N(e) {
			for (var t = ""; h[e];) t += he[h[e++]];
			return t;
		}
		var P = [];
		function ge() {
			for (; P.length;) {
				var e = P.pop();
				e.M.$ = !1, e.delete();
			}
		}
		var _e = void 0, F = {};
		function I(e, t) {
			for (t === void 0 && M("ptr should not be undefined"); e.R;) t = e.ba(t), e = e.R;
			return t;
		}
		var L = {};
		function ve(e) {
			e = ht(e);
			var t = N(e);
			return G(e), t;
		}
		function ye(e, t) {
			var n = L[e];
			return n === void 0 && M(t + " has unknown type " + ve(e)), n;
		}
		function be() {}
		var xe = !1;
		function R(e) {
			--e.count.value, e.count.value === 0 && (e.T ? e.U.W(e.T) : e.P.N.W(e.O));
		}
		function Se(e, t, n) {
			return t === n ? e : n.R === void 0 ? null : (e = Se(e, t, n.R), e === null ? null : n.na(e));
		}
		var Ce = {};
		function we(e, t) {
			return t = I(e, t), F[t];
		}
		var Te = void 0;
		function Ee(e) {
			throw new Te(e);
		}
		function De(e, t) {
			return t.P && t.O || Ee("makeClassHandle requires ptr and ptrType"), !!t.U != !!t.T && Ee("Both smartPtrType and smartPtr must be specified"), t.count = { value: 1 }, Oe(Object.create(e, { M: { value: t } }));
		}
		function Oe(e) {
			return typeof FinalizationRegistry > "u" ? (Oe = (e) => e, e) : (xe = new FinalizationRegistry((e) => {
				R(e.M);
			}), Oe = (e) => {
				var t = e.M;
				return t.T && xe.register(e, { M: t }, e), e;
			}, be = (e) => {
				xe.unregister(e);
			}, Oe(e));
		}
		var ke = {};
		function Ae(e) {
			for (; e.length;) {
				var t = e.pop();
				e.pop()(t);
			}
		}
		function je(e) {
			return this.fromWireType(v[e >> 2]);
		}
		var Me = {}, Ne = {};
		function z(e, t, n) {
			function r(t) {
				t = n(t), t.length !== e.length && Ee("Mismatched type converter count");
				for (var r = 0; r < e.length; ++r) B(e[r], t[r]);
			}
			e.forEach(function(e) {
				Ne[e] = t;
			});
			var i = Array(t.length), a = [], o = 0;
			t.forEach((e, t) => {
				L.hasOwnProperty(e) ? i[t] = L[e] : (a.push(e), Me.hasOwnProperty(e) || (Me[e] = []), Me[e].push(() => {
					i[t] = L[e], ++o, o === a.length && r(i);
				}));
			}), a.length === 0 && r(i);
		}
		function Pe(e) {
			switch (e) {
				case 1: return 0;
				case 2: return 1;
				case 4: return 2;
				case 8: return 3;
				default: throw TypeError("Unknown type size: " + e);
			}
		}
		function B(e, t, n = {}) {
			if (!("argPackAdvance" in t)) throw TypeError("registerType registeredInstance requires argPackAdvance");
			var r = t.name;
			if (e || M("type \"" + r + "\" must have a positive integer typeid pointer"), L.hasOwnProperty(e)) {
				if (n.ua) return;
				M("Cannot register type '" + r + "' twice");
			}
			L[e] = t, delete Ne[e], Me.hasOwnProperty(e) && (t = Me[e], delete Me[e], t.forEach((e) => e()));
		}
		function Fe(e) {
			M(e.M.P.N.name + " instance already deleted");
		}
		function V() {}
		function Ie(e, t, n) {
			if (e[t].S === void 0) {
				var r = e[t];
				e[t] = function() {
					return e[t].S.hasOwnProperty(arguments.length) || M("Function '" + n + "' called with an invalid number of arguments (" + arguments.length + ") - expects one of (" + e[t].S + ")!"), e[t].S[arguments.length].apply(this, arguments);
				}, e[t].S = [], e[t].S[r.Z] = r;
			}
		}
		function Le(e, t) {
			n.hasOwnProperty(e) ? (M("Cannot register public name '" + e + "' twice"), Ie(n, e, e), n.hasOwnProperty(void 0) && M("Cannot register multiple overloads of a function with the same number of arguments (undefined)!"), n[e].S[void 0] = t) : n[e] = t;
		}
		function Re(e, t, n, r, i, a, o, s) {
			this.name = e, this.constructor = t, this.X = n, this.W = r, this.R = i, this.pa = a, this.ba = o, this.na = s, this.ja = [];
		}
		function ze(e, t, n) {
			for (; t !== n;) t.ba || M("Expected null or instance of " + n.name + ", got an instance of " + t.name), e = t.ba(e), t = t.R;
			return e;
		}
		function Be(e, t) {
			return t === null ? (this.ea && M("null is not a valid " + this.name), 0) : (t.M || M("Cannot pass \"" + Xe(t) + "\" as a " + this.name), t.M.O || M("Cannot pass deleted object as a pointer of type " + this.name), ze(t.M.O, t.M.P.N, this.N));
		}
		function Ve(e, t) {
			if (t === null) {
				if (this.ea && M("null is not a valid " + this.name), this.da) {
					var n = this.fa();
					return e !== null && e.push(this.W, n), n;
				}
				return 0;
			}
			if (t.M || M("Cannot pass \"" + Xe(t) + "\" as a " + this.name), t.M.O || M("Cannot pass deleted object as a pointer of type " + this.name), !this.ca && t.M.P.ca && M("Cannot convert argument of type " + (t.M.U ? t.M.U.name : t.M.P.name) + " to parameter type " + this.name), n = ze(t.M.O, t.M.P.N, this.N), this.da) switch (t.M.T === void 0 && M("Passing raw pointer to smart pointer is illegal"), this.Ba) {
				case 0:
					t.M.U === this ? n = t.M.T : M("Cannot convert argument of type " + (t.M.U ? t.M.U.name : t.M.P.name) + " to parameter type " + this.name);
					break;
				case 1:
					n = t.M.T;
					break;
				case 2:
					if (t.M.U === this) n = t.M.T;
					else {
						var r = t.clone();
						n = this.xa(n, pe(function() {
							r.delete();
						})), e !== null && e.push(this.W, n);
					}
					break;
				default: M("Unsupporting sharing policy");
			}
			return n;
		}
		function He(e, t) {
			return t === null ? (this.ea && M("null is not a valid " + this.name), 0) : (t.M || M("Cannot pass \"" + Xe(t) + "\" as a " + this.name), t.M.O || M("Cannot pass deleted object as a pointer of type " + this.name), t.M.P.ca && M("Cannot convert argument of type " + t.M.P.name + " to parameter type " + this.name), ze(t.M.O, t.M.P.N, this.N));
		}
		function H(e, t, n, r) {
			this.name = e, this.N = t, this.ea = n, this.ca = r, this.da = !1, this.W = this.xa = this.fa = this.ka = this.Ba = this.wa = void 0, t.R === void 0 ? (this.toWireType = r ? Be : He, this.V = null) : this.toWireType = Ve;
		}
		function Ue(e, t) {
			n.hasOwnProperty(e) || Ee("Replacing nonexistant public symbol"), n[e] = t, n[e].Z = void 0;
		}
		function We(e, t) {
			var r = [];
			return function() {
				if (r.length = 0, Object.assign(r, arguments), e.includes("j")) {
					var i = n["dynCall_" + e];
					i = r && r.length ? i.apply(null, [t].concat(r)) : i.call(null, t);
				} else i = S.get(t).apply(null, r);
				return i;
			};
		}
		function U(e, t) {
			e = N(e);
			var n = e.includes("j") ? We(e, t) : S.get(t);
			return typeof n != "function" && M("unknown function pointer with signature " + e + ": " + t), n;
		}
		var Ge = void 0;
		function Ke(e, t) {
			function n(e) {
				i[e] || L[e] || (Ne[e] ? Ne[e].forEach(n) : (r.push(e), i[e] = !0));
			}
			var r = [], i = {};
			throw t.forEach(n), new Ge(e + ": " + r.map(ve).join([", "]));
		}
		function qe(e, t, n, r, i) {
			var a = t.length;
			2 > a && M("argTypes array size mismatch! Must at least get return value and 'this' types!");
			var o = t[1] !== null && n !== null, s = !1;
			for (n = 1; n < t.length; ++n) if (t[n] !== null && t[n].V === void 0) {
				s = !0;
				break;
			}
			var c = t[0].name !== "void", l = a - 2, u = Array(l), d = [], f = [];
			return function() {
				if (arguments.length !== l && M("function " + e + " called with " + arguments.length + " arguments, expected " + l + " args!"), f.length = 0, d.length = o ? 2 : 1, d[0] = i, o) {
					var n = t[1].toWireType(f, this);
					d[1] = n;
				}
				for (var a = 0; a < l; ++a) u[a] = t[a + 2].toWireType(f, arguments[a]), d.push(u[a]);
				if (a = r.apply(null, d), s) Ae(f);
				else for (var p = o ? 1 : 2; p < t.length; p++) {
					var m = p === 1 ? n : u[p - 2];
					t[p].V !== null && t[p].V(m);
				}
				return n = c ? t[0].fromWireType(a) : void 0, n;
			};
		}
		function Je(e, t) {
			for (var n = [], r = 0; r < e; r++) n.push(y[t + 4 * r >> 2]);
			return n;
		}
		function Ye(e) {
			4 < e && --k[e].ga === 0 && (k[e] = void 0, de.push(e));
		}
		function Xe(e) {
			if (e === null) return "null";
			var t = typeof e;
			return t === "object" || t === "array" || t === "function" ? e.toString() : "" + e;
		}
		function Ze(e, t) {
			switch (t) {
				case 2: return function(e) {
					return this.fromWireType(b[e >> 2]);
				};
				case 3: return function(e) {
					return this.fromWireType(ee[e >> 3]);
				};
				default: throw TypeError("Unknown float type: " + e);
			}
		}
		function Qe(e, t, n) {
			switch (t) {
				case 0: return n ? function(e) {
					return m[e];
				} : function(e) {
					return h[e];
				};
				case 1: return n ? function(e) {
					return g[e >> 1];
				} : function(e) {
					return _[e >> 1];
				};
				case 2: return n ? function(e) {
					return v[e >> 2];
				} : function(e) {
					return y[e >> 2];
				};
				default: throw TypeError("Unknown integer type: " + e);
			}
		}
		function $e(e, t) {
			for (var n = "", r = 0; !(r >= t / 2); ++r) {
				var i = g[e + 2 * r >> 1];
				if (i == 0) break;
				n += String.fromCharCode(i);
			}
			return n;
		}
		function et(e, t, n) {
			if (n === void 0 && (n = 0x7fffffff), 2 > n) return 0;
			n -= 2;
			var r = t;
			n = n < 2 * e.length ? n / 2 : e.length;
			for (var i = 0; i < n; ++i) g[t >> 1] = e.charCodeAt(i), t += 2;
			return g[t >> 1] = 0, t - r;
		}
		function tt(e) {
			return 2 * e.length;
		}
		function nt(e, t) {
			for (var n = 0, r = ""; !(n >= t / 4);) {
				var i = v[e + 4 * n >> 2];
				if (i == 0) break;
				++n, 65536 <= i ? (i -= 65536, r += String.fromCharCode(55296 | i >> 10, 56320 | i & 1023)) : r += String.fromCharCode(i);
			}
			return r;
		}
		function rt(e, t, n) {
			if (n === void 0 && (n = 0x7fffffff), 4 > n) return 0;
			var r = t;
			n = r + n - 4;
			for (var i = 0; i < e.length; ++i) {
				var a = e.charCodeAt(i);
				if (55296 <= a && 57343 >= a) {
					var o = e.charCodeAt(++i);
					a = 65536 + ((a & 1023) << 10) | o & 1023;
				}
				if (v[t >> 2] = a, t += 4, t + 4 > n) break;
			}
			return v[t >> 2] = 0, t - r;
		}
		function it(e) {
			for (var t = 0, n = 0; n < e.length; ++n) {
				var r = e.charCodeAt(n);
				55296 <= r && 57343 >= r && ++n, t += 4;
			}
			return t;
		}
		var at = {};
		function ot(e) {
			var t = at[e];
			return t === void 0 ? N(e) : t;
		}
		var st = [];
		function ct(e) {
			var t = st.length;
			return st.push(e), t;
		}
		function lt(e, t) {
			for (var n = Array(e), r = 0; r < e; ++r) n[r] = ye(y[t + 4 * r >> 2], "parameter " + r);
			return n;
		}
		var ut = [], dt = [
			null,
			[],
			[]
		];
		j = n.BindingError = A("BindingError"), n.count_emval_handles = function() {
			for (var e = 0, t = 5; t < k.length; ++t) k[t] !== void 0 && ++e;
			return e;
		}, n.get_first_emval = function() {
			for (var e = 5; e < k.length; ++e) if (k[e] !== void 0) return k[e];
			return null;
		}, me = n.PureVirtualError = A("PureVirtualError");
		for (var ft = Array(256), W = 0; 256 > W; ++W) ft[W] = String.fromCharCode(W);
		he = ft, n.getInheritedInstanceCount = function() {
			return Object.keys(F).length;
		}, n.getLiveInheritedInstances = function() {
			var e = [], t;
			for (t in F) F.hasOwnProperty(t) && e.push(F[t]);
			return e;
		}, n.flushPendingDeletes = ge, n.setDelayFunction = function(e) {
			_e = e, P.length && _e && _e(ge);
		}, Te = n.InternalError = A("InternalError"), V.prototype.isAliasOf = function(e) {
			if (!(this instanceof V && e instanceof V)) return !1;
			var t = this.M.P.N, n = this.M.O, r = e.M.P.N;
			for (e = e.M.O; t.R;) n = t.ba(n), t = t.R;
			for (; r.R;) e = r.ba(e), r = r.R;
			return t === r && n === e;
		}, V.prototype.clone = function() {
			if (this.M.O || Fe(this), this.M.aa) return this.M.count.value += 1, this;
			var e = Oe, t = Object, n = t.create, r = Object.getPrototypeOf(this), i = this.M;
			return e = e(n.call(t, r, { M: { value: {
				count: i.count,
				$: i.$,
				aa: i.aa,
				O: i.O,
				P: i.P,
				T: i.T,
				U: i.U
			} } })), e.M.count.value += 1, e.M.$ = !1, e;
		}, V.prototype.delete = function() {
			this.M.O || Fe(this), this.M.$ && !this.M.aa && M("Object already scheduled for deletion"), be(this), R(this.M), this.M.aa || (this.M.T = void 0, this.M.O = void 0);
		}, V.prototype.isDeleted = function() {
			return !this.M.O;
		}, V.prototype.deleteLater = function() {
			return this.M.O || Fe(this), this.M.$ && !this.M.aa && M("Object already scheduled for deletion"), P.push(this), P.length === 1 && _e && _e(ge), this.M.$ = !0, this;
		}, H.prototype.qa = function(e) {
			return this.ka && (e = this.ka(e)), e;
		}, H.prototype.ha = function(e) {
			this.W && this.W(e);
		}, H.prototype.argPackAdvance = 8, H.prototype.readValueFromPointer = je, H.prototype.deleteObject = function(e) {
			e !== null && e.delete();
		}, H.prototype.fromWireType = function(e) {
			function t() {
				return this.da ? De(this.N.X, {
					P: this.wa,
					O: n,
					U: this,
					T: e
				}) : De(this.N.X, {
					P: this,
					O: e
				});
			}
			var n = this.qa(e);
			if (!n) return this.ha(e), null;
			var r = we(this.N, n);
			if (r !== void 0) return r.M.count.value === 0 ? (r.M.O = n, r.M.T = e, r.clone()) : (r = r.clone(), this.ha(e), r);
			if (r = this.N.pa(n), r = Ce[r], !r) return t.call(this);
			r = this.ca ? r.la : r.pointerType;
			var i = Se(n, this.N, r.N);
			return i === null ? t.call(this) : this.da ? De(r.N.X, {
				P: r,
				O: i,
				U: this,
				T: e
			}) : De(r.N.X, {
				P: r,
				O: i
			});
		}, Ge = n.UnboundTypeError = A("UnboundTypeError");
		var pt = typeof atob == "function" ? atob : function(e) {
			var t = "", n = 0;
			e = e.replace(/[^A-Za-z0-9\+\/=]/g, "");
			do {
				var r = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=".indexOf(e.charAt(n++)), i = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=".indexOf(e.charAt(n++)), a = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=".indexOf(e.charAt(n++)), o = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=".indexOf(e.charAt(n++));
				r = r << 2 | i >> 4, i = (i & 15) << 4 | a >> 2;
				var s = (a & 3) << 6 | o;
				t += String.fromCharCode(r), a !== 64 && (t += String.fromCharCode(i)), o !== 64 && (t += String.fromCharCode(s));
			} while (n < e.length);
			return t;
		}, mt = {
			l: function(e, t, n, r) {
				oe("Assertion failed: " + (e ? f(h, e) : "") + ", at: " + [
					t ? t ? f(h, t) : "" : "unknown filename",
					n,
					r ? r ? f(h, r) : "" : "unknown function"
				]);
			},
			q: function(e, t, n) {
				e = N(e), t = ye(t, "wrapper"), n = fe(n);
				var r = [].slice, i = t.N, a = i.X, o = i.R.X, s = i.R.constructor;
				for (var c in e = O(e, function() {
					i.R.ja.forEach(function(e) {
						if (this[e] === o[e]) throw new me("Pure virtual function " + e + " must be implemented in JavaScript");
					}.bind(this)), Object.defineProperty(this, "__parent", { value: a }), this.__construct.apply(this, r.call(arguments));
				}), a.__construct = function() {
					this === a && M("Pass correct 'this' to __construct");
					var e = s.implement.apply(void 0, [this].concat(r.call(arguments)));
					be(e);
					var t = e.M;
					e.notifyOnDestruction(), t.aa = !0, Object.defineProperties(this, { M: { value: t } }), Oe(this), e = t.O, e = I(i, e), F.hasOwnProperty(e) ? M("Tried to register registered instance: " + e) : F[e] = this;
				}, a.__destruct = function() {
					this === a && M("Pass correct 'this' to __destruct"), be(this);
					var e = this.M.O;
					e = I(i, e), F.hasOwnProperty(e) ? delete F[e] : M("Tried to unregister unregistered instance: " + e);
				}, e.prototype = Object.create(a), n) e.prototype[c] = n[c];
				return pe(e);
			},
			j: function(e) {
				var t = ke[e];
				delete ke[e];
				var n = t.fa, r = t.W, i = t.ia, a = i.map((e) => e.ta).concat(i.map((e) => e.za));
				z([e], a, (e) => {
					var a = {};
					return i.forEach((t, n) => {
						var r = e[n], o = t.ra, s = t.sa, c = e[n + i.length], l = t.ya, u = t.Aa;
						a[t.oa] = {
							read: (e) => r.fromWireType(o(s, e)),
							write: (e, t) => {
								var n = [];
								l(u, e, c.toWireType(n, t)), Ae(n);
							}
						};
					}), [{
						name: t.name,
						fromWireType: function(e) {
							var t = {}, n;
							for (n in a) t[n] = a[n].read(e);
							return r(e), t;
						},
						toWireType: function(e, t) {
							for (var i in a) if (!(i in t)) throw TypeError("Missing field:  \"" + i + "\"");
							var o = n();
							for (i in a) a[i].write(o, t[i]);
							return e !== null && e.push(r, o), o;
						},
						argPackAdvance: 8,
						readValueFromPointer: je,
						V: r
					}];
				});
			},
			v: function() {},
			B: function(e, t, n, r, i) {
				var a = Pe(n);
				t = N(t), B(e, {
					name: t,
					fromWireType: function(e) {
						return !!e;
					},
					toWireType: function(e, t) {
						return t ? r : i;
					},
					argPackAdvance: 8,
					readValueFromPointer: function(e) {
						if (n === 1) var r = m;
						else if (n === 2) r = g;
						else if (n === 4) r = v;
						else throw TypeError("Unknown boolean type size: " + t);
						return this.fromWireType(r[e >> a]);
					},
					V: null
				});
			},
			f: function(e, t, n, r, i, a, o, s, c, l, u, d, f) {
				u = N(u), a = U(i, a), s &&= U(o, s), l &&= U(c, l), f = U(d, f);
				var p = ue(u);
				Le(p, function() {
					Ke("Cannot construct " + u + " due to unbound types", [r]);
				}), z([
					e,
					t,
					n
				], r ? [r] : [], function(t) {
					if (t = t[0], r) var n = t.N, i = n.X;
					else i = V.prototype;
					t = O(p, function() {
						if (Object.getPrototypeOf(this) !== o) throw new j("Use 'new' to construct " + u);
						if (c.Y === void 0) throw new j(u + " has no accessible constructor");
						var e = c.Y[arguments.length];
						if (e === void 0) throw new j("Tried to invoke ctor of " + u + " with invalid number of parameters (" + arguments.length + ") - expected (" + Object.keys(c.Y).toString() + ") parameters instead!");
						return e.apply(this, arguments);
					});
					var o = Object.create(i, { constructor: { value: t } });
					t.prototype = o;
					var c = new Re(u, t, o, f, n, a, s, l);
					n = new H(u, c, !0, !1), i = new H(u + "*", c, !1, !1);
					var d = new H(u + " const*", c, !1, !0);
					return Ce[e] = {
						pointerType: i,
						la: d
					}, Ue(p, t), [
						n,
						i,
						d
					];
				});
			},
			d: function(e, t, n, r, i, a, o) {
				var s = Je(n, r);
				t = N(t), a = U(i, a), z([], [e], function(e) {
					function r() {
						Ke("Cannot call " + i + " due to unbound types", s);
					}
					e = e[0];
					var i = e.name + "." + t;
					t.startsWith("@@") && (t = Symbol[t.substring(2)]);
					var c = e.N.constructor;
					return c[t] === void 0 ? (r.Z = n - 1, c[t] = r) : (Ie(c, t, i), c[t].S[n - 1] = r), z([], s, function(e) {
						return e = qe(i, [e[0], null].concat(e.slice(1)), null, a, o), c[t].S === void 0 ? (e.Z = n - 1, c[t] = e) : c[t].S[n - 1] = e, [];
					}), [];
				});
			},
			p: function(e, t, n, r, i, a) {
				0 < t || oe();
				var o = Je(t, n);
				i = U(r, i), z([], [e], function(e) {
					e = e[0];
					var n = "constructor " + e.name;
					if (e.N.Y === void 0 && (e.N.Y = []), e.N.Y[t - 1] !== void 0) throw new j("Cannot register multiple constructors with identical number of parameters (" + (t - 1) + ") for class '" + e.name + "'! Overload resolution is currently only performed using the parameter count, not actual type info!");
					return e.N.Y[t - 1] = () => {
						Ke("Cannot construct " + e.name + " due to unbound types", o);
					}, z([], o, function(r) {
						return r.splice(1, 0, null), e.N.Y[t - 1] = qe(n, r, null, i, a), [];
					}), [];
				});
			},
			a: function(e, t, n, r, i, a, o, s) {
				var c = Je(n, r);
				t = N(t), a = U(i, a), z([], [e], function(e) {
					function r() {
						Ke("Cannot call " + i + " due to unbound types", c);
					}
					e = e[0];
					var i = e.name + "." + t;
					t.startsWith("@@") && (t = Symbol[t.substring(2)]), s && e.N.ja.push(t);
					var l = e.N.X, u = l[t];
					return u === void 0 || u.S === void 0 && u.className !== e.name && u.Z === n - 2 ? (r.Z = n - 2, r.className = e.name, l[t] = r) : (Ie(l, t, i), l[t].S[n - 2] = r), z([], c, function(r) {
						return r = qe(i, r, e, a, o), l[t].S === void 0 ? (r.Z = n - 2, l[t] = r) : l[t].S[n - 2] = r, [];
					}), [];
				});
			},
			A: function(e, t) {
				t = N(t), B(e, {
					name: t,
					fromWireType: function(e) {
						var t = fe(e);
						return Ye(e), t;
					},
					toWireType: function(e, t) {
						return pe(t);
					},
					argPackAdvance: 8,
					readValueFromPointer: je,
					V: null
				});
			},
			n: function(e, t, n) {
				n = Pe(n), t = N(t), B(e, {
					name: t,
					fromWireType: function(e) {
						return e;
					},
					toWireType: function(e, t) {
						return t;
					},
					argPackAdvance: 8,
					readValueFromPointer: Ze(t, n),
					V: null
				});
			},
			e: function(e, t, n, r, i) {
				t = N(t), i === -1 && (i = 0xffffffff), i = Pe(n);
				var a = (e) => e;
				if (r === 0) {
					var o = 32 - 8 * n;
					a = (e) => e << o >>> o;
				}
				n = t.includes("unsigned") ? function(e, t) {
					return t >>> 0;
				} : function(e, t) {
					return t;
				}, B(e, {
					name: t,
					fromWireType: a,
					toWireType: n,
					argPackAdvance: 8,
					readValueFromPointer: Qe(t, i, r !== 0),
					V: null
				});
			},
			b: function(e, t, n) {
				function r(e) {
					e >>= 2;
					var t = y;
					return new i(p, t[e + 1], t[e]);
				}
				var i = [
					Int8Array,
					Uint8Array,
					Int16Array,
					Uint16Array,
					Int32Array,
					Uint32Array,
					Float32Array,
					Float64Array
				][t];
				n = N(n), B(e, {
					name: n,
					fromWireType: r,
					argPackAdvance: 8,
					readValueFromPointer: r
				}, { ua: !0 });
			},
			o: function(e, t) {
				t = N(t);
				var n = t === "std::string";
				B(e, {
					name: t,
					fromWireType: function(e) {
						var t = y[e >> 2], r = e + 4;
						if (n) for (var i = r, a = 0; a <= t; ++a) {
							var o = r + a;
							if (a == t || h[o] == 0) {
								if (i = i ? f(h, i, o - i) : "", s === void 0) var s = i;
								else s += "\0", s += i;
								i = o + 1;
							}
						}
						else {
							for (s = Array(t), a = 0; a < t; ++a) s[a] = String.fromCharCode(h[r + a]);
							s = s.join("");
						}
						return G(e), s;
					},
					toWireType: function(e, t) {
						t instanceof ArrayBuffer && (t = new Uint8Array(t));
						var r, i = typeof t == "string";
						if (i || t instanceof Uint8Array || t instanceof Uint8ClampedArray || t instanceof Int8Array || M("Cannot pass non-string to std::string"), n && i) {
							var a = 0;
							for (r = 0; r < t.length; ++r) {
								var o = t.charCodeAt(r);
								127 >= o ? a++ : 2047 >= o ? a += 2 : 55296 <= o && 57343 >= o ? (a += 4, ++r) : a += 3;
							}
							r = a;
						} else r = t.length;
						if (a = gt(4 + r + 1), o = a + 4, y[a >> 2] = r, n && i) {
							if (i = o, o = r + 1, r = h, 0 < o) {
								o = i + o - 1;
								for (var s = 0; s < t.length; ++s) {
									var c = t.charCodeAt(s);
									if (55296 <= c && 57343 >= c) {
										var l = t.charCodeAt(++s);
										c = 65536 + ((c & 1023) << 10) | l & 1023;
									}
									if (127 >= c) {
										if (i >= o) break;
										r[i++] = c;
									} else {
										if (2047 >= c) {
											if (i + 1 >= o) break;
											r[i++] = 192 | c >> 6;
										} else {
											if (65535 >= c) {
												if (i + 2 >= o) break;
												r[i++] = 224 | c >> 12;
											} else {
												if (i + 3 >= o) break;
												r[i++] = 240 | c >> 18, r[i++] = 128 | c >> 12 & 63;
											}
											r[i++] = 128 | c >> 6 & 63;
										}
										r[i++] = 128 | c & 63;
									}
								}
								r[i] = 0;
							}
						} else if (i) for (i = 0; i < r; ++i) s = t.charCodeAt(i), 255 < s && (G(o), M("String has UTF-16 code units that do not fit in 8 bits")), h[o + i] = s;
						else for (i = 0; i < r; ++i) h[o + i] = t[i];
						return e !== null && e.push(G, a), a;
					},
					argPackAdvance: 8,
					readValueFromPointer: je,
					V: function(e) {
						G(e);
					}
				});
			},
			i: function(e, t, n) {
				if (n = N(n), t === 2) var r = $e, i = et, a = tt, o = () => _, s = 1;
				else t === 4 && (r = nt, i = rt, a = it, o = () => y, s = 2);
				B(e, {
					name: n,
					fromWireType: function(e) {
						for (var n = y[e >> 2], i = o(), a, c = e + 4, l = 0; l <= n; ++l) {
							var u = e + 4 + l * t;
							(l == n || i[u >> s] == 0) && (c = r(c, u - c), a === void 0 ? a = c : (a += "\0", a += c), c = u + t);
						}
						return G(e), a;
					},
					toWireType: function(e, r) {
						typeof r != "string" && M("Cannot pass non-string to C++ string type " + n);
						var o = a(r), c = gt(4 + o + t);
						return y[c >> 2] = o >> s, i(r, c + 4, o + t), e !== null && e.push(G, c), c;
					},
					argPackAdvance: 8,
					readValueFromPointer: je,
					V: function(e) {
						G(e);
					}
				});
			},
			k: function(e, t, n, r, i, a) {
				ke[e] = {
					name: N(t),
					fa: U(n, r),
					W: U(i, a),
					ia: []
				};
			},
			h: function(e, t, n, r, i, a, o, s, c, l) {
				ke[e].ia.push({
					oa: N(t),
					ta: n,
					ra: U(r, i),
					sa: a,
					za: o,
					ya: U(s, c),
					Aa: l
				});
			},
			C: function(e, t) {
				t = N(t), B(e, {
					va: !0,
					name: t,
					argPackAdvance: 0,
					fromWireType: function() {},
					toWireType: function() {}
				});
			},
			s: function(e, t, n, r, i) {
				e = st[e], t = fe(t), n = ot(n);
				var a = [];
				return y[r >> 2] = pe(a), e(t, n, a, i);
			},
			t: function(e, t, n, r) {
				e = st[e], t = fe(t), n = ot(n), e(t, n, null, r);
			},
			g: Ye,
			m: function(e, t) {
				var n = lt(e, t), r = n[0];
				t = r.name + "_$" + n.slice(1).map(function(e) {
					return e.name;
				}).join("_") + "$";
				var i = ut[t];
				if (i !== void 0) return i;
				var a = Array(e - 1);
				return i = ct((t, i, o, s) => {
					for (var c = 0, l = 0; l < e - 1; ++l) a[l] = n[l + 1].readValueFromPointer(s + c), c += n[l + 1].argPackAdvance;
					for (t = t[i].apply(t, a), l = 0; l < e - 1; ++l) n[l + 1].ma && n[l + 1].ma(a[l]);
					if (!r.va) return r.toWireType(o, t);
				}), ut[t] = i;
			},
			D: function(e) {
				4 < e && (k[e].ga += 1);
			},
			r: function(e) {
				Ae(fe(e)), Ye(e);
			},
			c: function() {
				oe("");
			},
			x: function(e, t, n) {
				h.copyWithin(e, t, t + n);
			},
			w: function(e) {
				var t = h.length;
				if (e >>>= 0, 0x80000000 < e) return !1;
				for (var n = 1; 4 >= n; n *= 2) {
					var r = t * (1 + .2 / n);
					r = Math.min(r, e + 0x6000000);
					var i = Math;
					r = Math.max(e, r), i = i.min.call(i, 0x80000000, r + (65536 - r % 65536) % 65536);
					e: {
						try {
							u.grow(i - p.byteLength + 65535 >>> 16), x();
							var a = 1;
							break e;
						} catch {}
						a = void 0;
					}
					if (a) return !0;
				}
				return !1;
			},
			z: function() {
				return 52;
			},
			u: function() {
				return 70;
			},
			y: function(e, t, n, r) {
				for (var i = 0, a = 0; a < n; a++) {
					var o = y[t >> 2], l = y[t + 4 >> 2];
					t += 8;
					for (var u = 0; u < l; u++) {
						var d = h[o + u], p = dt[e];
						d === 0 || d === 10 ? ((e === 1 ? s : c)(f(p, 0)), p.length = 0) : p.push(d);
					}
					i += l;
				}
				return y[r >> 2] = i, 0;
			}
		};
		(function() {
			function e(e) {
				n.asm = e.exports, u = n.asm.E, x(), S = n.asm.J, te.unshift(n.asm.F), ie--, n.monitorRunDependencies && n.monitorRunDependencies(ie), ie == 0 && (w !== null && (clearInterval(w), w = null), ae && (e = ae, ae = null, e()));
			}
			function t(t) {
				e(t.instance);
			}
			function r(e) {
				return le().then(function(e) {
					return WebAssembly.instantiate(e, a);
				}).then(function(e) {
					return e;
				}).then(e, function(e) {
					c("failed to asynchronously prepare wasm: " + e), oe(e);
				});
			}
			var a = { a: mt };
			if (ie++, n.monitorRunDependencies && n.monitorRunDependencies(ie), n.instantiateWasm) try {
				return n.instantiateWasm(a, e);
			} catch (e) {
				c("Module.instantiateWasm callback failed with error: " + e), i(e);
			}
			return (function() {
				return l || typeof WebAssembly.instantiateStreaming != "function" || se(T) || typeof fetch != "function" ? r(t) : fetch(T, { credentials: "same-origin" }).then(function(e) {
					return WebAssembly.instantiateStreaming(e, a).then(t, function(e) {
						return c("wasm streaming compile failed: " + e), c("falling back to ArrayBuffer instantiation"), r(t);
					});
				});
			})().catch(i), {};
		})(), n.___wasm_call_ctors = function() {
			return (n.___wasm_call_ctors = n.asm.F).apply(null, arguments);
		};
		var ht = n.___getTypeName = function() {
			return (ht = n.___getTypeName = n.asm.G).apply(null, arguments);
		};
		n.__embind_initialize_bindings = function() {
			return (n.__embind_initialize_bindings = n.asm.H).apply(null, arguments);
		};
		var gt = n._malloc = function() {
			return (gt = n._malloc = n.asm.I).apply(null, arguments);
		}, G = n._free = function() {
			return (G = n._free = n.asm.K).apply(null, arguments);
		};
		n.dynCall_jiji = function() {
			return (n.dynCall_jiji = n.asm.L).apply(null, arguments);
		};
		var _t;
		ae = function e() {
			_t || vt(), _t || (ae = e);
		};
		function vt() {
			function e() {
				if (!_t && (_t = !0, n.calledRun = !0, !d)) {
					if (D(te), r(n), n.onRuntimeInitialized && n.onRuntimeInitialized(), n.postRun) for (typeof n.postRun == "function" && (n.postRun = [n.postRun]); n.postRun.length;) {
						var e = n.postRun.shift();
						ne.unshift(e);
					}
					D(ne);
				}
			}
			if (!(0 < ie)) {
				if (n.preRun) for (typeof n.preRun == "function" && (n.preRun = [n.preRun]); n.preRun.length;) re();
				D(C), 0 < ie || (n.setStatus ? (n.setStatus("Running..."), setTimeout(function() {
					setTimeout(function() {
						n.setStatus("");
					}, 1), e();
				}, 1)) : e());
			}
		}
		if (n.preInit) for (typeof n.preInit == "function" && (n.preInit = [n.preInit]); 0 < n.preInit.length;) n.preInit.pop()();
		return vt(), t.ready;
	});
})(), xt = /*#__PURE__*/ function(e) {
	return e[e.Auto = 0] = "Auto", e[e.FlexStart = 1] = "FlexStart", e[e.Center = 2] = "Center", e[e.FlexEnd = 3] = "FlexEnd", e[e.Stretch = 4] = "Stretch", e[e.Baseline = 5] = "Baseline", e[e.SpaceBetween = 6] = "SpaceBetween", e[e.SpaceAround = 7] = "SpaceAround", e[e.SpaceEvenly = 8] = "SpaceEvenly", e;
}({}), St = /*#__PURE__*/ function(e) {
	return e[e.BorderBox = 0] = "BorderBox", e[e.ContentBox = 1] = "ContentBox", e;
}({}), Ct = /*#__PURE__*/ function(e) {
	return e[e.Width = 0] = "Width", e[e.Height = 1] = "Height", e;
}({}), wt = /*#__PURE__*/ function(e) {
	return e[e.Inherit = 0] = "Inherit", e[e.LTR = 1] = "LTR", e[e.RTL = 2] = "RTL", e;
}({}), Tt = /*#__PURE__*/ function(e) {
	return e[e.Flex = 0] = "Flex", e[e.None = 1] = "None", e[e.Contents = 2] = "Contents", e;
}({}), K = /*#__PURE__*/ function(e) {
	return e[e.Left = 0] = "Left", e[e.Top = 1] = "Top", e[e.Right = 2] = "Right", e[e.Bottom = 3] = "Bottom", e[e.Start = 4] = "Start", e[e.End = 5] = "End", e[e.Horizontal = 6] = "Horizontal", e[e.Vertical = 7] = "Vertical", e[e.All = 8] = "All", e;
}({}), Et = /*#__PURE__*/ function(e) {
	return e[e.None = 0] = "None", e[e.StretchFlexBasis = 1] = "StretchFlexBasis", e[e.AbsolutePositionWithoutInsetsExcludesPadding = 2] = "AbsolutePositionWithoutInsetsExcludesPadding", e[e.AbsolutePercentAgainstInnerSize = 4] = "AbsolutePercentAgainstInnerSize", e[e.All = 0x7fffffff] = "All", e[e.Classic = 0x7ffffffe] = "Classic", e;
}({}), Dt = /*#__PURE__*/ function(e) {
	return e[e.WebFlexBasis = 0] = "WebFlexBasis", e;
}({}), Ot = /*#__PURE__*/ function(e) {
	return e[e.Column = 0] = "Column", e[e.ColumnReverse = 1] = "ColumnReverse", e[e.Row = 2] = "Row", e[e.RowReverse = 3] = "RowReverse", e;
}({}), kt = /*#__PURE__*/ function(e) {
	return e[e.Column = 0] = "Column", e[e.Row = 1] = "Row", e[e.All = 2] = "All", e;
}({}), At = /*#__PURE__*/ function(e) {
	return e[e.FlexStart = 0] = "FlexStart", e[e.Center = 1] = "Center", e[e.FlexEnd = 2] = "FlexEnd", e[e.SpaceBetween = 3] = "SpaceBetween", e[e.SpaceAround = 4] = "SpaceAround", e[e.SpaceEvenly = 5] = "SpaceEvenly", e;
}({}), jt = /*#__PURE__*/ function(e) {
	return e[e.Error = 0] = "Error", e[e.Warn = 1] = "Warn", e[e.Info = 2] = "Info", e[e.Debug = 3] = "Debug", e[e.Verbose = 4] = "Verbose", e[e.Fatal = 5] = "Fatal", e;
}({}), Mt = /*#__PURE__*/ function(e) {
	return e[e.Undefined = 0] = "Undefined", e[e.Exactly = 1] = "Exactly", e[e.AtMost = 2] = "AtMost", e;
}({}), Nt = /*#__PURE__*/ function(e) {
	return e[e.Default = 0] = "Default", e[e.Text = 1] = "Text", e;
}({}), Pt = /*#__PURE__*/ function(e) {
	return e[e.Visible = 0] = "Visible", e[e.Hidden = 1] = "Hidden", e[e.Scroll = 2] = "Scroll", e;
}({}), Ft = /*#__PURE__*/ function(e) {
	return e[e.Static = 0] = "Static", e[e.Relative = 1] = "Relative", e[e.Absolute = 2] = "Absolute", e;
}({}), q = /*#__PURE__*/ function(e) {
	return e[e.Undefined = 0] = "Undefined", e[e.Point = 1] = "Point", e[e.Percent = 2] = "Percent", e[e.Auto = 3] = "Auto", e;
}({}), It = /*#__PURE__*/ function(e) {
	return e[e.NoWrap = 0] = "NoWrap", e[e.Wrap = 1] = "Wrap", e[e.WrapReverse = 2] = "WrapReverse", e;
}({}), Lt = {
	ALIGN_AUTO: xt.Auto,
	ALIGN_FLEX_START: xt.FlexStart,
	ALIGN_CENTER: xt.Center,
	ALIGN_FLEX_END: xt.FlexEnd,
	ALIGN_STRETCH: xt.Stretch,
	ALIGN_BASELINE: xt.Baseline,
	ALIGN_SPACE_BETWEEN: xt.SpaceBetween,
	ALIGN_SPACE_AROUND: xt.SpaceAround,
	ALIGN_SPACE_EVENLY: xt.SpaceEvenly,
	BOX_SIZING_BORDER_BOX: St.BorderBox,
	BOX_SIZING_CONTENT_BOX: St.ContentBox,
	DIMENSION_WIDTH: Ct.Width,
	DIMENSION_HEIGHT: Ct.Height,
	DIRECTION_INHERIT: wt.Inherit,
	DIRECTION_LTR: wt.LTR,
	DIRECTION_RTL: wt.RTL,
	DISPLAY_FLEX: Tt.Flex,
	DISPLAY_NONE: Tt.None,
	DISPLAY_CONTENTS: Tt.Contents,
	EDGE_LEFT: K.Left,
	EDGE_TOP: K.Top,
	EDGE_RIGHT: K.Right,
	EDGE_BOTTOM: K.Bottom,
	EDGE_START: K.Start,
	EDGE_END: K.End,
	EDGE_HORIZONTAL: K.Horizontal,
	EDGE_VERTICAL: K.Vertical,
	EDGE_ALL: K.All,
	ERRATA_NONE: Et.None,
	ERRATA_STRETCH_FLEX_BASIS: Et.StretchFlexBasis,
	ERRATA_ABSOLUTE_POSITION_WITHOUT_INSETS_EXCLUDES_PADDING: Et.AbsolutePositionWithoutInsetsExcludesPadding,
	ERRATA_ABSOLUTE_PERCENT_AGAINST_INNER_SIZE: Et.AbsolutePercentAgainstInnerSize,
	ERRATA_ALL: Et.All,
	ERRATA_CLASSIC: Et.Classic,
	EXPERIMENTAL_FEATURE_WEB_FLEX_BASIS: Dt.WebFlexBasis,
	FLEX_DIRECTION_COLUMN: Ot.Column,
	FLEX_DIRECTION_COLUMN_REVERSE: Ot.ColumnReverse,
	FLEX_DIRECTION_ROW: Ot.Row,
	FLEX_DIRECTION_ROW_REVERSE: Ot.RowReverse,
	GUTTER_COLUMN: kt.Column,
	GUTTER_ROW: kt.Row,
	GUTTER_ALL: kt.All,
	JUSTIFY_FLEX_START: At.FlexStart,
	JUSTIFY_CENTER: At.Center,
	JUSTIFY_FLEX_END: At.FlexEnd,
	JUSTIFY_SPACE_BETWEEN: At.SpaceBetween,
	JUSTIFY_SPACE_AROUND: At.SpaceAround,
	JUSTIFY_SPACE_EVENLY: At.SpaceEvenly,
	LOG_LEVEL_ERROR: jt.Error,
	LOG_LEVEL_WARN: jt.Warn,
	LOG_LEVEL_INFO: jt.Info,
	LOG_LEVEL_DEBUG: jt.Debug,
	LOG_LEVEL_VERBOSE: jt.Verbose,
	LOG_LEVEL_FATAL: jt.Fatal,
	MEASURE_MODE_UNDEFINED: Mt.Undefined,
	MEASURE_MODE_EXACTLY: Mt.Exactly,
	MEASURE_MODE_AT_MOST: Mt.AtMost,
	NODE_TYPE_DEFAULT: Nt.Default,
	NODE_TYPE_TEXT: Nt.Text,
	OVERFLOW_VISIBLE: Pt.Visible,
	OVERFLOW_HIDDEN: Pt.Hidden,
	OVERFLOW_SCROLL: Pt.Scroll,
	POSITION_TYPE_STATIC: Ft.Static,
	POSITION_TYPE_RELATIVE: Ft.Relative,
	POSITION_TYPE_ABSOLUTE: Ft.Absolute,
	UNIT_UNDEFINED: q.Undefined,
	UNIT_POINT: q.Point,
	UNIT_PERCENT: q.Percent,
	UNIT_AUTO: q.Auto,
	WRAP_NO_WRAP: It.NoWrap,
	WRAP_WRAP: It.Wrap,
	WRAP_WRAP_REVERSE: It.WrapReverse
};
// node_modules/yoga-layout/dist/src/wrapAssembly.js
function Rt(e) {
	function t(e, t, n) {
		let r = e[t];
		e[t] = function() {
			var e = [...arguments];
			return n.call(this, r, ...e);
		};
	}
	for (let n of [
		"setPosition",
		"setMargin",
		"setFlexBasis",
		"setWidth",
		"setHeight",
		"setMinWidth",
		"setMinHeight",
		"setMaxWidth",
		"setMaxHeight",
		"setPadding",
		"setGap"
	]) {
		let r = {
			[q.Point]: e.Node.prototype[n],
			[q.Percent]: e.Node.prototype[`${n}Percent`],
			[q.Auto]: e.Node.prototype[`${n}Auto`]
		};
		t(e.Node.prototype, n, function(e) {
			var t = [...arguments].slice(1);
			let i = t.pop(), a, o;
			if (i === "auto") a = q.Auto, o = void 0;
			else if (typeof i == "object") a = i.unit, o = i.valueOf();
			else if (a = typeof i == "string" && i.endsWith("%") ? q.Percent : q.Point, o = parseFloat(i), i !== void 0 && !Number.isNaN(i) && Number.isNaN(o)) throw Error(`Invalid value ${i} for ${n}`);
			if (!r[a]) throw Error(`Failed to execute "${n}": Unsupported unit '${i}'`);
			return o === void 0 ? r[a].call(this, ...t) : r[a].call(this, ...t, o);
		});
	}
	function n(t) {
		return e.MeasureCallback.implement({ measure: function() {
			let { width: e, height: n } = t(...arguments);
			return {
				width: e ?? NaN,
				height: n ?? NaN
			};
		} });
	}
	t(e.Node.prototype, "setMeasureFunc", function(e, t) {
		return t ? e.call(this, n(t)) : this.unsetMeasureFunc();
	});
	function r(t) {
		return e.DirtiedCallback.implement({ dirtied: t });
	}
	return t(e.Node.prototype, "setDirtiedFunc", function(e, t) {
		e.call(this, r(t));
	}), t(e.Config.prototype, "free", function() {
		e.Config.destroy(this);
	}), t(e.Node, "create", (t, n) => n ? e.Node.createWithConfig(n) : e.Node.createDefault()), t(e.Node.prototype, "free", function() {
		e.Node.destroy(this);
	}), t(e.Node.prototype, "freeRecursive", function() {
		for (let e = 0, t = this.getChildCount(); e < t; ++e) this.getChild(0).freeRecursive();
		this.free();
	}), t(e.Node.prototype, "calculateLayout", function(e) {
		let t = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : NaN, n = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : NaN, r = arguments.length > 3 && arguments[3] !== void 0 ? arguments[3] : wt.LTR;
		return e.call(this, t, n, r);
	}), {
		Config: e.Config,
		Node: e.Node,
		...Lt
	};
}
// node_modules/yoga-layout/dist/src/load.js
async function zt() {
	return Rt(await bt());
}
// node_modules/@pmndrs/uikit/dist/clipping.js
var Bt = Math.cos(.25 * Math.PI), Vt = [
	new x(),
	new x(),
	new x(),
	new x()
], Ht = new E(), Ut = class {
	planes;
	facePlane;
	originalCenter;
	constructor(e, t, n, r, i) {
		this.originalCenter = new E(t, n, 0).applyMatrix4(e), this.facePlane = new x(new E(0, 0, 1), 0).applyMatrix4(e);
		let a = r / 2, o = i / 2, s = n + o, c = t + a, l = -n + o, u = -t + a;
		this.planes = [
			new x(new E(0, -1, 0), l).applyMatrix4(e),
			new x(new E(-1, 0, 0), u).applyMatrix4(e),
			new x(new E(0, 1, 0), s).applyMatrix4(e),
			new x(new E(1, 0, 0), c).applyMatrix4(e)
		];
	}
	min({ planes: e }) {
		for (let t = 0; t < 4; t++) {
			let n = this.facePlane, r = e[t], i = n.normal.dot(r.normal);
			if (Math.abs(i) > .99) return this;
			let a = Vt[t];
			if (Math.abs(i) < .01) {
				a.copy(r);
				continue;
			}
			a.normal.crossVectors(n.normal, r.normal).normalize().cross(n.normal).negate();
			let o = 1 - i * i, s = (n.constant - r.constant * i) / o, c = (r.constant - n.constant * i) / o;
			Ht.copy(n.normal).multiplyScalar(s).addScaledVector(r.normal, c), a.constant = -Ht.dot(a.normal);
		}
		let t = this.planes[0].normal;
		for (; Vt[0].normal.dot(t) > Bt;) break;
		for (let t = 0; t < 4; t++) {
			let n = this.planes[t], r = (t + 0) % 4;
			Vt[r].distanceToPoint(this.originalCenter) < n.distanceToPoint(this.originalCenter) && n.copy(e[r]);
		}
		return this;
	}
	toArray(e, t) {
		for (let n = 0; n < 4; n++) {
			let { normal: r, constant: i } = this.planes[n];
			r.toArray(e, t), e[t + 3] = i, t += 4;
		}
	}
}, Wt = [
	new E(),
	new E(),
	new E(),
	new E()
], Gt = [
	[-.5, -.5],
	[.5, -.5],
	[.5, .5],
	[-.5, .5]
];
function Kt(e, t, n, r) {
	return L(() => {
		let i = e.value;
		if (i == null) return !1;
		let a = n.value;
		if (a == null) return !0;
		let o = t.value, s = i.clippingRect.value;
		if (s == null || o == null) return !1;
		let [c, l] = a, u = r.value;
		for (let e = 0; e < 4; e++) {
			let [t, n] = Gt[e];
			Wt[e].set(t * u * c, n * u * l, 0).applyMatrix4(o);
		}
		let { planes: d } = s, f;
		for (let e = 0; e < 4; e++) {
			let t = d[e];
			f = !0;
			for (let e = 0; e < 4; e++) {
				let n = Wt[e];
				t.distanceToPoint(n) >= 0 && (f = !1);
			}
			if (f) return !0;
		}
		return !1;
	});
}
function qt(e, { overflow: t, borderInset: n, size: r }, i, a) {
	return L(() => {
		let o = e.value, s = a?.value;
		if (o == null || t.value === Pt.Visible) return s;
		let c = r.value, l = n.value;
		if (c == null || l == null) return;
		let [u, d] = c, [f, p, m, h] = l, g = i.value, _ = new Ut(o, (p - h) * g / 2, (f - m) * g / 2, (u - h - p) * g, (d - f - m) * g);
		return s != null && _.min(s), _;
	});
}
var Jt = new x(new E(-1, 0, 0), 2 ** 53 - 1), Yt = /* @__PURE__ */ new Float32Array(16);
for (let e = 0; e < 4; e++) Jt.normal.toArray(Yt, e * 4), Yt[e * 4 + 3] = Jt.constant;
new x();
// node_modules/@pmndrs/uikit/dist/panel/instance/panel.js
var Xt = class {
	group;
	minorIndex;
	matrix;
	size;
	borderInset;
	clippingRect;
	materialConfig;
	indexInBucket;
	bucket;
	insertedIntoGroup = !1;
	active = P(!1);
	abortController;
	constructor(e, t, n, r, i, a, o, s, c, l) {
		this.group = t, this.minorIndex = n, this.matrix = r, this.size = i, this.borderInset = a, this.clippingRect = o, this.materialConfig = c;
		let u = c.setters;
		Z(() => {
			if (s.value && this.active.value) return e.subscribePropertyKeys((t) => {
				c.hasProperty(t) && Z(() => {
					let n = this.getIndexInBuffer();
					if (n == null) return;
					let { instanceData: r, instanceDataOnUpdate: a, root: o } = this.group;
					u[t](r.array, r.itemSize * n, e.value[t], i, e.signal.opacity, a), o.requestRender?.();
				}, l);
			});
		}, l);
		let d = c.computedIsVisibile(e, a, i, s);
		Z(() => {
			d.value ? this.requestShow() : this.hide();
		}, l), l.addEventListener("abort", () => this.hide());
	}
	setIndexInBucket(e) {
		this.indexInBucket = e;
	}
	getIndexInBuffer() {
		if (this.bucket != null && this.indexInBucket != null) return this.bucket.offset + this.indexInBucket;
	}
	activate(e, t) {
		this.bucket = e, this.indexInBucket = t, this.active.value = !0, this.abortController = new AbortController(), Z(() => {
			let e = this.matrix.value;
			if (e == null) return;
			let t = this.getIndexInBuffer();
			if (t == null) return;
			let n = t * 16, { instanceMatrix: r, root: i } = this.group;
			e.toArray(r.array, n), r.addUpdateRange(n, 16), r.needsUpdate = !0, i.requestRender?.();
		}, this.abortController.signal), Z(() => {
			let e = this.getIndexInBuffer(), t = this.size.value;
			if (e == null || t == null) return;
			let [n, r] = t, { instanceData: i, root: a } = this.group, { array: o } = i, s = e * 16 + 14;
			o[s] = n, o[s + 1] = r, i.addUpdateRange(s, 2), i.needsUpdate = !0, a.requestRender?.();
		}, this.abortController.signal), Z(() => {
			let e = this.getIndexInBuffer(), t = this.borderInset.value;
			if (e == null || t == null) return;
			let { instanceData: n, root: r } = this.group, i = e * 16 + 0;
			n.array.set(t, i), n.addUpdateRange(i, 4), n.needsUpdate = !0, r.requestRender?.();
		}, this.abortController.signal), Z(() => {
			let e = this.getIndexInBuffer();
			if (e == null) return;
			let { instanceClipping: t, root: n } = this.group, r = e * 16, i = this.clippingRect?.value;
			i == null ? t.array.set(Yt, r) : i.toArray(t.array, r), t.addUpdateRange(r, 16), t.needsUpdate = !0, n.requestRender?.();
		}, this.abortController.signal);
	}
	requestShow() {
		this.insertedIntoGroup || (this.insertedIntoGroup = !0, this.group.insert(this.minorIndex, this));
	}
	hide() {
		this.insertedIntoGroup && (this.active.value = !1, this.group.delete(this.minorIndex, this.indexInBucket, this), this.insertedIntoGroup = !1, this.bucket = void 0, this.indexInBucket = void 0, this.abortController?.abort(), this.abortController = void 0);
	}
};
// node_modules/@pmndrs/uikit/dist/panel/instance/properties.js
function Zt(e) {
	return L(() => ({
		panelMaterialClass: Re(e.value.panelMaterialClass),
		castShadow: e.value.castShadow,
		receiveShadow: e.value.receiveShadow,
		depthWrite: e.value.depthWrite ?? !1,
		depthTest: e.value.depthTest,
		renderOrder: W(e.value.renderOrder ?? 0)
	}));
}
// node_modules/@pmndrs/uikit/dist/panel/instance/setup.js
function Qt(e, t, n, r, i, a, o, s, c, l, u) {
	Z(() => {
		let u = e.enabled.value, d = n.value;
		if (!u || d == null) return;
		let f = new AbortController();
		return new Xt(e, t.value.panelGroupManager.getGroup(d, r.value), d.patchIndex, i, a, o, s, c, l, f.signal), () => f.abort();
	}, u);
}
// node_modules/@pmndrs/uikit/dist/panel/material/color.js
var $t = new i(), en = /^rgba\((\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\)$/, tn = /^#(?:([0-9a-f]{3})([0-9a-f])|([0-9a-f]{6})([0-9a-f]{2}))$/i;
function nn(e, t, n, r, i) {
	let a;
	if (Array.isArray(n)) {
		for (let r = 0; r < n.length; r++) e[r + t] = n[r];
		e[t + 3] = (n.length === 3 ? 1 : e[t + 3]) * r;
	} else if (n === "transparent") e.fill(0, t, t + 4);
	else if (typeof n == "string" && (a = n.match(en)) != null) {
		for (let n = 0; n < 3; n++) e[n + t] = parseFloat(a[n + 1]) / 255;
		e[3 + t] = parseFloat(a[4]) * r;
	} else if (typeof n == "string" && (a = n.match(tn)) != null) {
		let n = a[1] ?? a[3], i = a[2] == null ? a[4] : `${a[2]}${a[2]}`;
		$t.set(`#${n}`).toArray(e, t), e[t + 3] = Number.parseInt(i, 16) / 255 * r;
	} else $t.set(n).toArray(e, t), e[t + 3] = r;
	i?.(t, 4);
}
// node_modules/@pmndrs/uikit/dist/text/utils.js
function rn(e, t) {
	return e.xoffset * t;
}
function an(e, t, n, r) {
	return n == null ? 0 : e.getKerning(n, r.id) * t;
}
function J(e, t, n) {
	let [r, i] = n?.component.size.value ?? [];
	return ft(e, t, r, i);
}
function on(e, t, n) {
	return (n?.yoffset ?? 0) * e + (t - e) / 2;
}
function sn(e, t, n) {
	return t.xadvance * e + n;
}
function cn(e) {
	return e;
}
function ln(e, t) {
	return Math.max(e, 1) * t;
}
// node_modules/@pmndrs/uikit/dist/panel/material/data.js
var un = {
	backgroundColor: (e, t, n, r, i, a) => nn(e, t + 4, n, J(i.value, () => 1), a),
	borderBottomLeftRadius: (e, t, n, { value: r }, i, a) => {
		r != null && dn(e, t + 8, 0, n, r[1], a);
	},
	borderBottomRightRadius: (e, t, n, { value: r }, i, a) => r != null && dn(e, t + 8, 1, n, r[1], a),
	borderTopRightRadius: (e, t, n, { value: r }, i, a) => r != null && dn(e, t + 8, 2, n, r[1], a),
	borderTopLeftRadius: (e, t, n, { value: r }, i, a) => r != null && dn(e, t + 8, 3, n, r[1], a),
	borderColor: (e, t, n, r, i, a) => nn(e, t + 9, n, J(i.value, () => 1), a),
	borderBend: (e, t, n, r, i, a) => fn(e, t + 13, J(n, () => 1), a)
};
function dn(e, t, n, r, i, a) {
	mn(e, t, n, J(r, () => i), i), a?.(t, 1);
}
function fn(e, t, n, r) {
	e[t] = n, r?.(t, 1);
}
function pn(e, t, n) {
	let r = 50 ** t;
	return e + (n - Math.floor(e / r) % 50) * r;
}
function mn(e, t, n, r, i) {
	e[t] = pn(e[t], n, i === 0 ? 0 : u.clamp(Math.ceil((r ?? 0) / i * 100), 0, 49));
}
// node_modules/@pmndrs/uikit/dist/panel/material/config.js
var hn = {
	backgroundColor: "transparent",
	borderColor: "transparent",
	borderBottomLeftRadius: 0,
	borderTopLeftRadius: 0,
	borderBottomRightRadius: 0,
	borderTopRightRadius: 0,
	borderBend: 0
}, gn = 1, _n;
function vn() {
	if (_n == null) {
		let e = {};
		for (let t in hn) e[t] = t;
		_n = bn(e);
	}
	return _n;
}
var yn = [
	0,
	0,
	0,
	0
];
function bn(e, t) {
	let n = {
		...hn,
		...t
	}, r = {};
	for (let t in e) {
		let i = un[t], a = n[t];
		r[e[t]] = (e, t, n, r, o, s) => i(e, t, n ?? a, r, o, s);
	}
	let i = /* @__PURE__ */ new Float32Array(16);
	return nn(i, 4, n.backgroundColor, gn, void 0), nn(i, 9, n.borderColor, gn, void 0), i[13] = n.borderBend, {
		hasProperty: (e) => e in r,
		defaultData: i,
		setters: r,
		computedIsVisibile: (t, r, i, a) => L(() => {
			let o = r.value, s = i.value;
			if (o == null || s == null) return !1;
			let c = e.backgroundColor == null ? n.backgroundColor : t.value[e.backgroundColor] ?? n.backgroundColor, l = e.borderColor == null ? n.borderColor : t.value[e.borderColor] ?? n.borderColor, u = J(t.value.opacity ?? gn, () => 1);
			nn(yn, 0, c ?? n.backgroundColor, u);
			let [d, f] = s, p = d > 0 && f > 0 && yn[3] > 0;
			nn(yn, 0, l ?? n.borderColor, u);
			let m = o.some((e) => e > 0) && yn[3] > 0;
			return !p && !m ? !1 : a.value;
		})
	};
}
// node_modules/@pmndrs/uikit/dist/flex/setter.js
function xn(e, t, n) {
	if (t == null) return n;
	let r = e[t];
	if (r == null) throw Error(`unexpected value ${t}, expected ${Object.keys(e).join(", ")}`);
	return r;
}
function Y(e, t) {
	let [n, r] = t.component.size.value ?? [0, 0];
	return mt(e, n, r);
}
function Sn(e) {
	return e == null ? void 0 : pt(e);
}
var Cn = {
	static: 0,
	relative: 1,
	absolute: 2
}, wn = {
	auto: 0,
	"flex-start": 1,
	center: 2,
	"flex-end": 3,
	stretch: 4,
	baseline: 5,
	"space-between": 6,
	"space-around": 7,
	"space-evenly": 8
}, Tn = {
	column: 0,
	"column-reverse": 1,
	row: 2,
	"row-reverse": 3
}, En = {
	"no-wrap": 0,
	wrap: 1,
	"wrap-reverse": 2
}, Dn = {
	"flex-start": 0,
	center: 1,
	"flex-end": 2,
	"space-between": 3,
	"space-around": 4,
	"space-evenly": 5
}, On = {
	visible: 0,
	hidden: 1,
	scroll: 2
}, kn = {
	flex: 0,
	none: 1,
	contents: 2
}, An = {
	positionType: (e, t, n) => {
		t.setPositionType(xn(Cn, n, 1));
	},
	positionTop: (e, t, n) => {
		n === "auto" ? t.setPositionAuto(1) : t.setPosition(1, Y(n, e));
	},
	positionLeft: (e, t, n) => {
		n === "auto" ? t.setPositionAuto(0) : t.setPosition(0, Y(n, e));
	},
	positionRight: (e, t, n) => {
		n === "auto" ? t.setPositionAuto(2) : t.setPosition(2, Y(n, e));
	},
	positionBottom: (e, t, n) => {
		n === "auto" ? t.setPositionAuto(3) : t.setPosition(3, Y(n, e));
	},
	alignContent: (e, t, n) => {
		t.setAlignContent(xn(wn, n, 4));
	},
	alignItems: (e, t, n) => {
		t.setAlignItems(xn(wn, n, 4));
	},
	alignSelf: (e, t, n) => {
		t.setAlignSelf(xn(wn, n, 0));
	},
	flexDirection: (e, t, n) => {
		t.setFlexDirection(xn(Tn, n, 2));
	},
	flexWrap: (e, t, n) => {
		t.setFlexWrap(xn(En, n, 0));
	},
	justifyContent: (e, t, n) => {
		t.setJustifyContent(xn(Dn, n, 0));
	},
	marginTop: (e, t, n) => {
		n === "auto" ? t.setMarginAuto(1) : t.setMargin(1, Y(n, e));
	},
	marginLeft: (e, t, n) => {
		n === "auto" ? t.setMarginAuto(0) : t.setMargin(0, Y(n, e));
	},
	marginRight: (e, t, n) => {
		n === "auto" ? t.setMarginAuto(2) : t.setMargin(2, Y(n, e));
	},
	marginBottom: (e, t, n) => {
		n === "auto" ? t.setMarginAuto(3) : t.setMargin(3, Y(n, e));
	},
	flexBasis: (e, t, n) => {
		n === "auto" ? t.setFlexBasisAuto() : t.setFlexBasis(Y(n, e) ?? NaN);
	},
	flexGrow: (e, t, n) => {
		t.setFlexGrow(Sn(n) ?? 0);
	},
	flexShrink: (e, t, n) => {
		t.setFlexShrink(Sn(n) ?? 1);
	},
	width: (e, t, n) => {
		n === "auto" ? t.setWidthAuto() : t.setWidth(Y(n, e) ?? NaN);
	},
	height: (e, t, n) => {
		n === "auto" ? t.setHeightAuto() : t.setHeight(Y(n, e) ?? NaN);
	},
	minWidth: (e, t, n) => {
		t.setMinWidth(Y(n, e));
	},
	minHeight: (e, t, n) => {
		t.setMinHeight(Y(n, e));
	},
	maxWidth: (e, t, n) => {
		t.setMaxWidth(Y(n, e));
	},
	maxHeight: (e, t, n) => {
		t.setMaxHeight(Y(n, e));
	},
	boxSizing: (e, t, n) => {
		t.setBoxSizing(Sn(n) ?? 0);
	},
	aspectRatio: (e, t, n) => {
		t.setAspectRatio(Sn(n));
	},
	borderTopWidth: (e, t, n) => {
		t.setBorder(1, Sn(n));
	},
	borderLeftWidth: (e, t, n) => {
		t.setBorder(0, Sn(n));
	},
	borderRightWidth: (e, t, n) => {
		t.setBorder(2, Sn(n));
	},
	borderBottomWidth: (e, t, n) => {
		t.setBorder(3, Sn(n));
	},
	overflow: (e, t, n) => {
		t.setOverflow(xn(On, n, 0));
	},
	display: (e, t, n) => {
		t.setDisplay(xn(kn, n, 0));
	},
	paddingTop: (e, t, n) => {
		t.setPadding(1, Y(n, e));
	},
	paddingLeft: (e, t, n) => {
		t.setPadding(0, Y(n, e));
	},
	paddingRight: (e, t, n) => {
		t.setPadding(2, Y(n, e));
	},
	paddingBottom: (e, t, n) => {
		t.setPadding(3, Y(n, e));
	},
	gapRow: (e, t, n) => {
		t.setGap(1, Y(n, e));
	},
	gapColumn: (e, t, n) => {
		t.setGap(0, Y(n, e));
	},
	direction: (e, t, n) => {
		t.setDirection(Sn(n) ?? 0);
	}
};
function jn(e) {
	let t = e.create();
	return t.setUseWebDefaults(!0), t.setPointScaleFactor(100), t.setExperimentalFeatureEnabled(Dt.WebFlexBasis, !0), t;
}
var Mn = P(void 0);
zt().then(({ Node: e, Config: t }) => {
	let n = jn(t);
	Mn.value = () => e.create(n);
}).catch(console.error);
var Nn = () => Mn.value?.();
// node_modules/@pmndrs/uikit/dist/flex/node.js
function Pn(e) {
	return e === "measureFunc" || e in An;
}
var Fn = class {
	component;
	children = [];
	yogaNode;
	layoutChangeListeners = /* @__PURE__ */ new Set();
	customLayouting;
	active = P(!1);
	constructor(e) {
		this.component = e, Z(() => {
			let e = Nn();
			if (e != null) return this.yogaNode = e, this.active.value = !0, this.updateMeasureFunction(), () => {
				this.yogaNode?.getParent()?.removeChild(this.yogaNode), this.yogaNode?.free();
			};
		}, e.abortSignal), Z(() => {
			if (!e.properties.enabled.value || !this.active.value) return;
			let t = new AbortController(), n = e.properties.subscribePropertyKeys((n) => {
				Pn(n) && Z(() => {
					An[n](e.root.value, this.yogaNode, e.properties.value[n]), this.component.root.peek().requestCalculateLayout();
				}, t.signal);
			});
			return () => {
				n(), t.abort();
			};
		}, e.abortSignal), Z(() => {
			let t = e.parentContainer.value;
			if (t != null) return t.node.addChild(this), () => t.node.removeChild(this);
		}, e.abortSignal);
	}
	setCustomLayouting(e) {
		this.customLayouting = e, this.updateMeasureFunction();
	}
	updateMeasureFunction() {
		this.customLayouting != null && this.active.value && (In(this.yogaNode, this.customLayouting.measure), this.component.root.peek().requestCalculateLayout());
	}
	calculateLayout() {
		this.yogaNode != null && (this.commit(this.yogaNode.getFlexDirection()), this.yogaNode.calculateLayout(void 0, void 0), D(() => this.updateMeasurements(!0, void 0, void 0)));
	}
	addChild(e) {
		this.children.push(e), this.component.root.peek().requestCalculateLayout();
	}
	removeChild(e) {
		let t = this.children.indexOf(e);
		t !== -1 && (this.children.splice(t, 1), this.component.root.peek().requestCalculateLayout());
	}
	commit(e) {
		if (this.yogaNode == null) throw Error("commit cannot be called without a yoga node");
		let t = e === Ot.Column || e === Ot.ColumnReverse;
		if (this.customLayouting != null && this.component.properties.peek()[t ? "minHeight" : "minWidth"] === void 0 && this.yogaNode[t ? "setMinHeight" : "setMinWidth"](t ? this.customLayouting.minHeight : this.customLayouting.minWidth), this.component.properties.peek().flexShrink == null) {
			let e = this.component.properties.peek().height != null;
			this.yogaNode.setFlexShrink(e && t ? 0 : void 0);
		}
		let n;
		this.children.sort((e, t) => {
			if (n ??= e.component.parent?.children, n == null) return 0;
			let r = e.component, i = t.component, a = n.indexOf(r);
			if (a === -1) throw Error("parent mismatch");
			let o = n.indexOf(i);
			if (o === -1) throw Error("parent mismatch");
			return a - o;
		});
		let r = 0, i = this.yogaNode.getChild(r), a = this.children[r];
		for (; a != null || i != null;) if (a != null && i != null && Bn(i, zn(a.yogaNode))) a = this.children[++r], i = this.yogaNode.getChild(r);
		else {
			if (i != null && this.yogaNode.removeChild(i), a != null) {
				let e = zn(a.yogaNode);
				e.getParent()?.removeChild(e), this.yogaNode.insertChild(e, r), a = this.children[++r];
			}
			i = this.yogaNode.getChild(r);
		}
		let o = this.children.length;
		for (let e = 0; e < o; e++) this.children[e].commit(this.yogaNode.getFlexDirection());
	}
	updateMeasurements(e, t, n) {
		if (this.yogaNode == null) throw Error("update measurements cannot be called without a yoga node");
		this.component.overflow.value = this.yogaNode.getOverflow(), e &&= this.yogaNode.getDisplay() != Tt.None, this.component.displayed.value = e;
		let r = this.yogaNode.getComputedWidth(), i = this.yogaNode.getComputedHeight();
		Ln(this.component.size, r, i), t ??= r, n ??= i;
		let a = this.yogaNode.getComputedLeft(), o = this.yogaNode.getComputedTop(), s = a + r * .5 - t * .5, c = -(o + i * .5 - n * .5);
		Ln(this.component.relativeCenter, s, c);
		let l = this.yogaNode.getComputedPadding(K.Top), u = this.yogaNode.getComputedPadding(K.Left), d = this.yogaNode.getComputedPadding(K.Right), f = this.yogaNode.getComputedPadding(K.Bottom);
		Rn(this.component.paddingInset, l, d, f, u);
		let p = this.yogaNode.getComputedBorder(K.Top), m = this.yogaNode.getComputedBorder(K.Right), h = this.yogaNode.getComputedBorder(K.Bottom), g = this.yogaNode.getComputedBorder(K.Left);
		Rn(this.component.borderInset, p, m, h, g);
		for (let e of this.layoutChangeListeners) e();
		let _ = this.children.length, v = 0, y = 0;
		for (let t = 0; t < _; t++) {
			let [n, a] = this.children[t].updateMeasurements(e, r, i);
			v = Math.max(v, n), y = Math.max(y, a);
		}
		if (v -= g, y -= p, this.component.overflow.value === Pt.Scroll) {
			v += d, y += f;
			let e = r - g - m, t = i - p - h, n = v - e, a = y - t, o = n > .5, s = a > .5;
			Ln(this.component.maxScrollPosition, o ? n : void 0, s ? a : void 0), Ln(this.component.scrollable, o, s);
		} else Ln(this.component.maxScrollPosition, void 0, void 0), Ln(this.component.scrollable, !1, !1);
		let b = this.component.overflow.value === Pt.Visible;
		return [a + Math.max(r, b ? v : 0), o + Math.max(i, b ? y : 0)];
	}
	addLayoutChangeListener(e) {
		return this.layoutChangeListeners.add(e), () => void this.layoutChangeListeners.delete(e);
	}
};
function In(e, t) {
	t == null ? e.setMeasureFunc(null) : (e.setMeasureFunc((e, n, r, i) => {
		let a = t(e, n, r, i);
		return a.width = Math.ceil(a.width * 100) / 100, a.height = Math.ceil(a.height * 100) / 100, a;
	}), e.markDirty());
}
function Ln(e, t, n) {
	let r = e.value;
	if (r != null) {
		let [e, i] = r;
		if (e === t && i === n) return;
	}
	e.value = [t, n];
}
function Rn(e, t, n, r, i) {
	let a = e.value;
	if (a != null) {
		let [e, o, s, c] = a;
		if (e == t && o == n && s == r && c == i) return;
	}
	e.value = [
		t,
		n,
		r,
		i
	];
}
function zn(e) {
	if (e == null) throw Error("commit cannot be called with a children that miss a yoga node");
	return e;
}
function Bn(e, t) {
	return e.M.O === t.M.O;
}
var Vn = Object.assign({}, {
	borderWidth: [
		"borderBottomWidth",
		"borderTopWidth",
		"borderLeftWidth",
		"borderRightWidth"
	],
	borderXWidth: ["borderLeftWidth", "borderRightWidth"],
	borderYWidth: ["borderTopWidth", "borderBottomWidth"],
	inset: [
		"positionTop",
		"positionLeft",
		"positionRight",
		"positionBottom"
	],
	padding: [
		"paddingBottom",
		"paddingTop",
		"paddingLeft",
		"paddingRight"
	],
	paddingX: ["paddingLeft", "paddingRight"],
	paddingInline: ["paddingLeft", "paddingRight"],
	paddingInlineStart: ["paddingLeft"],
	paddingInlineEnd: ["paddingRight"],
	paddingY: ["paddingTop", "paddingBottom"],
	paddingBlock: ["paddingTop", "paddingBottom"],
	paddingBlockStart: ["paddingTop"],
	paddingBlockEnd: ["paddingBottom"],
	margin: [
		"marginBottom",
		"marginTop",
		"marginLeft",
		"marginRight"
	],
	marginX: ["marginLeft", "marginRight"],
	marginInline: ["marginLeft", "marginRight"],
	marginInlineStart: ["marginLeft"],
	marginInlineEnd: ["marginRight"],
	marginY: ["marginTop", "marginBottom"],
	marginBlock: ["marginTop", "marginBottom"],
	marginBlockStart: ["marginTop"],
	marginBlockEnd: ["marginBottom"],
	gap: ["gapRow", "gapColumn"]
}, {
	borderRadius: [
		"borderTopLeftRadius",
		"borderTopRightRadius",
		"borderBottomLeftRadius",
		"borderBottomRightRadius"
	],
	borderTopRadius: ["borderTopLeftRadius", "borderTopRightRadius"],
	borderLeftRadius: ["borderTopLeftRadius", "borderBottomLeftRadius"],
	borderRightRadius: ["borderTopRightRadius", "borderBottomRightRadius"],
	borderBottomRadius: ["borderBottomLeftRadius", "borderBottomRightRadius"]
}, {
	scrollbarBorderRadius: [
		"scrollbarBorderTopLeftRadius",
		"scrollbarBorderTopRightRadius",
		"scrollbarBorderBottomLeftRadius",
		"scrollbarBorderBottomRightRadius"
	],
	scrollbarBorderTopRadius: ["scrollbarBorderTopLeftRadius", "scrollbarBorderTopRightRadius"],
	scrollbarBorderLeftRadius: ["scrollbarBorderTopLeftRadius", "scrollbarBorderBottomLeftRadius"],
	scrollbarBorderRightRadius: ["scrollbarBorderTopRightRadius", "scrollbarBorderBottomRightRadius"],
	scrollbarBorderBottomRadius: ["scrollbarBorderBottomLeftRadius", "scrollbarBorderBottomRightRadius"],
	scrollbarBorderWidth: [
		"scrollbarBorderBottomWidth",
		"scrollbarBorderTopWidth",
		"scrollbarBorderLeftWidth",
		"scrollbarBorderRightWidth"
	],
	scrollbarBorderXWidth: ["scrollbarBorderLeftWidth", "scrollbarBorderRightWidth"],
	scrollbarBorderYWidth: ["scrollbarBorderTopWidth", "scrollbarBorderBottomWidth"]
}, { transformScale: [
	"transformScaleX",
	"transformScaleY",
	"transformScaleZ"
] }, {
	caretBorderRadius: [
		"caretBorderTopLeftRadius",
		"caretBorderTopRightRadius",
		"caretBorderBottomLeftRadius",
		"caretBorderBottomRightRadius"
	],
	caretBorderTopRadius: ["caretBorderTopLeftRadius", "caretBorderTopRightRadius"],
	caretBorderLeftRadius: ["caretBorderTopLeftRadius", "caretBorderBottomLeftRadius"],
	caretBorderRightRadius: ["caretBorderTopRightRadius", "caretBorderBottomRightRadius"],
	caretBorderBottomRadius: ["caretBorderBottomLeftRadius", "caretBorderBottomRightRadius"],
	caretBorderWidth: [
		"caretBorderBottomWidth",
		"caretBorderTopWidth",
		"caretBorderLeftWidth",
		"caretBorderRightWidth"
	],
	caretBorderXWidth: ["caretBorderLeftWidth", "caretBorderRightWidth"],
	caretBorderYWidth: ["caretBorderTopWidth", "caretBorderBottomWidth"]
}, {
	selectionBorderRadius: [
		"selectionBorderTopLeftRadius",
		"selectionBorderTopRightRadius",
		"selectionBorderBottomLeftRadius",
		"selectionBorderBottomRightRadius"
	],
	selectionBorderTopRadius: ["selectionBorderTopLeftRadius", "selectionBorderTopRightRadius"],
	selectionBorderLeftRadius: ["selectionBorderTopLeftRadius", "selectionBorderBottomLeftRadius"],
	selectionBorderRightRadius: ["selectionBorderTopRightRadius", "selectionBorderBottomRightRadius"],
	selectionBorderBottomRadius: ["selectionBorderBottomLeftRadius", "selectionBorderBottomRightRadius"],
	selectionBorderWidth: [
		"selectionBorderBottomWidth",
		"selectionBorderTopWidth",
		"selectionBorderLeftWidth",
		"selectionBorderRightWidth"
	],
	selectionBorderXWidth: ["selectionBorderLeftWidth", "selectionBorderRightWidth"],
	selectionBorderYWidth: ["selectionBorderTopWidth", "selectionBorderBottomWidth"]
}), Hn = typeof matchMedia > "u" ? void 0 : matchMedia?.("(prefers-color-scheme: dark)"), Un = P(Hn?.matches ?? !1);
Hn?.addEventListener("change", (e) => Un.value = e.matches);
var Wn = P("system"), Gn = L(() => {
	switch (Wn.value) {
		case "system": return Un.value;
		case "dark": return !0;
		case "light": return !1;
	}
}), Kn = {
	sm: 640,
	md: 768,
	lg: 1024,
	xl: 1280,
	"2xl": 1536
}, qn = Object.keys(Kn), Jn = qn.length;
function Yn(e) {
	let t = {};
	for (let n = 0; n < Jn; n++) {
		let r = qn[n];
		t[r] = () => (e.value.component.size.value?.[0] ?? 0) > Kn[r];
	}
	return t;
}
function Xn(e) {
	return { hover: () => e.value.length > 0 };
}
function Zn(e) {
	return { active: () => e.value.length > 0 };
}
var Qn = { dark: () => Gn.value };
function $n(e) {
	return e == null ? { focus: () => !1 } : { focus: () => e.value };
}
function er(e) {
	return e == null ? { placeholderStyle: () => !1 } : { placeholderStyle: () => e.value };
}
var tr = [
	"dark",
	"hover",
	"active",
	"focus",
	...qn
];
function nr(e, t, n, r, i) {
	return {
		...Qn,
		...Yn(e),
		...Xn(t),
		...Zn(n),
		...$n(r),
		...er(i)
	};
}
// node_modules/@pmndrs/uikit-pub-sub/dist/index.js
var rr = class {
	apply;
	defaults;
	onLayerIndicesChanged;
	enabled = P(!1);
	value = new Proxy({}, { get: (e, t) => this.getSignal(t).value });
	signal = new Proxy({}, { get: (e, t) => this.getSignal(t) });
	peekProxy = new Proxy({}, { get: (e, t) => this.peekValue(t) });
	propertyStateMap = {};
	propertiesLayers = /* @__PURE__ */ new Map();
	sortedLayerIndices;
	propertyKeys;
	propertyKeySubscriptions = /* @__PURE__ */ new Set();
	constructor(e, t, n) {
		this.apply = e, this.defaults = t, this.onLayerIndicesChanged = n, this.propertyKeys = t == null ? [] : Array.from(Object.keys(t));
	}
	peek() {
		return this.peekProxy;
	}
	getSortedLayerIndices() {
		return this.sortedLayerIndices ??= Array.from(this.propertiesLayers.keys()).sort((e, t) => e - t);
	}
	subscribePropertyKeys(e) {
		for (let t of this.propertyKeys) e(t);
		return this.propertyKeySubscriptions.add(e), () => this.propertyKeySubscriptions.delete(e);
	}
	clearProvidedLayer(e, t) {
		this.propertiesLayers.delete(t), this.sortedLayerIndices = void 0;
		for (let n in e) {
			if (e[n] === void 0) continue;
			let r = this.propertyStateMap[n];
			r != null && (r.cleanup?.(), r.cleanup = void 0, r.layerIndex == t && this.update(n, r));
		}
	}
	setLayer(e, t) {
		let n = this.propertiesLayers.get(e), r = n == null;
		D(() => {
			if (n != null && this.clearProvidedLayer(n, e), t === void 0) return;
			this.propertiesLayers.set(e, n = {}), this.sortedLayerIndices = void 0;
			let r = Object.entries(t);
			for (let [t, i] of r) this.apply(t, i, this.setProperty.bind(this, n, e), e);
		}), r && this.onLayerIndicesChanged?.();
	}
	getSignal(e) {
		let t = this.propertyStateMap[e];
		return t ?? (this.propertyStateMap[e] = t = {
			signal: new N(),
			layerIndex: null
		}, this.update(e, t)), t.signal;
	}
	peekValue(e) {
		let t = this.propertyStateMap[e];
		if (t != null) return t.signal.peek();
		let n = this.defaults?.[e], r = this.getSortedLayerIndices(), [i] = k(() => ir(0, r, this.propertiesLayers, e, n));
		return i;
	}
	set(e, t, n) {
		let r = this.propertiesLayers.get(e);
		r ?? (this.propertiesLayers.set(e, r = {}), this.sortedLayerIndices = void 0), this.apply(t, n, this.setProperty.bind(this, r, e), e);
	}
	setProperty(e, t, n, r) {
		if (!this.propertyKeys.includes(n)) {
			this.propertyKeys.push(n);
			for (let e of this.propertyKeySubscriptions) e(n);
		}
		if (e[n] === r) return;
		e[n] = r;
		let i = this.propertyStateMap[n];
		i != null && (i.layerIndex != null && t > i.layerIndex || this.enabled.peek() && this.update(n, i));
	}
	update(e, t) {
		t.cleanup?.(), t.cleanup = void 0;
		let n = this.defaults?.[e], r;
		if (r = this.enabled.peek() ? ir(0, this.getSortedLayerIndices(), this.propertiesLayers, e, n, (r) => t.cleanup = R(() => {
			let [i, a] = ir(r, this.getSortedLayerIndices(), this.propertiesLayers, e, n);
			t.signal.value = i, t.layerIndex = a;
		})) : n instanceof N ? [n.peek(), 1e400] : [n, 2 ** 53 - 1], r == null) return;
		let [i, a] = r;
		t.signal.value = i, t.layerIndex = a;
	}
	setEnabled(e) {
		this.enabled.peek() !== e && (this.enabled.value = e, this.updateAll());
	}
	updateAll() {
		for (let e in this.propertyStateMap) this.update(e, this.propertyStateMap[e]);
	}
	destroy() {
		for (let e in this.propertyStateMap) this.propertyStateMap[e].cleanup?.();
		this.propertyStateMap = {}, this.propertyKeySubscriptions.clear();
	}
};
function ir(e, t, n, r, i, a) {
	let o, s, c = t[Symbol.iterator]();
	do
		if (s = c.next().value ?? 2 ** 53 - 1, !(s < e)) {
			if (o = s === 2 ** 53 - 1 ? i : n.get(s)[r], typeof o == "object" && o instanceof N) {
				if (a != null) {
					a(s);
					return;
				}
				o = o.value;
			}
			if (o !== void 0) break;
		}
	while (s != 2 ** 53 - 1);
	return o === "initial" && (o = i), [o, s];
}
// node_modules/@pmndrs/uikit/dist/properties/layer.js
var ar = 1e3, X = 1002, or = {
	important: 0,
	placeholderStyle: +X,
	focus: X * 2,
	active: X * 3,
	hover: X * 4,
	dark: X * 5,
	"2xl": X * 6,
	xl: X * 7,
	lg: X * 8,
	md: X * 9,
	sm: X * 10,
	base: X * 11
}, sr = Object.keys(or).filter((e) => e != "base");
function cr(e) {
	if (e.type != "class" && e.type != "default-overrides" && e.type != "base") return e.type === "star-inheritance" ? X * 12 : 12025;
	let t = or[e.section];
	if (e.type != "class") return e.type === "default-overrides" ? t + ar + 1 : t;
	let n = e.classIndex;
	if (n >= ar) throw Error(`class index "${n}" exceeds the maximum number of classes (${ar})`);
	return t + 999 - n + 1;
}
// node_modules/@pmndrs/uikit/dist/properties/defaults.js
var lr = {
	scrollbarWidth: 10,
	visibility: "visible",
	opacity: 1,
	depthTest: !0,
	renderOrder: 0,
	fontSize: 16,
	letterSpacing: 0,
	lineHeight: "120%",
	wordBreak: "break-word",
	verticalAlign: "middle",
	textAlign: "left",
	fontWeight: "normal",
	caretWidth: 1.5,
	receiveShadow: !1,
	castShadow: !1,
	panelMaterialClass: p,
	pixelSize: .01,
	anchorX: "center",
	anchorY: "center",
	tabSize: 8,
	whiteSpace: "normal"
}, ur = /* @__PURE__ */ new Map(), dr = new oe();
function fr(e, t) {
	let n = ur.get(e);
	if (n instanceof Set) {
		n.add(t);
		return;
	}
	if (n != null) {
		t(n);
		return;
	}
	let r = /* @__PURE__ */ new Set();
	r.add(t), ur.set(e, r), pr(e).then((t) => {
		for (let e of r) e(t);
		ur.set(e, t);
	}).catch(console.error);
}
async function pr(e) {
	let t = await mr(e), n = typeof t == "object" ? t : await (await fetch(t)).json();
	if (n.pages.length !== 1) throw Error("only supporting exactly 1 page");
	let r = await dr.loadAsync(new URL(n.pages[0], typeof t == "string" ? new URL(t, window.location.href) : void 0).href);
	return r.flipY = !1, new Sr(n, r);
}
function mr(e) {
	return typeof e == "function" ? e() : e;
}
// node_modules/@pmndrs/uikit/dist/text/font.js
var hr = {
	thin: 100,
	"extra-light": 200,
	light: 300,
	normal: 400,
	medium: 500,
	"semi-bold": 600,
	bold: 700,
	"extra-bold": 800,
	black: 900,
	"extra-black": 950
}, gr = { inter: {
	light: () => import("./ui3d/inter-74Kis1b_.js").then(({ inter: e }) => e.light),
	medium: () => import("./ui3d/inter-74Kis1b_.js").then(({ inter: e }) => e.medium),
	"semi-bold": () => import("./ui3d/inter-74Kis1b_.js").then(({ inter: e }) => e["semi-bold"]),
	bold: () => import("./ui3d/inter-74Kis1b_.js").then(({ inter: e }) => e.bold)
} };
function _r(e, t) {
	return L(() => {
		let n = e.value.fontFamilies, r = t.value?.fontFamilies.value;
		return r == null ? n : n == null ? r : {
			...r,
			...n
		};
	});
}
function vr(e, t) {
	let n = P(void 0);
	return R(() => {
		if (!e.enabled.value) return;
		let r = e.value.fontWeight;
		if (typeof r == "string" && (r = parseFloat(r), isNaN(r))) {
			if (r = e.value.fontWeight, !(r in hr)) throw Error(`unknown font weight "${r}"`);
			r = hr[r];
		}
		let i = e.value.fontFamily, a = t.value ?? gr;
		i ??= Object.keys(a)[0];
		let o = a[i];
		if (o == null) {
			let e = Object.keys(a);
			o = a[e[0]], console.error(`unknown font family "${i}". Available font families are ${e.map((e) => `"${e}"`).join(", ")}. Falling back to "${e[0]}".`);
		}
		let s = yr(o, r), c = !1;
		return fr(s, (e) => !c && (n.value = e)), () => c = !0;
	}), n;
}
function yr(e, t) {
	let n = 1e400, r;
	for (let i of Object.keys(e)) {
		let a = Math.abs(t - br(i));
		if (a === 0) return e[i];
		a < n && (n = a, r = e[i]);
	}
	if (r == null) throw Error(`font family has no entries ${e}`);
	return r;
}
function br(e) {
	if (e in hr) return hr[e];
	let t = parseFloat(e);
	if (isNaN(t)) throw Error(`invalid font weight "${e}"`);
	return t;
}
var xr = {
	id: -1,
	index: 0,
	char: "",
	chnl: 0,
	page: 0,
	x: 0,
	y: 0,
	width: .5,
	height: .5,
	xadvance: .6,
	xoffset: 0,
	yoffset: .3,
	uvX: 0,
	uvY: 0,
	uvWidth: 0,
	uvHeight: 0,
	renderSolid: !0
}, Sr = class {
	page;
	glyphInfoMap = /* @__PURE__ */ new Map();
	kerningMap = /* @__PURE__ */ new Map();
	pageWidth;
	pageHeight;
	distanceRange;
	constructor(e, t) {
		this.page = t;
		let { scaleW: n, scaleH: r, lineHeight: i } = e.common, { size: a } = e.info;
		this.pageWidth = n, this.pageHeight = r, this.distanceRange = e.distanceField.distanceRange;
		for (let t of e.chars) {
			let e = {
				...t,
				uvX: t.x / n,
				uvY: t.y / r,
				uvWidth: t.width / n,
				uvHeight: t.height / r,
				width: t.width / a,
				height: t.height / a,
				xadvance: t.xadvance / a,
				xoffset: t.xoffset / a,
				yoffset: (t.yoffset - (i - a)) / a
			};
			this.glyphInfoMap.set(e.char, e);
		}
		for (let { first: t, second: n, amount: r } of e.kernings) this.kerningMap.set(`${t}/${n}`, r / a);
	}
	getGlyphInfo(e) {
		let t = this.glyphInfoMap.get(e);
		if (t) return t;
		if (e === "\n") {
			let e = this.glyphInfoMap.get(" ");
			if (e) return e;
		}
		return console.warn(`Missing glyph info for character "${e}"`), xr;
	}
	getKerning(e, t) {
		return this.kerningMap.get(`${e}/${t}`) ?? 0;
	}
};
function Cr(e, t, n) {
	t[n + 0] = e.uvX, t[n + 1] = e.uvY + e.uvHeight, t[n + 2] = e.uvWidth, t[n + 3] = -e.uvHeight;
}
// node_modules/@pmndrs/uikit/dist/properties/index.js
var wr = class extends rr {
	conditionals;
	usedConditionals = {
		hover: P(!1),
		active: P(!1)
	};
	constructor(e, t, n) {
		super((t, n, r) => {
			if (t in e) {
				let i = e[t];
				for (let e of i) r(e, n);
			} else r(t, n);
		}, n, () => {
			this.usedConditionals.active.value = Tr(this.propertiesLayers, "active"), this.usedConditionals.hover.value = Tr(this.propertiesLayers, "hover");
		}), this.conditionals = t;
	}
	setLayersWithConditionals(e, t) {
		D(() => {
			this.setLayer(cr({
				...e,
				section: "base"
			}), t);
			for (let n of sr) {
				let r = cr({
					...e,
					section: n
				});
				if (t == null || !(n in t)) {
					this.setLayer(r, void 0);
					continue;
				}
				let i = n == "important" ? void 0 : this.conditionals[n], a = t[n];
				i != null && (a = Object.fromEntries(Object.entries(a).map(([e, t]) => [e, L(() => i() ? t instanceof N ? t.value : t : void 0)]))), this.setLayer(r, a);
			}
		});
	}
};
function Tr(e, t) {
	let n = cr({
		type: "base",
		section: t
	});
	for (let t of e.keys()) if (n <= t && t < n + 1002) return !0;
	return !1;
}
// node_modules/@pmndrs/uikit/dist/transform.js
var Er = new E(), Dr = new E(), Or = new E(), kr = new d(), Ar = new o(), jr = new C(), Mr = Math.PI / 180;
function Nr([e, t, n]) {
	return jr.setFromEuler(Ar.set(e * Mr, t * Mr, n * Mr));
}
var Pr = "center", Fr = "center";
function Ir({ relativeCenter: e, size: t, properties: n, root: r }) {
	return L(() => {
		let i = e.value;
		if (i == null) return;
		let [a, o] = i, s = W(n.value.pixelSize), c = new d().makeTranslation(a * s, o * s, 0), l = !0, u = n.value.transformOriginX ?? Pr, f = n.value.transformOriginY ?? Fr;
		if (u != "center" || f != "center") {
			let e = t.value;
			if (e == null) return;
			let [n, r] = e;
			l = !1, Or.set(-Wi[u] * n * s, -Gi[f] * r * s, 0), c.multiply(kr.makeTranslation(Or)), Or.negate();
		}
		let p = n.value.transformTranslateX ?? 0, m = n.value.transformTranslateY ?? 0, h = n.value.transformTranslateZ ?? 0, g = n.value.transformRotateX ?? 0, _ = n.value.transformRotateY ?? 0, v = n.value.transformRotateZ ?? 0, y = n.value.transformScaleX ?? 1, b = n.value.transformScaleY ?? 1, ee = n.value.transformScaleZ ?? 1, x = [
			W(g),
			W(_),
			W(v)
		], S = [
			J(p, () => t.value?.[0] ?? 0, r.value),
			-J(m, () => t.value?.[1] ?? 0, r.value),
			J(h)
		], C = [
			J(y, () => 1, r.value),
			J(b, () => 1, r.value),
			J(ee, () => 1, r.value)
		];
		return (S.some((e) => e != 0) || x.some((e) => e != 0) || C.some((e) => e != 1)) && c.multiply(kr.compose(Er.fromArray(S).multiplyScalar(s), Nr(x), Dr.fromArray(C))), l || c.multiply(kr.makeTranslation(Or)), c;
	});
}
// node_modules/@pmndrs/uikit/dist/components/classes.js
var Lr = {}, Rr = class {
	properties;
	starProperties;
	list = [];
	constructor(e, t) {
		this.properties = e, this.starProperties = t;
	}
	*[Symbol.iterator]() {
		for (let e in this.list) e != null && (yield e);
	}
	set(...e) {
		let t = Math.max(e.length, this.list.length);
		this.list.length = e.length;
		for (let n = 0; n < t; n++) {
			let t = {
				type: "class",
				classIndex: n
			}, r = e[n], i = r == null ? void 0 : this.resolveClassRef(r);
			this.properties.setLayersWithConditionals(t, i), this.starProperties.setLayersWithConditionals(t, zr(i));
		}
	}
	add(...e) {
		D(() => {
			for (let t of e) {
				let e = 0;
				for (; this.list[e] != null;) e++;
				this.list[e] = t;
				let n = {
					type: "class",
					classIndex: e
				}, r = this.resolveClassRef(t);
				this.properties.setLayersWithConditionals(n, r), this.starProperties.setLayersWithConditionals(n, zr(r));
			}
		});
	}
	remove(...e) {
		D(() => {
			for (let t of e) {
				let e = this.list.indexOf(t);
				if (e === -1) {
					console.warn(`Class '${t}' not found in the classList`);
					return;
				}
				e + 1 === this.list.length ? this.list.splice(e, 1) : this.list[e] = void 0;
				let n = {
					type: "class",
					classIndex: e
				};
				this.properties.setLayersWithConditionals(n, void 0), this.starProperties.setLayersWithConditionals(n, void 0);
			}
		});
	}
	toggle(e) {
		this.contains(e) ? this.remove(e) : this.add(e);
	}
	contains(e) {
		return this.list.includes(e);
	}
	replace(e, t) {
		return this.contains(e) ? (this.remove(e), this.add(t), !0) : !1;
	}
	resolveClassRef(e) {
		if (e != null) {
			if (typeof e != "string") return e;
			if (!(e in Lr)) console.warn(`class "${e}" not present in the global stylesheet`);
			else return Lr[e];
		}
	}
};
function zr(e) {
	if (e == null) return;
	let t;
	"*" in e && (t = { ...e["*"] });
	for (let n in tr) {
		let r = e[n]?.["*"];
		r != null && (t ??= {}, t[n] = r);
	}
	return t;
}
// node_modules/@pmndrs/uikit/dist/text/layout/measure.js
var Br = {
	"keep-all": ({ text: e, fontSize: t, font: n, letterSpacing: r }, i, a, o) => {
		let s = a;
		o.charIndexOffset = s, o.nonWhitespaceCharLength = 0, o.charLength = 0, o.nonWhitespaceWidth = 0, o.whitespacesBetween = 0;
		let c = 0, l = 0;
		for (; a < e.length; a++) {
			let i = e[a];
			if (i === "\n") {
				o.charLength = a - s + 1;
				return;
			}
			c += sn(t, n.getGlyphInfo(i), r), i === " " ? l += 1 : (o.nonWhitespaceWidth = c, o.whitespacesBetween = l, o.nonWhitespaceCharLength = a - s + 1);
		}
		o.charLength = a - s;
	},
	"break-all": ({ text: e, fontSize: t, font: n, letterSpacing: r }, i, a, o) => {
		let s = a;
		o.charIndexOffset = s, o.nonWhitespaceCharLength = 0, o.charLength = 0, o.nonWhitespaceWidth = 0, o.whitespacesBetween = 0;
		let c = 0, l = 0;
		for (; a < e.length; a++) {
			let u = e[a];
			if (u === "\n") {
				o.charLength = a - s + 1;
				return;
			}
			if (c += sn(t, n.getGlyphInfo(u), r), u === " ") l += 1;
			else {
				if (o.nonWhitespaceWidth > 0 && i != null && c > i) break;
				o.nonWhitespaceCharLength = a - s + 1, o.nonWhitespaceWidth = c, o.whitespacesBetween = l;
			}
		}
		o.charLength = a - s;
	},
	"break-word": ({ text: e, fontSize: t, font: n, letterSpacing: r }, i, a, o) => {
		let s = a;
		o.charIndexOffset = s, o.nonWhitespaceCharLength = 0, o.charLength = 0, o.nonWhitespaceWidth = 0, o.whitespacesBetween = 0;
		let c = 0, l = 0;
		for (; a < e.length; a++) {
			let u = e[a];
			if (u === "\n") {
				o.charLength = a - s + 1;
				break;
			}
			if (c += sn(t, n.getGlyphInfo(u), r), u === " ") {
				l += 1, o.charLength = a - s + 1;
				continue;
			}
			if (o.nonWhitespaceWidth > 0 && i != null && c > i) break;
			let d = e[a + 1];
			(d === " " || d === "\n" || d == null) && (o.charLength = a - s + 1, o.nonWhitespaceCharLength = o.charLength, o.nonWhitespaceWidth = c, o.whitespacesBetween = l);
		}
	}
}, Vr = {};
function Hr(e) {
	return L(() => {
		let t = e.value;
		if (t == null) return;
		let { width: n } = Ur(t, 0), { height: r } = Ur(t, void 0);
		return {
			minHeight: r,
			minWidth: n,
			measure: (e, n) => Ur(t, n === Mt.Undefined ? void 0 : e)
		};
	});
}
function Ur(e, t) {
	let n = Br[e.wordBreak], r = e.text, i = 0, a = 0, o = 0;
	for (; o < r.length;) n(e, t, o, Vr), i = Math.max(i, Vr.nonWhitespaceWidth), a += 1, o = Vr.charLength + Vr.charIndexOffset;
	return r[r.length - 1] === "\n" && (a += 1), {
		width: i,
		height: ln(a, e.lineHeight)
	};
}
function Wr(e, t, n) {
	let r = [], i = Br[e.wordBreak], a = e.text, o = 0;
	for (; o < a.length;) {
		let n = {};
		i(e, t, o, n), r.push(n), o = n.charLength + n.charIndexOffset;
	}
	return (r.length === 0 || a[a.length - 1] === "\n") && r.push({
		charLength: 0,
		nonWhitespaceWidth: 0,
		whitespacesBetween: 0,
		charIndexOffset: a.length,
		nonWhitespaceCharLength: 0
	}), {
		lines: r,
		availableHeight: n,
		availableWidth: t,
		...e
	};
}
// node_modules/@pmndrs/uikit/dist/text/layout/positioned.js
function Gr(e, t, n, r, i) {
	let a = Wr(e, t, n), o = [], { font: s, fontSize: c, letterSpacing: l = 0, lineHeight: u = 1.2, text: d } = a, f = Jr(a), p = qr(a, i) - n / 2;
	for (let e = 0; e < a.lines.length; e++) {
		let n = a.lines[e], i = [], m = r === "justify" && n.whitespacesBetween > 0 ? (t - n.nonWhitespaceWidth) / n.whitespacesBetween : 0, h = Kr(t, n.nonWhitespaceWidth, r) - t / 2, g;
		for (let e = n.charIndexOffset; e < n.charIndexOffset + n.charLength; e++) {
			let t = d[e], r = s.getGlyphInfo(t);
			h += an(s, c, g, r), g = r.id, t === " " || e > n.nonWhitespaceCharLength + n.charIndexOffset ? (i.push({
				type: "whitespace",
				charIndex: e,
				x: h + rn(r, c),
				width: f
			}), h += m + sn(c, r, l)) : (i.push({
				type: "glyph",
				charIndex: e,
				char: t,
				glyphInfo: r,
				x: h + rn(r, c),
				y: -(p + on(c, u, r)),
				width: r.width * c
			}), h += sn(c, r, l));
		}
		o.push({
			...n,
			entries: i
		}), p += cn(u);
	}
	return {
		...a,
		lines: o,
		textAlign: r,
		verticalAlign: i
	};
}
function Kr(e, t, n) {
	switch (n) {
		case "right": return e - t;
		case "center": return (e - t) / 2;
		default: return 0;
	}
}
function qr(e, t) {
	switch (t) {
		case "center":
		case "middle": return (e.availableHeight - ln(e.lines.length, e.lineHeight)) / 2;
		case "bottom": return e.availableHeight - ln(e.lines.length, e.lineHeight);
		default: return 0;
	}
}
function Jr({ font: e, fontSize: t }) {
	return e.getGlyphInfo(" ").xadvance * t;
}
// node_modules/@pmndrs/uikit/dist/text/layout/normalize.js
function Yr(e, t, { fontSize: n, letterSpacing: r, lineHeight: i, wordBreak: a }) {
	let o = J(n), s;
	return s = typeof i == "string" && i.endsWith("px") ? parseFloat(i) : o * J(i, () => 1), {
		font: e,
		text: t,
		fontSize: o,
		letterSpacing: J(r),
		lineHeight: s,
		wordBreak: a
	};
}
var Xr = /[\t\n ]+/gm, Zr = /[\t ]+/g, Qr = /[\t ]*\n[\t ]*/gm, $r = /^[ \t]+|[ \t]+$/g;
function ei(e, t) {
	return L(() => {
		let n = t.value;
		if (n == null) return;
		let r = e.value.text, i = Array.isArray(r) ? r.map(ti).join("") : ti(r), a = W(e.value.tabSize);
		switch (e.value.whiteSpace) {
			case "pre":
				i = i.replaceAll("	", " ".repeat(a));
				break;
			case "pre-line":
				i = i.replaceAll(Zr, " ").replaceAll(Qr, "\n").replaceAll($r, "");
				break;
			default: i = i.replaceAll(Xr, " ").trim();
		}
		return Yr(n, i, e.value);
	});
}
function ti(e) {
	return e instanceof N && (e = e.value), e == null ? "" : String(e);
}
// node_modules/@pmndrs/uikit/dist/text/layout/matrix.js
var ni = new d(), ri = new C(), ii = new E(1, 1, 1), ai = new E();
function oi(e) {
	return L(() => {
		let t = e.paddingInset.value, n = e.borderInset.value;
		return t == null || n == null ? ni : si(t, n, W(e.properties.value.pixelSize), e.globalMatrix.value ?? ni);
	});
}
function si(e, t, n, r = ni) {
	let [i, a, o, s] = e, [c, l, u, f] = t, p = i + c, m = a + l, h = o + u, g = s + f;
	return ai.set((g - m) * .5 * n, (h - p) * .5 * n, 0), new d().compose(ai, ri, ii).premultiply(r);
}
// node_modules/@pmndrs/uikit/dist/text/layout/index.js
function ci(e) {
	let t = ei(e.properties, e.fontSignal), n = Hr(t);
	return {
		layout: L(() => {
			let n = t.value, { size: { value: r }, paddingInset: { value: i }, borderInset: { value: a } } = e;
			if (n == null || r == null || i == null || a == null) return;
			let [o, s] = r, [c, l, u, d] = i, [f, p, m, h] = a;
			return Gr(n, o - l - d - p - h, s - c - u - f - m, e.properties.value.textAlign, e.properties.value.verticalAlign);
		}),
		customLayouting: n
	};
}
// node_modules/@pmndrs/uikit/dist/text/render/instanced-glyph-material.js
var li = class extends p {
	constructor(e) {
		super({
			transparent: !0,
			depthWrite: !1,
			toneMapped: !1
		}), this.onBeforeCompile = (t, n) => {
			e.page.anisotropy = n.capabilities.getMaxAnisotropy(), t.uniforms.fontPage = { value: e.page }, t.uniforms.pageSize = { value: [e.pageWidth, e.pageHeight] }, t.uniforms.distanceRange = { value: e.distanceRange }, t.vertexShader = "attribute vec4 instanceUVOffset;\n        varying vec2 fontUv;\n        attribute vec4 instanceRGBA;\n        varying vec4 rgba;\n        attribute mat4 instanceClipping;\n        varying mat4 clipping;\n        varying vec3 localPosition;\n        attribute float instanceRenderSolid;\n        varying float renderSolid;\n        " + t.vertexShader, t.vertexShader = t.vertexShader.replace("#include <uv_vertex>", "#include <uv_vertex>\n            fontUv = instanceUVOffset.xy + uv * instanceUVOffset.zw;\n            rgba = instanceRGBA;\n            clipping = instanceClipping;\n            localPosition = (instanceMatrix * vec4(position, 1.0)).xyz;\n            renderSolid = instanceRenderSolid;"), t.fragmentShader = "uniform sampler2D fontPage;\n            uniform vec2 pageSize;\n            uniform int distanceRange;\n        varying vec2 fontUv;\n        varying vec4 rgba;\n        varying mat4 clipping;\n        varying vec3 localPosition;\n        varying float renderSolid;\n        float median(float r, float g, float b) {\n            return max(min(r, g), min(max(r, g), b));\n        }\n        float getDistance() {\n            vec3 msdf = texture(fontPage, fontUv).rgb;\n            return median(msdf.r, msdf.g, msdf.b);\n        }\n        " + t.fragmentShader, t.fragmentShader = t.fragmentShader.replace("#include <map_fragment>", " #include <map_fragment>\n          vec4 plane;\n          float distanceToPlane, distanceGradient;\n          float clipOpacity = 1.0;\n          for(int i = 0; i < 4; i++) {\n            plane = clipping[ i ];\n            distanceToPlane = dot( localPosition, plane.xyz ) + plane.w;\n            distanceGradient = max(fwidth( distanceToPlane ) / 2.0, 0.00001);\n            clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );\n\n            if ( clipOpacity == 0.0 ) discard;\n          }\n          // Distance to the edge of the glyph in texels.\n          float dist = (getDistance() - 0.5) * float(distanceRange);\n\n          // Calculate the antialiasing distance based on the number of texels per screen pixel.\n          float aaDist = length(fwidth(fontUv * pageSize)) * 0.5;\n\n          // Clamp the antialiasing distance to avoid excessive blurring.\n          aaDist = clamp(aaDist, 0.0, float(distanceRange) * 0.5);\n\n          float alpha = smoothstep(-aaDist, aaDist, dist);\n\n          if (alpha <= 0.0 && renderSolid <= 0.5) discard;\n\n          // Apply gamma correction to improve text appearance, or override for synthetic solid glyphs.\n          float gamma = 1.3;\n          alpha = renderSolid > 0.5 ? 1.0 : pow(alpha, 1.0 / gamma);\n\n          diffuseColor.a *= clipOpacity * alpha;\n          diffuseColor *= rgba;\n            ");
		};
	}
}, ui = class e extends f {
	root;
	instanceMatrix;
	instanceRGBA;
	instanceUV;
	instanceClipping;
	instanceRenderSolid;
	count = 0;
	isInstancedMesh = !0;
	instanceColor = null;
	morphTexture = null;
	boundingBox = new t();
	boundingSphere = new w();
	customUpdateMatrixWorld = () => Ji(this.root, this.matrixWorld);
	constructor(e, t, n, r, i, a, o) {
		let s = new S();
		s.translate(.5, -.5, 0), super(s, o), this.root = e, this.instanceMatrix = t, this.instanceRGBA = n, this.instanceUV = r, this.instanceClipping = i, this.instanceRenderSolid = a, this.pointerEvents = "none", s.attributes.instanceUVOffset = r, s.attributes.instanceRGBA = n, s.attributes.instanceClipping = i, s.attributes.instanceRenderSolid = a, this.frustumCulled = !1, e.onUpdateMatrixWorldSet.add(this.customUpdateMatrixWorld);
	}
	clone() {
		let t = new e(this.root, this.instanceMatrix, this.instanceRGBA, this.instanceUV, this.instanceClipping, this.instanceRenderSolid, this.material);
		return t.count = this.count, t;
	}
	copy() {
		throw Error("InstancedGlyphMesh.copy() is not supported. Use clone() instead.");
	}
	dispose() {
		this.root.onUpdateMatrixWorldSet.delete(this.customUpdateMatrixWorld), this.dispatchEvent({ type: "dispose" }), this.geometry.dispose();
	}
	computeBoundingBox() {}
	computeBoundingSphere() {}
	updateMorphTargets() {}
	raycast() {}
	spherecast() {}
}, di = new d(), fi = new d();
function pi(e) {
	return L(() => ({ font: e.value }));
}
var mi = class {
	group;
	baseMatrix;
	color;
	opacity;
	clippingRect;
	index;
	hidden = !0;
	glyphInfo;
	x = 0;
	y = 0;
	fontSize = 0;
	pixelSize = 0;
	constructor(e, t, n, r, i) {
		this.group = e, this.baseMatrix = t, this.color = n, this.opacity = r, this.clippingRect = i;
	}
	getX(e) {
		return this.glyphInfo == null ? this.x : this.x + e * this.glyphInfo.width * this.fontSize;
	}
	show() {
		this.hidden && (this.hidden = !1, this.group.requestActivate(this));
	}
	hide() {
		this.hidden || (this.hidden = !0, this.group.delete(this));
	}
	activate(e) {
		this.index = e, this.writeUpdatedMatrix(), this.writeUV(), this.writeRenderSolid(), this.updateColor(this.color, this.opacity), this.updateClippingRect(this.clippingRect);
	}
	setIndex(e) {
		this.index = e;
	}
	updateClippingRect(e) {
		if (this.clippingRect = e, this.index == null) return;
		let t = this.index * 16, { instanceClipping: n, root: r } = this.group;
		this.clippingRect == null ? n.set(Yt, t) : this.clippingRect.toArray(n.array, t), n.addUpdateRange(t, 16), n.needsUpdate = !0, r.requestRender?.();
	}
	updateColor(e, t) {
		if (this.color = e, this.opacity = t, this.index == null) return;
		let { instanceRGBA: n, root: r } = this.group, i = n.itemSize * this.index;
		nn(n.array, i, e, t), n.addUpdateRange(i, 4), n.needsUpdate = !0, r.requestRender?.();
	}
	updateGlyphAndTransformation(e, t, n, r, i) {
		(this.glyphInfo !== e || this.x !== t || this.y !== n || this.fontSize !== r || this.pixelSize !== i) && (this.glyphInfo != e && (this.glyphInfo = e, this.writeUV(), this.writeRenderSolid()), this.x = t, this.y = n, this.fontSize = r, this.pixelSize = i, this.writeUpdatedMatrix());
	}
	updateBaseMatrix(e) {
		this.baseMatrix !== e && (this.baseMatrix = e, this.writeUpdatedMatrix());
	}
	writeUV() {
		if (this.index == null || this.glyphInfo == null) return;
		let e = this.index * 4, { instanceUV: t, root: n } = this.group;
		Cr(this.glyphInfo, t.array, e), t.addUpdateRange(e, 4), t.needsUpdate = !0, n.requestRender?.();
	}
	writeRenderSolid() {
		if (this.index == null || this.glyphInfo == null) return;
		let { instanceRenderSolid: e, root: t } = this.group, n = +this.index;
		e.array[n] = +!!this.glyphInfo.renderSolid, e.addUpdateRange(n, 1), e.needsUpdate = !0, t.requestRender?.();
	}
	writeUpdatedMatrix() {
		if (this.index == null || this.glyphInfo == null || this.baseMatrix == null) return;
		let e = this.index * 16, { instanceMatrix: t, root: n } = this.group;
		t.addUpdateRange(e, 16), di.makeTranslation(this.x * this.pixelSize, this.y * this.pixelSize, 0).multiply(fi.makeScale(this.fontSize * this.glyphInfo.width * this.pixelSize, this.fontSize * this.glyphInfo.height * this.pixelSize, 1)).premultiply(this.baseMatrix), di.toArray(t.array, e), t.needsUpdate = !0, n.requestRender?.();
	}
}, hi = class {
	root;
	object;
	map = /* @__PURE__ */ new Map();
	constructor(e, t) {
		this.root = e, this.object = t;
	}
	init(e) {
		let t = (e) => this.traverse((t) => t.onFrame(e));
		this.root.onFrameSet.add(t), e.addEventListener("abort", () => {
			this.root.onFrameSet.delete(t), this.traverse((e) => e.destroy());
		});
	}
	traverse(e) {
		for (let t of this.map.values()) for (let n of t.values()) e(n);
	}
	getGroup({ majorIndex: e, minorIndex: t }, n, r, i, a) {
		let o = this.map.get(a);
		o ?? this.map.set(a, o = /* @__PURE__ */ new Map());
		let s = [
			e,
			t,
			n,
			r,
			i
		].join(","), c = o?.get(s);
		return c ?? o.set(s, c = new gi(this.object, a, this.root, {
			majorIndex: e,
			minorIndex: t,
			elementType: Qi.Text,
			patchIndex: 0
		}, n, r, i)), c;
	}
}, gi = class {
	object;
	root;
	orderInfo;
	renderOrder;
	instanceMatrix;
	instanceUV;
	instanceRGBA;
	instanceClipping;
	instanceRenderSolid;
	glyphs = [];
	requestedGlyphs = [];
	holeIndicies = [];
	mesh;
	instanceMaterial;
	timeTillDecimate;
	constructor(e, t, n, r, i, a, o) {
		this.object = e, this.root = n, this.orderInfo = r, this.renderOrder = o, this.instanceMaterial = new li(t), this.instanceMaterial.depthTest = i, this.instanceMaterial.depthWrite = a;
	}
	requestActivate(e) {
		let t = this.holeIndicies.shift();
		if (t != null) {
			this.glyphs[t] = e, e.activate(t), this.root.requestRender?.();
			return;
		}
		if (this.mesh == null || this.mesh.count >= this.instanceMatrix.count) {
			this.requestedGlyphs.push(e), this.root.requestFrame?.();
			return;
		}
		let n = this.mesh.count;
		this.glyphs[n] = e, e.activate(n), this.mesh.count += 1, this.root.requestRender?.();
	}
	delete(e) {
		if (e.index == null) {
			let t = this.requestedGlyphs.indexOf(e);
			if (t === -1) return;
			this.requestedGlyphs.splice(t, 1);
			return;
		}
		this.root.requestRender?.();
		let t = this.requestedGlyphs.shift();
		if (t != null) {
			t.activate(e.index), this.glyphs[e.index] = t, e.index = void 0;
			return;
		}
		if (e.index === this.glyphs.length - 1) {
			--this.glyphs.length, --this.mesh.count, e.index = void 0;
			return;
		}
		let n = e.index * 16;
		this.instanceMatrix.array.fill(0, n, n + 16), this.instanceMatrix.addUpdateRange(n, 16), this.instanceMatrix.needsUpdate = !0, this.holeIndicies.push(e.index), this.glyphs[e.index] = void 0, e.index = void 0;
	}
	onFrame(e) {
		let t = this.glyphs.length - this.holeIndicies.length + this.requestedGlyphs.length;
		if (this.mesh != null && (this.mesh.visible = t > 0), t === 0) return;
		let n = this.instanceMatrix?.count ?? 0;
		if (t < n / 3 ? this.timeTillDecimate ??= 1 : this.timeTillDecimate = void 0, this.timeTillDecimate != null && (this.timeTillDecimate -= e), (this.timeTillDecimate == null || this.timeTillDecimate > 0) && t <= n) return;
		this.timeTillDecimate = void 0, this.resize(t);
		let r = this.mesh.count, i = this.requestedGlyphs.length;
		for (let e = 0; e < i; e++) {
			let t = this.requestedGlyphs[e];
			t.activate(r + e), this.glyphs[r + e] = t;
		}
		this.mesh.count += i, this.mesh.visible = !0, this.requestedGlyphs.length = 0;
	}
	resize(e) {
		let t = Math.ceil(e * 1.5), n = new Float32Array(t * 16), r = new Float32Array(t * 4), i = new Float32Array(t * 4), o = new Float32Array(t * 16), s = new Float32Array(+t);
		this.instanceMatrix = new c(n, 16, !1), this.instanceMatrix.setUsage(a), this.instanceUV = new c(r, 4, !1), this.instanceUV.setUsage(a), this.instanceRGBA = new c(i, 4, !1), this.instanceRGBA.setUsage(a), this.instanceClipping = new c(o, 16, !1), this.instanceClipping.setUsage(a), this.instanceRenderSolid = new c(s, 1, !1), this.instanceRenderSolid.setUsage(a);
		let l = this.mesh;
		if (this.mesh = new ui(this.root, this.instanceMatrix, this.instanceRGBA, this.instanceUV, this.instanceClipping, this.instanceRenderSolid, this.instanceMaterial), this.mesh.renderOrder = this.renderOrder, l != null) {
			this.holeIndicies.sort((e, t) => e - t);
			let e = this.holeIndicies.length, t = 0, n = 0;
			for (; n < e;) {
				let e = this.holeIndicies[n];
				_i(t - n, t, e, l, this.mesh), t = e + 1, this.glyphs.splice(e - n, 1), n++;
			}
			if (_i(t - n, t, l.count, l, this.mesh), this.holeIndicies.length > 0) for (let e = this.holeIndicies[0]; e < this.glyphs.length; e++) this.glyphs[e].setIndex(e);
			this.holeIndicies.length = 0, this.object.remove(l), l.dispose();
		}
		na(this.mesh, { peek: () => this.root }, { value: this.orderInfo }), this.mesh.count = this.glyphs.length, this.object.addUnsafe(this.mesh);
	}
	destroy() {
		this.mesh != null && (this.object.remove(this.mesh), this.mesh.dispose(), this.instanceMaterial.dispose());
	}
};
function _i(e, t, n, r, i) {
	vi(e, t, n, r.instanceMatrix.array, i.instanceMatrix.array, 16), vi(e, t, n, r.instanceUV.array, i.instanceUV.array, 4), vi(e, t, n, r.instanceRGBA.array, i.instanceRGBA.array, 4), vi(e, t, n, r.instanceClipping.array, i.instanceClipping.array, 16), vi(e, t, n, r.instanceRenderSolid.array, i.instanceRenderSolid.array, 1);
}
function vi(e, t, n, r, i, a) {
	if (t === n) return;
	let o = e * a, s = t * a, c = n * a;
	i.set(r.subarray(s, c), o);
}
// node_modules/@pmndrs/uikit/dist/text/render/instanced-text.js
var yi = { verticalAlign: "middle" };
function bi(e, t, n) {
	Z(() => {
		let r = e.fontSignal.value, i = e.orderInfo.value;
		if (r == null || i == null) return;
		let a = new xi(e.root.value.glyphGroupManager.getGroup(i, e.properties.value.depthTest, e.properties.value.depthWrite ?? !1, W(e.properties.value.renderOrder ?? 0), r), e.properties, n, e.globalTextMatrix, e.isVisible, t);
		return () => a.destroy();
	}, e.abortSignal);
}
var xi = class {
	group;
	properties;
	layoutSignal;
	matrix;
	parentClippingRect;
	glyphLines = [];
	unsubscribeInitialList = [];
	unsubscribeShowList = [];
	constructor(e, t, n, r, i, a) {
		this.group = e, this.properties = t, this.layoutSignal = n, this.matrix = r, this.parentClippingRect = a, this.unsubscribeInitialList = [R(() => {
			!i.value || J(this.properties.value.opacity, () => 1) < .01 ? this.hide() : this.show();
		})];
	}
	show() {
		this.unsubscribeShowList.length > 0 || (Si(this.glyphLines, (e) => e.show()), this.unsubscribeShowList.push(R(() => {
			let e = this.matrix.value;
			e != null && Si(this.glyphLines, (t) => t.updateBaseMatrix(e));
		}), R(() => {
			let e = this.parentClippingRect?.value;
			Si(this.glyphLines, (t) => t.updateClippingRect(e));
		}), R(() => {
			let e = this.properties.value.color, t = J(this.properties.value.opacity, () => 1);
			Si(this.glyphLines, (n) => n.updateColor(e ?? 0, t));
		}), R(() => {
			let e = this.layoutSignal.value;
			if (e == null) return;
			let { lines: t, fontSize: n = 16 } = e, r = t.length, i = W(this.properties.value.pixelSize);
			for (let e = 0; e < r; e++) {
				e === this.glyphLines.length && this.glyphLines.push([]);
				let { entries: r } = t[e], a = this.glyphLines[e];
				for (let e = 0; e < r.length; e++) {
					let t = r[e];
					if (t.type === "whitespace") {
						typeof a[e] == "number" ? a[e] = t.x : a.splice(e, 0, t.x);
						continue;
					}
					let o = a[e];
					for (; e < a.length && typeof o == "number";) a.splice(e, 1), o = a[e];
					let s = o;
					s ?? (a[e] = s = new mi(this.group, this.matrix.peek(), this.properties.peek().color ?? 0, J(this.properties.peek().opacity, () => 1), this.parentClippingRect?.peek())), s.updateGlyphAndTransformation(t.glyphInfo, t.x, t.y, n, i), s.show();
				}
				let o = a.length, s = r.length;
				for (let e = s; e < o; e++) {
					let t = a[e];
					typeof t != "number" && t.hide();
				}
				a.length = s;
			}
			Si(this.glyphLines, (e) => e.hide(), r), this.glyphLines.length = r;
		})));
	}
	hide() {
		let e = this.unsubscribeShowList.length;
		if (e !== 0) {
			for (let t = 0; t < e; t++) this.unsubscribeShowList[t]();
			this.unsubscribeShowList.length = 0, Si(this.glyphLines, (e) => e.hide());
		}
	}
	destroy() {
		this.hide(), this.glyphLines.length = 0;
		let e = this.unsubscribeInitialList.length;
		for (let t = 0; t < e; t++) this.unsubscribeInitialList[t]();
	}
};
function Si(e, t, n = 0) {
	let r = e.length;
	for (let i = n; i < r; i++) {
		let n = e[i], r = n.length;
		for (let e = 0; e < r; e++) {
			let r = n[e];
			typeof r != "number" && t(r);
		}
	}
}
// node_modules/@pmndrs/uikit/dist/context.js
function Ci(e, t) {
	let n = L(() => e.parentContainer.value == null ? wi(e, t) : e.parentContainer.value.root.value);
	return Z(() => {
		let t = n.value;
		if (t.component != e || !e.isAttached.value) return;
		let r = new AbortController();
		t.glyphGroupManager.init(r.signal), t.panelGroupManager.init(r.signal), t.requestCalculateLayout = Ti(t, e);
		let i = () => void (t.reversePainterSortStableCache = void 0);
		return t.onFrameSet.add(i), r.signal.addEventListener("abort", () => t.onFrameSet.delete(i)), () => r.abort();
	}, e.abortSignal), n;
}
function wi(e, t) {
	let n = {
		isUpdateRunning: !1,
		onFrameSet: /* @__PURE__ */ new Set(),
		requestFrame: t?.requestFrame,
		requestRender() {
			n.isUpdateRunning || t?.requestFrame();
		},
		onUpdateMatrixWorldSet: /* @__PURE__ */ new Set(),
		requestCalculateLayout: () => {},
		component: e
	};
	return Object.assign(n, {
		glyphGroupManager: new hi(n, e),
		panelGroupManager: new _t(n, e)
	});
}
function Ti(e, t) {
	let n = !0, r = () => {
		n && (n = !1, t.node.calculateLayout());
	};
	return e.onFrameSet.add(r), t.abortSignal.addEventListener("abort", () => e.onFrameSet.delete(r)), () => {
		n = !0, e.requestFrame?.();
	};
}
function Ei(e, t) {
	let n = t.value;
	if (n == null) return;
	let [r, i] = n, a = W(e.value.pixelSize);
	return new d().makeTranslation(Wi[e.value.anchorX] * r * a, Gi[e.value.anchorY] * i * a, 0);
}
// node_modules/@pmndrs/uikit/dist/properties/inheritance.js
var Di = /* @__PURE__ */ "depthTest.depthWrite.renderOrder.pixelSize.opacity.color.fill.textAlign.verticalAlign.fontSize.letterSpacing.lineHeight.wordBreak.fontFamily.fontWeight.visibility.scrollbarBorderRightWidth.scrollbarBorderTopWidth.scrollbarBorderLeftWidth.scrollbarBorderBottomWidth.scrollbarColor.scrollbarWidth.scrollbarBorderTopLeftRadius.scrollbarBorderTopRightRadius.scrollbarBorderBottomLeftRadius.scrollbarBorderBottomRightRadius.scrollbarBorderColor.scrollbarBorderBend.caretColor.caretWidth.caretBorderRightWidth.caretBorderTopWidth.caretBorderLeftWidth.caretBorderBottomWidth.caretBorderTopLeftRadius.caretBorderTopRightRadius.caretBorderBottomLeftRadius.caretBorderBottomRightRadius.caretBorderColor.caretBorderBend.selectionColor.selectionWidth.selectionBorderRightWidth.selectionBorderTopWidth.selectionBorderLeftWidth.selectionBorderBottomWidth.selectionBorderTopLeftRadius.selectionBorderTopRightRadius.selectionBorderBottomLeftRadius.selectionBorderBottomRightRadius.selectionBorderColor.selectionBorderBend.pointerEvents.pointerEventsType.pointerEventsOrder".split("."), Oi = new d(), ki = new w(), Ai = new d(), ji = () => !1;
cr({
	type: "base",
	section: "base"
});
var Mi = new wr(Vn, new Proxy({}, { get: () => ji }));
Mi.setEnabled(!0);
var Ni = class e extends f {
	inputProperties;
	initialClasses;
	abortController = new AbortController();
	handlers;
	orderInfo = P(void 0);
	isVisible;
	isClipped;
	boundingSphere = new w();
	properties;
	starProperties;
	node;
	size = P(void 0);
	relativeCenter = P(void 0);
	borderInset = P(void 0);
	overflow = P(Pt.Visible);
	displayed = P(!1);
	scrollable = P([!1, !1]);
	paddingInset = P(void 0);
	maxScrollPosition = P([void 0, void 0]);
	root;
	parentContainer = P(void 0);
	isAttached = P(!1);
	isRootAttached = L(() => this.parentContainer.value?.isRootAttached.value ?? this.isAttached.value);
	hoveredList = P([]);
	activeList = P([]);
	ancestorsHaveListenersSignal;
	globalMatrix;
	globalPanelMatrix;
	abortSignal = this.abortController.signal;
	classList;
	needsRenderTraversal;
	renderTraversalChildCount = P(0);
	constructor(t, n, r) {
		super(Ae, r?.material), this.inputProperties = t, this.initialClasses = n, this.matrixAutoUpdate = !1;
		let i = () => {
			D(() => {
				let t = this.parent != null;
				this.parentContainer.value = this.parent instanceof e ? this.parent : void 0, this.isAttached.value = t;
			});
		};
		this.addEventListener("added", i), this.addEventListener("removed", i), this.root = Ci(this, r?.renderContext);
		let a = nr(this.root, this.hoveredList, this.activeList, r?.hasFocus, r?.isPlaceholder);
		this.properties = new wr(Vn, a, r?.defaults ?? lr), this.properties.setLayersWithConditionals({ type: "default-overrides" }, {
			width: L(() => {
				let e = this.properties.value.sizeX;
				if (e != null) return pt(e) / W(this.properties.value.pixelSize);
			}),
			height: L(() => {
				let e = this.properties.value.sizeY;
				if (e != null) return pt(e) / W(this.properties.value.pixelSize);
			}),
			...r?.defaultOverrides
		}), Z(() => {
			if (!this.properties.enabled.value) return;
			let e = this.parentContainer.value?.properties, t = cr({ type: "inheritance" }), n = e?.subscribePropertyKeys((n) => {
				if (!Di.includes(n)) return;
				let r = e.signal[n];
				this.properties.set(t, n, r);
			});
			return () => {
				n?.(), this.properties.setLayer(t, void 0);
			};
		}, this.abortSignal), this.starProperties = new wr(Vn, a), this.starProperties.setLayersWithConditionals({ type: "default-overrides" }, zr(r?.defaultOverrides)), Z(() => {
			let e = this.isRootAttached.value;
			this.properties.setEnabled(e), this.starProperties.setEnabled(e);
		}, this.abortSignal), Z(() => {
			if (!this.properties.enabled.value || !this.starProperties.enabled.value) return;
			let e = this.parentContainer.value?.starProperties ?? Mi, t = cr({ type: "star-inheritance" }), n = e?.subscribePropertyKeys((n) => {
				let r = e.signal[n];
				this.starProperties.set(t, n, r), this.properties.set(t, n, r);
			});
			return () => {
				n?.(), this.properties.setLayer(t, void 0), this.starProperties.setLayer(t, void 0);
			};
		}, this.abortSignal), this.resetProperties(t), this.classList = new Rr(this.properties, this.starProperties), n != null && this.classList.add(...n), Z(() => {
			let e = this.properties.value.id;
			if (e == null) return;
			let t = `__id__${e}`;
			if (t in Lr) return this.classList.add(t), () => this.classList.remove(t);
		}, this.abortSignal), this.node = new Fn(this), this.globalMatrix = Ii(L(() => this.parentContainer.value?.childrenMatrix.value ?? Ei(this.properties, this.size)), Ir(this));
		let o = L(() => W(this.properties.value.pixelSize));
		this.isClipped = Kt(this.parentContainer, this.globalMatrix, this.size, o), this.isVisible = Li(this, this.isClipped, this.properties), this.handlers = zi(this.properties, this.starProperties, this.hoveredList, this.activeList, r?.dynamicHandlers), this.ancestorsHaveListenersSignal = Bi(this.parentContainer, this.handlers), this.globalPanelMatrix = yt(this.properties, this.globalMatrix, this.size, void 0), this.raycast = z(this, this.raycast.bind(this), this.root, this.parentContainer, this.orderInfo), this.spherecast = z(this, Ie(this.root, this.boundingSphere, this.globalPanelMatrix, this), this.root, this.parentContainer, this.orderInfo), Ce(this.hoveredList, this.abortSignal), je(this.boundingSphere, o, this.globalMatrix, this.size, this.abortSignal);
		let s = r?.hasNonUikitChildren ?? !0, c = r?.isRenderless ?? !1;
		if (this.needsRenderTraversal = L(() => !c || this.parentContainer.value == null || this.renderTraversalChildCount.value > 0), Z(() => {
			let e = this.parentContainer.value;
			if (e != null && this.needsRenderTraversal.value) return e.renderTraversalChildCount.value = e.renderTraversalChildCount.peek() + 1, () => {
				e.renderTraversalChildCount.value = e.renderTraversalChildCount.peek() - 1;
			};
		}, this.abortSignal), c && Z(() => {
			this.visible = this.needsRenderTraversal.value;
		}, this.abortSignal), Ui(this, s), Z(() => {
			let { value: e } = this.handlers;
			for (let t in e) this.addEventListener(Pi(t), e[t]);
			return () => {
				for (let t in e) this.removeEventListener(Pi(t), e[t]);
			};
		}, this.abortSignal), !s) {
			let t = ({ child: t }) => {
				if (!(t instanceof e || t instanceof et || t instanceof ui)) throw Error(`Only pmndrs/uikit components can be added as children to this component. Got ${t.constructor.name} instead.`);
			};
			this.addEventListener("childadded", t), this.abortSignal.addEventListener("abort", () => this.removeEventListener("childadded", t));
		}
	}
	raycast(e, t) {
		return this.root.peek().component.updateMatrix(), Ji(this.root.peek(), Ai), ki.copy(this.boundingSphere).applyMatrix4(Ai), e.ray.intersectsSphere(ki) && (this.updateWorldMatrix(!1, !1), super.raycast(e, t)), !1;
	}
	updateMatrixWorld() {
		this.updateWorldMatrix(!1, !0);
	}
	updateWorldMatrix(e, t) {
		let n = this.root.peek().component, r = n.parent;
		if (e && r?.updateWorldMatrix(!0, !1), this === n && n.updateMatrix(), Ji(this.root.peek(), Ai), this.matrixWorld.multiplyMatrices(Ai, this.globalPanelMatrix.peek() ?? Oi), t && this.root.peek().component === this) for (let e of this.root.value.onUpdateMatrixWorldSet) e();
	}
	setProperties(e) {
		this.resetProperties({
			...this.inputProperties,
			...e
		});
	}
	resetProperties(e) {
		this.inputProperties = e, this.properties.setLayersWithConditionals({ type: "base" }, e), this.starProperties.setLayersWithConditionals({ type: "base" }, zr(e));
	}
	update(e) {
		let t = this.root.peek();
		if (t.component == this) {
			t.isUpdateRunning = !0;
			for (let t of this.root.peek().onFrameSet) t(e);
			t.isUpdateRunning = !1;
		}
	}
	copyInto(t, n) {
		if (t.name = this.name, t.up.copy(this.up), t.position.copy(this.position), t.rotation.order = this.rotation.order, t.quaternion.copy(this.quaternion), t.scale.copy(this.scale), t.matrix.copy(this.matrix), t.matrixWorld.copy(this.matrixWorld), t.matrixAutoUpdate = this.matrixAutoUpdate, t.matrixWorldAutoUpdate = this.matrixWorldAutoUpdate, t.layers.mask = this.layers.mask, t.visible = this.visible, t.castShadow = this.castShadow, t.receiveShadow = this.receiveShadow, t.frustumCulled = this.frustumCulled, t.renderOrder = this.renderOrder, t.animations = this.animations.slice(), t.userData = JSON.parse(JSON.stringify(this.userData)), n !== !1) for (let n of this.children) n instanceof et || n instanceof ui || n instanceof e && t.add(n.clone());
	}
	clone(t) {
		let n = new e(this.inputProperties, this.initialClasses);
		return this.copyInto(n, t), n;
	}
	copy(e, t) {
		throw Error("Component.copy() is not supported because uikit components require constructor-based initialization. Use Component.clone() instead.");
	}
	dispose() {
		this.parent?.remove(this), this.abortController.abort();
	}
	addUnsafe(...e) {
		for (let t of e) super.add(t);
		return this;
	}
};
function Pi(e) {
	return e.slice(2).toLowerCase();
}
// node_modules/@pmndrs/uikit/dist/utils.js
function Fi(e, t, n, r = !1) {
	if (e instanceof t) return e;
	let i;
	if (e instanceof Ni && (i = e.parentContainer.value), r && (i ??= e.parent), n !== 0 && i != null) return Fi(i, t, n - 1, r);
}
function Ii(e, t) {
	return L(() => {
		let n = t.value, r = e.value;
		if (n != null && r != null) return r.clone().multiply(n);
	});
}
function Li(e, t, n) {
	return L(() => e.displayed.value && (t == null || !t?.value) && n.value.visibility === "visible");
}
var Ri = [
	"onClick",
	"onContextMenu",
	"onDblClick",
	"onPointerCancel",
	"onPointerDown",
	"onPointerEnter",
	"onPointerLeave",
	"onPointerMove",
	"onPointerOut",
	"onPointerOver",
	"onPointerUp",
	"onWheel"
];
function zi(e, t, n, r, i) {
	return L(() => {
		if (!e.enabled.value) return {};
		let a = {};
		for (let t of Ri) {
			let n = e.value[t];
			n != null && (a[t] = n);
		}
		return Vi(a, i?.value), we(a, e, n, e.usedConditionals.hover, t.usedConditionals.hover), Se(a, e, r, e.usedConditionals.active, t.usedConditionals.active), a;
	});
}
function Bi(e, t) {
	return L(() => (e.value?.ancestorsHaveListenersSignal.value ?? !1) || Object.keys(t.value).length > 0);
}
function Vi(e, t) {
	for (let n in t) Hi(n, e, t[n]);
}
function Hi(e, t, n) {
	if (n == null) return;
	let r = t[e];
	t[e] = r == null ? n : ((e) => {
		r(e), n(e);
	});
}
function Ui(e, t) {
	e.defaultPointerEvents = "auto", Z(() => {
		e.ancestorsHaveListeners = e.ancestorsHaveListenersSignal.value, e.pointerEvents = e.isVisible.value ? e.properties.value.pointerEvents : "none", e.pointerEventsOrder = W(e.properties.value.pointerEventsOrder ?? 0), e.pointerEventsType = e.properties.value.pointerEventsType;
	}, e.abortSignal), Z(() => {
		if (!e.properties.enabled.value) return;
		let n = e.root.value.component;
		if (e.intersectChildren = t || n === e, !t && e.properties.value.pointerEvents === "none" || n === e) return;
		n.interactableDescendants ??= [];
		let r = n.interactableDescendants;
		return r.push(e), () => {
			let t = r.indexOf(e);
			t !== -1 && r.splice(t, 1);
		};
	}, e.abortSignal);
}
function Z(e, t) {
	if (t.aborted) return;
	let n = R(e);
	t.addEventListener("abort", n);
}
var Wi = {
	left: .5,
	center: 0,
	middle: 0,
	right: -.5
}, Gi = {
	top: -.5,
	center: 0,
	middle: 0,
	bottom: .5
};
function Ki(e) {
	if (e = e instanceof N ? e.value : e, e !== "initial") return e;
}
function qi(e, t) {
	return L(() => t.map((t) => {
		let n = e.value[t];
		return n == null ? 0 : pt(n);
	}));
}
function Ji(e, t) {
	let n = e.component;
	n.parent == null ? t.copy(n.matrix) : t.multiplyMatrices(n.parent.matrixWorld, n.matrix);
}
// node_modules/@pmndrs/uikit/dist/order.js
var Yi = Symbol("reverse-painter-sort-stable-cache-key"), Xi = Symbol("order-info-key");
function Zi(e, t) {
	if (e.groupOrder !== t.groupOrder) return e.groupOrder - t.groupOrder;
	if (e.renderOrder !== t.renderOrder) return e.renderOrder - t.renderOrder;
	let n = e.z, r = t.z, i = e.object[Yi], a = t.object[Yi];
	if (i != null) {
		let e = i.peek();
		e.reversePainterSortStableCache ??= n, n = e.reversePainterSortStableCache;
	}
	if (a != null) {
		let e = a.peek();
		e.reversePainterSortStableCache ??= r, r = e.reversePainterSortStableCache;
	}
	return i != null && i.peek() === a?.peek() ? $i(e.object[Xi].value, t.object[Xi].value) : n === r ? e.id - t.id : r - n;
}
var Qi = {
	Panel: 0,
	Image: 1,
	Content: 2,
	Custom: 3,
	Text: 4
};
function $i(e, t) {
	if (e == null || t == null) return 0;
	let n = e.majorIndex - t.majorIndex;
	return n != 0 || (n = e.minorIndex - t.minorIndex, n != 0) || (n = e.elementType - t.elementType, n != 0) ? n : e.patchIndex - t.patchIndex;
}
function ea(e, t, n, r, i, a, o) {
	Z(() => {
		if (!t.enabled.value || a.value === void 0) {
			e.value = void 0;
			return;
		}
		let o = a.value, s = W(t.value[n] ?? o?.majorIndex ?? 0), c, l;
		o == null ? (c = 0, l = 0) : r > o.elementType ? (c = o.minorIndex, l = 0) : r != o.elementType || !ta(Ki(i), Ki(o.instancedGroupDependencies)) ? (c = o.minorIndex + 1, l = 0) : (c = o.minorIndex, l = o.patchIndex + 1), l += W(t.value.zIndexOffset ?? 0), e.value = {
			instancedGroupDependencies: i,
			elementType: r,
			majorIndex: s,
			minorIndex: c,
			patchIndex: l
		};
	}, o);
}
function ta(e, t) {
	if (e === t) return !0;
	if (e == null || t == null) return !1;
	let n = 0;
	for (let r in e) {
		if (e[r] != t[r]) return !1;
		++n;
	}
	return n === Object.keys(t).length;
}
function na(e, t, n) {
	e[Yi] = t, e[Xi] = n;
}
// node_modules/@pmndrs/uikit/dist/scroll.js
var ra = new E(), ia = new E();
function aa(e, t, n) {
	return L(() => {
		let r = n.value;
		if (r == null) return;
		let [i, a] = t.value, o = W(e.value.pixelSize);
		return new d().makeTranslation(-i * o, a * o, 0).premultiply(r);
	});
}
function oa(e) {
	return L(() => {
		let t = e.value, [n, r] = t?.anyAncestorScrollable?.value ?? [!1, !1], [i, a] = t?.scrollable.value ?? [!1, !1];
		return [n || i, r || a];
	});
}
function sa(e, t, n, r) {
	let i = L(() => t.scrollable.value.some((e) => e) ?? !1);
	Z(() => {
		if (!i.value) {
			e.value = void 0;
			return;
		}
		let n = (e) => {
			"releasePointerCapture" in t && typeof t.releasePointerCapture == "function" && e.pointerId != null && t.releasePointerCapture(e.pointerId), e.pointerId != null && t.downPointerMap.delete(e.pointerId) && t.scrollPosition.value != null && (e.stopImmediatePropagation?.(), t.downPointerMap.size > 0 || (t.root.peek().requestRender?.(), r()));
		};
		e.value = {
			onPointerDown: (e) => {
				e.stopImmediatePropagation?.();
				let n = t.worldToLocal(e.point.clone()), r = e.nativeEvent != null && typeof e.nativeEvent == "object" && "pointerType" in e.nativeEvent && e.nativeEvent.pointerType === "mouse", i = r ? Ea(n, pt(t.properties.peek().scrollbarWidth ?? 0), t.size.peek(), t.maxScrollPosition.peek(), t.borderInset.peek(), t.scrollPosition.peek()) : void 0;
				e.pointerId == null || r && i == null || ("setPointerCapture" in e.object && typeof e.object.setPointerCapture == "function" && e.object.setPointerCapture(e.pointerId), t.downPointerMap.set(e.pointerId, i == null ? {
					type: "scroll-panel",
					timestamp: performance.now(),
					localPoint: n
				} : {
					type: "scroll-bar",
					localPoint: n,
					axisIndex: i
				}));
			},
			onPointerUp: n,
			onPointerLeave: n,
			onPointerCancel: n,
			onPointerMove: (e) => {
				if (e.pointerId == null) return;
				let n = t.downPointerMap.get(e.pointerId);
				if (n == null) return;
				if (e.stopImmediatePropagation?.(), t.worldToLocal(ia.copy(e.point)), ra.copy(ia).sub(n.localPoint), ra.x *= t.size.peek()?.[0] ?? 0, ra.y *= t.size.peek()?.[1] ?? 0, n.localPoint.copy(ia), n.type === "scroll-bar") {
					let i = t.size.peek();
					if (i == null) return;
					Ca(ra, n.axisIndex, i, t.borderInset.peek(), t.maxScrollPosition.peek(), pt(t.properties.peek().scrollbarWidth ?? 0)), ca(t, e, ra.x, -ra.y, void 0, !1), r();
					return;
				}
				let i = performance.now(), a = i - n.timestamp;
				ca(t, e, -ra.x, ra.y, a, !0), r(), n.timestamp = i;
			},
			onWheel: (e) => {
				let { nativeEvent: n } = e;
				typeof n == "object" && n && "deltaX" in n && typeof n.deltaX == "number" && "deltaY" in n && typeof n.deltaY == "number" && (ca(t, e, n.deltaX, n.deltaY, void 0, !1), r());
			}
		};
	}, n);
}
function ca(e, t, n, r, i, a) {
	let o = e.scrollPosition.value;
	if (o == null) return;
	let [s, c] = t == null ? [!1, !1] : da(t.nativeEvent);
	s && (n = 0), c && (r = 0);
	let [l, u] = o, [d, f] = e.maxScrollPosition.value, [p, m] = o, [h, g] = e.anyAncestorScrollable?.value ?? [!1, !1];
	p = pa(l, d, n, a && !h), m = pa(u, f, r, a && !g), i != null && i > 0 && e.scrollVelocity.set(n, r).divideScalar(i), t != null && fa(t.nativeEvent, s || Math.min(l, (d ?? 0) - l) > 5, c || Math.min(u, (f ?? 0) - u) > 5), e.properties.peek().onScroll?.(p, m, e.scrollPosition, t) === !1 || l === p && u === m || (e.scrollPosition.value = [p, m]);
}
function la(e) {
	let t = P(!1), n = () => {
		let n = e.scrollPosition.value, [r, i] = e.maxScrollPosition.value, a = n != null && (e.scrollVelocity.x !== 0 || e.scrollVelocity.y !== 0 || Math.abs(ha(n[0], 0, r ?? 0)) > 1 || Math.abs(ha(n[1], 0, i ?? 0)) > 1);
		t.value = a, a && e.root.peek().requestFrame?.();
	}, r = (t) => {
		if (e.downPointerMap.size > 0) return;
		let r = e.scrollPosition.value;
		if (r == null) {
			n();
			return;
		}
		let i = 0, a = 0, [o, s] = r, [c, l] = e.maxScrollPosition.value, u = ha(o, 0, c ?? 0), d = ha(s, 0, l ?? 0);
		i += u * -.3, a += d * -.3, i += e.scrollVelocity.x * t, a += e.scrollVelocity.y * t, e.scrollVelocity.multiplyScalar(.9), Math.abs(e.scrollVelocity.x) < .01 && (e.scrollVelocity.x = 0), Math.abs(e.scrollVelocity.y) < .01 && (e.scrollVelocity.y = 0), (i !== 0 || a !== 0) && ca(e, void 0, i, a, void 0, !0), n();
	};
	return Z(n, e.abortSignal), Z(() => {
		if (!t.value) return;
		let n = e.root.value;
		return n.onFrameSet.add(r), n.requestFrame?.(), () => n.onFrameSet.delete(r);
	}, e.abortSignal), n;
}
var ua = Symbol("was-scrolled");
function da(e) {
	return e[ua] ?? [!1, !1];
}
function fa(e, t, n) {
	e[ua] = [t, n];
}
function pa(e, t, n, r) {
	if (n === 0) return e;
	let i = ha(e, 0, t ?? 0);
	ma(n) === ma(i) && (n *= Math.max(0, 1 - Math.abs(i) / 100));
	let a = e + n;
	return r && t != null ? a : u.clamp(a, 0, t ?? 0);
}
function ma(e) {
	return e >= 0;
}
function ha(e, t, n) {
	return e < t ? e - t : e > n ? e - n : 0;
}
var ga = [
	"scrollbarBorderLeftWidth",
	"scrollbarBorderRightWidth",
	"scrollbarBorderTopWidth",
	"scrollbarBorderBottomWidth"
];
function _a(e, t, n, r) {
	let i = P(void 0);
	ea(i, e.properties, "scrollbarZIndex", Qi.Panel, r, n, e.abortSignal);
	let a = qi(e.properties, ga);
	ba(e, 0, t, i, r, a), ba(e, 1, t, i, r, a);
}
var va;
function ya() {
	return va ??= bn({
		backgroundColor: "scrollbarColor",
		borderBottomLeftRadius: "scrollbarBorderBottomLeftRadius",
		borderBottomRightRadius: "scrollbarBorderBottomRightRadius",
		borderTopRightRadius: "scrollbarBorderTopRightRadius",
		borderTopLeftRadius: "scrollbarBorderTopLeftRadius",
		borderColor: "scrollbarBorderColor",
		borderBend: "scrollbarBorderBend"
	}, { backgroundColor: 0xffffff }), va;
}
function ba(e, t, n, r, i, a) {
	let o = L(() => xa(t, pt(e.properties.value.scrollbarWidth ?? 0), e.size.value, e.maxScrollPosition.value, e.borderInset.value, e.scrollPosition.value)), s = L(() => o.value?.slice(0, 2) ?? [0, 0]), c = L(() => o.value?.slice(2, 4) ?? [0, 0]), l = yt(e.properties, e.globalMatrix, c, s);
	Qt(e.properties, e.root, r, i, l, c, a, n, e.isVisible, ya(), e.abortSignal);
}
function xa(e, t, n, r, i, a) {
	if (n == null || i == null || a == null) return;
	let o = r[e];
	if (o == null) return;
	let s = [
		0,
		0,
		0,
		0
	], c = 1 - e, l = n[e] - i[c] - i[c + 2], d = Sa(l, o, t), f = l - d, p = a[e], m = 1 - e;
	return s[e] = n[e] * .5 - d * .5 - i[(e + 3) % 4] - f * u.clamp(p / o, 0, 1), s[m] = n[m] * .5 - t * .5 - i[m + 1], e === 0 && (s[0] *= -1, s[1] *= -1), s[e + 2] = d, s[c + 2] = t, s;
}
function Sa(e, t, n) {
	return Math.max(n, e * e / (t + e));
}
function Ca(e, t, n, r, i, a) {
	let o = i[t];
	if (n == null || r == null || o == null) return;
	let s = e.getComponent(t), c = n[t] - r[1 - t] - r[1 - t + 2], l = c - Sa(c, o, a);
	e.setComponent(t, s / l * o), e.setComponent(1 - t, 0), e.z = 0;
}
var wa = new e(), Ta = new T();
function Ea(e, t, n, r, i, a) {
	if (n != null) {
		Ta.copy(e), Ta.x *= n[0], Ta.y *= n[1];
		for (let e = 0; e < 2; e++) if (ka(Ta, e, t, n, r, i, a)) return e;
	}
}
var Da = new T(), Oa = new T();
function ka(e, t, n, r, i, a, o) {
	let s = xa(t, n, r, i, a, o);
	return s != null && (wa.setFromCenterAndSize(Da.fromArray(s, 0), Oa.fromArray(s, 2)), wa.containsPoint(e));
}
// node_modules/@pmndrs/uikit/dist/components/container.js
var Aa = class e extends Ni {
	inputConfig;
	downPointerMap = /* @__PURE__ */ new Map();
	scrollVelocity = new T();
	anyAncestorScrollable;
	clippingRect;
	childrenMatrix;
	fontFamilies;
	scrollPosition = P([0, 0]);
	constructor(e, t, n) {
		let r = P(void 0);
		super(e, t, {
			hasNonUikitChildren: !1,
			isRenderless: !0,
			dynamicHandlers: r,
			...n
		}), this.inputConfig = n, this.material.visible = !1;
		let i = la(this);
		sa(r, this, this.abortSignal, i), this.childrenMatrix = aa(this.properties, this.scrollPosition, this.globalMatrix);
		let a = L(() => this.parentContainer.value?.clippingRect.value);
		this.fontFamilies = _r(this.properties, this.parentContainer), this.clippingRect = qt(this.globalMatrix, this, L(() => W(this.properties.value.pixelSize)), a), this.anyAncestorScrollable = oa(this.parentContainer);
		let o = Zt(this.properties);
		ea(this.orderInfo, this.properties, "zIndex", Qi.Panel, o, L(() => this.parentContainer.value == null ? null : this.parentContainer.value.orderInfo.value), this.abortSignal), Qt(this.properties, this.root, this.orderInfo, o, this.globalPanelMatrix, this.size, this.borderInset, a, this.isVisible, vn(), this.abortSignal), _a(this, a, this.orderInfo, o);
	}
	clone(t) {
		let n = new e(this.inputProperties, this.initialClasses, this.inputConfig);
		return this.copyInto(n, t), n;
	}
}, ja = {
	...lr,
	...yi
}, Ma = class e extends Ni {
	inputConfig;
	backgroundOrderInfo = P(void 0);
	backgroundGroupDeps;
	fontSignal;
	textLayout;
	globalTextMatrix;
	constructor(e, t, n) {
		super(e, t, {
			defaults: ja,
			hasNonUikitChildren: !1,
			isRenderless: !0,
			...n
		}), this.inputConfig = n, this.material.visible = !1;
		let r = L(() => this.parentContainer.value?.clippingRect.value);
		this.backgroundGroupDeps = Zt(this.properties), this.globalTextMatrix = oi(this), ea(this.backgroundOrderInfo, this.properties, "zIndex", Qi.Panel, this.backgroundGroupDeps, L(() => this.parentContainer.value == null ? null : this.parentContainer.value.orderInfo.value), this.abortSignal);
		let i = _r(this.properties, this.parentContainer);
		this.fontSignal = vr(this.properties, i), ea(this.orderInfo, this.properties, "zIndex", Qi.Text, pi(this.fontSignal), this.backgroundOrderInfo, this.abortSignal), Qt(this.properties, this.root, this.backgroundOrderInfo, this.backgroundGroupDeps, this.globalPanelMatrix, this.size, this.borderInset, r, this.isVisible, vn(), this.abortSignal);
		let { layout: a, customLayouting: o } = ci(this);
		this.textLayout = a, bi(this, r, this.textLayout), Z(() => this.node.setCustomLayouting(o.value), this.abortSignal);
	}
	clone(t) {
		let n = new e(this.inputProperties, this.initialClasses, this.inputConfig);
		return this.copyInto(n, t), n;
	}
	add() {
		throw Error("the text component can not have any children");
	}
}, Na = new T(), Pa = class e extends Aa {
	renderer;
	inputConfig;
	sizeX;
	sizeY;
	transformTranslateZ;
	pixelSize;
	constructor(e, t, n, r) {
		let i = P(0), a = P(0), o = P(0), s = P(0);
		super(t, n, {
			...r,
			defaultOverrides: {
				sizeX: i,
				sizeY: a,
				pixelSize: s,
				transformTranslateZ: o,
				pointerEvents: "listener",
				...r?.defaultOverrides
			}
		}), this.renderer = e, this.inputConfig = r, this.sizeX = i, this.sizeY = a, this.transformTranslateZ = o, this.pixelSize = s;
	}
	clone(t) {
		let n = new e(this.renderer, this.inputProperties, this.initialClasses, this.inputConfig);
		return this.copyInto(n, t), n;
	}
	update(e) {
		super.update(e);
		let t = Fi(this, r, 2, !0);
		if (!(t instanceof ee || t instanceof b)) throw Error("fullscreen can only be added to a camera");
		let n = W(this.properties.peek().distanceToCamera ?? t.near + .1);
		D(() => {
			let e;
			if (t instanceof ee) {
				let r = 2 * Math.tan(Math.PI * t.fov / 360) * n;
				e = r / this.renderer.getSize(Na).y, this.sizeY.value = r, this.sizeX.value = r * t.aspect;
			} else if (t instanceof b) {
				let n = (t.top - t.bottom) / t.zoom, r = (t.right - t.left) / t.zoom;
				e = n / this.renderer.getSize(Na).y, this.sizeY.value = n, this.sizeX.value = r;
			} else return;
			this.renderer.xr.getSession()?.interactionMode === "screen-space" && (e *= window.devicePixelRatio), this.pixelSize.value = e, this.transformTranslateZ.value = -n / e;
		});
	}
}, Fa = class {
	nativeEvent;
	NONE = 0;
	CAPTURING_PHASE = 1;
	AT_TARGET = 2;
	BUBBLING_PHASE = 3;
	relatedTarget = null;
	get altKey() {
		return this.getFromNative("altKey", !1);
	}
	get button() {
		return this.getFromNative("button", 0);
	}
	get buttons() {
		return this.getFromNative("buttons", 0);
	}
	get clientX() {
		return this.getFromNative("clientX", 0);
	}
	get clientY() {
		return this.getFromNative("clientY", 0);
	}
	get ctrlKey() {
		return this.getFromNative("ctrlKey", !1);
	}
	get layerX() {
		return this.getFromNative("layerX", 0);
	}
	get layerY() {
		return this.getFromNative("layerY", 0);
	}
	get metaKey() {
		return this.getFromNative("metaKey", !1);
	}
	get movementX() {
		return this.getFromNative("movementX", 0);
	}
	get movementY() {
		return this.getFromNative("movementY", 0);
	}
	get offsetX() {
		return this.getFromNative("offsetX", 0);
	}
	get offsetY() {
		return this.getFromNative("offsetY", 0);
	}
	get pageX() {
		return this.getFromNative("pageX", 0);
	}
	get pageY() {
		return this.getFromNative("pageY", 0);
	}
	get screenX() {
		return this.getFromNative("screenX", 0);
	}
	get screenY() {
		return this.getFromNative("screenY", 0);
	}
	get shiftKey() {
		return this.getFromNative("shiftKey", !1);
	}
	get x() {
		return this.getFromNative("x", 0);
	}
	get y() {
		return this.getFromNative("y", 0);
	}
	get detail() {
		return this.getFromNative("detail", 0);
	}
	get view() {
		return this.getFromNative("view", null);
	}
	get which() {
		return this.getFromNative("which", 0);
	}
	get cancelBubble() {
		return this.getFromNative("cancelBubble", !1);
	}
	get composed() {
		return this.getFromNative("composed", !1);
	}
	get eventPhase() {
		return this.getFromNative("eventPhase", 0);
	}
	get isTrusted() {
		return this.getFromNative("isTrusted", !1);
	}
	get returnValue() {
		return this.getFromNative("returnValue", !1);
	}
	get timeStamp() {
		return this.getFromNative("timeStamp", 0);
	}
	get cancelable() {
		return this.getFromNative("cancelable", !1);
	}
	get defaultPrevented() {
		return this.getFromNative("defaultPrevented", !1);
	}
	constructor(e) {
		this.nativeEvent = e;
	}
	getFromNative(e, t) {
		return e in this.nativeEvent ? this.nativeEvent[e] : t;
	}
}, Ia = new E(), Q = class e extends Fa {
	type;
	bubbles;
	internalPointer;
	intersection;
	camera;
	currentObject;
	object;
	propagationState;
	get pointerId() {
		return this.internalPointer.id;
	}
	get pointerType() {
		return this.internalPointer.type;
	}
	get pointerState() {
		return this.internalPointer.state;
	}
	get distance() {
		return this.intersection.distance;
	}
	get distanceToRay() {
		return this.intersection.distanceToRay;
	}
	get point() {
		return this.intersection.point;
	}
	get index() {
		return this.intersection.index;
	}
	get face() {
		return this.intersection.face;
	}
	get faceIndex() {
		return this.intersection.faceIndex;
	}
	get uv() {
		return this.intersection.uv;
	}
	get uv1() {
		return this.intersection.uv1;
	}
	get normal() {
		return this.intersection.normal;
	}
	get instanceId() {
		return this.intersection.instanceId;
	}
	get pointOnLine() {
		return this.intersection.pointOnLine;
	}
	get batchId() {
		return this.intersection.batchId;
	}
	get pointerPosition() {
		return this.intersection.pointerPosition;
	}
	get pointerQuaternion() {
		return this.intersection.pointerQuaternion;
	}
	get pointOnFace() {
		return this.intersection.pointOnFace;
	}
	get localPoint() {
		return this.intersection.localPoint;
	}
	get details() {
		return this.intersection.details;
	}
	get target() {
		return this.object;
	}
	get currentTarget() {
		return this.currentObject;
	}
	get eventObject() {
		return this.currentObject;
	}
	get srcElement() {
		return this.currentObject;
	}
	_pointer;
	get pointer() {
		return this._pointer ??= (Ia.copy(this.intersection.point).project(this.camera), new T(Ia.x, Ia.y)), this._pointer;
	}
	_ray;
	get ray() {
		if (this._ray != null) return this._ray;
		switch (this.intersection.details.type) {
			case "screen-ray":
			case "ray":
			case "sphere": return this._ray = new ne(this.intersection.pointerPosition, new E(0, 0, -1).applyQuaternion(this.intersection.pointerQuaternion));
			case "lines": return this._ray = new ne(this.intersection.details.line.start, this.intersection.details.line.end.clone().sub(this.intersection.details.line.start).normalize());
		}
	}
	_intersections = [];
	get intersections() {
		return this._intersections ??= [{
			...this.intersection,
			eventObject: this.currentObject
		}], this._intersections;
	}
	_unprojectedPoint;
	get unprojectedPoint() {
		if (this._unprojectedPoint == null) {
			let e = this.pointer;
			this._unprojectedPoint = new E(e.x, e.y, 0).unproject(this.camera);
		}
		return this._unprojectedPoint;
	}
	get stopped() {
		return this.propagationState.stoppedImmediate || this.propagationState.stopped;
	}
	get stoppedImmediate() {
		return this.propagationState.stoppedImmediate;
	}
	get delta() {
		throw Error("not supported");
	}
	constructor(e, t, n, r, i, a, o = i.object, s = o, c = {
		stopped: !t,
		stoppedImmediate: !1
	}) {
		super(n), this.type = e, this.bubbles = t, this.internalPointer = r, this.intersection = i, this.camera = a, this.currentObject = o, this.object = s, this.propagationState = c;
	}
	stopPropagation() {
		this.propagationState.stopped = !0;
	}
	stopImmediatePropagation() {
		this.propagationState.stoppedImmediate = !0;
	}
	retarget(t) {
		return new e(this.type, this.bubbles, this.nativeEvent, this.internalPointer, this.intersection, this.camera, t, this.target, this.propagationState);
	}
}, La = class e extends Q {
	get deltaX() {
		return this.nativeEvent.deltaX;
	}
	get deltaY() {
		return this.nativeEvent.deltaY;
	}
	get deltaZ() {
		return this.nativeEvent.deltaZ;
	}
	constructor(e, t, n, r, i, a) {
		super("wheel", !0, e, t, n, r, i, a);
	}
	retarget(t) {
		return new e(this.nativeEvent, this.internalPointer, this.intersection, this.camera, t, this.target);
	}
};
function $(e) {
	Ra(e, e.currentObject);
}
function Ra(e, t) {
	if (t == null) return;
	let n = Va(t, e.type);
	if (n != null && n.length > 0) {
		let r = e.retarget(t), i = n.length;
		for (let e = 0; e < i && !r.stoppedImmediate; e++) n[e](r);
	}
	e.stopped || Ra(e, t.parent);
}
var za = {
	click: "onClick",
	contextmenu: "onContextMenu",
	dblclick: "onDoubleClick",
	pointercancel: "onPointerCancel",
	pointerdown: "onPointerDown",
	pointerenter: "onPointerEnter",
	pointerleave: "onPointerLeave",
	pointermove: "onPointerMove",
	pointerout: "onPointerOut",
	pointerover: "onPointerOver",
	pointerup: "onPointerUp",
	wheel: "onWheel"
}, Ba = Object.keys(za);
function Va(e, t) {
	if (e._listeners != null && t in e._listeners) return e._listeners[t];
	let n;
	if (e.isVoidObject && t === "click" && e.parent?.__r3f != null && (n = e.parent.__r3f.root.getState().onPointerMissed), e.__r3f != null && (n = e.__r3f.handlers[za[t]]), n != null) return [n];
}
// node_modules/@pmndrs/pointer-events/dist/intersections/intersector.js
var Ha = new ae(1e10), Ua = /* @__PURE__ */ new Map();
function Wa(e) {
	let t = Ua.get(e);
	return t ?? (t = new f(Ha), t.isVoidObject = !0, t.parent = e, t.pointerEventsOrder = -1e400, Ua.set(e, t)), t;
}
// node_modules/@pmndrs/pointer-events/dist/intersections/utils.js
function Ga(e, t, n) {
	let r = t.normal ?? t.face?.normal;
	return r != null && (e.setFromNormalAndCoplanarPoint(r, t.localPoint), e.applyMatrix4(n), !0);
}
function Ka(e, t, n) {
	if (t === "none" || t === "listener" && !e) return !1;
	if (n === "all") return !0;
	if (typeof n == "function") return ({ id: e, type: t, state: r }) => n(e, t, r);
	let r, i;
	return "deny" in n ? (i = !0, r = n.deny) : (i = !1, r = n.allow), Array.isArray(r) ? (e) => qa(r.includes(e.type), i) : (e) => qa(r === e.type, i);
}
function qa(e, t) {
	return t ? !e : e;
}
function Ja(e, t, n, r = !1, i, a, o) {
	let s = r || Ya(e, t), c = t.pointerEvents ?? i, l = c ?? t.defaultPointerEvents ?? "listener", u = t.pointerEventsType ?? a ?? "all", d = t.pointerEventsOrder ?? o ?? 0, f = Ka(s, l, u), p = n.length;
	if (p === 1) (f === !0 || typeof f == "function" && f(n[0])) && Xa(n[0], t, l, u, d);
	else if (f === !0) for (let e = 0; e < p; e++) Xa(n[e], t, l, u, d);
	else if (typeof f == "function") for (let e = 0; e < p; e++) {
		let r = n[e];
		f(r) && Xa(r, t, l, u, d);
	}
	if (t.children.length === 0 || t.intersectChildren === !1) return;
	let m = t.interactableDescendants ?? t.children, h = m.length;
	for (let t = 0; t < h; t++) Ja(e, m[t], n, s, c, u, d);
}
function Ya(e, t) {
	if (t.ancestorsHaveListeners || e === "pointer" && t.ancestorsHavePointerListeners || e === "wheel" && t.ancestorsHaveWheelListeners || t.__r3f != null && t.__r3f?.eventCount > 0 && (e === "wheel" && t.__r3f.handlers.onWheel != null || e === "pointer" && Object.keys(t.__r3f.handlers).some((e) => e != "onWheel"))) return !0;
	if (t._listeners == null) return !1;
	if (e === "wheel") {
		let e = t._listeners.wheel;
		return e != null && e.length > 0;
	}
	let n = Object.entries(t._listeners), r = n.length;
	for (let e = 0; e < r; e++) {
		let t = n[e];
		if (t[0] !== "wheel" && Ba.includes(t[0]) && t[1] != null && t[1].length > 0) return !0;
	}
	return !1;
}
function Xa({ intersector: e, options: t }, n, r, i, a) {
	t.filter?.(n, r, i, a) !== !1 && e.executeIntersection(n, a);
}
function Za(e, t, { customSort: n = Qa } = {}, r) {
	let i, a, o, s = e.length;
	for (let c = 0; c < s; c++) {
		let s = e[c];
		if (r?.(s) === !1) continue;
		let l = t?.[c];
		(i == null || n(s, l, i, a) < 0) && (o = c, i = s, a = l);
	}
	return o;
}
function Qa(e, t = 0, n, r = 0) {
	return t == r ? e.distance - n.distance : r - t;
}
var $a = 1e7;
function eo(e, t, n, r, i, a = 0) {
	let o = t.direction.clone().multiplyScalar($a), s = $a;
	return {
		distance: s + a,
		object: Wa(e),
		point: o,
		normal: t.origin.clone().sub(o).normalize(),
		details: n(o, s),
		pointerPosition: r,
		pointerQuaternion: i,
		pointOnFace: o,
		localPoint: o
	};
}
function to(e, t, n) {
	for (; n > 0;) e.push(t), --n;
}
// node_modules/@pmndrs/pointer-events/dist/pointer.js
var no = Symbol("buttonsDownTime"), ro = Symbol("buttonsClickTime");
globalThis.pointerEventspointerMap ??= /* @__PURE__ */ new Map(), y.prototype.setPointerCapture = function(e) {
	io(e)?.setCapture(this);
}, y.prototype.releasePointerCapture = function(e) {
	let t = io(e);
	t != null && t.hasCaptured(this) && t.setCapture(void 0);
}, y.prototype.hasPointerCapture = function(e) {
	return io(e)?.hasCaptured(this) ?? !1;
};
function io(e) {
	return globalThis.pointerEventspointerMap?.get(e);
}
var ao = class {
	id;
	type;
	state;
	intersector;
	getCamera;
	onMoveCommited;
	parentSetPointerCapture;
	parentReleasePointerCapture;
	options;
	prevIntersection;
	intersection;
	prevEnabled = !0;
	enabled = !0;
	wheelIntersection;
	pointerEntered = [];
	pointerEnteredHelper = [];
	pointerCapture;
	buttonsDownTime = /* @__PURE__ */ new Map();
	buttonsDown = /* @__PURE__ */ new Set();
	wasMoved = !1;
	onFirstMove = [];
	constructor(e, t, n, r, i, a, o, s, c = {}) {
		this.id = e, this.type = t, this.state = n, this.intersector = r, this.getCamera = i, this.onMoveCommited = a, this.parentSetPointerCapture = o, this.parentReleasePointerCapture = s, this.options = c, globalThis.pointerEventspointerMap?.set(e, this);
	}
	getPointerCapture() {
		return this.pointerCapture;
	}
	hasCaptured(e) {
		return this.pointerCapture?.object === e;
	}
	setCapture(e) {
		this.pointerCapture?.object !== e && (this.clearPointerCapture(), e != null && this.intersection != null && (this.pointerCapture = {
			object: e,
			intersection: this.intersection
		}, this.parentSetPointerCapture?.()));
	}
	getButtonsDown() {
		return this.buttonsDown;
	}
	getIntersection() {
		return this.intersection;
	}
	getEnabled() {
		return this.enabled;
	}
	setEnabled(e, t, n = !0) {
		this.enabled !== e && (!e && this.pointerCapture != null && this.clearPointerCapture(), this.enabled = e, n && this.commit(t, !1));
	}
	computeIntersection(e, t, n) {
		return this.pointerCapture == null ? (this.intersector.startIntersection(n), Ja(e, t, [this]), this.intersector.finalizeIntersection(t)) : this.intersector.intersectPointerCapture(this.pointerCapture, n);
	}
	setIntersection(e) {
		this.intersection = e;
	}
	commit(e, t) {
		let n = this.getCamera(), r = this.prevEnabled ? this.prevIntersection : void 0, i = this.enabled ? this.intersection : void 0;
		r != null && r.object != i?.object && $(new Q("pointerout", !0, e, this, r, n));
		let a = this.pointerEntered;
		this.pointerEntered = [], this.pointerEnteredHelper.length = 0, oo(i?.object, this.pointerEntered, a, this.pointerEnteredHelper);
		let o = a.length;
		for (let t = 0; t < o; t++) {
			let i = a[t];
			$(new Q("pointerleave", !1, e, this, r, n, i));
		}
		i != null && r?.object != i.object && $(new Q("pointerover", !0, e, this, i, n));
		for (let t = this.pointerEnteredHelper.length - 1; t >= 0; t--) {
			let r = this.pointerEnteredHelper[t];
			$(new Q("pointerenter", !1, e, this, i, n, r));
		}
		if (t && i != null && $(new Q("pointermove", !0, e, this, i, n)), this.prevIntersection = this.intersection, this.prevEnabled = this.enabled, !this.wasMoved && this.intersector.isReady()) {
			this.wasMoved = !0;
			let e = this.onFirstMove.length;
			for (let t = 0; t < e; t++) this.onFirstMove[t](n);
			this.onFirstMove.length = 0;
		}
		this.onMoveCommited?.(this);
	}
	move(e, t) {
		this.intersection = this.computeIntersection("pointer", e, t), this.commit(t, !0);
	}
	over(e, t) {
		this.wasMoved || (this.intersection = this.computeIntersection("pointer", e, t), this.commit(t, !1));
	}
	emitMove(e) {
		this.intersection != null && $(new Q("pointermove", !0, e, this, this.intersection, this.getCamera()));
	}
	down(e) {
		if (this.buttonsDown.add(e.button), !this.enabled) return;
		if (!this.wasMoved) {
			this.onFirstMove.push(this.down.bind(this, e));
			return;
		}
		if (this.intersection == null) return;
		$(new Q("pointerdown", !0, e, this, this.intersection, this.getCamera()));
		let { object: t } = this.intersection;
		t[no] ??= /* @__PURE__ */ new Map(), t[no].set(e.button, e.timeStamp), this.buttonsDownTime.set(e.button, e.timeStamp);
	}
	up(e) {
		if (this.buttonsDown.delete(e.button), !this.enabled) return;
		if (!this.wasMoved) {
			this.onFirstMove.push(this.up.bind(this, e));
			return;
		}
		if (this.intersection == null) return;
		let { clickThesholdMs: t, contextMenuButton: n = 2, dblClickThresholdMs: r = 500, clickThresholdMs: i = t ?? 300 } = this.options;
		this.clearPointerCapture();
		let a = so(this.buttonsDownTime, this.intersection.object[no], e.button, e.timeStamp, i), o = this.getCamera();
		if (a && e.button === n && $(new Q("contextmenu", !0, e, this, this.intersection, o)), $(new Q("pointerup", !0, e, this, this.intersection, o)), !a || e.button === n) return;
		$(new Q("click", !0, e, this, this.intersection, o));
		let { object: s } = this.intersection, c = s[ro] ??= /* @__PURE__ */ new Map(), l = c.get(e.button);
		l == null || e.timeStamp - l > r ? c.set(e.button, e.timeStamp) : ($(new Q("dblclick", !0, e, this, this.intersection, o)), c.delete(e.button));
	}
	cancel(e) {
		this.buttonsDown.clear(), this.buttonsDownTime.clear(), this.clearPointerCapture(), this.onFirstMove.length = 0, this.enabled && this.wasMoved && this.intersection != null && $(new Q("pointercancel", !0, e, this, this.intersection, this.getCamera()));
	}
	wheel(e, t, n = !1) {
		if (!this.enabled) return;
		if (!this.wasMoved && n) {
			this.onFirstMove.push(this.wheel.bind(this, e, t, n));
			return;
		}
		n || (this.wheelIntersection = this.computeIntersection("wheel", e, t));
		let r = n ? this.intersection : this.wheelIntersection;
		r != null && $(new La(t, this, r, this.getCamera()));
	}
	emitWheel(e, t = !1) {
		if (!this.enabled) return;
		if (!this.wasMoved && t) {
			this.onFirstMove.push(this.emitWheel.bind(this, e, t));
			return;
		}
		let n = t ? this.intersection : this.wheelIntersection;
		n != null && $(new La(e, this, n, this.getCamera()));
	}
	exit(e) {
		(this.buttonsDown.size > 0 || this.pointerCapture != null) && this.cancel(e), this.wasMoved && (this.intersection = void 0, this.commit(e, !1)), this.onFirstMove.length = 0, this.wasMoved = !1;
	}
	clearPointerCapture() {
		this.pointerCapture != null && (this.parentReleasePointerCapture?.(), this.pointerCapture = void 0);
	}
};
function oo(e, t, n, r) {
	if (e == null) return;
	let i = n.indexOf(e);
	i == -1 ? r.push(e) : n.splice(i, 1), t.push(e), oo(e.parent, t, n, r);
}
function so(e, t, n, r, i) {
	if (t == null) return !1;
	let a = t.get(n);
	return !(a == null || r - a > i || a != e.get(n));
}
// node_modules/@pmndrs/pointer-events/dist/utils.js
var co = new se(), lo = new se(), uo = new T(), fo = new T(), po = new T(), mo = new E(), ho = new d(), go = new E();
function _o(e, t, r) {
	go.copy(t).applyMatrix4(ho.copy(r.matrixWorld).invert());
	let i = r.geometry.attributes.uv;
	if (i == null || !(i instanceof n)) return !1;
	let a;
	return vo(r, (e, t, n) => {
		r.getVertexPosition(e, co.a), r.getVertexPosition(t, co.b), r.getVertexPosition(n, co.c);
		let o = co.closestPointToPoint(go, mo).distanceTo(go);
		a != null && o >= a || (a = o, lo.copy(co), uo.fromBufferAttribute(i, e), fo.fromBufferAttribute(i, t), po.fromBufferAttribute(i, n));
	}), a != null && (lo.closestPointToPoint(go, mo), lo.getInterpolation(mo, uo, fo, po, e), !0);
}
function vo(e, t) {
	let n = e.geometry.drawRange;
	if (e.geometry.index != null) {
		let r = e.geometry.index, i = Math.max(0, n.start), a = Math.min(r.count, n.start + n.count);
		for (let e = i; e < a; e += 3) t(r.getX(e), r.getX(e + 1), r.getX(e + 2));
		return;
	}
	let r = e.geometry.attributes.position;
	if (r == null) return;
	let i = Math.max(0, n.start), a = Math.min(r.count, n.start + n.count);
	for (let e = i; e < a; e += 3) t(e, e + 1, e + 2);
}
new d(), new l(), new E(), new x(), new ne(), new T(), new E(0, 0, 0), new E(0, 0, 1);
// node_modules/@pmndrs/pointer-events/dist/intersections/ray.js
var yo = new d(), bo = new E();
new E(0, 0, -1), new x();
var xo = new T(), So = new E(), Co = class {
	prepareTransformation;
	options;
	raycaster = new re();
	cameraQuaternion = new C();
	fromPosition = new E();
	fromQuaternion = new C();
	coords = new T();
	viewPlane = new x();
	intersects = [];
	pointerEventsOrders = [];
	constructor(e, t) {
		this.prepareTransformation = e, this.options = t;
	}
	isReady() {
		return !0;
	}
	intersectPointerCapture({ intersection: e, object: t }, n) {
		let r = e.details;
		if (r.type != "screen-ray") throw Error(`unable to process a pointer capture of type "${e.details.type}" with a camera ray intersector`);
		if (!this.startIntersection(n)) return e;
		this.viewPlane.constant -= r.distanceViewPlane;
		let i = this.raycaster.ray.intersectPlane(this.viewPlane, new E());
		if (i == null) return e;
		e.object.updateWorldMatrix(!0, !1), Ga(this.viewPlane, e, e.object.matrixWorld);
		let a = e.uv;
		return e.object instanceof f && _o(xo, i, e.object) && (a = xo.clone()), {
			...e,
			details: {
				...r,
				direction: this.raycaster.ray.direction.clone(),
				screenPoint: this.coords.clone()
			},
			uv: a,
			object: t,
			point: i,
			pointOnFace: i,
			pointerPosition: this.raycaster.ray.origin.clone(),
			pointerQuaternion: this.cameraQuaternion.clone()
		};
	}
	startIntersection(e) {
		let t = this.prepareTransformation(e, this.coords);
		return t != null && (t.updateWorldMatrix(!0, !1), t.matrixWorld.decompose(this.fromPosition, this.fromQuaternion, bo), this.raycaster.setFromCamera(this.coords, t), this.viewPlane.setFromNormalAndCoplanarPoint(t.getWorldDirection(So), this.raycaster.ray.origin), !0);
	}
	executeIntersection(e, t) {
		let n = this.intersects.length;
		e.raycast(this.raycaster, this.intersects), to(this.pointerEventsOrders, t, this.intersects.length - n);
	}
	finalizeIntersection(e) {
		let t = this.fromPosition.clone(), n = this.cameraQuaternion.clone(), r = this.raycaster.ray.direction.clone(), i = Za(this.intersects, this.pointerEventsOrders, this.options), a = i == null ? void 0 : this.intersects[i];
		return this.intersects.length = 0, this.pointerEventsOrders.length = 0, a == null ? eo(e, this.raycaster.ray, (e, t) => ({
			type: "screen-ray",
			distanceViewPlane: t,
			screenPoint: this.coords.clone(),
			direction: r
		}), t, n) : (a.object.updateWorldMatrix(!0, !1), yo.copy(a.object.matrixWorld).invert(), Object.assign(a, {
			details: {
				type: "screen-ray",
				distanceViewPlane: this.viewPlane.distanceToPoint(a.point),
				screenPoint: this.coords.clone(),
				direction: r
			},
			pointOnFace: a.point,
			pointerPosition: t,
			pointerQuaternion: n,
			localPoint: a.point.clone().applyMatrix4(yo)
		}));
	}
};
new E(), new T(), new d(), new E(), new C(), new x(), new w(), new E(), new E(), new E(), new E(1e-4, 1e-4, 1e-4), new d();
// node_modules/@pmndrs/pointer-events/dist/pointer/index.js
var wo = 23412;
function To() {
	return wo++;
}
// node_modules/@pmndrs/pointer-events/dist/forward.js
function Eo(e, t, n) {
	if (!(t instanceof globalThis.MouseEvent)) return n.set(0, 0);
	let { width: r, height: i, top: a, left: o } = e.getBoundingClientRect(), s = t.clientX - o, c = t.clientY - a;
	return n.set(s / r * 2 - 1, -(c / i) * 2 + 1);
}
function Do(e, t, n, r) {
	return Oo(e, typeof t == "function" ? t : () => t, n, Eo.bind(null, e), (t) => {
		try {
			e.setPointerCapture(t);
		} catch (e) {
			if (!(e instanceof DOMException && e.name === "NotFoundError")) throw e;
		}
	}, (t) => {
		e.hasPointerCapture(t) && e.releasePointerCapture(t);
	}, {
		pointerTypePrefix: "screen-",
		...r
	});
}
function Oo(e, t, n, r, i, a, o = {}) {
	let s = o?.forwardPointerCapture ?? !0, c = /* @__PURE__ */ new Map(), l = o.pointerTypePrefix ?? "forward-", u = (e, u) => {
		let d = c.get(e.pointerId);
		return d ?? (d = new ao(To(), `${l}${e.pointerType}`, e.pointerState, new Co((e, n) => (r(e, n), t()), o), t, void 0, s ? i.bind(null, e.pointerId) : void 0, s ? a.bind(null, e.pointerId) : void 0, o), u != "move" && u != "wheel" && (d.setIntersection(d.computeIntersection("pointer", n, e)), d.commit(e, !1)), c.set(e.pointerId, d)), d;
	}, d = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map(), p = [], m = [], h = (e, t, r) => {
		switch (e) {
			case "move":
			case "over":
				r.move(n, t);
				return;
			case "wheel":
				r.wheel(n, t);
				return;
			case "cancel":
				r.cancel(t);
				return;
			case "down":
				if (!ko(t)) return;
				r.down(t);
				return;
			case "up":
				if (!ko(t)) return;
				r.up(t);
				return;
			case "exit":
				f.delete(r), d.delete(r), r.exit(t);
				return;
		}
	}, g = (e, t) => {
		let n = u(t, e);
		e === "move" && f.set(n, t), e === "wheel" && d.set(n, t), o.batchEvents ?? !0 ? m.push({
			type: e,
			event: t
		}) : h(e, t, n);
	}, _ = g.bind(null, "move"), v = g.bind(null, "over"), y = g.bind(null, "cancel"), b = g.bind(null, "down"), ee = g.bind(null, "up"), x = g.bind(null, "wheel"), S = g.bind(null, "exit");
	return e.addEventListener("pointermove", _), e.addEventListener("pointerover", v), e.addEventListener("pointercancel", y), e.addEventListener("pointerdown", b), e.addEventListener("pointerup", ee), e.addEventListener("wheel", x), e.addEventListener("pointerleave", S), {
		destroy() {
			e.removeEventListener("pointermove", _), e.removeEventListener("pointerover", v), e.removeEventListener("pointercancel", y), e.removeEventListener("pointerdown", b), e.removeEventListener("pointerup", ee), e.removeEventListener("wheel", x), e.removeEventListener("pointerleave", S), f.clear(), d.clear();
		},
		update() {
			let e = m.length;
			for (let t = 0; t < e; t++) {
				let { type: e, event: n } = m[t], r = u(n, e);
				e === "move" && (p.push(r), f.get(r) != n) ? r.emitMove(n) : e === "wheel" && d.get(r) != n ? r.emitWheel(n) : h(e, n, r);
			}
			if (m.length = 0, o.intersectEveryFrame ?? !1) for (let [e, t] of f.entries()) p.includes(e) || e.move(n, t);
			p.length = 0;
		}
	};
}
function ko(e) {
	return e.button != null;
}
// src/ui3d.js
var Ao = "#f6f2ec", jo = "#a8a29a", Mo = "#ff6b1a", No = "#14110e", Po = "rgba(255,255,255,0.075)", Fo = "rgba(255,255,255,0.16)", Io = "rgba(18,16,14,0.84)", Lo = "rgba(255,255,255,0.11)", Ro = {
	"·": "/",
	"×": "x",
	"•": "-",
	"–": "-",
	"—": "-",
	"←": "<",
	"→": ">",
	"‘": "'",
	"’": "'",
	"“": "\"",
	"”": "\"",
	"…": "...",
	"€": "EUR "
}, zo = (e) => e.replace(/[·×•–—←→‘’“”…€]/g, (e) => Ro[e]).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\x20-\x7e]/g, "").replace(/\s+/g, " ").trim(), Bo = (e) => e.classList.contains("chip-sw") && e.style.getPropertyValue("--sw").trim() || null;
function Vo(e) {
	let t = [...e.children].filter((e) => !e.classList.contains("sr-only")).map((e) => e.textContent.trim()).filter(Boolean);
	return zo(t.length > 1 ? t.join(" / ") : e.textContent.trim() || e.getAttribute("aria-label") || "");
}
var Ho = (e, t) => zo(t ? e.querySelector(t)?.textContent ?? "" : "");
function Uo(e, t, n) {
	let { renderer: r } = e, i = r.domElement;
	r.localClippingEnabled = !0;
	let a = new ie(), o = new ee(32, 1, .1, 20);
	a.add(o);
	let s = n.place ?? "left", c = new Pa(r, {
		distanceToCamera: 4,
		padding: n.inset ?? 18,
		flexDirection: "row",
		justifyContent: s === "right" ? "flex-end" : s === "bottom" ? "center" : "flex-start",
		alignItems: s === "bottom" ? "flex-end" : "center"
	});
	o.add(c);
	let l = !1, u = (t) => {
		l = t, e.uiOver = t, e.controls.enabled = !t, i.style.cursor = t ? "default" : "";
	}, d = s === "bottom", f = new Aa({
		flexDirection: d ? "row" : "column",
		flexWrap: d ? "wrap" : "no-wrap",
		alignItems: d ? "center" : "stretch",
		justifyContent: "center",
		gap: d ? 14 : 12,
		padding: d ? 12 : 16,
		borderRadius: d ? 20 : 18,
		backgroundColor: Io,
		borderWidth: 1,
		borderColor: Lo,
		width: n.width === "auto" || n.width == null ? void 0 : n.width,
		maxWidth: "100%",
		maxHeight: "100%",
		transformRotateY: n.tilt ?? 0,
		transformRotateX: n.tiltX ?? 0,
		color: Ao,
		fontSize: 13,
		onPointerEnter: () => u(!0),
		onPointerLeave: () => u(!1)
	});
	c.add(f);
	let p = null;
	n.title && (p = new Ma({
		text: n.title.startsWith?.("[") ? Ho(t, n.title) : zo(n.title),
		fontSize: 12,
		color: jo,
		fontWeight: "medium",
		marginBottom: 2
	}), f.add(p));
	let m = (e) => e ? {
		width: 26,
		height: 26,
		borderRadius: 13,
		backgroundColor: e,
		borderWidth: 2,
		cursor: "pointer"
	} : {
		height: 30,
		paddingX: 13,
		borderRadius: 15,
		alignItems: "center",
		justifyContent: "center",
		cursor: "pointer"
	};
	function h(e, t) {
		let n = Bo(e), r = {
			b: e,
			sw: n,
			g: t,
			key: ""
		};
		return r.events = {
			onClick: () => {
				e.disabled || e.click(), te(900);
			},
			onPointerEnter: () => e.dispatchEvent(new MouseEvent("mouseenter")),
			onPointerLeave: () => e.dispatchEvent(new MouseEvent("mouseleave"))
		}, r.c = new Aa({
			...m(n),
			...r.events
		}), n || (r.t = new Ma({
			text: t.text ? zo(t.text(e)) : Vo(e),
			fontSize: 12.5,
			fontWeight: "medium",
			color: Ao
		}), r.c.add(r.t)), g(r), r;
	}
	function g(e) {
		let { b: t, sw: n } = e, r = t.getAttribute("aria-pressed") === "true", i = t.hidden || !!t.closest("[hidden]"), a = t.disabled, o = e.t ? e.g.text ? zo(e.g.text(t)) : Vo(t) : "", s = `${r}|${i}|${a}|${o}`;
		if (s === e.key) return;
		e.key = s;
		let c = n ? {
			borderColor: r ? Mo : "rgba(255,255,255,0.22)",
			hover: r ? {} : { borderColor: "rgba(255,255,255,0.6)" }
		} : {
			backgroundColor: r ? Mo : Po,
			hover: r || a ? {} : { backgroundColor: Fo }
		};
		e.c.resetProperties({
			...m(n),
			...e.events,
			...c,
			display: i ? "none" : "flex",
			opacity: a ? .35 : 1,
			cursor: a ? "default" : "pointer"
		}), e.t && e.t.setProperties({
			text: o,
			color: r ? No : Ao
		});
	}
	let _ = (n.groups ?? []).map((e) => {
		let n = new Aa({
			flexDirection: "column",
			gap: 6
		}), r = e.label || e.labelFrom ? new Ma({
			text: (e.label ? zo(e.label) : Ho(t, e.labelFrom)).toUpperCase(),
			fontSize: 10,
			letterSpacing: .9,
			color: jo,
			fontWeight: "medium"
		}) : null;
		r && n.add(r);
		let i = new Aa({
			flexDirection: e.column ? "column" : "row",
			flexWrap: e.column ? "no-wrap" : "wrap",
			gap: e.column ? 4 : 6,
			alignItems: e.column ? "stretch" : "center"
		});
		return n.add(i), f.add(n), {
			...e,
			box: n,
			cap: r,
			row: i,
			chips: []
		};
	});
	function y(e) {
		let n = [...t.querySelectorAll(e.select)];
		n.length !== e.chips.length || n.some((t, n) => e.chips[n].b !== t) ? (e.chips.forEach((t) => {
			e.row.remove(t.c), t.c.dispose();
		}), e.chips = n.map((t) => h(t, e)), e.chips.forEach((t) => e.row.add(t.c))) : e.chips.forEach(g), e.labelFrom && e.cap && e.cap.setProperties({ text: Ho(t, e.labelFrom).toUpperCase() });
		let r = (!e.when || e.when()) && e.chips.some((e) => !(e.b.hidden || e.b.closest("[hidden]")));
		e.box.setProperties({ display: r ? "flex" : "none" });
	}
	let b = [];
	if (n.readouts?.length) {
		let e = new Aa({
			flexDirection: "column",
			gap: 4,
			paddingTop: 10,
			borderTopWidth: 1,
			borderColor: "rgba(255,255,255,0.09)"
		});
		b = n.readouts.map((n) => {
			let r = new Aa({
				flexDirection: "row",
				justifyContent: "space-between",
				gap: 12
			}), i = new Ma({
				text: Ho(t, n.select),
				fontSize: 12,
				color: Ao,
				fontWeight: "medium"
			});
			return r.add(new Ma({
				text: n.label,
				fontSize: 12,
				color: jo
			})), r.add(i), e.add(r), {
				...n,
				v: i,
				last: ""
			};
		}), f.add(e);
	}
	function x() {
		_.forEach(y), b.forEach((e) => {
			let n = Ho(t, e.select);
			n !== e.last && (e.last = n, e.v.setProperties({ text: n }));
		}), p && n.title.startsWith?.("[") && p.setProperties({ text: Ho(t, n.title) });
	}
	let S = Do(i, () => o, a), C = performance.now() + 8e3, te = (t = 700) => {
		C = Math.max(C, performance.now() + t), e.wake();
	};
	e.updaters.add((e, t) => (S.update(), c.update(e * 1e3), t < C)), [
		"pointermove",
		"pointerdown",
		"pointerup",
		"pointerleave"
	].forEach((e) => i.addEventListener(e, () => te(), { passive: !0 })), i.addEventListener("pointerleave", () => l && u(!1));
	let ne = e.draw.bind(e);
	e.draw = () => {
		ne();
		let e = r, t = e.autoClear, n = e.toneMapping;
		e.setRenderTarget(null), e.autoClear = !1, e.toneMapping = v, e.setTransparentSort(Zi), e.clearDepth(), e.render(a, o), e.setTransparentSort(null), e.toneMapping = n, e.autoClear = t;
	};
	let re = (t) => {
		t.width && t.height && (o.aspect = t.width / t.height, o.updateProjectionMatrix(), (n.shift || n.shiftY) && (e.camera.setViewOffset(t.width, t.height, -(n.shift ?? 0), n.shiftY ?? 0, t.width, t.height), n.shift && (e.freeFrac = Math.max(.4, (t.width - 2 * Math.abs(n.shift)) / t.width))), n.onFit?.(), te());
	};
	e.resizers.add(re), re(e.el.getBoundingClientRect());
	let w = !1;
	return new MutationObserver(() => {
		w || (w = !0, requestAnimationFrame(() => {
			w = !1, x(), te();
		}));
	}).observe(t, {
		subtree: !0,
		childList: !0,
		characterData: !0,
		attributes: !0,
		attributeFilter: [
			"aria-pressed",
			"disabled",
			"hidden",
			"data-mode"
		]
	}), x(), t.classList.add("ui3d-on"), {
		sync: x,
		poke: te,
		panel: f
	};
}
export { Uo as mountUI3D };
