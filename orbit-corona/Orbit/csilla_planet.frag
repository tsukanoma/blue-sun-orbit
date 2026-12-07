#version 440
layout(location=0) in vec2 qt_TexCoord0;
layout(location=0) out vec4 fragColor;
layout(binding=1) uniform sampler2D texDiffuse;
layout(binding=2) uniform sampler2D texLights;
layout(binding=3) uniform sampler2D texClouds;
layout(binding=4) uniform sampler2D texBump;
layout(binding=5) uniform sampler2D texRough;
layout(std140,binding=0) uniform buf{mat4 qt_Matrix;float qt_Opacity;float time;float yaw;float pitch;};
const float PI=3.14159265359;
mat3 rotY(float a){float c=cos(a),s=sin(a);return mat3(c,0,s,0,1,0,-s,0,c);}
mat3 rotX(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,-s,0,s,c);}
vec2 sphereUV(vec3 p){return vec2(atan(p.x,p.z)/(2.0*PI)+0.5,0.5-asin(clamp(p.y,-0.9999,0.9999))/PI);}
vec4 sampleSeamless(sampler2D t,vec2 uv){vec2 dx=dFdx(uv),dy=dFdy(uv);dx.x-=round(dx.x);dy.x-=round(dy.x);return textureGrad(t,uv,dx,dy);}
void main(){vec2 uv=qt_TexCoord0*2.0-1.0;float r=length(uv),aa=max(fwidth(r),0.008);if(r>1.0+aa)discard;float rc=min(r,0.9995),z=sqrt(1.0-rc*rc),edge=1.0-smoothstep(1.0-aa,1.0+aa*0.5,r);vec3 viewN=vec3(uv.x,-uv.y,z);mat3 rot=rotY(yaw)*rotX(pitch);vec2 suv=sphereUV(rot*viewN);float eps=1.0/2048.0,hC=sampleSeamless(texBump,suv).r,hU=sampleSeamless(texBump,vec2(fract(suv.x+eps),suv.y)).r,hV=sampleSeamless(texBump,vec2(suv.x,clamp(suv.y+eps,0.0,1.0))).r;vec3 bumpGrad=vec3((hC-hU)*3.4,(hC-hV)*3.4,0.0);float sunAngle=time*0.065;vec3 lightDir=normalize(transpose(rot)*normalize(vec3(sin(sunAngle)-0.35,0.25,cos(sunAngle))));vec3 litN=normalize(viewN+bumpGrad);float ndl=dot(viewN,lightDir),diff=max(dot(litN,lightDir),0.0),smoothTerm=smoothstep(-0.16,0.92,ndl),dayLight=mix(0.03,1.16,diff*0.65+smoothTerm*0.35);vec3 albedo=sampleSeamless(texDiffuse,suv).rgb;float rough=sampleSeamless(texRough,suv).r;vec3 halfVec=normalize(lightDir+vec3(0.0,0.0,1.0));float iceSpec=pow(max(dot(litN,halfVec),0.0),mix(48.0,10.0,rough))*(1.0-rough*0.72)*smoothstep(0.0,0.3,diff)*0.65;vec2 cuv=vec2(fract(suv.x+time*0.00034),suv.y);float cloudAlpha=sampleSeamless(texClouds,cuv).a,cloudShadow=sampleSeamless(texClouds,vec2(fract(cuv.x+0.004),clamp(cuv.y+0.003,0.0,1.0))).a;vec3 col=albedo*dayLight*(1.0-cloudShadow*0.44)+vec3(0.76,0.92,1.0)*iceSpec*(1.0-cloudAlpha*0.75);col+=sampleSeamless(texLights,suv).rgb*vec3(0.75,1.15,1.45)*1.55*smoothstep(0.14,-0.26,ndl)*(1.0-cloudAlpha*0.55);col=mix(col,vec3(0.90,0.96,1.0)*mix(0.04,1.15,smoothTerm),clamp(cloudAlpha*0.90,0.0,0.94));float fresnel=pow(1.0-z,3.1),sunRim=smoothstep(-0.32,0.85,ndl);col+=mix(vec3(0.10,0.44,0.96),vec3(0.36,0.82,1.0),sunRim)*fresnel*mix(0.16,1.08,sunRim)+vec3(0.54,0.88,1.0)*pow(1.0-z,7.0)*mix(0.10,0.58,sunRim);fragColor=vec4(col*edge,edge)*qt_Opacity;}
