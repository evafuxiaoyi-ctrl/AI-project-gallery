import React, { useState, useEffect } from 'react';
import { projectAPI, Project } from '../services/api';
import ProjectList from '../components/ProjectList';
import Header from '../components/Header';

const HomePage: React.FC = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchProjects();
  }, [searchQuery]);

  const fetchProjects = async () => {
    setIsLoading(true);
    try {
      const data = await projectAPI.getAll(searchQuery || undefined);
      setProjects(data);
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header onSearch={handleSearch} searchQuery={searchQuery} />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            AI Project Showcase
          </h1>
          <p className="text-lg text-gray-600">
            Discover and explore innovative AI projects from our team
          </p>
        </div>

        <ProjectList projects={projects} isLoading={isLoading} />
      </main>
    </div>
  );
};

export default HomePage;
