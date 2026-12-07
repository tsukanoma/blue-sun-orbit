VARYING vec2 v_uv;
VARYING vec3 v_norm;
VARYING vec3 v_viewDir;
VARYING float v_axial;
void MAIN() {
    v_uv = UV0;
    v_axial = VERTEX.y;
    v_norm = normalize(NORMAL_MATRIX * NORMAL);
    vec4 worldPos = MODEL_MATRIX * vec4(VERTEX, 1.0);
    v_viewDir = normalize(CAMERA_POSITION - worldPos.xyz);
    POSITION = MODELVIEWPROJECTION_MATRIX * vec4(VERTEX, 1.0);
}
