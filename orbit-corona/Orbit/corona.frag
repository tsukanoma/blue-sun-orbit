#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    float time;
    float starR;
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
float fbm(vec2 p) {
    float v = 0.0; float a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.06; a *= 0.5; }
    return v;
}
mat2 rot2(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
void main() {
    vec2 uv = qt_TexCoord0 * 2.0 - 1.0;
    float dist = length(uv);
    float rStar = starR * 2.0;
    if (dist < rStar * 0.96 || dist > 1.0) discard;
    float t = mod(time, 628.3185);
    float outDist = clamp((dist - rStar) / (1.0 - rStar), 0.0, 1.0);
    vec2 dir = normalize(uv + vec2(1e-5));
    vec2 tang = vec2(-dir.y, dir.x);
    vec2 ruv1 = rot2(t * 0.025) * uv;
    vec2 ruv2 = rot2(-t * 0.018) * uv;
    float curl = (fbm(ruv1 * 3.8 + vec2(t * 0.02, -t * 0.015)) - 0.5) * 1.45;
    vec2 p1 = ruv1 * 4.6 + tang * (outDist * 1.35 + curl * 0.65) + vec2(t * 0.03, -t * 0.022);
    vec2 p2 = ruv2 * 8.2 - tang * (outDist * 1.15 - curl * 0.5) + vec2(-t * 0.025, t * 0.03);
    float plasma1 = fbm(p1);
    float plasma2 = fbm(p2);
    float wisps = pow(clamp(plasma1 * 0.6 + plasma2 * 0.4, 0.0, 1.0), 1.35);
    float reach = mix(3.4, 1.9, plasma1);
    float minLift = smoothstep(0.36, 0.0, outDist) * 0.32;
    float glow = (exp(-outDist * reach) * (0.48 + 0.95 * wisps) + minLift) * pow(1.0 - outDist, 1.25);
    vec3 darkBase = vec3(0.004, 0.024, 0.17);
    vec3 pureSapphire = vec3(0.011, 0.072, 0.38);
    vec3 royalBlue = vec3(0.036, 0.18, 0.58);
    vec3 rayTone = mix(pureSapphire, royalBlue, clamp(glow * 1.15, 0.0, 1.0));
    vec3 col = mix(darkBase, rayTone, smoothstep(0.0, 0.28, outDist));
    float alpha = clamp(glow * 1.05, 0.0, 0.94);
    fragColor = vec4(col * alpha, alpha) * qt_Opacity;
}
