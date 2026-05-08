import type { Lesson } from '../../types'

export const geoRealtime: Lesson = {
  slug: 'sdi-geo-realtime',
  title: 'Geo & Realtime',
  track: 'system-design',
  subTrack: 'sdi',
  lessonNumber: 7,
  tagline: 'Proximity services (geohash and quadtree), real-time nearby friends via Redis pub-sub, and Google Maps routing with Dijkstra/A* pathfinding and tile-based map serving.',
  keyConcepts: [
    {
      label: 'Geohash',
      description: 'Recursively subdivides Earth into string-coded cells. Nearby locations share a common prefix — proximity search becomes a prefix query.',
    },
    {
      label: 'Quadtree',
      description: 'Recursive space partitioning — splits a cell into 4 quadrants when it exceeds capacity. Dynamic, adapts to population density.',
    },
    {
      label: 'Nearby Friends (WebSocket + Redis pub-sub)',
      description: 'Location updates published to a Redis channel per user. Friends subscribe to each other\'s channels. Location server fans out updates via WebSocket.',
    },
    {
      label: 'Google Maps Routing',
      description: 'Hierarchical routing: Dijkstra/A* on a graph of road nodes. Live traffic updates re-weight edges. Map tiles served from CDN by zoom level and tile ID.',
    },
  ],
  sections: [
    {
      heading: 'Proximity Service: Geohash',
      body: `**Recursive subdivision of Earth into string-coded cells.**\n\nGeohash encodes a latitude/longitude pair as a string of characters. The Earth is divided into a 4x8 grid at level 1 (32 cells). Each character extends the string by one level, subdividing each cell. Longer strings = smaller cells = higher precision.\n\n- Level 6 (~1.2km × 0.6km): useful for neighborhood proximity.\n- Level 9 (~4.8m × 4.8m): useful for street-level precision.\n\nKey property: nearby locations share a common geohash prefix. "Find all businesses within 5km" = find geohashes with the same level-6 prefix (and the 8 adjacent cells). This makes proximity search a prefix lookup — indexable with a standard B-tree index on the geohash string.`,
      visualizer: 'GeoRealtimeVisualizer',
    },
    {
      heading: 'Proximity Service: Quadtree',
      body: `**Recursive space partitioning — split when a cell exceeds capacity.**\n\nA quadtree partitions 2D space into quadrants recursively. A cell is split into 4 quadrants when the number of points in the cell exceeds a threshold (e.g., 100 businesses). Leaf nodes store the actual business data.\n\nAdvantages over geohash: quadtrees adapt to data density automatically — dense urban areas subdivide to small cells; sparse rural areas stay coarse. Disadvantages: more complex to implement; range queries require traversing multiple tree nodes.\n\nUsed by: Yelp, Twitter geo search. The quadtree is built from the business database and stored in memory on location servers.`,
    },
    {
      heading: 'Nearby Friends',
      body: `**WebSocket + Redis pub-sub for real-time location sharing.**\n\nArchitecture:\n1. Client sends location updates every few seconds via WebSocket to a location server.\n2. Location server publishes the update to the user's Redis channel (\`location:user_id\`).\n3. Friends' location servers subscribe to each other's channels.\n4. On receiving a subscribed update, the location server pushes the update to the friend's WebSocket connection.\n\nThe user's friend list is fetched from a friend service (Graph DB or separate microservice). The location server maintains the mapping of user → WebSocket connection. Redis Cluster handles the pub-sub fan-out at scale.`,
    },
    {
      heading: 'Google Maps: Routing',
      body: `**Dijkstra/A* pathfinding with live traffic rerouting.**\n\nThe road network is a weighted graph: intersections are nodes, road segments are edges with weights (travel time). Dijkstra's algorithm finds the shortest path; A* adds a heuristic (straight-line distance to destination) to prune the search space significantly.\n\nAt Google scale, hierarchical routing is used: contract the graph into highway-level, arterial-level, and local-level layers. Long trips primarily traverse the highway layer; local routing handles the first and last mile.\n\n**Live traffic**: road weights are updated in near real-time from GPS traces, traffic sensors, and incident reports. A user midway through a route is rerouted if a faster path becomes available.`,
    },
    {
      heading: 'Google Maps: Map Tiles',
      body: `**Zoom levels, tile IDs, CDN caching strategy.**\n\nMap tiles are pre-rendered square images (256x256 or 512x512 pixels) at each zoom level. The world is divided into a grid; each tile is identified by (zoom, x, y).\n\n- Zoom 0: one tile covers the entire Earth.\n- Zoom 10: 2^20 ≈ 1M tiles, each covering a city.\n- Zoom 20: 2^40 ≈ 1T tiles, each covering a building.\n\nTiles are pre-rendered and served from CDN. The client requests only the tiles visible in the current viewport. As the user pans or zooms, adjacent tiles are prefetched. Static tiles (satellite imagery, base map) are cached indefinitely; traffic overlay tiles have short TTLs.`,
    },
  ],
  prevLesson: 'sdi-video-object-storage',
  nextLesson: 'sdi-data-pipelines',
}
