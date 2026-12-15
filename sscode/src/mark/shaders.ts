export const vertexSource = `
attribute vec3 position;
attribute vec3 normal;
attribute vec3 surface;
uniform mat4 view;
uniform mat4 projection;
uniform float separation;
uniform vec4 layerFocus;
varying vec3 vCamera;
varying vec3 vNormal;
varying vec3 vSurface;
varying vec3 vLocal;
varying float vFocus;

float pickLayer(vec4 v, float idx){
  if (idx < 0.5) return v.x;
  if (idx < 1.5) return v.y;
  if (idx < 2.5) return v.z;
  return v.w;
}

void main(){
  vec3 pos = position;
  float f = pickLayer(layerFocus, surface.y);
  pos.z += separation * (surface.y - 1.5);
  pos.y += f * 0.24;
  vCamera = (view * vec4(pos, 1.)).xyz;
  vNormal = mat3(view) * normal;
  vSurface = surface;
  vLocal = position;
  vFocus = f;
  gl_Position = projection * vec4(vCamera, 1.);
}`

export const fragmentSource = `
precision highp float;
varying vec3 vCamera;
varying vec3 vNormal;
varying vec3 vSurface;
varying vec3 vLocal;
varying float vFocus;
uniform float separation;
uniform float anyFocus;
uniform sampler2D decal;

float sat(float x){return clamp(x,0.,1.);}
float hash(vec2 p){
  vec3 v=fract(p.xyx*vec3(0.1031,0.1030,0.0973));
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
}
float strip(float x,float w,float blur){
  return 1.-smoothstep(w,w+blur,abs(x));
}

// Reflection of a studio sweep, soft boxes and two strip lights.
float studio(vec3 r, float rough){
  float m = r.x * .82 + r.y * .48 + r.z * .28;
  float n = r.y - r.x * .29;
  float light = .035 + .32 * smoothstep(-.2,1.,r.y);
  light += strip(m + .58, .12, .09 + rough) * .89;
  light += strip(m - .49, .04, .025 + rough) * .8;
  light += strip(n - .56, .075, .16 + rough) * .64;
  light += strip(n + .68, .02, .05 + rough) * .5;
  light += smoothstep(.4,.98,r.x) * .27;
  return light;
}

void main(){
  vec3 N = normalize(vNormal);
  vec3 V = normalize(-vCamera);
  vec3 R = reflect(-V,N);
  float fresnel = pow(1.-sat(dot(N,V)), 3.);
  float sun = sat(dot(N, normalize(vec3(-.35,.82,.38))));
  float x=vLocal.x, y=vLocal.y, z=vLocal.z;
  float mat=vSurface.x;
  float grain = hash(floor(gl_FragCoord.xy))-.5;
  float brush = hash(floor(vec2(x*7. + z*6., y*1950. + z*176.)))-.5;
  float m = studio(R,.085);
  float shade = .0;
  vec3 color;
  if(mat<.5 || mat>4.5){
    shade = .019 + .08*sun + (.12+.36*fresnel)*m + .24*fresnel;
    if(mat>4.5){
      shade += .012 + .145*studio(R,.035);
    }
    color=vec3(.96,.98,1.)*shade + grain*.033;
  }else if(mat < 1.5){
    shade = .215 + .12*sun + .59*studio(R,.045) + .16*fresnel;
    color=vec3(.975,.983,1.)*shade + brush * .035 + grain * .04;
  }else if(mat < 2.5){
    color=vec3(1.,.262,.036)*(.93+.37*sun)+.06*fresnel+.022*grain;
  }else if(mat < 3.5){
    color=vec3(.036 + m*.026 + grain*.025);
  }else{
    float wash = .57 * smoothstep(-1.,1.,y*.42 - x*.47)
      + .43 * smoothstep(.0,1.,y*.5 - x*.2 + (N.x-.56)*.72);
    shade = .027 + .218*wash + .066*sun + (.048 + .22*fresnel)*studio(R,.38);
    color=vec3(.96,.972,1.)*shade + .062*grain+.021*brush;
    vec2 uv = vec2(x*sign(z)/3.4+.5,.5-y/3.4);
    vec4 stamp = texture2D(decal,uv);
    color = mix(color,stamp.rgb,stamp.a);
    color += vec3(.16,.023,.002) * exp(-length(vec2(max(0.,abs(x*sign(z)-.925)-.16),y-1.14))*16.);
  }
  if(abs(z)<.999){
    float lip = (1.-smoothstep(.63,1.,abs(x))) * (1.-smoothstep(.78,.8,abs(y)));
    float crevice = 1.-smoothstep(.0,.7,separation);
    float cavity = lip * (1.-smoothstep(.05,1.,abs(z)))*(.39+.54*crevice);
    color *= (1.-cavity) * vSurface.z;
    if (vSurface.z < .9) color *= 1. + .7*smoothstep(.0,.95,separation);
  }
  if (anyFocus > 0.001) {
    float dim = anyFocus * (1.0 - vFocus);
    float luma = dot(color, vec3(0.299, 0.587, 0.114));
    vec3 ghost = mix(vec3(luma), vec3(0.87, 0.87, 0.85), 0.68);
    color = mix(color, ghost, dim * 0.9);
    color += vec3(1.0, 0.31, 0.08) * fresnel * 0.34 * vFocus;
  }
  gl_FragColor = vec4(color,1.);
}`
