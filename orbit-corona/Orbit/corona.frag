#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    float time;
    float starR;
};
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
    float v = 0.0; float a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.05; a *= 0.5; }
    return v;
}
void main() {
    vec2 uv = qt_TexCoord0 * 2.0 - 1.0;
    float dist = length(uv);
    float rStar = starR * 2.0;
    if (dist < rStar * 0.96 || dist > 1.0) discard;
    float angle = atan(uv.y, uv.x);
    float outDist = clamp((dist - rStar) / (1.0 - rStar), 0.0, 1.0);
    vec2 dir = vec2(cos(angle), sin(angle));
    float n1 = fbm(dir * 9.0 + vec2(outDist * 2.2 - time * 0.12, time * 0.05));
    float n2 = fbm(dir * 18.0 - vec2(time * 0.08, outDist * 3.0));
    float plumes = n1 * 0.62 + n2 * 0.38;
    float minRay = smoothstep(0.38, 0.0, outDist) * 0.36;
    float glow = (exp(-outDist * 2.35) * (0.62 + 0.78 * plumes) + minRay) * pow(1.0 - outDist, 1.15);
    vec3 darkBase = vec3(0.004, 0.025, 0.18);
    vec3 pureSapphire = vec3(0.010, 0.065, 0.36);
    vec3 royalBlue = vec3(0.032, 0.16, 0.56);
    vec3 rayTone = mix(pureSapphire, royalBlue, clamp(glow * 1.1, 0.0, 1.0));
    vec3 col = mix(darkBase, rayTone, smoothstep(0.0, 0.28, outDist));
    float alpha = clamp(glow * 1.15, 0.0, 0.95);
    fragColor = vec4(col * alpha, alpha) * qt_Opacity;
}
