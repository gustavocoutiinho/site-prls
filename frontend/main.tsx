import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'motion/react';
import CorbelDashboard, { CorbelShell } from '@/components/ui/corbel-sales-dashboard';
import './styles.css';

const shell = document.getElementById('corbel-shell');
const dashboard = document.getElementById('corbel-dashboard');
if (shell) createRoot(shell).render(<MotionConfig reducedMotion="user"><CorbelShell /></MotionConfig>);
if (dashboard) createRoot(dashboard).render(<CorbelDashboard />);
