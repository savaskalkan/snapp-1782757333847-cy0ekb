import React from 'react';
import PlaceholderPage from '../components/PlaceholderPage';

interface SocialPageProps {
  navigation: any;
}

const SocialPage: React.FC<SocialPageProps> = ({ navigation }) => {
  return (
    <PlaceholderPage
      pageTitle="Social"
      pageName="social"
      description="Social sharing features for biorhythm insights and achievements"
      suggestedPrompt="Add social sharing page with share to social platforms, achievement badges, leaderboards, and community features"
    />
  );
};

export default SocialPage;
