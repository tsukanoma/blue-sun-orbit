VARYING vec2 v_uv;
VARYING vec3 v_norm;
VARYING vec3 v_viewDir;
VARYING float v_axial;
void MAIN() {
    float edge = abs(dot(normalize(v_norm), normalize(v_viewDir)));
    float softEdge = smoothstep(0.06, 0.96, edge);
    float core = pow(softEdge, 2.4);
    float halo = pow(softEdge, 0.78);
    float phase = v_axial * 0.85 - uTime * 38.0;
    float sharpRings = pow(0.5 + 0.5 * sin(phase), 9.0);
    float secondaryRings = pow(0.5 + 0.5 * cos(phase * 2.0 + 1.1), 12.0);
    float plasmaNoise = 0.86 + 0.14 * sin(v_axial * 2.4 + uTime * 22.0) * cos(edge * 12.0 - uTime * 16.0);
    float pulse = (0.58 + 1.85 * sharpRings + 1.15 * secondaryRings) * plasmaNoise * uIntensity;
    vec3 innerCol = vec3(0.95, 1.0, 0.98);
    vec3 midCol   = vec3(0.14, 1.0, 0.48);
    vec3 outerCol = vec3(0.02, 0.58, 0.20);
    vec3 col = mix(outerCol, midCol, halo);
    col = mix(col, innerCol, clamp(core * 0.9 + sharpRings * 0.75 + secondaryRings * 0.4, 0.0, 1.0));
    float alpha = clamp(halo * uAlpha * (0.72 + 0.28 * sharpRings), 0.0, 1.0);
    FRAGCOLOR = vec4(col * pulse * 2.25 * alpha, alpha);
}
