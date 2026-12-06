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
    float rim = exp(-distIn * 1.65);
    float sweep1 = 0.5 + 0.5 * sin(qt_TexCoord0.x * 6.28318 - time * 0.24);
    float sweep2 = 0.5 + 0.5 * cos(qt_TexCoord0.x * 12.56636 + time * 0.16);
    float flow = pow(sweep1, 2.2) * 0.75 + sweep2 * 0.25;
    float boost = mix(1.0, 1.5, typing);
    vec3 glassTop = vec3(0.012, 0.022, 0.055);
    vec3 glassBot = vec3(0.022, 0.048, 0.12);
    vec3 col = mix(glassTop, glassBot, qt_TexCoord0.y);
    float bottomGlow = smoothstep(0.45, 1.0, qt_TexCoord0.y) * 0.14 * (0.6 + 0.4 * sweep1) * boost;
    col += vec3(0.04, 0.26, 0.78) * bottomGlow;
    vec3 rimDark = vec3(0.04, 0.22, 0.65);
    vec3 rimBright = vec3(0.24, 0.68, 1.0);
    vec3 rimCol = mix(rimDark, rimBright, clamp(flow * boost, 0.0, 1.0));
    col = mix(col, rimCol, clamp(rim * (0.55 + 0.45 * flow) * boost, 0.0, 0.95));
    float alpha = clamp((0.84 + rim * 0.14) * edgeMask, 0.0, 0.96);
    fragColor = vec4(col * alpha, alpha) * qt_Opacity;
}
