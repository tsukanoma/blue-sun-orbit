#version 440
layout(location = 0) in vec2 qt_TexCoord0;
layout(location = 0) out vec4 fragColor;
layout(std140, binding = 0) uniform buf {
    mat4 qt_Matrix;
    float qt_Opacity;
    float time;
};
float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
}
float pores(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    float minDist = 1.0;
    for (int y = -1; y <= 1; y++) {
        for (int x = -1; x <= 1; x++) {
            vec2 neighbor = vec2(float(x), float(y));
            vec2 pt = vec2(hash(i + neighbor), hash(i + neighbor + 17.3));
            vec2 diff = neighbor + pt - f;
            minDist = min(minDist, length(diff));
        }
    }
    return smoothstep(0.0, 0.55, minDist);
}
void main() {
    vec2 uv = qt_TexCoord0 * 2.0 - 1.0;
    float dist = length(uv);
    float rStar = 0.831;
    if (dist > 1.0) discard;
    float outDist = max(dist - rStar, 0.0) / (1.0 - rStar);
    float shadowGlow = exp(-outDist * 7.5) * 0.25;
    vec3 glowCol = vec3(0.95, 0.42, 0.05) * shadowGlow;
    if (dist > rStar) {
        fragColor = vec4(glowCol, shadowGlow) * qt_Opacity;
        return;
    }
    float z = sqrt(max(0.0, rStar * rStar - dist * dist));
    vec3 normal = normalize(vec3(uv.x, uv.y, z));
    float tilt = -0.22;
    vec3 tiltedN = vec3(normal.x, normal.y * cos(tilt) - normal.z * sin(tilt), normal.y * sin(tilt) + normal.z * cos(tilt));
    float spin = time * 0.12;
    float c = cos(spin);
    float s = sin(spin);
    vec3 rotN = vec3(tiltedN.x * c + tiltedN.z * s, tiltedN.y, -tiltedN.x * s + tiltedN.z * c);
    float lon = atan(rotN.x, rotN.z);
    float lat = asin(clamp(rotN.y, -1.0, 1.0));
    float scaleU = cos(lat) * 26.0;
    vec2 pUV = vec2(lon * 26.0, lat * 26.0);
    float p0 = pores(pUV);
    float px = pores(pUV + vec2(0.08, 0.0));
    float py = pores(pUV + vec2(0.0, 0.08));
    vec3 bumpN = normalize(normal + vec3((p0 - px) * 0.35, (p0 - py) * 0.35, 0.0));
    vec3 lightDir = normalize(vec3(-0.48, -0.55, 0.68));
    float diff = max(dot(bumpN, lightDir), 0.0);
    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    vec3 halfDir = normalize(lightDir + viewDir);
    float spec = pow(max(dot(bumpN, halfDir), 0.0), 32.0) * 0.42;
    float rim = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.2);
    vec3 baseOrange = mix(vec3(0.92, 0.34, 0.01), vec3(1.0, 0.54, 0.03), p0);
    float polarDist = length(rotN.xz);
    if (rotN.y < -0.86 && polarDist < 0.32) {
        float ang = atan(rotN.x, rotN.z);
        float calyx = 0.17 + 0.06 * cos(ang * 5.0);
        if (polarDist < calyx) {
            baseOrange = mix(vec3(0.14, 0.36, 0.08), vec3(0.28, 0.54, 0.12), smoothstep(0.0, calyx, polarDist));
            spec *= 0.2;
        }
    }
    vec3 col = baseOrange * (0.22 + 0.88 * diff) + vec3(1.0, 0.90, 0.72) * spec;
    col += vec3(1.0, 0.48, 0.06) * rim * 0.28;
    float edge = 1.0 - smoothstep(rStar - 0.010, rStar, dist);
    vec3 finalCol = mix(glowCol, col, edge);
    float finalAlpha = max(edge, shadowGlow);
    fragColor = vec4(finalCol, finalAlpha) * qt_Opacity;
}
