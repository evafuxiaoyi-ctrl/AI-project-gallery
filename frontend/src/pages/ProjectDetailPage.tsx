import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { projectAPI, Project } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import Header from '../components/Header';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ExternalLink, Github, Edit, Trash2 } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import CommentSection from '../components/comments/CommentSection';

const ProjectDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchProject();
  }, [id]);

  const fetchProject = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const data = await projectAPI.getById(parseInt(id));
      setProject(data);
    } catch (error: any) {
      setError(error.response?.data?.detail || 'Failed to load project');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!project || !window.confirm('Are you sure you want to delete this project?')) return;
    
    try {
      await projectAPI.delete(project.id);
      navigate('/');
    } catch (error: any) {
      setError(error.response?.data?.detail || 'Failed to delete project');
    }
  };

  const canEdit = user && project && (user.id === project.user_id || user.role === 'Admin');

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Alert variant="destructive">
            <AlertDescription>{error || 'Project not found'}</AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Button variant="outline" onClick={() => navigate('/')}>
            ← Back to Projects
          </Button>
        </div>

        <Card>
          {project.cover_image_url && (
            <div className="w-full h-96 overflow-hidden rounded-t-lg">
              <img 
                src={project.cover_image_url} 
                alt={project.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          
          <CardHeader>
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <CardTitle className="text-3xl mb-2">{project.title}</CardTitle>
                {project.authors && (
                  <p className="text-gray-600 mb-2">By {project.authors}</p>
                )}
                <p className="text-sm text-gray-500">
                  Created by {project.creator.email} on {new Date(project.created_at).toLocaleDateString()}
                </p>
              </div>
              
              {canEdit && (
                <div className="flex space-x-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => navigate(`/edit/${project.id}`)}
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Edit
                  </Button>
                  <Button 
                    variant="destructive" 
                    size="sm"
                    onClick={handleDelete}
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </Button>
                </div>
              )}
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {project.summary && (
              <div>
                <h3 className="text-lg font-semibold mb-2">Summary</h3>
                <p className="text-gray-700">{project.summary}</p>
              </div>
            )}

            {project.details && (
              <div>
                <h3 className="text-lg font-semibold mb-2">Details</h3>
                <div 
                  className="prose max-w-none text-gray-700"
                  dangerouslySetInnerHTML={{ __html: project.details }}
                />
              </div>
            )}

            {project.tags && project.tags.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-2">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <Badge key={tag.id} variant="secondary">
                      {tag.name}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="flex space-x-4 pt-4 border-t">
              {project.demo_url && (
                <Button 
                  variant="default"
                  onClick={() => window.open(project.demo_url, '_blank')}
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  View Demo
                </Button>
              )}
              {project.repo_url && (
                <Button 
                  variant="outline"
                  onClick={() => window.open(project.repo_url, '_blank')}
                >
                  <Github className="w-4 h-4 mr-2" />
                  View Repository
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <CommentSection projectId={project.id} />
      </main>
    </div>
  );
};

export default ProjectDetailPage;
