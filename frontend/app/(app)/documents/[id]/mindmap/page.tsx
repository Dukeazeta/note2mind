'use client';

import { useEffect, useMemo } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type NodeTypes,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { ArrowLeft } from '@phosphor-icons/react';
import { useMindMap } from '@/hooks/useDocuments';

// ── Custom Node ──
function MindMapNodeComponent({ data }: { data: { label: string; type: string; level: number; summary: string } }) {
  const nodeStyles: Record<string, React.CSSProperties> = {
    root: {
      background: 'linear-gradient(135deg, #fc4c02, #ef2cc1, #bdbbff)',
      color: '#ffffff',
      padding: '16px 24px',
      borderRadius: '4px',
      fontSize: '16px',
      fontWeight: 600,
      minWidth: 160,
      textAlign: 'center',
      border: 'none',
      boxShadow: '0px 4px 10px rgba(1, 1, 32, 0.15)',
    },
    topic: {
      background: '#ffffff',
      color: '#0a0a0a',
      padding: '12px 20px',
      borderRadius: '4px',
      fontSize: '14px',
      fontWeight: 500,
      border: '1px solid #ebebeb',
      minWidth: 120,
      textAlign: 'center',
    },
    subtopic: {
      background: '#f9fafb',
      color: '#0a0a0a',
      padding: '10px 16px',
      borderRadius: '4px',
      fontSize: '13px',
      fontWeight: 400,
      border: '1px solid #ebebeb',
      minWidth: 100,
      textAlign: 'center',
    },
    concept: {
      background: 'rgba(200, 246, 249, 0.3)',
      color: '#0a0a0a',
      padding: '8px 14px',
      borderRadius: '4px',
      fontSize: '12px',
      fontWeight: 400,
      border: '1px solid rgba(200, 246, 249, 0.5)',
      minWidth: 80,
      textAlign: 'center',
    },
  };

  const style = nodeStyles[data.type] || nodeStyles.topic;

  return (
    <div style={style} title={data.summary}>
      {data.label}
    </div>
  );
}

const nodeTypes: NodeTypes = {
  mindmap: MindMapNodeComponent,
};

// ── Simple tree layout (dagre-like) ──
function layoutNodes(
  apiNodes: { id: string; type: string; label: string; level: number; summary: string }[],
  apiEdges: { source: string; target: string; label: string }[]
): { nodes: Node[]; edges: Edge[] } {
  // Build adjacency map
  const children: Record<string, string[]> = {};
  for (const e of apiEdges) {
    if (!children[e.source]) children[e.source] = [];
    children[e.source].push(e.target);
  }

  const nodeMap = new Map(apiNodes.map((n) => [n.id, n]));
  const rootNode = apiNodes.find((n) => n.type === 'root') || apiNodes[0];
  if (!rootNode) return { nodes: [], edges: [] };

  const positioned: Node[] = [];
  const HORIZONTAL_GAP = 280;
  const VERTICAL_GAP = 80;
  let yCounter = 0;

  function traverse(nodeId: string, depth: number) {
    const node = nodeMap.get(nodeId);
    if (!node) return;

    const kids = children[nodeId] || [];
    const startY = yCounter;

    if (kids.length === 0) {
      positioned.push({
        id: node.id,
        type: 'mindmap',
        position: { x: depth * HORIZONTAL_GAP, y: yCounter * VERTICAL_GAP },
        data: { label: node.label, type: node.type, level: node.level, summary: node.summary },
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
        position: { x: depth * HORIZONTAL_GAP, y: midY },
        data: { label: node.label, type: node.type, level: node.level, summary: node.summary },
      });
    }
  }

  traverse(rootNode.id, 0);

  const edges: Edge[] = apiEdges.map((e, i) => ({
    id: `edge-${i}`,
    source: e.source,
    target: e.target,
    label: e.label,
    type: 'smoothstep',
    style: { stroke: '#ebebeb', strokeWidth: 1.5 },
    labelStyle: { fontSize: 10, fill: '#959494', fontFamily: 'var(--font-mono)' },
  }));

  return { nodes: positioned, edges };
}

// ── Page ──
export default function MindMapPage() {
  const params = useParams();
  const id = params.id as string;
  const { data: mindMap, isLoading } = useMindMap(id, 'COMPLETED');

  const { nodes: initialNodes, edges: initialEdges } = useMemo(() => {
    if (!mindMap?.data) return { nodes: [], edges: [] };
    return layoutNodes(mindMap.data.nodes, mindMap.data.edges);
  }, [mindMap]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  useEffect(() => {
    setNodes(initialNodes);
    setEdges(initialEdges);
  }, [initialNodes, initialEdges, setNodes, setEdges]);

  if (isLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80dvh' }}>
        <div className="skeleton" style={{ width: '90%', height: '70dvh', borderRadius: 'var(--radius-sm)' }} />
      </div>
    );
  }

  if (!mindMap) {
    return (
      <div className="empty-state" style={{ minHeight: '60dvh' }}>
        <h2 className="empty-state-title">Mind map not available</h2>
        <p className="empty-state-description">The mind map has not been generated yet.</p>
        <Link href={`/documents/${id}`} className="btn btn-primary">Back to document</Link>
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', height: 'calc(100dvh - 72px)' }}>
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

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        minZoom={0.2}
        maxZoom={2}
        proOptions={{ hideAttribution: false }}
      >
        <Background gap={20} size={1} color="#f0f0f0" />
        <Controls position="bottom-right" />
        <MiniMap
          nodeColor={(node) => {
            const type = node.data?.type as string;
            if (type === 'root') return '#ef2cc1';
            if (type === 'topic') return '#0a0a0a';
            if (type === 'subtopic') return '#959494';
            return '#c8f6f9';
          }}
          maskColor="rgba(255,255,255,0.8)"
          style={{ borderRadius: 4, border: '1px solid #ebebeb' }}
        />
      </ReactFlow>
    </div>
  );
}
