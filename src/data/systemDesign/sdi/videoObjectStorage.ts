import type { Lesson } from '../../types'

export const videoObjectStorage: Lesson = {
  slug: 'sdi-video-object-storage',
  title: 'Video & Object Storage',
  track: 'system-design',
  subTrack: 'sdi',
  lessonNumber: 6,
  tagline: 'YouTube\'s DAG-based parallel video transcoding pipeline, adaptive bitrate streaming from CDN edge nodes, and S3-like object storage with erasure coding and versioning.',
  keyConcepts: [
    {
      label: 'Video Upload Pipeline (DAG)',
      description: 'Parallel transcoding tasks expressed as a DAG. Video is split into segments; multiple workers transcode simultaneously for different resolutions and codecs.',
    },
    {
      label: 'Adaptive Bitrate Streaming',
      description: 'CDN serves video in small chunks (2-10 seconds). Client switches between quality levels based on current bandwidth — highest quality without buffering.',
    },
    {
      label: 'S3-like Object Storage',
      description: 'Files split into chunks distributed across data nodes. Erasure coding provides fault tolerance with less storage overhead than full replication.',
    },
    {
      label: 'Erasure Coding',
      description: 'Split data into k data chunks + m parity chunks. Any k of k+m chunks can reconstruct the original data. Lower storage overhead than 3x replication.',
    },
  ],
  sections: [
    {
      heading: 'YouTube: Video Upload Pipeline',
      body: `**DAG-based parallel transcoding and distribution.**\n\nUploading a video is a multi-step pipeline, expressed as a Directed Acyclic Graph (DAG):\n\n1. **Preprocessing**: split raw video into Groups of Pictures (GOP). Enables parallel processing and seeking.\n2. **Video encoding** (parallel): transcode each GOP segment into multiple resolutions (360p, 720p, 1080p, 4K) and codecs (H.264, VP9, AV1).\n3. **Audio encoding**: extract and encode audio tracks.\n4. **Thumbnail generation**: extract frames at intervals.\n5. **Metadata update**: write video metadata to DB.\n6. **CDN distribution**: push completed segments to CDN edge nodes.\n\nThe DAG task scheduler (like Apache Airflow) manages dependencies, retries failed tasks, and maximizes parallelism.`,
      visualizer: 'VideoObjectStorageVisualizer',
    },
    {
      heading: 'YouTube: Video Streaming',
      body: `**CDN edge caching and adaptive bitrate streaming.**\n\nVideos are split into small segments (2-10 seconds each) and stored at CDN edge nodes. The client (YouTube app) downloads a manifest file (DASH or HLS) that lists all available quality levels and segment URLs.\n\n**Adaptive bitrate streaming (ABR)**: the client monitors download speed and buffer fill level. If bandwidth drops, the player switches to a lower quality segment for the next chunk — seamlessly, without user interaction. If bandwidth improves, it switches up.\n\nResult: highest quality playback without rebuffering, even on variable network connections. The CDN serves the segment directly from the edge — the origin server is not involved for cached content.`,
    },
    {
      heading: 'S3-like Object Storage',
      body: `**Chunk distribution, erasure coding, and versioning.**\n\nObject storage (Amazon S3, Google Cloud Storage) stores arbitrary-size objects with a flat namespace (bucket/key).\n\n**Architecture**:\n- **Metadata service**: stores object metadata (size, location, version, content-type) in a database. Routes requests to data nodes.\n- **Data nodes**: store the actual bytes. Objects are chunked (e.g., 64MB chunks). Each chunk is replicated or erasure-coded across nodes.\n- **Versioning**: each PUT creates a new version. GET returns the latest version by default; specific versions accessible by version ID.\n\nUpload: client calls metadata service → metadata service picks data nodes → client streams chunks to data nodes → data nodes confirm → metadata service records the object as complete.`,
    },
  ],
  prevLesson: 'sdi-feeds-messaging',
  nextLesson: 'sdi-geo-realtime',
}
