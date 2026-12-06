#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    float time;
    float yaw;
    float pitch;
};
float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    float n000 = fract(sin(dot(i + vec3(0,0,0), vec3(127.1, 311.7, 74.7))) * 43758.5453);
    float n100 = fract(sin(dot(i + vec3(1,0,0), vec3(127.1, 311.7, 74.7))) * 43758.5453);
    float n010 = fract(sin(dot(i + vec3(0,1,0), vec3(127.1, 311.7, 74.7))) * 43758.5453);
    float n110 = fract(sin(dot(i + vec3(1,1,0), vec3(127.1, 311.7, 74.7))) * 43758.5453);
    float n001 = fract(sin(dot(i + vec3(0,0,1), vec3(127.1, 311.7, 74.7))) * 43758.5453);
    float n101 = fract(sin(dot(i + vec3(1,0,1), vec3(127.1, 311.7, 74.7))) * 43758.5453);
    float n011 = fract(sin(dot(i + vec3(0,1,1), vec3(127.1, 311.7, 74.7))) * 43758.5453);
    float n111 = fract(sin(dot(i + vec3(1,1,1), vec3(127.1, 311.7, 74.7))) * 43758.5453);
    return mix(mix(mix(n000, n100, f.x), mix(n010, n110, f.x), f.y),
               mix(mix(n001, n101, f.x), mix(n011, n111, f.x), f.y), f.z);
}
float fbm3(vec3 p) {
    float v = 0.0; float a = 0.5;
    for (int i = 0; i < 6; i++) {
        v += a * noise3(p);
        p = p * 2.12 + vec3(0.31, -0.27, 0.19);
        a *= 0.5;
    }
    return v;
}
float ridged3(vec3 p) {
    float v = 0.0; float a = 0.5;
    for (int i = 0; i < 5; i++) {
        float n = 1.0 - abs(noise3(p) * 2.0 - 1.0);
        v += a * n * n;
        p = p * 2.16 + vec3(-0.19, 0.37, -0.23);
        a *= 0.5;
    }
    return v;
}
mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0, s, 0, 1, 0, -s, 0, c); }
mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1, 0, 0, 0, c, -s, 0, s, c); }
void main() {
    vec2 uv = qt_TexCoord0 * 2.0 - 1.0;
    float rRaw = length(uv);
    vec2 dir2 = rRaw > 0.0001 ? uv / rRaw : vec2(1.0, 0.0);
    float rimWarp = (fbm3(vec3(dir2 * 2.6, time * 0.055)) - 0.5) * 0.016;
    float r = rRaw + rimWarp;
    float aa = max(fwidth(r), 0.003);
    if (r > 0.992 + aa) discard;
    float rClamped = min(r / 0.992, 0.9999);
    float z = sqrt(1.0 - rClamped * rClamped);
    vec3 n = vec3(uv.x, -uv.y, z);
    float edge = 1.0 - smoothstep(0.992 - aa * 1.6, 0.992 + aa * 0.4, r);
    vec3 pos3d = rotY(yaw) * rotX(-pitch) * n;
    vec3 flow = vec3(time * 0.008, -time * 0.006, time * 0.007);
    vec3 q = vec3(fbm3(pos3d * 2.6 + flow),
                  fbm3(pos3d * 2.6 + vec3(5.2, 1.3, 2.8) - flow * 0.8),
                  fbm3(pos3d * 2.6 + vec3(2.1, 7.4, 4.1) + flow * 0.6));
    vec3 wPos = pos3d + (q - 0.5) * 0.65;
    float macro = fbm3(wPos * 4.2 - flow * 0.4);
    float finePlasma = fbm3(wPos * 16.0 + flow * 1.1);
    float microGrain = noise3(wPos * 42.0 - flow * 1.5);
    float magneticArcs = ridged3(wPos * 8.5 + flow * 0.7);
    float fineFilaments = ridged3(wPos * 20.0 - flow * 0.9);
    float darkRift = smoothstep(0.60, 0.84, fbm3(pos3d * 3.4 - flow * 0.3));
    float activeFlare = pow(clamp(fbm3(wPos * 5.0 + flow * 0.5), 0.0, 1.0), 4.0) * 1.8;
    float body = macro * 0.52 + finePlasma * 0.34 + microGrain * 0.14;
    float arcGlow = pow(clamp(magneticArcs, 0.0, 1.0), 2.9) * (0.40 + 0.75 * macro);
    float threadGlow = pow(clamp(fineFilaments, 0.0, 1.0), 3.4) * 0.55;
    vec3 abyssBlack = vec3(0.0002, 0.001, 0.016);
    vec3 deepNavy = vec3(0.001, 0.009, 0.075);
    vec3 royalBlue = vec3(0.006, 0.055, 0.28);
    vec3 electricBlue = vec3(0.022, 0.18, 0.58);
    vec3 brightCyan = vec3(0.12, 0.45, 0.85);
    vec3 col = mix(deepNavy, royalBlue, smoothstep(0.32, 0.78, body));
    col = mix(col, electricBlue, clamp(arcGlow + threadGlow * 0.50, 0.0, 1.0));
    col = mix(col, abyssBlack, darkRift * 0.90);
    col += brightCyan * clamp(activeFlare * (0.35 + 0.75 * finePlasma), 0.0, 0.45);
    float limbDarkening = mix(0.65, 1.0, pow(z, 0.42));
    col *= limbDarkening;
    float chromoRim = pow(1.0 - z, 4.2);
    col += vec3(0.015, 0.14, 0.55) * chromoRim * 0.40;
    fragColor = vec4(col * edge, edge) * qt_Opacity;
}
