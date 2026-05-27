'use client';

import { useEffect, useMemo, useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Handle,
  Position,
  type Node,
  type Edge,
  type NodeTypes,
  type NodeProps,
  type NodeMouseHandler,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { ArrowLeft, X, ArrowSquareOut, TreeStructure } from '@phosphor-icons/react';
import { useDocument, useDocumentStatus, useMindMap } from '@/hooks/useDocuments';
import type { DocumentStatus, MindMapNode as ApiMindMapNode } from '@/types/api';
import styles from './mindmap.module.css';

// ── Node data type for React Flow ──
interface MindMapNodeData extends Record<string, unknown> {
  label: string;
  type: string;
  level: number;
  summary: string;
  keyPoints?: string[];
  references?: string[];
  isSelected?: boolean;
}

// ── Custom Node Component ──
function MindMapNodeComponent({ data }: NodeProps<Node<MindMapNodeData>>) {
  const typeClass: Record<string, string> = {
    root: styles.nodeRoot,
    topic: styles.nodeTopic,
    subtopic: styles.nodeSubtopic,
    concept: styles.nodeConcept,
  };

  const cls = typeClass[data.type] || typeClass.topic;

  return (
    <div className={`${styles.node} ${cls} ${data.isSelected ? styles.nodeSelected : ''}`}>
      <Handle
        id="target-left"
        type="target"
        position={Position.Left}
        className={styles.nodeHandle}
      />
      <div className={styles.nodeLabel}>{data.label}</div>
      <div className={styles.nodeExpandHint}>
        <ArrowSquareOut size={10} weight="bold" />
      </div>
      <Handle
        id="source-right"
        type="source"
        position={Position.Right}
        className={styles.nodeHandle}
      />
    </div>
  );
}

const nodeTypes: NodeTypes = {
  mindmap: MindMapNodeComponent,
};

// ── Tree layout algorithm ──
function layoutNodes(
  apiNodes: ApiMindMapNode[],
  apiEdges: { source: string; target: string; label: string }[]
): { nodes: Node<MindMapNodeData>[]; edges: Edge[] } {
  const children: Record<string, string[]> = {};
  for (const e of apiEdges) {
    if (!children[e.source]) children[e.source] = [];
    children[e.source].push(e.target);
  }

  const nodeMap = new Map(apiNodes.map((n) => [n.id, n]));
  const rootNode = apiNodes.find((n) => n.type === 'root') || apiNodes[0];
  if (!rootNode) return { nodes: [], edges: [] };

  const positioned: Node<MindMapNodeData>[] = [];
  const visited = new Set<string>();
  const HORIZONTAL_GAP = 300;
  const VERTICAL_GAP = 90;
  let yCounter = 0;

  function traverse(nodeId: string, depth: number) {
    const node = nodeMap.get(nodeId);
    if (!node || visited.has(nodeId)) return;

    visited.add(nodeId);

    const kids = (children[nodeId] || []).filter((childId) => nodeMap.has(childId));
    const startY = yCounter;

    if (kids.length === 0) {
      positioned.push({
        id: node.id,
        type: 'mindmap',
        sourcePosition: Position.Right,
        targetPosition: Position.Left,
        position: { x: depth * HORIZONTAL_GAP, y: yCounter * VERTICAL_GAP },
        data: {
          label: node.label,
          type: node.type,
          level: node.level,
          summary: node.summary,
          keyPoints: node.keyPoints,
          references: node.references,
        },
      });
      yCounter++;
    } else {
      for (const kid of kids) {
        traverse(kid, depth + 1);
      }
      const midY = ((startY + yCounter - 1) / 2) * VERTICAL_GAP;
      positioned.push({
        id: node.id,
        type: 'mindmap',
        sourcePosition: Position.Right,
        targetPosition: Position.Left,
        position: { x: depth * HORIZONTAL_GAP, y: midY },
        data: {
          label: node.label,
          type: node.type,
          level: node.level,
          summary: node.summary,
          keyPoints: node.keyPoints,
          references: node.references,
        },
      });
    }
  }

  traverse(rootNode.id, 0);

  for (const node of apiNodes) {
    if (visited.has(node.id)) continue;

    positioned.push({
      id: node.id,
      type: 'mindmap',
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      position: { x: Math.max(1, node.level) * HORIZONTAL_GAP, y: yCounter * VERTICAL_GAP },
      data: {
        label: node.label,
        type: node.type,
        level: node.level,
        summary: node.summary,
        keyPoints: node.keyPoints,
        references: node.references,
      },
    });
    visited.add(node.id);
    yCounter++;
  }

  // ── Styled bezier edges ──
  const renderedNodeIds = new Set(positioned.map((node) => node.id));
  const edges: Edge[] = apiEdges
    .filter((e) => renderedNodeIds.has(e.source) && renderedNodeIds.has(e.target))
    .map((e, i) => {
    const sourceNode = nodeMap.get(e.source);
    const isFromRoot = sourceNode?.type === 'root';

    return {
      id: `edge-${i}`,
      source: e.source,
      target: e.target,
      sourceHandle: 'source-right',
      targetHandle: 'target-left',
      label: e.label || undefined,
      type: 'smoothstep',
      animated: isFromRoot,
      zIndex: isFromRoot ? 20 : 10,
      style: {
        stroke: '#0a0a0a',
        strokeWidth: isFromRoot ? 2.5 : 2,
      },
      labelStyle: {
        fontSize: 10,
        fill: '#0a0a0a',
        fontFamily: 'var(--font-mono)',
        letterSpacing: '0.02em',
      },
      labelBgStyle: {
        fill: '#ffffff',
        fillOpacity: 0.85,
      },
      labelBgPadding: [4, 6] as [number, number],
      labelBgBorderRadius: 3,
    };
  });

  return { nodes: positioned, edges };
}

// ── Detail Panel ──
function DetailPanel({
  node,
  connectedNodes,
  onClose,
  onNavigate,
}: {
  node: Node<MindMapNodeData>;
  connectedNodes: { id: string; label: string; relation: string }[];
  onClose: () => void;
  onNavigate: (id: string) => void;
}) {
  const d = node.data;

  const typeClasses: Record<string, string> = {
    root: styles.detailNodeTypeRoot,
    topic: styles.detailNodeTypeTopic,
    subtopic: styles.detailNodeTypeSubtopic,
    concept: styles.detailNodeTypeConcept,
  };

  const typeLabels: Record<string, string> = {
    root: 'Root topic',
    topic: 'Topic',
    subtopic: 'Subtopic',
    concept: 'Concept',
  };

  return (
    <div className={styles.detailPanel}>
      <div className={styles.detailHeader}>
        <div className={styles.detailHeaderLeft}>
          <div className={`${styles.detailNodeType} ${typeClasses[d.type] || typeClasses.topic}`}>
            <TreeStructure size={10} weight="bold" />
            {typeLabels[d.type] || 'Topic'}
          </div>
          <h2 className="display-md" style={{ fontSize: 20, letterSpacing: '-0.01em' }}>
            {d.label}
          </h2>
        </div>
        <button className={styles.detailClose} onClick={onClose} aria-label="Close panel">
          <X size={16} weight="bold" />
        </button>
      </div>

      <div className={styles.detailBody}>
        {/* Summary */}
        <div className={styles.detailSection}>
          <div className={styles.detailSectionTitle}>Summary</div>
          <p className={styles.detailSummary}>{d.summary}</p>
        </div>

        {/* Key Points */}
        {d.keyPoints && d.keyPoints.length > 0 && (
          <div className={styles.detailSection}>
            <div className={styles.detailSectionTitle}>Key points</div>
            <div className={styles.detailKeyPointsList}>
              {d.keyPoints.map((point, i) => (
                <div key={i} className={styles.detailKeyPoint}>
                  <span className={styles.detailKeyPointNumber}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className={styles.detailKeyPointText}>{point}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* References */}
        {d.references && d.references.length > 0 && (
          <div className={styles.detailSection}>
            <div className={styles.detailSectionTitle}>From the material</div>
            <div className={styles.detailReferenceList}>
              {d.references.map((ref, i) => (
                <div key={i} className={styles.detailReference}>
                  <span className={styles.detailReferenceLabel}>Reference {i + 1}</span>
                  &ldquo;{ref}&rdquo;
                </div>
              ))}
            </div>
          </div>
        )}

        {/* If no keyPoints and no references, show a note */}
        {(!d.keyPoints || d.keyPoints.length === 0) && (!d.references || d.references.length === 0) && (
          <div className={styles.detailSection}>
            <p className={styles.detailEmpty}>
              Detailed notes for this {typeLabels[d.type]?.toLowerCase() || 'topic'} will appear here when the backend generates enriched data.
            </p>
          </div>
        )}

        {/* Connected nodes */}
        {connectedNodes.length > 0 && (
          <div className={styles.detailSection}>
            <div className={styles.detailSectionTitle}>Connected topics</div>
            <div className={styles.connectedList}>
              {connectedNodes.map((cn) => (
                <button
                  key={cn.id}
                  className={styles.connectedPill}
                  onClick={() => onNavigate(cn.id)}
                  title={cn.relation}
                >
                  {cn.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Page ──
export default function MindMapPage() {
  const params = useParams();
  const id = params.id as string;
  const { data: doc, isLoading: docLoading } = useDocument(id);
  const isProcessing = doc && !['COMPLETED', 'FAILED'].includes(doc.status);
  const { data: statusData } = useDocumentStatus(id, !!isProcessing);
  const effectiveStatus = (statusData?.status || doc?.status) as DocumentStatus | undefined;
  const { data: mindMap, isLoading: mindMapLoading, error: mindMapError } = useMindMap(id, effectiveStatus);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const { nodes: initialNodes, edges: initialEdges, edgeIndex } = useMemo(() => {
    if (!mindMap?.data) return { nodes: [], edges: [], edgeIndex: new Map<string, { id: string; label: string; relation: string }[]>() };
    const { nodes, edges } = layoutNodes(mindMap.data.nodes, mindMap.data.edges);

    // Build adjacency index for the detail panel
    const idx = new Map<string, { id: string; label: string; relation: string }[]>();
    const nodeMap = new Map(mindMap.data.nodes.map(n => [n.id, n]));
    for (const e of mindMap.data.edges) {
      const targetNode = nodeMap.get(e.target);
      const sourceNode = nodeMap.get(e.source);
      if (targetNode) {
        const existing = idx.get(e.source) || [];
        existing.push({ id: e.target, label: targetNode.label, relation: e.label });
        idx.set(e.source, existing);
      }
      if (sourceNode) {
        const existing = idx.get(e.target) || [];
        existing.push({ id: e.source, label: sourceNode.label, relation: e.label });
        idx.set(e.target, existing);
      }
    }

    return { nodes, edges, edgeIndex: idx };
  }, [mindMap]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Sync when data loads
  useEffect(() => {
    setNodes(initialNodes);
    setEdges(initialEdges);
  }, [initialNodes, initialEdges, setNodes, setEdges]);

  // Mark selected node
  useEffect(() => {
    setNodes((nds) =>
      nds.map((n) => ({
        ...n,
        data: { ...n.data, isSelected: n.id === selectedNodeId },
      }))
    );
  }, [selectedNodeId, setNodes]);

  const handleNodeClick: NodeMouseHandler<Node<MindMapNodeData>> = useCallback((_event, node) => {
    setSelectedNodeId((prev) => (prev === node.id ? null : node.id));
  }, []);

  const handleNavigateToNode = useCallback((nodeId: string) => {
    setSelectedNodeId(nodeId);
    // Center viewport on node would be nice, but we keep it simple
  }, []);

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) || null,
    [nodes, selectedNodeId]
  );

  const connectedNodes = useMemo(
    () => (selectedNodeId ? edgeIndex.get(selectedNodeId) || [] : []),
    [selectedNodeId, edgeIndex]
  );

  if (docLoading || (effectiveStatus === 'COMPLETED' && mindMapLoading)) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80dvh' }}>
        <div className="skeleton" style={{ width: '90%', height: '70dvh', borderRadius: 'var(--radius-sm)' }} />
      </div>
    );
  }

  if (!doc) {
    return (
      <div className="empty-state" style={{ minHeight: '60dvh' }}>
        <h2 className="empty-state-title">Document not found</h2>
        <p className="empty-state-description">This document may have been deleted.</p>
        <Link href="/dashboard" className="btn btn-primary">Back to dashboard</Link>
      </div>
    );
  }

  if (effectiveStatus !== 'COMPLETED') {
    return (
      <div className="empty-state" style={{ minHeight: '60dvh' }}>
        <h2 className="empty-state-title">
          {effectiveStatus === 'FAILED' ? 'Processing failed' : 'Mind map is still processing'}
        </h2>
        <p className="empty-state-description">
          {effectiveStatus === 'FAILED'
            ? doc.errorMessage || statusData?.errorMessage || 'The document could not be processed.'
            : 'The mind map will appear here when the document processing is complete.'}
        </p>
        <Link href={`/documents/${id}`} className="btn btn-primary">Back to document</Link>
      </div>
    );
  }

  if (!mindMap) {
    return (
      <div className="empty-state" style={{ minHeight: '60dvh' }}>
        <h2 className="empty-state-title">Mind map not available</h2>
        <p className="empty-state-description">
          {mindMapError instanceof Error
            ? mindMapError.message
            : 'The mind map has not been generated yet.'}
        </p>
        <Link href={`/documents/${id}`} className="btn btn-primary">Back to document</Link>
      </div>
    );
  }

  return (
    <div className={styles.mapContainer}>
      {/* Back button overlay */}
      <div style={{
        position: 'absolute',
        top: 16,
        left: 16,
        zIndex: 10,
      }}>
        <Link
          href={`/documents/${id}`}
          className="btn btn-outline btn-sm"
          style={{ background: 'var(--canvas)', boxShadow: 'var(--shadow-soft)' }}
        >
          <ArrowLeft size={14} /> Back
        </Link>
      </div>

      {/* Title overlay */}
      <div style={{
        position: 'absolute',
        top: 16,
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 10,
        background: 'var(--canvas)',
        padding: '8px 20px',
        borderRadius: 'var(--radius-sm)',
        border: '1px solid var(--hairline)',
        boxShadow: 'var(--shadow-soft)',
      }}>
        <span className="mono-eyebrow" style={{ color: 'var(--body)' }}>Mind map</span>
        <span style={{ margin: '0 8px', color: 'var(--hairline)' }}>|</span>
        <span className="caption-strong">{mindMap.title}</span>
      </div>

      {/* Hint overlay — only show if no node selected */}
      {!selectedNodeId && nodes.length > 0 && (
        <div style={{
          position: 'absolute',
          bottom: 16,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 10,
          background: 'var(--canvas)',
          padding: '6px 16px',
          borderRadius: 'var(--radius-full)',
          border: '1px solid var(--hairline)',
          boxShadow: 'var(--shadow-soft)',
          fontSize: 12,
          color: 'var(--body)',
          fontFamily: 'var(--font-mono)',
          textTransform: 'uppercase' as const,
          letterSpacing: '0.03em',
        }}>
          Click any topic to see notes
        </div>
      )}

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.3, maxZoom: 1.2 }}
        minZoom={0.15}
        maxZoom={2}
        proOptions={{ hideAttribution: false }}
        onPaneClick={() => setSelectedNodeId(null)}
      >
        <Background gap={24} size={1} color="#f5f5f5" />
        <Controls position="bottom-right" showInteractive={false} />
        <MiniMap
          nodeColor={(node) => {
            if (node.id === selectedNodeId) return '#c8f6f9';
            const type = node.data?.type as string;
            if (type === 'root') return '#ef2cc1';
            if (type === 'topic') return '#0a0a0a';
            if (type === 'subtopic') return '#959494';
            return '#c8f6f9';
          }}
          maskColor="rgba(255,255,255,0.85)"
          style={{ borderRadius: 4, border: '1px solid #ebebeb' }}
          pannable
          zoomable
        />
      </ReactFlow>

      {/* Detail Panel */}
      {selectedNode && (
        <DetailPanel
          node={selectedNode}
          connectedNodes={connectedNodes}
          onClose={() => setSelectedNodeId(null)}
          onNavigate={handleNavigateToNode}
        />
      )}
    </div>
  );
}
