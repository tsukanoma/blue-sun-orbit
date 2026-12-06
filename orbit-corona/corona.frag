#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    float time;
};
float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}
float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
    float v = 0.0; float a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.05; a *= 0.5; }
    return v;
}
void main() {
    vec2 uv = qt_TexCoord0 * 2.0 - 1.0;
    float dist = length(uv);
    // 675 * 0.831 = 561px — строго по кромке звезды, лучи длиннее
    float rStar = 0.831;
    if (dist < rStar - 0.015 || dist > 1.0) discard;
    float angle = atan(uv.y, uv.x);
    vec2 dir = vec2(cos(angle), sin(angle));
    // Медленное, тягучее горение плазмы
    float flow = dist * 3.8 - time * 0.18;
    float n1 = fbm(dir * 5.5 + vec2(flow * 0.35, time * 0.045));
    float n2 = fbm(dir * 14.0 - vec2(time * 0.06, flow * 0.42));
    float filaments = pow(1.0 - abs(n2 * 2.0 - 1.0), 2.3);
    float pulse = 0.72 + 0.28 * sin(time * 0.45 + n1 * 6.0 - dist * 4.5);
    float flame = pow(n1, 1.8) * (0.40 + 1.05 * filaments) * pulse;
    float outDist = clamp((dist - rStar) / (1.0 - rStar), 0.0, 1.0);
    float innerFade = smoothstep(rStar - 0.012, rStar + 0.014, dist);
    float outerDecay = pow(1.0 - outDist, 2.05);
    float halo = exp(-outDist * 6.0) * 0.45;
    float intensity = (halo + outerDecay * flame * 1.48) * innerFade;
    float hotCore = pow(clamp(intensity, 0.0, 1.4), 2.3);
    vec3 col = vec3(
        clamp(hotCore * 0.48, 0.0, 0.95),
        clamp(pow(intensity, 1.6) * 0.62 + hotCore * 0.32, 0.0, 0.98),
        clamp(pow(intensity, 0.82) * 1.08, 0.0, 1.0)
    );
    float alpha = clamp(intensity * 1.05, 0.0, 0.88);
    fragColor = vec4(col, alpha) * qt_Opacity;
}
