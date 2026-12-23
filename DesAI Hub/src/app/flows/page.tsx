import NeuralFlowsClient from './flows-client';

export const metadata = {
  title: 'Neural Flows | DesAI Hub',
  description: 'Build automated AI pipelines with drag-and-drop nodes.',
};

// Server Component (Default) - Render the dynamic client loader
export default function NeuralFlowsPage() {
  return <NeuralFlowsClient />;
}
