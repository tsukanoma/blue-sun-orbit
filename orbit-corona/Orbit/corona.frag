#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    float time;
};
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
    float v = 0.0; float a = 0.5;
    for (int i = 0; i < 6; i++) { v += a * noise(p); p = p * 2.08 + vec2(1.7, -1.3); a *= 0.5; }
    return v;
}
void main() {
    vec2 uv = qt_TexCoord0 * 2.0 - 1.0;
    float dist = length(uv);
    if (dist < 0.73 || dist > 1.0) discard;
    float angle = atan(uv.y, uv.x);
    vec2 dir = vec2(cos(angle), sin(angle));
    float rStar = 0.781;
    float outDist = clamp((dist - rStar) / (1.0 - rStar), 0.0, 1.0);
    float regionNoise = fbm(dir * 2.4 + vec2(time * 0.016, -time * 0.013));
    float detailZone = fbm(dir * 5.2 - vec2(time * 0.020, time * 0.017));
    float activeMask = smoothstep(0.28, 0.78, regionNoise * 0.70 + detailZone * 0.40);
    float bend = (fbm(dir * 5.5 + time * 0.022) - 0.5) * 0.22 * outDist;
    vec2 wDir = vec2(cos(angle + bend), sin(angle + bend));
    float arcWave = sin(angle * 12.0 + regionNoise * 9.0 - outDist * 19.0 + time * 0.22);
    float shortLoops = smoothstep(0.45, 0.98, arcWave) * exp(-outDist * 11.5) * (0.25 + 0.75 * activeMask);
    float flow = outDist * 4.4 - time * 0.10;
    float n1 = fbm(wDir * 14.0 + vec2(flow * 0.28, time * 0.022));
    float n2 = fbm(wDir * 34.0 - vec2(time * 0.038, flow * 0.48));
    float n3 = fbm(wDir * 68.0 + vec2(time * 0.055, -flow * 0.72));
    float thread1 = pow(1.0 - abs(n1 * 2.0 - 1.0), 2.2);
    float thread2 = pow(1.0 - abs(n2 * 2.0 - 1.0), 2.8);
    float microFibers = pow(1.0 - abs(n3 * 2.0 - 1.0), 3.4);
    float reach = 0.26 + 0.46 * activeMask * (0.45 + 0.75 * n1);
    float rayFalloff = pow(clamp(1.0 - outDist / reach, 0.0, 1.0), 1.9);
    float rays = (0.35 + 0.95 * thread1 + 0.85 * thread2 + 0.75 * microFibers) * rayFalloff * (0.58 + 0.82 * activeMask);
    float baseCorona = exp(-outDist * 9.2) * (0.42 + 0.35 * activeMask);
    float intensity = (baseCorona + shortLoops * 0.90 + rays * 1.18) * smoothstep(0.86, 0.44, outDist);
    float gradT = clamp(outDist / max(reach, 0.25), 0.0, 1.0);
    float hueShift = fbm(dir * 3.6 - vec2(time * 0.025, outDist * 2.2));
    vec3 coreShadow = vec3(0.001, 0.008, 0.07);
    vec3 deepUltraviolet = vec3(0.025, 0.02, 0.28);
    vec3 cobaltBlue = vec3(0.02, 0.19, 0.74);
    vec3 electricBlue = vec3(0.06, 0.46, 0.98);
    vec3 aquaWave = vec3(0.08, 0.68, 0.92);
    vec3 iceCyan = vec3(0.42, 0.86, 1.0);
    vec3 baseLayer = mix(deepUltraviolet, cobaltBlue, smoothstep(0.0, 0.32, gradT));
    vec3 midTone = mix(electricBlue, aquaWave, smoothstep(0.35, 0.75, hueShift));
    vec3 col = mix(baseLayer, midTone, smoothstep(0.18, 0.68, gradT) * clamp(intensity * 1.15, 0.0, 1.0));
    col = mix(col, iceCyan, smoothstep(0.35, 0.92, gradT) * clamp(pow(intensity * (0.6 + 0.7 * microFibers), 1.55) * 0.95, 0.0, 1.0));
    float underFill = 1.0 - smoothstep(0.772, 0.785, dist);
    float innerMask = smoothstep(0.73, 0.745, dist);
    col = mix(col, coreShadow, underFill);
    float alpha = max(underFill * innerMask, clamp(intensity * 0.96, 0.0, 0.93));
    fragColor = vec4(col * alpha, alpha) * qt_Opacity;
}
