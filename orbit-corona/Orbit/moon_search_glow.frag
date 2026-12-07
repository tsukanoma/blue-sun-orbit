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
    float rim = exp(-distIn * 1.6);
    float silverWave = 0.5 + 0.5 * sin(qt_TexCoord0.x * 6.28318 - time * 0.16);
    float boost = mix(1.0, 1.4, typing);
    vec3 regolithTop = vec3(0.042, 0.045, 0.052);
    vec3 regolithBot = vec3(0.072, 0.076, 0.086);
    vec3 col = mix(regolithTop, regolithBot, qt_TexCoord0.y);
    vec3 slateBorder = vec3(0.45, 0.48, 0.54);
    vec3 pearlSilver = vec3(0.86, 0.89, 0.94);
    vec3 rimCol = mix(slateBorder, pearlSilver, silverWave);
    col = mix(col, rimCol, clamp(rim * (0.50 + 0.45 * silverWave) * boost, 0.0, 0.94));
    float alpha = clamp((0.76 + rim * 0.18) * edgeMask, 0.0, 0.94);
    fragColor = vec4(col * alpha, alpha) * qt_Opacity;
}
