import { useNavigate } from 'react-router-dom';
import { useAdmin } from '@/hooks/useAdmin';
import { useEffect, useState, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import AdminLoadingSpinner from '@/components/admin/AdminLoadingSpinner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { ArrowLeft, Calendar, Plus, Pencil, Trash2, Users, Upload, X, Loader2, Clock, CheckCircle, AlertCircle } from 'lucide-react';

interface Activity {
  id: string;
  title: string;
  description: string;
  category: string;
  date: string;
  time: string;
  location: string;
  max_participants: number;
  price: string;
  image_url: string | null;
  is_published: boolean;
}

interface Registration {
  id: string;
  activity_name: string;
  phone_country_code: string;
  phone_number: string;
  created_at: string;
  user_id: string;
}

const categories = [
  { value: 'conferences', label: 'Conférences' },
  { value: 'bien-etre', label: 'Bien-être' },
  { value: 'etudes', label: 'Études bibliques' },
  { value: 'projets', label: 'Projets communautaires' },
  { value: 'discussions', label: 'Groupes de discussion' },
  { value: 'creativite', label: 'Activités créatives' },
  { value: 'culturel', label: 'Événements culturels' }
];

const AdminActivities = () => {
  const navigate = useNavigate();
  const { isAdmin, loading } = useAdmin();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'conferences',
    date: '',
    time: '',
    location: '',
    max_participants: 50,
    price: 'Gratuit',
    is_published: true
  });

  useEffect(() => {
    if (!loading && !isAdmin) navigate('/');
  }, [isAdmin, loading, navigate]);

  useEffect(() => {
    if (isAdmin) {
      loadActivities();
      loadRegistrations();
    }
  }, [isAdmin]);

  const loadActivities = async () => {
    const { data } = await supabase
      .from('activities')
      .select('*')
      .order('date', { ascending: true });
    if (data) setActivities(data);
  };

  const loadRegistrations = async () => {
    const { data } = await supabase
      .from('activity_registrations')
      .select('*')
      .order('created_at', { ascending: false });
    if (data) setRegistrations(data);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    const newUrls: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${i}.${fileExt}`;
      const filePath = `activities/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('gallery')
        .upload(filePath, file);

      if (uploadError) {
        toast.error(`Erreur lors de l'upload de ${file.name}`);
        continue;
      }

      const { data: publicUrl } = supabase.storage
        .from('gallery')
        .getPublicUrl(filePath);

      newUrls.push(publicUrl.publicUrl);
    }

    setUploadedImages(prev => [...prev, ...newUrls]);
    setUploading(false);
    if (newUrls.length > 0) {
      toast.success(`${newUrls.length} image(s) uploadée(s)`);
    }
  };

  const removeUploadedImage = (index: number) => {
    setUploadedImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const imageUrl = uploadedImages.length > 0 ? uploadedImages[0] : null;
    
    const activityData = {
      ...formData,
      image_url: imageUrl
    };

    if (editingActivity) {
      const { error } = await supabase
        .from('activities')
        .update(activityData)
        .eq('id', editingActivity.id);
      if (error) {
        toast.error('Erreur lors de la modification');
      } else {
        toast.success('Activité modifiée');
      }
    } else {
      const { error } = await supabase
        .from('activities')
        .insert(activityData);
      if (error) {
        toast.error('Erreur lors de l\'ajout');
      } else {
        toast.success('Activité ajoutée');
      }
    }
    
    setIsDialogOpen(false);
    resetForm();
    loadActivities();
  };

  const handleEdit = (activity: Activity) => {
    setEditingActivity(activity);
    setFormData({
      title: activity.title,
      description: activity.description,
      category: activity.category,
      date: activity.date,
      time: activity.time,
      location: activity.location,
      max_participants: activity.max_participants,
      price: activity.price,
      is_published: activity.is_published
    });
    setUploadedImages(activity.image_url ? [activity.image_url] : []);
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Supprimer cette activité ?')) {
      await supabase.from('activities').delete().eq('id', id);
      toast.success('Activité supprimée');
      loadActivities();
    }
  };

  const togglePublished = async (activity: Activity) => {
    await supabase
      .from('activities')
      .update({ is_published: !activity.is_published })
      .eq('id', activity.id);
    loadActivities();
  };

  const resetForm = () => {
    setEditingActivity(null);
    setUploadedImages([]);
    setFormData({
      title: '',
      description: '',
      category: 'conferences',
      date: '',
      time: '',
      location: '',
      max_participants: 50,
      price: 'Gratuit',
      is_published: true
    });
  };

  const getRegistrationCount = (activityTitle: string) => {
    return registrations.filter(r => r.activity_name === activityTitle).length;
  };

  const getActivityStatus = (activity: Activity) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const activityDate = new Date(activity.date);
    activityDate.setHours(0, 0, 0, 0);
    
    if (activityDate < today) return 'past';
    if (activityDate.getTime() === today.getTime()) return 'today';
    return 'upcoming';
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'past':
        return <Badge variant="secondary" className="bg-muted text-muted-foreground"><CheckCircle className="h-3 w-3 mr-1" /> Passée</Badge>;
      case 'today':
        return <Badge className="bg-green-500 text-white"><Clock className="h-3 w-3 mr-1" /> Aujourd'hui</Badge>;
      default:
        return <Badge variant="outline" className="border-primary text-primary"><Calendar className="h-3 w-3 mr-1" /> À venir</Badge>;
    }
  };

  // Grouper les activités
  const pastActivities = activities.filter(a => getActivityStatus(a) === 'past');
  const upcomingActivities = activities.filter(a => getActivityStatus(a) !== 'past');

  if (loading) return <AdminLoadingSpinner />;
  if (!isAdmin) return null;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />
      <main className="flex-1 container mx-auto px-4 py-8 pt-24">
        <Button variant="ghost" onClick={() => navigate('/admin')} className="mb-4">
          <ArrowLeft className="h-4 w-4 mr-2" /> Retour
        </Button>

        <h1 className="text-2xl font-bold flex items-center gap-2 mb-6">
          <Calendar className="h-6 w-6" /> Gestion des Activités
        </h1>

        <Tabs defaultValue="upcoming">
          <TabsList className="mb-6">
            <TabsTrigger value="upcoming">À venir ({upcomingActivities.length})</TabsTrigger>
            <TabsTrigger value="past">Passées ({pastActivities.length})</TabsTrigger>
            <TabsTrigger value="registrations">Inscriptions ({registrations.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming">
            <div className="flex justify-end mb-4">
              <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
                <DialogTrigger asChild>
                  <Button><Plus className="h-4 w-4 mr-2" /> Nouvelle activité</Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{editingActivity ? 'Modifier' : 'Créer'} une activité</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <Label>Titre</Label>
                      <Input
                        value={formData.title}
                        onChange={(e) => setFormData({...formData, title: e.target.value})}
                        required
                      />
                    </div>
                    <div>
                      <Label>Description</Label>
                      <Textarea
                        value={formData.description}
                        onChange={(e) => setFormData({...formData, description: e.target.value})}
                        rows={4}
                        required
                      />
                    </div>
                    
                    {/* Upload d'images */}
                    <div>
                      <Label>Image de l'activité</Label>
                      <div className="space-y-3">
                        <div className="flex gap-2">
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            ref={fileInputRef}
                            onChange={handleFileUpload}
                            className="hidden"
                          />
                          <Button 
                            type="button" 
                            variant="outline" 
                            onClick={() => fileInputRef.current?.click()} 
                            disabled={uploading}
                            className="w-full"
                          >
                            {uploading ? (
                              <>
                                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                Upload en cours...
                              </>
                            ) : (
                              <>
                                <Upload className="h-4 w-4 mr-2" />
                                Sélectionner une image
                              </>
                            )}
                          </Button>
                        </div>
                        
                        {uploadedImages.length > 0 && (
                          <div className="grid grid-cols-3 gap-2">
                            {uploadedImages.map((url, index) => (
                              <div key={index} className="relative group">
                                <img 
                                  src={url} 
                                  alt={`Preview ${index + 1}`} 
                                  className="h-24 w-full object-cover rounded border"
                                />
                                <button
                                  type="button"
                                  onClick={() => removeUploadedImage(index)}
                                  className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Catégorie</Label>
                        <Select value={formData.category} onValueChange={(value) => setFormData({...formData, category: value})}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map(cat => (
                              <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Prix</Label>
                        <Input
                          value={formData.price}
                          onChange={(e) => setFormData({...formData, price: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Date</Label>
                        <Input
                          type="date"
                          value={formData.date}
                          onChange={(e) => setFormData({...formData, date: e.target.value})}
                          required
                        />
                      </div>
                      <div>
                        <Label>Heure</Label>
                        <Input
                          value={formData.time}
                          onChange={(e) => setFormData({...formData, time: e.target.value})}
                          placeholder="14h00"
                          required
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Lieu</Label>
                        <Input
                          value={formData.location}
                          onChange={(e) => setFormData({...formData, location: e.target.value})}
                          required
                        />
                      </div>
                      <div>
                        <Label>Participants max</Label>
                        <Input
                          type="number"
                          value={formData.max_participants}
                          onChange={(e) => setFormData({...formData, max_participants: parseInt(e.target.value)})}
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={formData.is_published}
                        onCheckedChange={(checked) => setFormData({...formData, is_published: checked})}
                      />
                      <Label>Publié</Label>
                    </div>
                    <Button type="submit" className="w-full" disabled={uploading}>
                      {editingActivity ? 'Modifier' : 'Créer'}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Titre</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Lieu</TableHead>
                      <TableHead>Inscrits</TableHead>
                      <TableHead>Publié</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {upcomingActivities.map((activity) => (
                      <TableRow key={activity.id}>
                        <TableCell className="font-medium">{activity.title}</TableCell>
                        <TableCell>{new Date(activity.date).toLocaleDateString('fr-FR')}</TableCell>
                        <TableCell>{getStatusBadge(getActivityStatus(activity))}</TableCell>
                        <TableCell>{activity.location}</TableCell>
                        <TableCell>
                          <span className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            {getRegistrationCount(activity.title)}/{activity.max_participants}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Switch checked={activity.is_published} onCheckedChange={() => togglePublished(activity)} />
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => handleEdit(activity)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => handleDelete(activity.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="past">
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Titre</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Lieu</TableHead>
                      <TableHead>Participants</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pastActivities.map((activity) => (
                      <TableRow key={activity.id} className="opacity-70">
                        <TableCell className="font-medium">{activity.title}</TableCell>
                        <TableCell>{new Date(activity.date).toLocaleDateString('fr-FR')}</TableCell>
                        <TableCell>{activity.location}</TableCell>
                        <TableCell>
                          <span className="flex items-center gap-1">
                            <Users className="h-4 w-4" />
                            {getRegistrationCount(activity.title)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Button size="sm" variant="destructive" onClick={() => handleDelete(activity.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="registrations">
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Activité</TableHead>
                      <TableHead>Téléphone</TableHead>
                      <TableHead>Date d'inscription</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {registrations.map((reg) => (
                      <TableRow key={reg.id}>
                        <TableCell className="font-medium">{reg.activity_name}</TableCell>
                        <TableCell>{reg.phone_country_code} {reg.phone_number}</TableCell>
                        <TableCell>{new Date(reg.created_at).toLocaleDateString('fr-FR')}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
      <Footer />
    </div>
  );
};

export default AdminActivities;
