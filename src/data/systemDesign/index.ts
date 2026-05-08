import type { Track } from '../types'
import { ddiaTrack, ddiaLessonBySlug } from './ddia'
import { sdiTrack, sdiLessonBySlug } from './sdi'
import { dddTrack, dddLessonBySlug } from './ddd'

export { ddiaTrack, sdiTrack, dddTrack }

export const systemDesignSubTracks: Track[] = [ddiaTrack, sdiTrack, dddTrack]

export const systemDesignLessonBySlug = {
  ...ddiaLessonBySlug,
  ...sdiLessonBySlug,
  ...dddLessonBySlug,
}
