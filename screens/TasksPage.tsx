import React from 'react';
import PlaceholderPage from '../components/PlaceholderPage';

interface TasksPageProps {
  navigation: any;
}

const TasksPage: React.FC<TasksPageProps> = ({ navigation }) => {
  return (
    <PlaceholderPage
      pageTitle="Tasks"
      pageName="tasks"
      description="Productivity and task management interface aligned with biorhythm insights"
      suggestedPrompt="Create task management page with task creation, completion tracking, biorhythm-optimized task scheduling, and productivity analytics dashboard"
    />
  );
};

export default TasksPage;
