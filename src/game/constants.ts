/** Internal render resolution (upscaled with nearest-neighbour for the pixel-art look). */
export const VIEW_W = 480;
export const VIEW_H = 270;

/** Pseudo-3D road geometry (world units). */
export const SEGMENT_LENGTH = 200;
export const RUMBLE_LENGTH = 3;
/** Half of the road width. Road-normalized x = 1 is the road edge. */
export const ROAD_WIDTH = 2000;
export const LANES = 3;
export const CAMERA_HEIGHT = 1000;
export const FIELD_OF_VIEW = 100;
export const CAMERA_DEPTH = 1 / Math.tan(((FIELD_OF_VIEW / 2) * Math.PI) / 180);
/** Distance from the camera to the player car. */
export const PLAYER_Z = CAMERA_HEIGHT * CAMERA_DEPTH;
export const DRAW_DISTANCE = 200;
export const FOG_DENSITY = 4;
/** Chosen so a sprite pixel maps 1:1 to a screen pixel at the player's depth. */
export const SPRITE_SCALE = CAMERA_HEIGHT / ((VIEW_W / 2) * ROAD_WIDTH);

/** Simulation runs on a fixed step for frame-rate independence. */
export const FIXED_STEP = 1 / 120;
export const MAX_FRAME_DT = 0.25;
export const FAST_FORWARD_SCALE = 2.5;

export const MAX_SPEED = SEGMENT_LENGTH * 60; // world units / second
export const TOP_SPEED_KMH = 280;
export const LANE_CENTERS = [-2 / 3, 0, 2 / 3] as const;
