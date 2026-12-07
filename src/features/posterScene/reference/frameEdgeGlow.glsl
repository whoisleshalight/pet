#ifndef HALF
float getFrameEdgeCoverage(
  vec2 edgePoint,
  vec2 inwardNormal,
  float lensStrength,
  float lensSpread
) {
  vec2 tangent = vec2(-inwardNormal.y, inwardNormal.x);
  float shorter = min(size.x, size.y);
  float coverage = 0.0;

  // Average the actual poster alpha along the edge and just inside it.
  // As the last part of a poster leaves, its contribution falls back to zero.
  for (int alongIndex = -2; alongIndex <= 2; alongIndex++) {
    float weight = 3.0 - abs(float(alongIndex));

    for (int inwardIndex = 0; inwardIndex < 2; inwardIndex++) {
      vec2 samplePoint = edgePoint
        + tangent * float(alongIndex) * 8.0 * pixel
        + inwardNormal * (1.0 + float(inwardIndex) * 9.0) * pixel;
      vec2 offset = samplePoint - centre;
      float normalizedDistance = length(offset) / shorter;
      float lensPull = lensStrength * exp(
        -normalizedDistance * normalizedDistance / lensSpread
      );
      vec2 sourcePoint = centre + offset * (1.0 - lensPull);
      coverage += tap(sourcePoint).a * weight;
    }
  }

  return coverage / 18.0;
}

float getFrameEdgeFalloff(float distance) {
  float pixelDistance = distance / pixel;
  return 0.55 * exp(-pixelDistance / 2.5)
    + 0.22 * exp(-pixelDistance / 9.0);
}

vec3 applyFrameEdgeGlow(vec3 colour, float lensStrength, float lensSpread) {
  vec2 position = vUv * size;
  float glowWidth = 32.0 * pixel;
  float intensity = 0.0;

  if (position.x < glowWidth) {
    intensity += getFrameEdgeCoverage(
      vec2(0.0, position.y), vec2(1.0, 0.0), lensStrength, lensSpread
    ) * getFrameEdgeFalloff(position.x);
  }

  if (size.x - position.x < glowWidth) {
    intensity += getFrameEdgeCoverage(
      vec2(size.x, position.y), vec2(-1.0, 0.0), lensStrength, lensSpread
    ) * getFrameEdgeFalloff(size.x - position.x);
  }

  if (position.y < glowWidth) {
    intensity += getFrameEdgeCoverage(
      vec2(position.x, 0.0), vec2(0.0, 1.0), lensStrength, lensSpread
    ) * getFrameEdgeFalloff(position.y);
  }

  if (size.y - position.y < glowWidth) {
    intensity += getFrameEdgeCoverage(
      vec2(position.x, size.y), vec2(0.0, -1.0), lensStrength, lensSpread
    ) * getFrameEdgeFalloff(size.y - position.y);
  }

  vec3 glowColour = vec3(0.12, 0.56, 1.0);
  return mix(colour, glowColour, clamp(intensity * edges * appear * 2.0, 0.0, 1.0));
}
#endif
