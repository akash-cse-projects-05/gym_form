import type { Landmark } from "@mediapipe/tasks-vision";

/**
 * Calculates the angle between three 3D points.
 * @param a The first point (e.g., shoulder).
 * @param b The second point, the vertex (e.g., elbow).
 * @param c The third point (e.g., wrist).
 * @returns The angle in degrees.
 */
export function calculateAngle(a: Landmark, b: Landmark, c: Landmark): number {
  try {
    const rad = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
    let angle = Math.abs(rad * (180.0 / Math.PI));
    
    if (angle > 180.0) {
      angle = 360 - angle;
    }
    
    return angle;
  } catch (error) {
    return 0;
  }
}
