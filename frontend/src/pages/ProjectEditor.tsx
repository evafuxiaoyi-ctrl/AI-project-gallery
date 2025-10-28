import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { projectAPI } from '../services/api';
import Header from '../components/Header';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';

const ProjectEditor: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [formData, setFormData] = useState({
    title: '',
    summary: '',
    cover_image_url: '',
    details: '',
    authors: '',
    demo_url: '',
    repo_url: '',
    tags: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isEditMode && id) {
      fetchProject();
    }
  }, [id]);

  const fetchProject = async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const project = await projectAPI.getById(parseInt(id));
      setFormData({
        title: project.title,
        summary: project.summary || '',
        cover_image_url: project.cover_image_url || '',
        details: project.details || '',
        authors: project.authors || '',
        demo_url: project.demo_url || '',
        repo_url: project.repo_url || '',
        tags: project.tags.map(t => t.name).join(', '),
      });
    } catch (error: any) {
      setError(error.response?.data?.detail || 'Failed to load project');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const tags = formData.tags
        .split(',')
        .map(t => t.trim())
        .filter(t => t.length > 0);

      const projectData = {
        title: formData.title,
        summary: formData.summary || undefined,
        cover_image_url: formData.cover_image_url || undefined,
        details: formData.details || undefined,
        authors: formData.authors || undefined,
        demo_url: formData.demo_url || undefined,
        repo_url: formData.repo_url || undefined,
        tags,
      };

      if (isEditMode && id) {
        const updatedProject = await projectAPI.update(parseInt(id), projectData);
        navigate(`/project/${updatedProject.id}`);
      } else {
        const newProject = await projectAPI.create(projectData);
        navigate(`/project/${newProject.id}`);
      }
    } catch (error: any) {
      setError(error.response?.data?.detail || 'Failed to save project');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Button variant="outline" onClick={() => navigate(-1)}>
            ← Back
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">
              {isEditMode ? 'Edit Project' : 'Create New Project'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <label htmlFor="title" className="text-sm font-medium">
                  Title <span className="text-red-500">*</span>
                </label>
                <Input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Enter project title"
                  required
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="summary" className="text-sm font-medium">
                  Summary
                </label>
                <Textarea
                  id="summary"
                  name="summary"
                  value={formData.summary}
                  onChange={handleChange}
                  placeholder="Brief summary of the project"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="authors" className="text-sm font-medium">
                  Authors
                </label>
                <Input
                  id="authors"
                  name="authors"
                  value={formData.authors}
                  onChange={handleChange}
                  placeholder="e.g., John Doe, Jane Smith"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="cover_image_url" className="text-sm font-medium">
                  Cover Image URL
                </label>
                <Input
                  id="cover_image_url"
                  name="cover_image_url"
                  value={formData.cover_image_url}
                  onChange={handleChange}
                  placeholder="https://example.com/image.jpg"
                  type="url"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="details" className="text-sm font-medium">
                  Project Details
                </label>
                <Textarea
                  id="details"
                  name="details"
                  value={formData.details}
                  onChange={handleChange}
                  placeholder="Detailed description of the project (supports HTML)"
                  rows={10}
                />
                <p className="text-xs text-gray-500">
                  You can use HTML formatting in this field
                </p>
              </div>

              <div className="space-y-2">
                <label htmlFor="demo_url" className="text-sm font-medium">
                  Demo URL
                </label>
                <Input
                  id="demo_url"
                  name="demo_url"
                  value={formData.demo_url}
                  onChange={handleChange}
                  placeholder="https://demo.example.com"
                  type="url"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="repo_url" className="text-sm font-medium">
                  Repository URL
                </label>
                <Input
                  id="repo_url"
                  name="repo_url"
                  value={formData.repo_url}
                  onChange={handleChange}
                  placeholder="https://github.com/username/repo"
                  type="url"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="tags" className="text-sm font-medium">
                  Tags
                </label>
                <Input
                  id="tags"
                  name="tags"
                  value={formData.tags}
                  onChange={handleChange}
                  placeholder="AI, Machine Learning, NLP (comma-separated)"
                />
                <p className="text-xs text-gray-500">
                  Separate tags with commas
                </p>
              </div>

              <div className="flex space-x-4">
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? 'Saving...' : (isEditMode ? 'Update Project' : 'Create Project')}
                </Button>
                <Button type="button" variant="outline" onClick={() => navigate(-1)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default ProjectEditor;
