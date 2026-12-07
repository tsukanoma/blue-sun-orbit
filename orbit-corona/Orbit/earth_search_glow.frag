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
    float rim = exp(-distIn * 1.55);
    float orbitWave = 0.5 + 0.5 * sin(qt_TexCoord0.x * 6.28318 - time * 0.22);
    float goldSpark = pow(0.5 + 0.5 * cos(qt_TexCoord0.x * 9.42477 + time * 0.14), 3.2);
    float boost = mix(1.0, 1.45, typing);
    vec3 spaceTop = vec3(0.018, 0.036, 0.068);
    vec3 oceanBot = vec3(0.032, 0.068, 0.118);
    vec3 col = mix(spaceTop, oceanBot, qt_TexCoord0.y);
    vec3 atmoCyan = vec3(0.18, 0.58, 0.96);
    vec3 cityGold = vec3(0.95, 0.72, 0.34);
    vec3 rimCol = mix(atmoCyan, vec3(0.52, 0.84, 1.0), orbitWave);
    rimCol = mix(rimCol, cityGold, goldSpark * 0.38 * boost);
    col = mix(col, rimCol, clamp(rim * (0.56 + 0.44 * orbitWave) * boost, 0.0, 0.96));
    float alpha = clamp((0.76 + rim * 0.20) * edgeMask, 0.0, 0.95);
    fragColor = vec4(col * alpha, alpha) * qt_Opacity;
}
