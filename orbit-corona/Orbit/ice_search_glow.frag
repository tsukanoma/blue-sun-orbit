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
};
float hash(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
}
float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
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
    float rim = exp(-distIn * 1.65);
    float frost = noise(p * 0.45 + vec2(time * 0.012, -time * 0.008)) * 0.65 + noise(p * 1.2) * 0.35;
    float glint1 = 0.5 + 0.5 * sin(qt_TexCoord0.x * 6.28318 - time * 0.16 + frost * 1.2);
    float glint2 = 0.5 + 0.5 * cos(qt_TexCoord0.x * 15.7079 + time * 0.11);
    float shimmer = pow(glint1, 2.6) * 0.72 + pow(glint2, 3.0) * 0.28;
    float boost = mix(1.0, 1.4, typing);
    vec3 glacierTop = vec3(0.028, 0.048, 0.068);
    vec3 glacierBot = vec3(0.048, 0.086, 0.118);
    vec3 col = mix(glacierTop, glacierBot, qt_TexCoord0.y);
    col += vec3(0.06, 0.14, 0.20) * (frost - 0.45) * 0.14;
    vec3 frostBorder = vec3(0.32, 0.58, 0.74);
    vec3 crystalWhite = vec3(0.88, 0.96, 1.0);
    vec3 rimCol = mix(frostBorder, crystalWhite, clamp(shimmer * boost, 0.0, 1.0));
    col = mix(col, rimCol, clamp(rim * (0.52 + 0.48 * shimmer) * boost, 0.0, 0.95));
    float alpha = clamp((0.68 + rim * 0.24) * edgeMask, 0.0, 0.94);
    fragColor = vec4(col * alpha, alpha) * qt_Opacity;
}
