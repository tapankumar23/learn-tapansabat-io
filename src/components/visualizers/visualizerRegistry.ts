import type { ComponentType } from 'react'
import { lazy } from 'react'

export interface VisualizerProps {
  data?: unknown
}

type LazyComponent = ComponentType<VisualizerProps>

const registry = new Map<string, LazyComponent>([
  ['SlidingWindowVisualizer', lazy(() => import('./dsa/SlidingWindowVisualizer').then(m => ({ default: m.SlidingWindowVisualizer })))],
  ['BinarySearchVisualizer', lazy(() => import('./dsa/BinarySearchVisualizer').then(m => ({ default: m.BinarySearchVisualizer })))],
  ['RecursionVisualizer', lazy(() => import('./dsa/RecursionVisualizer').then(m => ({ default: m.RecursionVisualizer })))],
  ['MonotonicStackVisualizer', lazy(() => import('./dsa/MonotonicStackVisualizer').then(m => ({ default: m.MonotonicStackVisualizer })))],
  ['DynamicProgrammingVisualizer', lazy(() => import('./dsa/DynamicProgrammingVisualizer').then(m => ({ default: m.DynamicProgrammingVisualizer })))],
  ['HeapVisualizer', lazy(() => import('./dsa/HeapVisualizer').then(m => ({ default: m.HeapVisualizer })))],
  ['BacktrackingVisualizer', lazy(() => import('./dsa/BacktrackingVisualizer').then(m => ({ default: m.BacktrackingVisualizer })))],
  ['MixedMustDoVisualizer', lazy(() => import('./dsa/MixedMustDoVisualizer').then(m => ({ default: m.MixedMustDoVisualizer })))],
  ['ArraysTwoPointersPrefixVisualizer', lazy(() => import('./dsa/ArraysTwoPointersPrefixVisualizer').then(m => ({ default: m.ArraysTwoPointersPrefixVisualizer })))],
  ['HashingIntervalsSweepVisualizer', lazy(() => import('./dsa/HashingIntervalsSweepVisualizer').then(m => ({ default: m.HashingIntervalsSweepVisualizer })))],
  ['LinkedListsVisualizer', lazy(() => import('./dsa/LinkedListsVisualizer').then(m => ({ default: m.LinkedListsVisualizer })))],
  ['TreesBstVisualizer', lazy(() => import('./dsa/TreesBstVisualizer').then(m => ({ default: m.TreesBstVisualizer })))],
  ['TrieVisualizer', lazy(() => import('./dsa/TrieVisualizer').then(m => ({ default: m.TrieVisualizer })))],
  ['GraphsBfsDfsVisualizer', lazy(() => import('./dsa/GraphsBfsDfsVisualizer').then(m => ({ default: m.GraphsBfsDfsVisualizer })))],
  ['GraphsToposortVisualizer', lazy(() => import('./dsa/GraphsToposortVisualizer').then(m => ({ default: m.GraphsToposortVisualizer })))],
  ['GraphsShortestPathVisualizer', lazy(() => import('./dsa/GraphsShortestPathVisualizer').then(m => ({ default: m.GraphsShortestPathVisualizer })))],
  ['GraphsMstVisualizer', lazy(() => import('./dsa/GraphsMstVisualizer').then(m => ({ default: m.GraphsMstVisualizer })))],
  ['UnionFindVisualizer', lazy(() => import('./dsa/UnionFindVisualizer').then(m => ({ default: m.UnionFindVisualizer })))],
  ['BitManipulationVisualizer', lazy(() => import('./dsa/BitManipulationVisualizer').then(m => ({ default: m.BitManipulationVisualizer })))],
  ['StringAlgorithmsVisualizer', lazy(() => import('./dsa/StringAlgorithmsVisualizer').then(m => ({ default: m.StringAlgorithmsVisualizer })))],
  ['DesignishVisualizer', lazy(() => import('./dsa/DesignishVisualizer').then(m => ({ default: m.DesignishVisualizer })))],
  ['CleanCodeVisualizer', lazy(() => import('./principles/CleanCodeVisualizer').then(m => ({ default: m.CleanCodeVisualizer })))],
  ['SolidPrinciplesVisualizer', lazy(() => import('./principles/SolidPrinciplesVisualizer').then(m => ({ default: m.SolidPrinciplesVisualizer })))],
  ['DryKissYagniVisualizer', lazy(() => import('./principles/DryKissYagniVisualizer').then(m => ({ default: m.DryKissYagniVisualizer })))],
  ['OoDesignVisualizer', lazy(() => import('./principles/OoDesignVisualizer').then(m => ({ default: m.OoDesignVisualizer })))],
  ['CodeSmellsVisualizer', lazy(() => import('./principles/CodeSmellsVisualizer').then(m => ({ default: m.CodeSmellsVisualizer })))],
  ['RefactoringPatternsVisualizer', lazy(() => import('./principles/RefactoringPatternsVisualizer').then(m => ({ default: m.RefactoringPatternsVisualizer })))],
  ['DefensiveAdvancedVisualizer', lazy(() => import('./principles/DefensiveAdvancedVisualizer').then(m => ({ default: m.DefensiveAdvancedVisualizer })))],
  ['ReliabilityScalabilityVisualizer', lazy(() => import('./systemDesign/ddia/ReliabilityScalabilityVisualizer').then(m => ({ default: m.ReliabilityScalabilityVisualizer })))],
  ['DataModelsVisualizer', lazy(() => import('./systemDesign/ddia/DataModelsVisualizer').then(m => ({ default: m.DataModelsVisualizer })))],
  ['StorageRetrievalVisualizer', lazy(() => import('./systemDesign/ddia/StorageRetrievalVisualizer').then(m => ({ default: m.StorageRetrievalVisualizer })))],
  ['ReplicationVisualizer', lazy(() => import('./systemDesign/ddia/ReplicationVisualizer').then(m => ({ default: m.ReplicationVisualizer })))],
  ['PartitioningVisualizer', lazy(() => import('./systemDesign/ddia/PartitioningVisualizer').then(m => ({ default: m.PartitioningVisualizer })))],
  ['TransactionsVisualizer', lazy(() => import('./systemDesign/ddia/TransactionsVisualizer').then(m => ({ default: m.TransactionsVisualizer })))],
  ['DistributedProblemsVisualizer', lazy(() => import('./systemDesign/ddia/DistributedProblemsVisualizer').then(m => ({ default: m.DistributedProblemsVisualizer })))],
  ['BatchStreamVisualizer', lazy(() => import('./systemDesign/ddia/BatchStreamVisualizer').then(m => ({ default: m.BatchStreamVisualizer })))],
  ['ScalingFundamentalsVisualizer', lazy(() => import('./systemDesign/sdi/ScalingFundamentalsVisualizer').then(m => ({ default: m.ScalingFundamentalsVisualizer })))],
  ['CoreDistributedSystemsVisualizer', lazy(() => import('./systemDesign/sdi/CoreDistributedSystemsVisualizer').then(m => ({ default: m.CoreDistributedSystemsVisualizer })))],
  ['RateLimiterVisualizer', lazy(() => import('./systemDesign/sdi/RateLimiterVisualizer').then(m => ({ default: m.RateLimiterVisualizer })))],
  ['StorageSearchVisualizer', lazy(() => import('./systemDesign/sdi/StorageSearchVisualizer').then(m => ({ default: m.StorageSearchVisualizer })))],
  ['FeedsMessagingVisualizer', lazy(() => import('./systemDesign/sdi/FeedsMessagingVisualizer').then(m => ({ default: m.FeedsMessagingVisualizer })))],
  ['VideoObjectStorageVisualizer', lazy(() => import('./systemDesign/sdi/VideoObjectStorageVisualizer').then(m => ({ default: m.VideoObjectStorageVisualizer })))],
  ['GeoRealtimeVisualizer', lazy(() => import('./systemDesign/sdi/GeoRealtimeVisualizer').then(m => ({ default: m.GeoRealtimeVisualizer })))],
  ['DataPipelinesVisualizer', lazy(() => import('./systemDesign/sdi/DataPipelinesVisualizer').then(m => ({ default: m.DataPipelinesVisualizer })))],
  ['FinancialSystemsVisualizer', lazy(() => import('./systemDesign/sdi/FinancialSystemsVisualizer').then(m => ({ default: m.FinancialSystemsVisualizer })))],
  ['InterviewFoundationsVisualizer', lazy(() => import('./systemDesign/sdi/InterviewFoundationsVisualizer').then(m => ({ default: m.InterviewFoundationsVisualizer })))],
  ['EmailLeaderboardVisualizer', lazy(() => import('./systemDesign/sdi/EmailLeaderboardVisualizer').then(m => ({ default: m.EmailLeaderboardVisualizer })))],
  ['KnowledgeCrunchingVisualizer', lazy(() => import('./systemDesign/ddd/KnowledgeCrunchingVisualizer').then(m => ({ default: m.KnowledgeCrunchingVisualizer })))],
  ['BuildingBlocksVisualizer', lazy(() => import('./systemDesign/ddd/BuildingBlocksVisualizer').then(m => ({ default: m.BuildingBlocksVisualizer })))],
  ['BoundedContextsVisualizer', lazy(() => import('./systemDesign/ddd/BoundedContextsVisualizer').then(m => ({ default: m.BoundedContextsVisualizer })))],
  ['DomainEventsVisualizer', lazy(() => import('./systemDesign/ddd/DomainEventsVisualizer').then(m => ({ default: m.DomainEventsVisualizer })))],
  ['ImplicitConceptsVisualizer', lazy(() => import('./systemDesign/ddd/ImplicitConceptsVisualizer').then(m => ({ default: m.ImplicitConceptsVisualizer })))],
  ['SuppleDesignVisualizer', lazy(() => import('./systemDesign/ddd/SuppleDesignVisualizer').then(m => ({ default: m.SuppleDesignVisualizer })))],
  ['ArchitecturalPatternsVisualizer', lazy(() => import('./systemDesign/ddd/ArchitecturalPatternsVisualizer').then(m => ({ default: m.ArchitecturalPatternsVisualizer })))],
  ['DistillationVisualizer', lazy(() => import('./systemDesign/ddd/DistillationVisualizer').then(m => ({ default: m.DistillationVisualizer })))],
  ['LargeScaleStructureVisualizer', lazy(() => import('./systemDesign/ddd/LargeScaleStructureVisualizer').then(m => ({ default: m.LargeScaleStructureVisualizer })))],
  ['DddInPracticeVisualizer', lazy(() => import('./systemDesign/ddd/DddInPracticeVisualizer').then(m => ({ default: m.DddInPracticeVisualizer })))],
])

export function getVisualizer(key: string): LazyComponent | null {
  return registry.get(key) ?? null
}
