// frontend/src/components/MindMapViewer.jsx
import React, { useEffect, useCallback } from 'react';
import ReactFlow, { Background, Controls, useNodesState, useEdgesState } from 'reactflow';
import 'reactflow/dist/style.css';
import dagre from 'dagre';

const MindMapViewer = ({ data, onNodeClick }) => {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  useEffect(() => {
    if (!data || !data.noeuds) return;

    const initialNodes = [];
    const initialEdges = [];

    // Root node
    initialNodes.push({
      id: '0',
      data: { label: data.titre },
      position: { x: 0, y: 0 },
      style: {
        background: 'var(--accent)',
        color: '#05130a',
        border: 'none',
        fontWeight: 700,
        padding: '10px 18px',
        borderRadius: '8px',
        fontSize: '13px',
        boxShadow: '0 4px 20px rgba(34,197,94,0.35)',
        cursor: 'pointer',
      }
    });

    // Child nodes
    data.noeuds.forEach((n) => {
      initialNodes.push({
        id: n.id,
        data: { label: n.label },
        position: { x: 0, y: 0 },
        style: {
          background: '#1a2520',
          color: '#eef5f0',
          border: '1px solid rgba(34,197,94,0.25)',
          borderRadius: '6px',
          padding: '8px 14px',
          fontSize: '12px',
          cursor: onNodeClick ? 'pointer' : 'default',
          transition: 'border-color 0.15s ease, background 0.15s ease',
        }
      });

      initialEdges.push({
        id: `e${n.parent}-${n.id}`,
        source: n.parent,
        target: n.id,
        animated: true,
        style: { stroke: 'rgba(34,197,94,0.5)', strokeWidth: 1.5 }
      });
    });

    // Dagre layout
    const dagreGraph = new dagre.graphlib.Graph();
    dagreGraph.setDefaultEdgeLabel(() => ({}));
    dagreGraph.setGraph({ rankdir: 'LR', nodesep: 50, ranksep: 180 });

    initialNodes.forEach((node) => dagreGraph.setNode(node.id, { width: 200, height: 50 }));
    initialEdges.forEach((edge) => dagreGraph.setEdge(edge.source, edge.target));
    dagre.layout(dagreGraph);

    const layoutedNodes = initialNodes.map((node) => {
      const pos = dagreGraph.node(node.id);
      node.targetPosition = 'left';
      node.sourcePosition = 'right';
      node.position = { x: pos.x - 100, y: pos.y - 25 };
      return node;
    });

    setNodes(layoutedNodes);
    setEdges(initialEdges);
  }, [data, setNodes, setEdges]);

  /* When user clicks a node, call the parent callback with the label */
  const handleNodeClick = useCallback((event, node) => {
    if (onNodeClick && node.data?.label) {
      onNodeClick(node.data.label);
    }
  }, [onNodeClick]);

  return (
    <div style={{
      width: '100%', height: '520px',
      backgroundColor: '#0a100d',
      borderRadius: 'var(--radius-lg)',
      border: '1px solid var(--border-subtle)',
      overflow: 'hidden',
      position: 'relative',
    }}>
      {onNodeClick && (
        <div style={{
          position: 'absolute', top: 12, right: 12, zIndex: 10,
          background: 'var(--bg-surface-raised)',
          border: '1px solid var(--border-accent)',
          borderRadius: 'var(--radius-md)',
          padding: '6px 12px',
          fontSize: 'var(--text-xs)',
          color: 'var(--accent)',
          fontWeight: 600,
          pointerEvents: 'none',
          backdropFilter: 'blur(8px)',
        }}>
          Cliquez sur un nœud pour l'expliquer
        </div>
      )}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        fitView
        proOptions={{ hideAttribution: true }}
      >
        <Background color="rgba(34,197,94,0.08)" gap={24} size={1} />
        <Controls style={{ button: { background: 'var(--bg-surface-raised)', border: '1px solid var(--border-subtle)', color: 'var(--text-primary)' } }} />
      </ReactFlow>
    </div>
  );
};

export default MindMapViewer;