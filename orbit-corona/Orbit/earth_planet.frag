#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(binding = 1) uniform sampler2D texDiffuse;
layout(binding = 2) uniform sampler2D texNight;
layout(binding = 3) uniform sampler2D texClouds;
layout(binding = 4) uniform sampler2D texWater;
layout(binding = 5) uniform sampler2D texBump;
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
    vec3 bumpGrad = vec3((hC - hU) * 2.6, (hC - hV) * 2.6, 0.0);
    float sunAngle = time * 0.045;
    vec3 lightDir = normalize(vec3(sin(sunAngle), 0.22, cos(sunAngle)));
    vec3 litN = normalize(viewN + bumpGrad);
    float ndl = dot(viewN, lightDir);
    float diff = max(dot(litN, lightDir), 0.0);
    float smoothTerm = smoothstep(-0.16, 0.92, ndl);
    float dayLight = mix(0.03, 1.15, diff * 0.65 + smoothTerm * 0.35);
    vec3 albedo = sampleSeamless(texDiffuse, suv).rgb;
    float waterMask = 1.0 - sampleSeamless(texWater, suv).r;
    vec3 halfVec = normalize(lightDir + vec3(0.0, 0.0, 1.0));
    float oceanSpec = pow(max(dot(litN, halfVec), 0.0), 34.0) * waterMask * smoothstep(0.0, 0.3, diff) * 0.65;
    vec2 cuv = vec2(fract(suv.x + time * 0.00032), suv.y);
    vec2 cuvShadow = vec2(fract(cuv.x + 0.004), clamp(cuv.y + 0.003, 0.0, 1.0));
    float cloudVal = sampleSeamless(texClouds, cuv).r;
    float cloudShadow = sampleSeamless(texClouds, cuvShadow).r;
    vec3 col = albedo * dayLight * (1.0 - cloudShadow * 0.45) + vec3(0.75, 0.90, 1.0) * oceanSpec * (1.0 - cloudVal * 0.8);
    float nightMask = smoothstep(0.14, -0.28, ndl);
    vec3 cityLights = sampleSeamless(texNight, suv).rgb * vec3(1.25, 0.86, 0.42) * 1.45;
    col += cityLights * nightMask * (1.0 - cloudVal * 0.65);
    float terminator = exp(-pow((ndl + 0.02) * 6.0, 2.0));
    vec3 cloudCol = mix(vec3(0.95, 0.98, 1.0), vec3(1.0, 0.68, 0.45), terminator * 0.45) * mix(0.04, 1.18, smoothTerm);
    col = mix(col, cloudCol, clamp(cloudVal * 0.92, 0.0, 0.95));
    float fresnel = pow(1.0 - z, 3.2);
    float sunRim = smoothstep(-0.32, 0.85, ndl);
    vec3 atmo = mix(vec3(0.10, 0.42, 0.95), vec3(0.38, 0.78, 1.0), sunRim);
    col += atmo * fresnel * mix(0.12, 1.05, sunRim);
    col += vec3(0.58, 0.86, 1.0) * pow(1.0 - z, 7.2) * mix(0.08, 0.55, sunRim);
    fragColor = vec4(col * edge, edge) * qt_Opacity;
}
