#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    float time;
    float boxW;
    float boxH;
    float typing;
    float firePulse;
};
float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
}
float sdCapsule(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}
void main() {
    vec2 res = vec2(max(boxW, 1.0), max(boxH, 1.0));
    vec2 p = (qt_TexCoord0 - 0.5) * res;
    vec2 halfSize = res * 0.5;
    float r = halfSize.y;
    float d = sdCapsule(p, halfSize, r);
    if (d > 1.2) discard;
    float edgeMask = 1.0 - smoothstep(-0.6, 0.8, d);
    float distIn = max(-d, 0.0);
    float borderLine = 1.0 - smoothstep(1.6, 3.8, distIn);
    float innerGlow = exp(-distIn * 0.45) * 0.42;
    float angle = atan(p.y, p.x + 1e-5);
    float runner = pow(0.5 + 0.5 * sin(angle - time * 3.4), 2.8);
    float pulseActive = clamp(firePulse, 0.0, 1.0);
    float boost = mix(1.0, 1.25, typing);
    vec3 armorTop = vec3(0.028, 0.032, 0.036);
    vec3 armorBot = vec3(0.044, 0.050, 0.056);
    vec3 col = mix(armorTop, armorBot, qt_TexCoord0.y);
    vec2 gridUV = (p + halfSize) / 7.5;
    vec2 cellId = floor(gridUV);
    vec2 cellLocal = fract(gridUV) - 0.5;
    float rnd = hash21(cellId);
    float isLight = step(0.84, rnd);
    float slowBreath = 0.65 + 0.35 * sin(time * (0.45 + rnd * 0.7) + rnd * 40.0);
    float dotShape = smoothstep(0.36, 0.08, length(cellLocal));
    float rimBand = smoothstep(10.0, 2.5, distIn) * smoothstep(1.2, 3.0, distIn);
    float bgMask = smoothstep(2.0, 6.0, distIn);
    float redPower = isLight * dotShape * slowBreath * (bgMask * 0.30 + rimBand * 0.44);
    vec3 redLed = vec3(0.66, 0.09, 0.12);
    col += redLed * redPower * 0.62;
    vec3 darkRim = vec3(0.014, 0.016, 0.018);
    vec3 emerald = vec3(0.16, 0.74, 0.42);
    vec3 softMint = vec3(0.64, 0.92, 0.76);
    vec3 laserCol = mix(emerald, softMint, clamp(runner * 0.65 * boost, 0.0, 0.85));
    float sweepPower = clamp((runner * 1.15 + 0.25) * pulseActive, 0.0, 1.0);
    vec3 finalBorder = mix(darkRim, laserCol, sweepPower);
    col += laserCol * innerGlow * sweepPower * 1.15;
    col = mix(col, finalBorder, clamp(borderLine * 0.98, 0.0, 1.0));
    float alpha = clamp((0.86 + borderLine * 0.12) * edgeMask, 0.0, 0.98);
    fragColor = vec4(col * alpha, alpha) * qt_Opacity;
}
