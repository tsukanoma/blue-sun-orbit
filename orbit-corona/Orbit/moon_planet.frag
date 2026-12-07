#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(binding = 1) uniform sampler2D texDiffuse;
layout(binding = 2) uniform sampler2D texBump;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    float time;
    float yaw;
    float pitch;
};
const float PI = 3.14159265359;
mat3 rotY(float a) { float c = cos(a), s = sin(a); return mat3(c, 0, s, 0, 1, 0, -s, 0, c); }
mat3 rotX(float a) { float c = cos(a), s = sin(a); return mat3(1, 0, 0, 0, c, -s, 0, s, c); }
vec2 sphereUV(vec3 p) {
    float u = atan(p.x, p.z) / (2.0 * PI) + 0.5;
    float v = 0.5 - asin(clamp(p.y, -0.9999, 0.9999)) / PI;
    return vec2(u, v);
}
vec4 sampleSeamless(sampler2D tex, vec2 uv) {
    vec2 dx = dFdx(uv);
    vec2 dy = dFdy(uv);
    dx.x -= round(dx.x);
    dy.x -= round(dy.x);
    return textureGrad(tex, uv, dx, dy);
}
void main() {
    vec2 uv = qt_TexCoord0 * 2.0 - 1.0;
    float r = length(uv);
    float aa = max(fwidth(r), 0.008);
    if (r > 1.0 + aa) discard;
    float rc = min(r, 0.9995);
    float z = sqrt(1.0 - rc * rc);
    float edge = 1.0 - smoothstep(1.0 - aa, 1.0 + aa * 0.5, r);
    vec3 viewN = vec3(uv.x, -uv.y, z);
    mat3 rot = rotY(yaw) * rotX(pitch);
    vec3 pSurf = rot * viewN;
    vec2 suv = sphereUV(pSurf);
    float eps = 1.0 / 2048.0;
    float hC = sampleSeamless(texBump, suv).r;
    float hU = sampleSeamless(texBump, vec2(fract(suv.x + eps), suv.y)).r;
    float hV = sampleSeamless(texBump, vec2(suv.x, clamp(suv.y + eps, 0.0, 1.0))).r;
    vec3 bumpGrad = vec3((hC - hU) * 4.2, (hC - hV) * 4.2, 0.0);
    float sunAngle = time * 0.00152;
    vec3 worldLight = normalize(vec3(sin(sunAngle), 0.18, cos(sunAngle)));
    vec3 lightDir = normalize(transpose(rot) * worldLight);
    vec3 litN = normalize(viewN + bumpGrad);
    float ndl = dot(viewN, lightDir);
    float diff = max(dot(litN, lightDir), 0.0);
    float termMask = smoothstep(-0.08, 0.45, ndl);
    float lighting = mix(0.025, 1.18, diff * termMask);
    vec3 albedo = sampleSeamless(texDiffuse, suv).rgb;
    vec3 col = albedo * lighting;
    float earthshine = smoothstep(0.1, -0.5, ndl) * 0.035;
    col += albedo * vec3(0.75, 0.85, 1.0) * earthshine;
    fragColor = vec4(col * edge, edge) * qt_Opacity;
}
