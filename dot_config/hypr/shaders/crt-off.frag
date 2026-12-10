#version 300 es
// CRT power-off: the picture squashes into a bright line, the line shrinks to a
// dot, the dot fades out. Black afterwards.
//
// Hyprland loads this via decoration:screen_shader; `time` counts seconds from
// the moment the shader is loaded, and only advances while
// debug:damage_tracking = 0 (crt-lock takes care of that).

precision highp float;

in vec2 v_texcoord;
layout(location = 0) out vec4 fragColor;

uniform sampler2D tex;
uniform float time;
uniform vec2 fullSize;

// 1.0 = normal speed. crt-lock --slow N rewrites this line to 1/N.
#define SPEED 1.0

const float START_DELAY = 0.10; // the picture is left untouched for this long (seconds, not scaled by SPEED)

const float T_SQUASH = 0.55; // picture -> line
const float T_LINE   = 0.40; // line -> dot
const float T_DOT    = 0.35; // dot fades out (1.30 s in total, after START_DELAY)

void main() {
    float t = max(time - START_DELAY, 0.0) * SPEED;

    float a = clamp(t / T_SQUASH, 0.0, 1.0);                      // vertical squash
    float b = clamp((t - T_SQUASH) / T_LINE, 0.0, 1.0);           // horizontal shrink
    float c = clamp((t - T_SQUASH - T_LINE) / T_DOT, 0.0, 1.0);   // final fade

    // Collapse accelerates, like the beam losing its deflection.
    float sy = max(1.0 - a * a * a, 0.004);
    float sx = max(1.0 - b * b, 0.002);

    vec2 p = v_texcoord - 0.5;
    vec2 q = vec2(p.x / sx, p.y / sy);

    vec3 col = vec3(0.0);
    if (abs(q.x) <= 0.5 && abs(q.y) <= 0.5) {
        col = texture(tex, q + 0.5).rgb;
        col *= 1.0 + 2.5 * a * a;              // phosphors concentrate and brighten
    }

    // Glow hugging the collapsing line, and a hot spot once it is a dot.
    vec2 px = p * fullSize;
    float line = exp(-(px.y * px.y) / (2.0 * 7.0 * 7.0))
               * (1.0 - smoothstep(0.5 * sx * fullSize.x, 0.5 * sx * fullSize.x + 40.0, abs(px.x)))
               * smoothstep(0.4, 1.0, a);
    float dot_ = exp(-dot(px, px) / (2.0 * 9.0 * 9.0)) * smoothstep(0.5, 1.0, b);
    col += vec3(0.75, 0.95, 1.0) * (0.9 * line + 1.4 * dot_);

    fragColor = vec4(col * (1.0 - c * c), 1.0);
}
