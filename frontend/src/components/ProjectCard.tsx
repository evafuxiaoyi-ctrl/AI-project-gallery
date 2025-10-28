import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Project } from '../services/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, Github } from 'lucide-react';

interface ProjectCardProps {
  project: Project;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  const navigate = useNavigate();

  return (
    <Card 
      className="cursor-pointer hover:shadow-lg transition-shadow"
      onClick={() => navigate(`/project/${project.id}`)}
    >
      {project.cover_image_url && (
        <div className="w-full h-48 overflow-hidden rounded-t-lg">
          <img 
            src={project.cover_image_url} 
            alt={project.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}
      <CardHeader>
        <CardTitle className="text-xl">{project.title}</CardTitle>
        {project.authors && (
          <CardDescription className="text-sm">
            By {project.authors}
          </CardDescription>
        )}
      </CardHeader>
      <CardContent>
        {project.summary && (
          <p className="text-gray-600 mb-4 line-clamp-3">{project.summary}</p>
        )}
        
        {project.tags && project.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {project.tags.map((tag) => (
              <Badge key={tag.id} variant="secondary">
                {tag.name}
              </Badge>
            ))}
          </div>
        )}

        <div className="flex items-center space-x-4 text-sm text-gray-500">
          {project.demo_url && (
            <div className="flex items-center space-x-1">
              <ExternalLink className="w-4 h-4" />
              <span>Demo</span>
            </div>
          )}
          {project.repo_url && (
            <div className="flex items-center space-x-1">
              <Github className="w-4 h-4" />
              <span>Repo</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ProjectCard;
