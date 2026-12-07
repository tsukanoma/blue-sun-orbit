#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(binding = 1) uniform sampler2D texDiffuse;
layout(binding = 2) uniform sampler2D texClouds;
layout(binding = 3) uniform sampler2D texBump;
layout(binding = 4) uniform sampler2D texRough;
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
    float eps = 1.0 / 1024.0;
    float hC = sampleSeamless(texBump, suv).r;
    float hU = sampleSeamless(texBump, vec2(fract(suv.x + eps), suv.y)).r;
    float hV = sampleSeamless(texBump, vec2(suv.x, clamp(suv.y + eps, 0.0, 1.0))).r;
    vec3 bumpGrad = vec3((hC - hU) * 3.2, (hC - hV) * 3.2, 0.0);
    vec3 lightDir = normalize(vec3(-0.55, 0.42, 0.72));
    vec3 litN = normalize(viewN + bumpGrad);
    float diff = max(dot(litN, lightDir), 0.0);
    float smoothTerm = smoothstep(-0.18, 0.95, dot(viewN, lightDir));
    float lighting = mix(0.10, 1.12, diff * 0.65 + smoothTerm * 0.35);
    vec3 albedo = sampleSeamless(texDiffuse, suv).rgb;
    float rough = sampleSeamless(texRough, suv).r;
    vec3 halfVec = normalize(lightDir + vec3(0.0, 0.0, 1.0));
    float shininess = mix(42.0, 8.0, rough);
    float spec = pow(max(dot(litN, halfVec), 0.0), shininess) * (1.0 - rough * 0.75) * smoothstep(0.0, 0.3, diff) * 0.55;
    vec2 cuv = vec2(fract(suv.x + time * 0.00035), suv.y);
    vec2 cuvShadow = vec2(fract(cuv.x + 0.0045), clamp(cuv.y + 0.0035, 0.0, 1.0));
    float cloudAlpha = sampleSeamless(texClouds, cuv).a;
    float cloudShadow = sampleSeamless(texClouds, cuvShadow).a;
    vec3 col = albedo * lighting * (1.0 - cloudShadow * 0.42) + vec3(0.75, 0.90, 1.0) * spec;
    vec3 cloudCol = vec3(0.92, 0.97, 1.0) * mix(0.14, 1.15, smoothTerm);
    col = mix(col, cloudCol, clamp(cloudAlpha * 0.88, 0.0, 0.92));
    float fresnel = pow(1.0 - z, 3.4);
    float sunRim = smoothstep(-0.35, 0.85, dot(viewN, lightDir));
    col += vec3(0.24, 0.64, 1.0) * fresnel * mix(0.22, 0.95, sunRim);
    col += vec3(0.55, 0.85, 1.0) * pow(1.0 - z, 7.0) * 0.45;
    fragColor = vec4(col * edge, edge) * qt_Opacity;
}
